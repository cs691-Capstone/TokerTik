import { Router } from "express";
import { register, login, me, forgotPassword, resetPassword } from "../controllers/authController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);

router.post("/register", wrap(register));
router.post("/login", wrap(login));
router.get("/me", requireAuth, wrap(me));
router.post("/forgot-password", wrap(forgotPassword));
router.post("/reset-password", wrap(resetPassword));

export default router;
