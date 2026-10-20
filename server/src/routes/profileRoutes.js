import { Router } from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Post from "../models/Post.js";
import Comment from "../models/Comment.js";
import Report from "../models/Report.js";
import { requireAuth, optionalAuth, requireAccountType } from "../middleware/auth.js";

const router = Router();
const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);
router.put("/me", requireAuth, requireAccountType("subscribed_user", "advertiser"), wrap(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ message: "Account not found" });
  for (const [key, max] of [["bio", 240], ["displayName", 60]]) {
    if (req.body[key] !== undefined) {
      if (typeof req.body[key] !== "string" || req.body[key].length > max) return res.status(400).json({ message: `${key} must be ${max} characters or fewer` });
      user[key] = req.body[key].trim();
    }
  }
  for (const key of ["showComments", "showVotes"]) if (typeof req.body[key] === "boolean") user[key] = req.body[key];
  if (req.body.password) {
    if (typeof req.body.password !== "string" || req.body.password.length < 10 || req.body.password.length > 72) return res.status(400).json({ message: "Use a password of 10–72 characters" });
    if (!await bcrypt.compare(String(req.body.currentPassword || ""), user.passwordHash)) return res.status(403).json({ message: "Current password is incorrect" });
    user.passwordHash = await bcrypt.hash(req.body.password, 10);
  }
  await user.save();
  res.json({ ok: true });
}));
router.put("/me/saved/:id", requireAuth, wrap(async (req, res) => {
  if (!/^[a-f\d]{24}$/i.test(req.params.id) || !await Post.exists({ _id: req.params.id, isRemoved: false })) return res.status(404).json({ message: "Post not found" });
  if (typeof req.body.saved !== "boolean") return res.status(400).json({ message: "saved must be true or false" });
  await User.findByIdAndUpdate(req.user.id, req.body.saved ? { $addToSet: { savedPosts: req.params.id } } : { $pull: { savedPosts: req.params.id } });
  res.json({ saved: req.body.saved });
}));
router.get("/:username", optionalAuth, wrap(async (req, res) => {
  const user = await User.findOne({ username: req.params.username });
  if (!user) return res.status(404).json({ message: "Profile not found" });
  const own = req.user?.id === String(user._id);
  const posts = await Post.find({ author: user._id, isRemoved: false }).sort({ createdAt: -1 }).lean();
  const comments = (own || user.showComments) ? await Comment.find({ author: user._id, isRemoved: false }).populate("post", "title isRemoved").sort({ createdAt: -1 }).lean() : [];
  const reports = own ? await Report.find({ reporter: user._id }).populate("targetId", "title body username isRemoved").sort({ createdAt: -1 }).lean() : [];
  const saved = own ? await Post.find({ _id: { $in: user.savedPosts }, isRemoved: false }).sort({ createdAt: -1 }).lean() : [];
  res.json({ own, profile: { username: user.username, displayName: user.displayName, bio: user.bio, createdAt: user.createdAt, isPremium: user.isPremium, showComments: user.showComments, showVotes: user.showVotes, ...(own ? { email: user.email, role: user.role } : {}) }, posts, comments: comments.filter(c => c.post && !c.post.isRemoved), saved, reports, score: (own || user.showVotes) ? posts.reduce((sum, p) => sum + p.voteScore, 0) : null });
}));
export default router;
