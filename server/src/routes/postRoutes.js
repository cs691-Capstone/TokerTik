import { Router } from "express";
import { listPosts, getPost, createPost, updatePost, deletePost, votePost, listPostsForModeration, setPostRemoved, listCommunityActivity, listTopHashtags } from "../controllers/postController.js";
import { listCommentsForPost, createComment, voteComment, listCommentsForModeration, setCommentRemoved } from "../controllers/commentController.js";
import { requireAuth, optionalAuth, requireModerationAccess, requireAccountType } from "../middleware/auth.js";

const router = Router();
const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);

router.get("/", optionalAuth, wrap(listPosts));
router.get("/admin/all", requireAuth, requireModerationAccess, wrap(listPostsForModeration));
router.put("/admin/:id/remove", requireAuth, requireModerationAccess, wrap(setPostRemoved));
router.get("/admin/comments", requireAuth, requireModerationAccess, wrap(listCommentsForModeration));
router.put("/admin/comments/:id/remove", requireAuth, requireModerationAccess, wrap(setCommentRemoved));
router.get("/community-counts", wrap(listCommunityActivity));
router.get("/hashtags", optionalAuth, wrap(listTopHashtags));
router.get("/:id", optionalAuth, wrap(getPost));
router.post("/", requireAuth, requireAccountType("subscribed_user"), wrap(createPost));
router.put("/:id", requireAuth, requireAccountType("subscribed_user"), wrap(updatePost));
router.delete("/:id", requireAuth, requireAccountType("subscribed_user"), wrap(deletePost));
router.post("/:id/vote", requireAuth, wrap(votePost));

router.get("/:postId/comments", optionalAuth, wrap(listCommentsForPost));
router.post("/:postId/comments", requireAuth, wrap(createComment));
router.post("/:postId/comments/:id/vote", requireAuth, wrap(voteComment));

export default router;
