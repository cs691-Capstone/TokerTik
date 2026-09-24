import { Router } from "express";
import {
  listActiveAds,
  trackClick,
  listAllAds,
  createAd,
  updateAd,
  deleteAd,
} from "../controllers/adController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();
const adminOnly = [requireAuth, requireRole("admin")];

router.get("/", listActiveAds);
router.post("/:id/click", trackClick);

router.get("/admin", adminOnly, listAllAds);
router.post("/admin", adminOnly, createAd);
router.put("/admin/:id", adminOnly, updateAd);
router.delete("/admin/:id", adminOnly, deleteAd);

export default router;
