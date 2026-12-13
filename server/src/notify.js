import User from "./models/User.js";
import Notification from "./models/Notification.js";

const PREF_FIELD = {
  post_reply: "notifyPostReplies",
  comment_reply: "notifyCommentReplies",
  report_resolved: "notifyReportDecisions",
  content_removed: "notifyContentRemovals",
  security: null,
};

export async function notify(userId, type, message, postId = null) {
  if (!userId) return;
  const prefField = PREF_FIELD[type];
  if (prefField) {
    const user = await User.findById(userId).select(prefField);
    if (!user || user[prefField] === false) return;
  }
  await Notification.create({ user: userId, type, message, postId });
}
