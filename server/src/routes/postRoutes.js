import { Router } from "express";
import { listPosts, getPost, createPost, updatePost, deletePost, votePost } from "../controllers/postController.js";
import { listCommentsForPost, createComment, voteComment } from "../controllers/commentController.js";
import { requireAuth, optionalAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", optionalAuth, listPosts);
router.get("/:id", optionalAuth, getPost);
router.post("/", requireAuth, createPost);
router.put("/:id", requireAuth, updatePost);
router.delete("/:id", requireAuth, deletePost);
router.post("/:id/vote", requireAuth, votePost);

router.get("/:postId/comments", optionalAuth, listCommentsForPost);
router.post("/:postId/comments", requireAuth, createComment);
router.post("/:postId/comments/:id/vote", requireAuth, voteComment);

export default router;
