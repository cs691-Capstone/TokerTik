import Comment from "../models/Comment.js";
import Vote from "../models/Vote.js";

async function enrichComments(comments, userId) {
  if (!userId) return comments.map((c) => ({ ...c.toObject(), myVote: 0 }));

  const ids = comments.map((c) => c._id);
  const myVotes = await Vote.find({ user: userId, targetType: "Comment", targetId: { $in: ids } });
  const voteById = new Map(myVotes.map((v) => [v.targetId.toString(), v.value]));

  return comments.map((c) => ({ ...c.toObject(), myVote: voteById.get(c._id.toString()) || 0 }));
}

export async function listCommentsForPost(req, res) {
  const comments = await Comment.find({ post: req.params.postId, isRemoved: false })
    .sort({ createdAt: 1 })
    .populate("author", "username");

  res.json(await enrichComments(comments, req.user?.id));
}

export async function createComment(req, res) {
  const { body, parentComment } = req.body;
  if (!body) return res.status(400).json({ message: "body is required" });

  const comment = await Comment.create({
    post: req.params.postId,
    author: req.user.id,
    parentComment: parentComment || null,
    body,
  });
  res.status(201).json(comment);
}

export async function voteComment(req, res) {
  const { value } = req.body;
  if (![1, -1].includes(value)) return res.status(400).json({ message: "value must be 1 or -1" });

  const comment = await Comment.findById(req.params.id).populate("author", "username");
  if (!comment || comment.isRemoved) return res.status(404).json({ message: "Comment not found" });

  const existing = await Vote.findOne({ user: req.user.id, targetType: "Comment", targetId: comment._id });
  let delta;
  if (!existing) {
    await Vote.create({ user: req.user.id, targetType: "Comment", targetId: comment._id, value });
    delta = value;
  } else if (existing.value === value) {
    await existing.deleteOne();
    delta = -value;
  } else {
    delta = value - existing.value;
    existing.value = value;
    await existing.save();
  }

  comment.voteScore += delta;
  await comment.save();

  const [enriched] = await enrichComments([comment], req.user.id);
  res.json(enriched);
}
