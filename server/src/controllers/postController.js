import Post from "../models/Post.js";
import Comment from "../models/Comment.js";
import Vote from "../models/Vote.js";
import { isUploadedImagePath, isUploadedVideoPath } from "../uploadPath.js";
import { notify } from "../notify.js";
import { queueAutomatedReport } from "../automatedModeration.js";
import { containsExplicitLanguage } from "../contentFilter.js";

const PAGE_SIZE = 5;
const COMMUNITY_SLUGS = new Set(["general", "technology", "science", "education", "world", "business", "health", "arts-culture", "environment"]);

function validCommunity(value) {
  const normalized = typeof value === "string" ? value.trim().toLowerCase() : "";
  return COMMUNITY_SLUGS.has(normalized) ? normalized : "general";
}

function domainFor(post) {
  if (!post.url) return "Discussion";
  try {
    return new URL(post.url).hostname.replace(/^www\./, "");
  } catch {
    return "Discussion";
  }
}

function extractHashtags(text) {
  return [...new Set((text.match(/#[a-z0-9_]{2,30}/gi) || []).map((m) => m.slice(1).toLowerCase()))];
}

function trendingScore(post) {
  const ageHours = (Date.now() - post.createdAt.getTime()) / 3600000;
  return post.voteScore * Math.pow(2, -Math.max(0, ageHours) / 24);
}

async function enrichPosts(posts, userId) {
  const ids = posts.map((p) => p._id);
  const [commentCounts, myVotes] = await Promise.all([
    Comment.aggregate([
      { $match: { post: { $in: ids }, isRemoved: false } },
      { $group: { _id: "$post", count: { $sum: 1 } } },
    ]),
    userId ? Vote.find({ user: userId, targetType: "Post", targetId: { $in: ids } }) : [],
  ]);

  const countById = new Map(commentCounts.map((c) => [c._id.toString(), c.count]));
  const voteById = new Map(myVotes.map((v) => [v.targetId.toString(), v.value]));

  return posts.map((post) => ({
    ...post.toObject(),
    domain: domainFor(post),
    commentCount: countById.get(post._id.toString()) || 0,
    myVote: voteById.get(post._id.toString()) || 0,
  }));
}

export async function listPosts(req, res) {
  const { sort = "trending", q = "", offset = 0, topic = "", topics = "", hidden = "", hashtag = "" } = req.query;
  const parsedOffset = Math.max(0, Number(offset) || 0);
  const filter = { isRemoved: false };

  if (typeof topic === "string" && topic.trim()) {
    filter.topic = topic.trim().toLowerCase();
  } else {
    const include = typeof topics === "string" && topics ? topics.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean) : [];
    const exclude = typeof hidden === "string" && hidden ? hidden.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean) : [];
    if (include.length) filter.topic = { $in: include.filter((t) => !exclude.includes(t)) };
    else if (exclude.length) filter.topic = { $nin: exclude };
  }

  if (typeof hashtag === "string" && hashtag.trim()) {
    filter.hashtags = hashtag.trim().toLowerCase();
  }

  let posts = await Post.find(filter).populate("author", "username");

  if (q) {
    const needle = q.toLowerCase();
    posts = posts.filter((p) =>
      `${p.title} ${p.body} ${p.topic} ${p.author?.username}`.toLowerCase().includes(needle)
    );
  }

  if (sort === "week") {
    const weekAgo = Date.now() - 7 * 24 * 3600000;
    posts = posts.filter((p) => p.createdAt.getTime() >= weekAgo);
  }

  posts.sort((a, b) => {
    if (sort === "latest") return b.createdAt - a.createdAt;
    if (sort === "week") return b.voteScore - a.voteScore;
    return trendingScore(b) - trendingScore(a);
  });

  const total = posts.length;
  const page = posts.slice(parsedOffset, parsedOffset + PAGE_SIZE);
  const enriched = await enrichPosts(page, req.user?.id);

  res.json({ posts: enriched, hasMore: parsedOffset + PAGE_SIZE < total, total });
}

export async function getPost(req, res) {
  const post = await Post.findById(req.params.id).populate("author", "username");
  if (!post || post.isRemoved) return res.status(404).json({ message: "Post not found" });

  const [enriched] = await enrichPosts([post], req.user?.id);
  res.json({ post: enriched });
}

export async function createPost(req, res) {
  const { title, url, body, imageUrl, topic } = req.body;

  if (typeof title !== "string" || title.trim().length < 5 || title.trim().length > 180) {
    return res.status(400).json({ message: "Title must be 5-180 characters" });
  }
  if (containsExplicitLanguage(title)) {
    return res.status(400).json({ message: "Title contains language that isn't allowed. Please revise it and try again." });
  }
  const text = typeof body === "string" ? body.trim() : "";
  if (text.length > 5000) {
    return res.status(400).json({ message: "Body must be 5000 characters or fewer" });
  }

  let link = "";
  if (url) {
    try {
      const parsed = new URL(url);
      if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("bad protocol");
      link = parsed.href;
    } catch {
      return res.status(400).json({ message: "Enter a valid http or https link" });
    }
  }

  let mediaType = "image";
  if (imageUrl) {
    if (isUploadedVideoPath(imageUrl)) mediaType = "video";
    else if (!isUploadedImagePath(imageUrl)) return res.status(400).json({ message: "Post media must be uploaded through Tokertik" });
  }

  const post = await Post.create({
    author: req.user.id,
    title: title.trim(),
    type: link ? "link" : "text",
    body: text,
    url: link,
    imageUrl: imageUrl || "",
    mediaType: imageUrl ? mediaType : "image",
    hashtags: extractHashtags(`${title.trim()} ${text}`),
    topic: validCommunity(topic),
  });
  try {
    await queueAutomatedReport(post);
  } catch {
    console.error("Automated moderation failed for post", String(post._id));
  }
  await post.populate("author", "username");

  const [enriched] = await enrichPosts([post], req.user.id);
  res.status(201).json(enriched);
}

export async function updatePost(req, res) {
  const post = await Post.findById(req.params.id);
  if (!post || post.isRemoved) return res.status(404).json({ message: "Post not found" });
  if (post.author.toString() !== req.user.id) {
    return res.status(403).json({ message: "You can only edit your own posts" });
  }

  const { title, url, body, imageUrl, topic } = req.body;

  if (typeof title !== "string" || title.trim().length < 5 || title.trim().length > 180) {
    return res.status(400).json({ message: "Title must be 5-180 characters" });
  }
  if (containsExplicitLanguage(title)) {
    return res.status(400).json({ message: "Title contains language that isn't allowed. Please revise it and try again." });
  }
  const text = typeof body === "string" ? body.trim() : "";
  if (text.length > 5000) {
    return res.status(400).json({ message: "Body must be 5000 characters or fewer" });
  }

  let link = "";
  if (url) {
    try {
      const parsed = new URL(url);
      if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("bad protocol");
      link = parsed.href;
    } catch {
      return res.status(400).json({ message: "Enter a valid http or https link" });
    }
  }

  let mediaType = "image";
  if (imageUrl) {
    if (isUploadedVideoPath(imageUrl)) mediaType = "video";
    else if (!isUploadedImagePath(imageUrl)) return res.status(400).json({ message: "Post media must be uploaded through Tokertik" });
  }

  post.title = title.trim();
  post.type = link ? "link" : "text";
  post.body = text;
  post.url = link;
  post.imageUrl = imageUrl || "";
  post.mediaType = imageUrl ? mediaType : "image";
  post.hashtags = extractHashtags(`${title.trim()} ${text}`);
  if (topic !== undefined) post.topic = validCommunity(topic);
  await post.save();
  await post.populate("author", "username");

  const [enriched] = await enrichPosts([post], req.user.id);
  res.json(enriched);
}

export async function deletePost(req, res) {
  const post = await Post.findById(req.params.id);
  if (!post || post.isRemoved) return res.status(404).json({ message: "Post not found" });
  if (post.author.toString() !== req.user.id) {
    return res.status(403).json({ message: "You can only delete your own posts" });
  }

  post.isRemoved = true;
  await post.save();
  res.json({ ok: true });
}

export async function listTopHashtags(req, res) {
  const top = await Post.aggregate([
    { $match: { isRemoved: false } },
    { $unwind: "$hashtags" },
    { $group: { _id: "$hashtags", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 30 },
  ]);
  res.json(top.map((t) => ({ tag: t._id, count: t.count })));
}

export async function listCommunityActivity(req, res) {
  const counts = await Post.aggregate([
    { $match: { isRemoved: false } },
    { $group: { _id: "$topic", count: { $sum: 1 } } },
  ]);
  res.json(Object.fromEntries(counts.map((c) => [c._id, c.count])));
}

const MOD_PAGE_SIZE = 20;

export async function listPostsForModeration(req, res) {
  const { search = "", offset = 0 } = req.query;
  if (typeof search !== "string") return res.status(400).json({ message: "Invalid search" });
  const parsedOffset = Math.max(0, Number(offset) || 0);

  let posts = await Post.find().populate("author", "username").sort({ createdAt: -1 });
  if (search) {
    const needle = search.toLowerCase();
    posts = posts.filter((p) => `${p.title} ${p.body} ${p.author?.username}`.toLowerCase().includes(needle));
  }

  const total = posts.length;
  const page = posts.slice(parsedOffset, parsedOffset + MOD_PAGE_SIZE);
  res.json({
    posts: page.map((p) => ({ _id: p._id, title: p.title, body: p.body, author: p.author, isRemoved: p.isRemoved, voteScore: p.voteScore, createdAt: p.createdAt })),
    hasMore: parsedOffset + MOD_PAGE_SIZE < total,
    total,
  });
}

export async function setPostRemoved(req, res) {
  const { removed } = req.body;
  if (typeof removed !== "boolean") return res.status(400).json({ message: "removed must be true or false" });
  const post = await Post.findByIdAndUpdate(req.params.id, { isRemoved: removed }, { new: true });
  if (!post) return res.status(404).json({ message: "Post not found" });
  if (removed) await notify(post.author, "content_removed", "Your post was removed by a moderator", post._id);
  res.json({ _id: post._id, isRemoved: post.isRemoved });
}

export async function votePost(req, res) {
  const { value } = req.body;
  if (![1, -1].includes(value)) return res.status(400).json({ message: "value must be 1 or -1" });

  const post = await Post.findById(req.params.id).populate("author", "username");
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

  const [enriched] = await enrichPosts([post], req.user.id);
  res.json({ post: enriched });
}
