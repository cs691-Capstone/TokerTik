import mongoose from "mongoose";
import Appeal from "../models/Appeal.js";
import Post from "../models/Post.js";
import Comment from "../models/Comment.js";
import { notify } from "../notify.js";

const APPEAL_TARGET_MODELS = { Post, Comment };

export async function createAppeal(req, res) {
  const { targetType, targetId, reason } = req.body;
  if (!["Post", "Comment"].includes(targetType) || !mongoose.isValidObjectId(targetId)) {
    return res.status(400).json({ message: "targetType and targetId are required" });
  }
  if (typeof reason !== "string" || !reason.trim() || reason.trim().length > 1000) {
    return res.status(400).json({ message: "reason is required and must be 1000 characters or fewer" });
  }

  const Model = APPEAL_TARGET_MODELS[targetType];
  const content = await Model.findById(targetId);
  if (!content) return res.status(404).json({ message: "Content not found" });
  if (!content.isRemoved) return res.status(400).json({ message: "Only removed content can be appealed" });
  if (content.author.toString() !== req.user.id) return res.status(403).json({ message: "You can only appeal your own content" });

  if (await Appeal.exists({ targetId, status: "pending" })) {
    return res.status(409).json({ message: "An appeal for this is already pending" });
  }

  const appeal = await Appeal.create({
    requester: req.user.id,
    targetType,
    targetId,
    reason: reason.trim(),
  });
  res.status(201).json(appeal);
}

export async function listAllAppeals(req, res) {
  const appeals = await Appeal.find()
    .populate("requester", "username")
    .populate("targetId", "title body isRemoved")
    .sort({ status: 1, createdAt: 1 });
  res.json(appeals);
}

export async function resolveAppeal(req, res) {
  const { decision, resolutionNote } = req.body;
  if (!["approve", "deny"].includes(decision)) return res.status(400).json({ message: "decision must be approve or deny" });
  if (typeof resolutionNote !== "string" || !resolutionNote.trim() || resolutionNote.length > 1000) {
    return res.status(400).json({ message: "A decision reason of 1–1000 characters is required" });
  }

  const appeal = await Appeal.findById(req.params.id);
  if (!appeal) return res.status(404).json({ message: "Appeal not found" });
  if (appeal.status !== "pending") return res.status(409).json({ message: "This appeal has already been reviewed" });

  if (decision === "approve") {
    const Model = APPEAL_TARGET_MODELS[appeal.targetType];
    await Model.findByIdAndUpdate(appeal.targetId, { isRemoved: false });
    appeal.status = "approved";
  } else {
    appeal.status = "denied";
  }
  appeal.resolvedBy = req.user.id;
  appeal.resolutionNote = resolutionNote.trim();
  await appeal.save();

  await notify(
    appeal.requester,
    decision === "approve" ? "appeal_approved" : "appeal_denied",
    decision === "approve"
      ? `Your appeal was approved — your ${appeal.targetType.toLowerCase()} has been restored.`
      : `Your appeal was denied: ${appeal.resolutionNote}`
  );

  res.json(appeal);
}
