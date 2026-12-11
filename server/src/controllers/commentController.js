import Comment from "../models/Comment.js";
import Post from "../models/Post.js";
import Vote from "../models/Vote.js";
import { notify } from "../notify.js";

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

  const post = await Post.findOne({ _id: req.params.postId, isRemoved: false });
  if (!post) {
    return res.status(404).json({ message: "Post not found" });
  }

  const parent = parentComment ? await Comment.findById(parentComment) : null;

  const comment = await Comment.create({
    post: req.params.postId,
    author: req.user.id,
    parentComment: parentComment || null,
    body,
  });

  if (parent) {
    if (parent.author.toString() !== req.user.id) {
      await notify(parent.author, "comment_reply", `${req.user.username} replied to your comment`, post._id);
    }
  } else if (post.author.toString() !== req.user.id) {
    await notify(post.author, "post_reply", `${req.user.username} commented on your post "${post.title}"`, post._id);
  }

  res.status(201).json(comment);
}

const MOD_PAGE_SIZE = 20;

export async function listCommentsForModeration(req, res) {
  const { search = "", offset = 0 } = req.query;
  if (typeof search !== "string") return res.status(400).json({ message: "Invalid search" });
  const parsedOffset = Math.max(0, Number(offset) || 0);

  let comments = await Comment.find().populate("author", "username").populate("post", "title").sort({ createdAt: -1 });
  if (search) {
    const needle = search.toLowerCase();
    comments = comments.filter((c) => `${c.body} ${c.author?.username} ${c.post?.title}`.toLowerCase().includes(needle));
  }

  const total = comments.length;
  const page = comments.slice(parsedOffset, parsedOffset + MOD_PAGE_SIZE);
  res.json({
    comments: page.map((c) => ({ _id: c._id, body: c.body, author: c.author, post: c.post, isRemoved: c.isRemoved, createdAt: c.createdAt })),
    hasMore: parsedOffset + MOD_PAGE_SIZE < total,
    total,
  });
}

export async function setCommentRemoved(req, res) {
  const { removed } = req.body;
  if (typeof removed !== "boolean") return res.status(400).json({ message: "removed must be true or false" });
  const comment = await Comment.findByIdAndUpdate(req.params.id, { isRemoved: removed }, { new: true });
  if (!comment) return res.status(404).json({ message: "Comment not found" });
  if (removed) await notify(comment.author, "content_removed", "Your comment was removed by a moderator", comment.post);
  res.json({ _id: comment._id, isRemoved: comment.isRemoved });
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
