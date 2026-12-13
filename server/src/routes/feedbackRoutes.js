import { Router } from "express";
import { createFeedback, listAllFeedback } from "../controllers/feedbackController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();
const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);

router.post("/", requireAuth, wrap(createFeedback));
router.get("/admin", requireAuth, requireRole("admin"), wrap(listAllFeedback));

export default router;
