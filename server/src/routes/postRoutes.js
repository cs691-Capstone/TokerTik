import { Router } from "express";
import { listPosts, getPost, createPost, updatePost, deletePost, votePost, listPostsForModeration, setPostRemoved, listCommunityActivity } from "../controllers/postController.js";
import { listCommentsForPost, createComment, voteComment, listCommentsForModeration, setCommentRemoved } from "../controllers/commentController.js";
import { requireAuth, optionalAuth, requireModerationAccess, requireAccountType } from "../middleware/auth.js";

const router = Router();

router.get("/", optionalAuth, listPosts);
router.get("/admin/all", requireAuth, requireModerationAccess, listPostsForModeration);
router.put("/admin/:id/remove", requireAuth, requireModerationAccess, setPostRemoved);
router.get("/admin/comments", requireAuth, requireModerationAccess, listCommentsForModeration);
router.put("/admin/comments/:id/remove", requireAuth, requireModerationAccess, setCommentRemoved);
router.get("/community-counts", listCommunityActivity);
router.get("/:id", optionalAuth, getPost);
router.post("/", requireAuth, requireAccountType("subscribed_user"), createPost);
router.put("/:id", requireAuth, requireAccountType("subscribed_user"), updatePost);
router.delete("/:id", requireAuth, requireAccountType("subscribed_user"), deletePost);
router.post("/:id/vote", requireAuth, votePost);

router.get("/:postId/comments", optionalAuth, listCommentsForPost);
router.post("/:postId/comments", requireAuth, createComment);
router.post("/:postId/comments/:id/vote", requireAuth, voteComment);

export default router;
