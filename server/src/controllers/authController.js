import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import User from "../models/User.js";
import { escapeRegex } from "../regexEscape.js";
import { sendPasswordResetEmail } from "../mailer.js";
import { notify } from "../notify.js";

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000;

function signToken(user) {
  return jwt.sign(
    { id: user._id.toString(), username: user.username, role: user.role, accountType: user.accountType },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

export async function register(req, res) {
  const { username, email, password } = req.body;
  if (
    typeof username !== "string" || !username ||
    typeof email !== "string" || !email ||
    typeof password !== "string" || !password
  ) {
    return res.status(400).json({ message: "username, email, and password are required" });
  }
  if (password.length < 10 || password.length > 72) {
    return res.status(400).json({ message: "Use a password of 10–72 characters" });
  }

  const existing = await User.findOne({
    $or: [
      { username: { $regex: `^${escapeRegex(username)}$`, $options: "i" } },
      { email: email.toLowerCase() },
    ],
  });
  if (existing) return res.status(409).json({ message: "Username or email already in use" });

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ username, email, passwordHash });

  res.status(201).json({ token: signToken(user), user: { id: user._id, username: user.username, role: user.role, accountType: user.accountType, joinedCommunities: user.joinedCommunities, defaultSort: user.defaultSort, preferredTopics: user.preferredTopics, hiddenTopics: user.hiddenTopics, isPremium: user.isPremium, premiumSince: user.premiumSince } });
}

export async function me(req, res) {
  const user = await User.findById(req.user.id).select("username role accountType joinedCommunities defaultSort preferredTopics hiddenTopics isPremium premiumSince");
  if (!user) return res.status(404).json({ message: "Account not found" });
  res.json({ user: { id: user._id, username: user.username, role: user.role, accountType: user.accountType, joinedCommunities: user.joinedCommunities, defaultSort: user.defaultSort, preferredTopics: user.preferredTopics, hiddenTopics: user.hiddenTopics, isPremium: user.isPremium, premiumSince: user.premiumSince } });
}

export async function login(req, res) {
  const { email: identifier, password } = req.body;
  if (typeof identifier !== "string" || !identifier || typeof password !== "string" || !password) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const user = await User.findOne({
    $or: [
      { email: identifier.toLowerCase() },
      { username: { $regex: `^${escapeRegex(identifier)}$`, $options: "i" } },
    ],
  });
  if (!user) return res.status(401).json({ message: "Invalid credentials" });

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return res.status(401).json({ message: "Invalid credentials" });

  if (user.suspended) return res.status(403).json({ message: `Your account has been suspended${user.suspendedReason ? `: ${user.suspendedReason}` : ""}` });

  res.json({ token: signToken(user), user: { id: user._id, username: user.username, role: user.role, accountType: user.accountType, joinedCommunities: user.joinedCommunities, defaultSort: user.defaultSort, preferredTopics: user.preferredTopics, hiddenTopics: user.hiddenTopics, isPremium: user.isPremium, premiumSince: user.premiumSince } });
}

export async function forgotPassword(req, res) {
  const { email } = req.body;
  if (typeof email !== "string" || !email) {
    return res.status(400).json({ message: "email is required" });
  }

  const user = await User.findOne({ email: email.toLowerCase() });
  if (user) {
    const rawToken = crypto.randomBytes(32).toString("hex");
    user.resetTokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    user.resetTokenExpires = new Date(Date.now() + RESET_TOKEN_TTL_MS);
    await user.save();

    const resetUrl = `${process.env.CLIENT_URL}/#reset-password/${rawToken}`;
    try {
      await sendPasswordResetEmail(user.email, resetUrl);
    } catch (err) {
      console.error("Failed to send password reset email", err);
    }
  }

  res.json({ message: "If that email is registered, a reset link has been sent." });
}

export async function resetPassword(req, res) {
  const { token, password } = req.body;
  if (typeof token !== "string" || !token || typeof password !== "string") {
    return res.status(400).json({ message: "token and password are required" });
  }
  if (password.length < 10 || password.length > 72) {
    return res.status(400).json({ message: "Use a password of 10–72 characters" });
  }

  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const user = await User.findOne({ resetTokenHash: tokenHash, resetTokenExpires: { $gt: new Date() } });
  if (!user) return res.status(400).json({ message: "This reset link is invalid or has expired" });

  user.passwordHash = await bcrypt.hash(password, 10);
  user.resetTokenHash = null;
  user.resetTokenExpires = null;
  await user.save();
  await notify(user._id, "security", "Your password was reset via the forgot-password link.");

  res.json({ ok: true });
}
