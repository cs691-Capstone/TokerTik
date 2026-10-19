import { Router } from "express";
import { createReport, listReports, resolveReport } from "../controllers/reportController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();
const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);

router.post("/", requireAuth, wrap(createReport));
router.get("/", requireAuth, requireRole("moderator", "admin"), wrap(listReports));
router.post("/:id/resolve", requireAuth, requireRole("moderator", "admin"), wrap(resolveReport));

export default router;
