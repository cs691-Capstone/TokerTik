import { Router } from "express";
import { listPosts, getPost, createPost, votePost } from "../controllers/postController.js";
import { listCommentsForPost, createComment } from "../controllers/commentController.js";
import { requireAuth, optionalAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", optionalAuth, listPosts);
router.get("/:id", optionalAuth, getPost);
router.post("/", requireAuth, createPost);
router.post("/:id/vote", requireAuth, votePost);

router.get("/:postId/comments", listCommentsForPost);
router.post("/:postId/comments", requireAuth, createComment);

export default router;
