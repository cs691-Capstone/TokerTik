import { Router } from "express";
import {
  createSupportRequest,
  listMySupportRequests,
  listAllSupportRequests,
  respondToSupportRequest,
  resolveSupportRequest,
  reopenSupportRequest,
} from "../controllers/supportController.js";
import { requireAuth, requireSupportAccess } from "../middleware/auth.js";

const router = Router();
const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);

router.post("/", requireAuth, wrap(createSupportRequest));
router.get("/mine", requireAuth, wrap(listMySupportRequests));
router.get("/admin", requireAuth, requireSupportAccess, wrap(listAllSupportRequests));
router.put("/admin/:id/respond", requireAuth, requireSupportAccess, wrap(respondToSupportRequest));
router.put("/admin/:id/resolve", requireAuth, requireSupportAccess, wrap(resolveSupportRequest));
router.put("/mine/:id/reopen", requireAuth, wrap(reopenSupportRequest));

export default router;
