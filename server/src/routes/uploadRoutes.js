import { Router } from "express";
import { uploadImage, uploadVideo } from "../controllers/uploadController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.post("/", requireAuth, uploadImage);
router.post("/video", requireAuth, uploadVideo);

export default router;
