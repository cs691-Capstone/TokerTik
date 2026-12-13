import { Router } from "express";
import { createAppeal, listAllAppeals, resolveAppeal } from "../controllers/appealController.js";
import { requireAuth, requireModerationAccess } from "../middleware/auth.js";

const router = Router();
const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);

router.post("/", requireAuth, wrap(createAppeal));
router.get("/admin", requireAuth, requireModerationAccess, wrap(listAllAppeals));
router.put("/admin/:id/resolve", requireAuth, requireModerationAccess, wrap(resolveAppeal));

export default router;
