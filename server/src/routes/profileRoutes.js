import { Router } from "express";
import bcrypt from "bcryptjs";
import User, { ROLES, ACCOUNT_TYPES } from "../models/User.js";
import Post from "../models/Post.js";
import Comment from "../models/Comment.js";
import Report from "../models/Report.js";
import Appeal from "../models/Appeal.js";
import { requireAuth, optionalAuth, requireAccountType, requireRole } from "../middleware/auth.js";
import { escapeRegex } from "../regexEscape.js";
import { notify } from "../notify.js";
import { readModerationThreshold, saveModerationThreshold } from "../moderationSettings.js";

const router = Router();
const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);
const COMMUNITY_SLUGS = new Set(["general", "technology", "science", "education", "world", "business", "health", "arts-culture", "environment"]);
router.put("/me", requireAuth, requireAccountType("subscribed_user", "advertiser"), wrap(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ message: "Account not found" });
  for (const [key, max] of [["bio", 240], ["displayName", 60]]) {
    if (req.body[key] !== undefined) {
      if (typeof req.body[key] !== "string" || req.body[key].length > max) return res.status(400).json({ message: `${key} must be ${max} characters or fewer` });
      user[key] = req.body[key].trim();
    }
  }
  let passwordChanged = false;
  if (req.body.password) {
    if (typeof req.body.password !== "string" || req.body.password.length < 10 || req.body.password.length > 72) return res.status(400).json({ message: "Use a password of 10–72 characters" });
    if (!await bcrypt.compare(String(req.body.currentPassword || ""), user.passwordHash)) return res.status(403).json({ message: "Current password is incorrect" });
    user.passwordHash = await bcrypt.hash(req.body.password, 10);
    passwordChanged = true;
  }
  await user.save();
  if (passwordChanged) await notify(user._id, "security", "Your password was changed.");
  res.json({ ok: true });
}));
router.put("/me/privacy", requireAuth, requireAccountType("subscribed_user"), wrap(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ message: "Account not found" });
  for (const key of ["showComments", "showVotes", "profileVisible"]) if (typeof req.body[key] === "boolean") user[key] = req.body[key];
  await user.save();
  res.json({ ok: true });
}));
router.put("/me/subscription", requireAuth, requireAccountType("subscribed_user"), wrap(async (req, res) => {
  if (typeof req.body.subscribed !== "boolean") return res.status(400).json({ message: "subscribed must be true or false" });
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ message: "Account not found" });
  user.isPremium = req.body.subscribed;
  user.premiumSince = req.body.subscribed ? new Date() : null;
  await user.save();
  res.json({ isPremium: user.isPremium, premiumSince: user.premiumSince });
}));
router.put("/me/advertiser", requireAuth, requireAccountType("advertiser"), wrap(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ message: "Account not found" });
  if (req.body.companyName !== undefined) {
    if (typeof req.body.companyName !== "string" || req.body.companyName.length > 120) return res.status(400).json({ message: "companyName must be 120 characters or fewer" });
    user.companyName = req.body.companyName.trim();
  }
  if (req.body.companyWebsite !== undefined) {
    if (req.body.companyWebsite) {
      try {
        const parsed = new URL(req.body.companyWebsite);
        if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("bad protocol");
        user.companyWebsite = parsed.href;
      } catch {
        return res.status(400).json({ message: "companyWebsite must be a valid http or https URL" });
      }
    } else {
      user.companyWebsite = "";
    }
  }
  if (req.body.billingEmail !== undefined) {
    const value = typeof req.body.billingEmail === "string" ? req.body.billingEmail.trim() : "";
    if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return res.status(400).json({ message: "billingEmail must be a valid email address" });
    user.billingEmail = value;
  }
  await user.save();
  res.json({ ok: true });
}));
router.get("/me/notifications/moderation", requireAuth, requireRole("admin"), wrap(async (_req, res) => {
  res.json({ threshold: await readModerationThreshold() });
}));
router.put("/me/notifications/moderation", requireAuth, requireRole("admin"), wrap(async (req, res) => {
  const { threshold } = req.body;
  if (!Number.isFinite(threshold) || threshold < 0 || threshold > 1) {
    return res.status(400).json({ message: "Threshold must be a number from 0 to 1" });
  }
  await saveModerationThreshold(threshold);
  res.json({ threshold });
}));
router.put("/me/notifications", requireAuth, wrap(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ message: "Account not found" });
  for (const key of ["notifyPostReplies", "notifyCommentReplies", "notifyReportDecisions", "notifyContentRemovals"]) if (typeof req.body[key] === "boolean") user[key] = req.body[key];
  await user.save();
  res.json({ ok: true });
}));
router.put("/me/preferences", requireAuth, wrap(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ message: "Account not found" });
  if (req.body.defaultSort !== undefined) {
    if (!["trending", "latest", "week"].includes(req.body.defaultSort)) return res.status(400).json({ message: "Invalid defaultSort" });
    user.defaultSort = req.body.defaultSort;
  }
  for (const key of ["preferredTopics", "hiddenTopics"]) {
    if (req.body[key] !== undefined) {
      if (!Array.isArray(req.body[key]) || !req.body[key].every((t) => COMMUNITY_SLUGS.has(t))) return res.status(400).json({ message: `${key} must be a list of valid community slugs` });
      user[key] = req.body[key];
    }
  }
  await user.save();
  res.json({ ok: true });
}));
router.put("/me/communities/:slug", requireAuth, requireAccountType("subscribed_user", "advertiser"), wrap(async (req, res) => {
  if (!COMMUNITY_SLUGS.has(req.params.slug)) return res.status(404).json({ message: "Community not found" });
  if (typeof req.body.joined !== "boolean") return res.status(400).json({ message: "joined must be true or false" });
  await User.findByIdAndUpdate(req.user.id, req.body.joined ? { $addToSet: { joinedCommunities: req.params.slug } } : { $pull: { joinedCommunities: req.params.slug } });
  res.json({ joined: req.body.joined });
}));
router.put("/me/saved/:id", requireAuth, wrap(async (req, res) => {
  if (!/^[a-f\d]{24}$/i.test(req.params.id) || !await Post.exists({ _id: req.params.id, isRemoved: false })) return res.status(404).json({ message: "Post not found" });
  if (typeof req.body.saved !== "boolean") return res.status(400).json({ message: "saved must be true or false" });
  await User.findByIdAndUpdate(req.user.id, req.body.saved ? { $addToSet: { savedPosts: req.params.id } } : { $pull: { savedPosts: req.params.id } });
  res.json({ saved: req.body.saved });
}));
router.get("/admin/users", requireAuth, requireRole("admin"), wrap(async (req, res) => {
  const { search = "" } = req.query;
  if (typeof search !== "string") return res.status(400).json({ message: "Invalid search" });
  const filter = search ? { username: { $regex: escapeRegex(search), $options: "i" } } : {};
  const users = await User.find(filter).select("username email role accountType suspended createdAt").sort({ createdAt: -1 }).limit(100);
  res.json(users);
}));
router.put("/admin/users/:username", requireAuth, requireRole("admin"), wrap(async (req, res) => {
  const { role, accountType, suspended } = req.body;
  const update = {};
  if (role !== undefined) {
    if (!ROLES.includes(role)) return res.status(400).json({ message: "Invalid role" });
    if (req.params.username === req.user.username && role !== "admin") return res.status(400).json({ message: "Cannot remove your own admin role" });
    update.role = role;
  }
  if (accountType !== undefined) {
    if (!ACCOUNT_TYPES.includes(accountType)) return res.status(400).json({ message: "Invalid accountType" });
    update.accountType = accountType;
  }
  if (suspended !== undefined) {
    if (typeof suspended !== "boolean") return res.status(400).json({ message: "suspended must be true or false" });
    if (req.params.username === req.user.username) return res.status(400).json({ message: "Cannot suspend your own account" });
    update.suspended = suspended;
    update.suspendedReason = suspended ? (typeof req.body.suspendedReason === "string" ? req.body.suspendedReason.trim().slice(0, 500) : "") : "";
    update.suspendedAt = suspended ? new Date() : null;
  }
  if (!Object.keys(update).length) return res.status(400).json({ message: "Nothing to update" });
  const user = await User.findOneAndUpdate({ username: req.params.username }, update, { new: true }).select("username role accountType suspended suspendedReason");
  if (!user) return res.status(404).json({ message: "User not found" });
  if (update.suspended === true) await notify(user._id, "security", `Your account was suspended by a moderator: ${update.suspendedReason}`);
  res.json(user);
}));
router.get("/search", wrap(async (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
  if (!q) return res.json([]);
  const regex = { $regex: escapeRegex(q), $options: "i" };
  const users = await User.find({ $or: [{ username: regex }, { displayName: regex }] })
    .select("username displayName isPremium")
    .limit(20);
  res.json(users);
}));
router.get("/:username", optionalAuth, wrap(async (req, res) => {
  const user = await User.findOne({ username: req.params.username });
  if (!user) return res.status(404).json({ message: "Profile not found" });
  const own = req.user?.id === String(user._id);
  const canView = own || user.profileVisible || ["moderator", "admin"].includes(req.user?.role) || req.user?.accountType === "trust_safety_moderation";
  if (!canView) return res.status(404).json({ message: "Profile not found" });
  const posts = await Post.find(own ? { author: user._id } : { author: user._id, isRemoved: false }).sort({ createdAt: -1 }).lean();
  const comments = (own || user.showComments) ? await Comment.find(own ? { author: user._id } : { author: user._id, isRemoved: false }).populate("post", "title isRemoved").sort({ createdAt: -1 }).lean() : [];
  const reports = own ? await Report.find({ reporter: user._id }).populate("targetId", "title body username isRemoved").sort({ createdAt: -1 }).lean() : [];
  const saved = own ? await Post.find({ _id: { $in: user.savedPosts }, isRemoved: false }).sort({ createdAt: -1 }).lean() : [];
  const appeals = own ? await Appeal.find({ requester: user._id }).lean() : [];
  res.json({ own, profile: { username: user.username, displayName: user.displayName, bio: user.bio, createdAt: user.createdAt, isPremium: user.isPremium, showComments: user.showComments, showVotes: user.showVotes, profileVisible: user.profileVisible, ...(own ? { email: user.email, role: user.role, companyName: user.companyName, companyWebsite: user.companyWebsite, billingEmail: user.billingEmail } : {}) }, posts, comments: comments.filter(c => c.post && !c.post.isRemoved), saved, reports, appeals, score: (own || user.showVotes) ? posts.reduce((sum, p) => sum + p.voteScore, 0) : null });
}));
export default router;
