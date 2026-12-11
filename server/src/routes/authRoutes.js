import { Router } from "express";
import { register, login, me, forgotPassword, resetPassword } from "../controllers/authController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);

const AUTH_WINDOW_MS = 15 * 60 * 1000;
const AUTH_MAX_ATTEMPTS = 10;
const authAttempts = new Map();

function rateLimitAuth(req, res, next) {
  const now = Date.now();
  const key = req.ip + ":" + req.path;
  const current = authAttempts.get(key);

  if (!current || current.expiresAt <= now) {
    authAttempts.set(key, { count: 1, expiresAt: now + AUTH_WINDOW_MS });
    return next();
  }

  if (current.count >= AUTH_MAX_ATTEMPTS) {
    const retryAfterSeconds = Math.max(1, Math.ceil((current.expiresAt - now) / 1000));
    res.set("Retry-After", String(retryAfterSeconds));
    return res.status(429).json({ message: "Too many authentication attempts. Please try again later." });
  }

  current.count += 1;
  return next();
}

router.post("/register", rateLimitAuth, wrap(register));
router.post("/login", rateLimitAuth, wrap(login));
router.get("/me", requireAuth, wrap(me));
router.post("/forgot-password", wrap(forgotPassword));
router.post("/reset-password", wrap(resetPassword));

export default router;
