import Report from "./models/Report.js";
import { readModerationThreshold } from "./moderationSettings.js";

export async function queueAutomatedReport(post) {
  const endpoint = process.env.CONTENT_MODERATION_URL;
  if (!endpoint) return;

  const threshold = await readModerationThreshold();
  if (!Number.isFinite(threshold) || threshold < 0 || threshold > 1) {
    throw new Error("Invalid content moderation threshold");
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    redirect: "error",
    signal: AbortSignal.timeout(3000),
    body: JSON.stringify({
      title: post.title,
      body: post.body,
      media: post.imageUrl ? { path: post.imageUrl, type: post.mediaType } : null,
    }),
  });
  if (!response.ok) throw new Error("Content moderation service rejected the request");

  const { score } = await response.json();
  if (!Number.isFinite(score) || score < 0 || score > 1) {
    throw new Error("Invalid content moderation score");
  }
  if (score <= threshold) return;

  await Report.create({
    source: "automated",
    targetType: "Post",
    targetId: post._id,
    reason: "Automated content moderation",
  });
}
