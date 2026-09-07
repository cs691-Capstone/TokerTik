import Post from "../models/Post.js";
import Vote from "../models/Vote.js";

export async function listPosts(req, res) {
  const { topic, sort = "new" } = req.query;
  const filter = { isRemoved: false };
  if (topic) filter.topic = topic;

  const sortOption = sort === "top" ? { voteScore: -1, createdAt: -1 } : { createdAt: -1 };
  const posts = await Post.find(filter).sort(sortOption).populate("author", "username");
  res.json(posts);
}

export async function getPost(req, res) {
  const post = await Post.findById(req.params.id).populate("author", "username");
  if (!post || post.isRemoved) return res.status(404).json({ message: "Post not found" });
  res.json(post);
}

export async function createPost(req, res) {
  const { title, type, body, url, topic } = req.body;
  if (!title || !type || !topic) {
    return res.status(400).json({ message: "title, type, and topic are required" });
  }

  const post = await Post.create({ author: req.user.id, title, type, body, url, topic });
  res.status(201).json(post);
}

export async function votePost(req, res) {
  const { value } = req.body;
  if (![1, -1].includes(value)) return res.status(400).json({ message: "value must be 1 or -1" });

  const post = await Post.findById(req.params.id);
  if (!post || post.isRemoved) return res.status(404).json({ message: "Post not found" });

  const existing = await Vote.findOne({ user: req.user.id, targetType: "Post", targetId: post._id });
  let delta;
  if (!existing) {
    await Vote.create({ user: req.user.id, targetType: "Post", targetId: post._id, value });
    delta = value;
  } else if (existing.value === value) {
    await existing.deleteOne();
    delta = -value;
  } else {
    delta = value - existing.value;
    existing.value = value;
    await existing.save();
  }

  post.voteScore += delta;
  await post.save();
  res.json({ voteScore: post.voteScore });
}
