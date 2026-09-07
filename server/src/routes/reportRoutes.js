import { Router } from "express";
import { createReport, listReports, resolveReport } from "../controllers/reportController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.post("/", requireAuth, createReport);
router.get("/", requireAuth, requireRole("moderator", "admin"), listReports);
router.post("/:id/resolve", requireAuth, requireRole("moderator", "admin"), resolveReport);

export default router;
