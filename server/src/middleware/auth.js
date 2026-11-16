import jwt from "jsonwebtoken";
import User from "../models/User.js";

export async function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Authentication required" });

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  try {
    const user = await User.findById(payload.id).select("suspended suspendedReason");
    if (!user) return res.status(401).json({ message: "Invalid or expired token" });
    if (user.suspended) return res.status(403).json({ message: `Your account has been suspended${user.suspendedReason ? `: ${user.suspendedReason}` : ""}` });
    req.user = payload;
    next();
  } catch (err) {
    next(err);
  }
}

export function optionalAuth(req, res, next) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) {
    req.user = null;
    return next();
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    req.user = null;
  }
  next();
}

export function requireRole(...roles) {
  return async (req, res, next) => {
    try {
      const user = req.user ? await User.findById(req.user.id).select("role") : null;
      if (!user || !roles.includes(user.role)) return res.status(403).json({ message: "Insufficient permissions" });
      req.user.role = user.role;
      next();
    } catch (err) { next(err); }
  };
}

export function requireAccountType(...types) {
  return async (req, res, next) => {
    try {
      const user = req.user ? await User.findById(req.user.id).select("accountType") : null;
      if (!user || !types.includes(user.accountType)) return res.status(403).json({ message: "Insufficient permissions" });
      req.user.accountType = user.accountType;
      next();
    } catch (err) { next(err); }
  };
}

export async function requireModerationAccess(req, res, next) {
  try {
    const user = req.user ? await User.findById(req.user.id).select("role accountType") : null;
    if (!user || !(["moderator", "admin"].includes(user.role) || user.accountType === "trust_safety_moderation")) {
      return res.status(403).json({ message: "Insufficient permissions" });
    }
    req.user.role = user.role;
    req.user.accountType = user.accountType;
    next();
  } catch (err) { next(err); }
}

export async function requireSupportAccess(req, res, next) {
  try {
    const user = req.user ? await User.findById(req.user.id).select("role accountType") : null;
    if (!user || !(user.role === "admin" || user.accountType === "customer_support")) {
      return res.status(403).json({ message: "Insufficient permissions" });
    }
    next();
  } catch (err) { next(err); }
}
