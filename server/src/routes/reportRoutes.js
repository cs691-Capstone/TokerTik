import { Router } from "express";
import { createReport, listReports, resolveReport, getReportViolationHistory } from "../controllers/reportController.js";
import { requireAuth, requireModerationAccess } from "../middleware/auth.js";

const router = Router();
const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);

router.post("/", requireAuth, wrap(createReport));
router.get("/", requireAuth, requireModerationAccess, wrap(listReports));
router.get("/:id/violations", requireAuth, requireModerationAccess, wrap(getReportViolationHistory));
router.post("/:id/resolve", requireAuth, requireModerationAccess, wrap(resolveReport));

export default router;
