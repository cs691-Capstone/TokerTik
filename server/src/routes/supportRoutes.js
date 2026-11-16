import { Router } from "express";
import {
  createSupportRequest,
  listMySupportRequests,
  listAllSupportRequests,
  resolveSupportRequest,
} from "../controllers/supportController.js";
import { requireAuth, requireSupportAccess } from "../middleware/auth.js";

const router = Router();
const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);

router.post("/", requireAuth, wrap(createSupportRequest));
router.get("/mine", requireAuth, wrap(listMySupportRequests));
router.get("/admin", requireAuth, requireSupportAccess, wrap(listAllSupportRequests));
router.put("/admin/:id/resolve", requireAuth, requireSupportAccess, wrap(resolveSupportRequest));

export default router;
