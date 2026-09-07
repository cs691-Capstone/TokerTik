import Comment from "../models/Comment.js";

export async function listCommentsForPost(req, res) {
  const comments = await Comment.find({ post: req.params.postId, isRemoved: false })
    .sort({ createdAt: 1 })
    .populate("author", "username");
  res.json(comments);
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
