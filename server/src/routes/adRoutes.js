import { Router } from "express";
import {
  listActiveAds,
  trackClick,
  listAllAds,
  createAd,
  updateAd,
  deleteAd,
  listMyAds,
  createMyAd,
  updateMyAd,
  deleteMyAd,
  setMyAdPaused,
} from "../controllers/adController.js";
import { requireAuth, requireRole, requireAccountType, optionalAuth } from "../middleware/auth.js";

const router = Router();
const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);
const adminOnly = [requireAuth, requireRole("admin")];
const advertiserOnly = [requireAuth, requireAccountType("advertiser")];

router.get("/", optionalAuth, wrap(listActiveAds));
router.post("/:id/click", trackClick);

router.get("/admin", adminOnly, listAllAds);
router.post("/admin", adminOnly, createAd);
router.put("/admin/:id", adminOnly, updateAd);
router.delete("/admin/:id", adminOnly, deleteAd);

router.get("/mine", advertiserOnly, listMyAds);
router.post("/mine", advertiserOnly, createMyAd);
router.put("/mine/:id", advertiserOnly, updateMyAd);
router.put("/mine/:id/pause", advertiserOnly, setMyAdPaused);
router.delete("/mine/:id", advertiserOnly, deleteMyAd);

export default router;
