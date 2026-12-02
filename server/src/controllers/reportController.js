import Report from "../models/Report.js";
import Post from "../models/Post.js";
import Comment from "../models/Comment.js";
import User from "../models/User.js";
import { notify } from "../notify.js";

const REPORT_TARGET_MODELS = { Post, Comment, User };

export async function createReport(req, res) {
  const { targetType, targetId, reason } = req.body;
  if (!["Post", "Comment", "User"].includes(targetType) || !targetId || !reason) {
    return res.status(400).json({ message: "targetType, targetId, and reason are required" });
  }
  if (typeof targetId !== "string" || !/^[a-f\d]{24}$/i.test(targetId)) {
    return res.status(404).json({ message: "Report target not found" });
  }

  const TargetModel = REPORT_TARGET_MODELS[targetType];
  const targetFilter = targetType === "User"
    ? { _id: targetId }
    : { _id: targetId, isRemoved: false };
  if (!await TargetModel.exists(targetFilter)) {
    return res.status(404).json({ message: "Report target not found" });
  }

  const report = await Report.create({ reporter: req.user.id, targetType, targetId, reason });
  res.status(201).json(report);
}

export async function listReports(req, res) {
  const { status = "pending" } = req.query;
  if (!["pending", "dismissed", "actioned", "all"].includes(status)) {
    return res.status(400).json({ message: "Invalid status filter" });
  }
  const reports = await Report.find(status === "all" ? {} : { status })
    .sort({ createdAt: 1 })
    .populate("reporter", "username")
    .populate("targetId", "title body username isRemoved")
    .populate("resolvedBy", "username");
  res.json(reports);
}

export async function resolveReport(req, res) {
  const { action, resolutionNote } = req.body;
  const report = await Report.findById(req.params.id);
  if (!report) return res.status(404).json({ message: "Report not found" });
  if (!["remove", "suspend", "warn", "dismiss"].includes(action)) return res.status(400).json({ message: "Choose remove, suspend, warn, or dismiss" });
  if (typeof resolutionNote !== "string" || !resolutionNote.trim() || resolutionNote.length > 1000) return res.status(400).json({ message: "A decision reason of 1–1000 characters is required" });
  if (report.status !== "pending") return res.status(409).json({ message: "This report has already been reviewed" });
  if (action === "remove" && report.targetType === "User") return res.status(400).json({ message: "Reported users can only be suspended, warned, or dismissed" });
  if (action === "suspend" && report.targetType !== "User") return res.status(400).json({ message: "Suspension only applies to reported users" });

  let target = null;
  let warnedUserId = null;
  if (action === "remove") {
    const Model = report.targetType === "Post" ? Post : Comment;
    target = await Model.findByIdAndUpdate(report.targetId, { isRemoved: true }, { new: true });
    report.status = "actioned";
  } else if (action === "suspend") {
    target = await User.findByIdAndUpdate(report.targetId, { suspended: true, suspendedReason: resolutionNote, suspendedAt: new Date() }, { new: true });
    if (!target) return res.status(404).json({ message: "Reported user not found" });
    report.status = "actioned";
  } else if (action === "warn") {
    warnedUserId = report.targetId;
    if (report.targetType !== "User") {
      const Model = report.targetType === "Post" ? Post : Comment;
      target = await Model.findById(report.targetId);
      if (!target) return res.status(404).json({ message: "Reported content not found" });
      warnedUserId = target.author;
    }
    await User.findByIdAndUpdate(warnedUserId, { $push: { warnings: { reason: resolutionNote, moderator: req.user.id } } });
    report.status = "actioned";
  } else {
    report.status = "dismissed";
  }

  report.action = action;
  report.resolvedBy = req.user.id;
  report.resolutionNote = resolutionNote;
  await report.save();

  const linkPostId = (action === "remove" || action === "warn") && target
    ? (report.targetType === "Post" ? target._id : target.post)
    : null;
  if (action === "remove" && target) {
    await notify(target.author, "content_removed", "Your " + report.targetType.toLowerCase() + " was removed by a moderator", linkPostId);
  } else if (action === "suspend" && target) {
    await notify(target._id, "security", "Your account was suspended by a moderator: " + resolutionNote);
  } else if (action === "warn" && warnedUserId) {
    await notify(warnedUserId, "warning", "You received a warning from a moderator: " + resolutionNote, linkPostId);
  }
  if (report.reporter) await notify(
    report.reporter,
    "report_resolved",
    action === "remove"
      ? "A report you submitted was actioned — the content was removed."
      : action === "suspend"
        ? "A report you submitted was actioned — the account was suspended."
        : action === "warn"
          ? "A report you submitted was actioned — the user was warned."
          : "A report you submitted was reviewed and dismissed.",
    linkPostId
  );

  res.json(report);
}

export async function getReportViolationHistory(req, res) {
  const report = await Report.findById(req.params.id);
  if (!report) return res.status(404).json({ message: "Report not found" });

  let userId = report.targetId;
  if (report.targetType !== "User") {
    const Model = report.targetType === "Post" ? Post : Comment;
    const content = await Model.findById(report.targetId).select("author");
    if (!content) return res.status(404).json({ message: "Reported content not found" });
    userId = content.author;
  }

  const user = await User.findById(userId)
    .select("username warnings suspended suspendedReason")
    .populate("warnings.moderator", "username");
  if (!user) return res.status(404).json({ message: "User not found" });

  res.json({
    username: user.username,
    warningCount: user.warnings.length,
    warnings: [...user.warnings].reverse().slice(0, 5),
    suspended: user.suspended,
    suspendedReason: user.suspendedReason,
  });
}
