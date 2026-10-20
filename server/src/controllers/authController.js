import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { escapeRegex } from "../regexEscape.js";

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

  const existing = await User.findOne({
    $or: [
      { username: { $regex: `^${escapeRegex(username)}$`, $options: "i" } },
      { email: email.toLowerCase() },
    ],
  });
  if (existing) return res.status(409).json({ message: "Username or email already in use" });

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ username, email, passwordHash });

  res.status(201).json({ token: signToken(user), user: { id: user._id, username: user.username, role: user.role, accountType: user.accountType } });
}

export async function me(req, res) {
  res.json({ user: req.user });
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

  res.json({ token: signToken(user), user: { id: user._id, username: user.username, role: user.role, accountType: user.accountType } });
}
