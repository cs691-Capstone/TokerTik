import Report from "../models/Report.js";
import Post from "../models/Post.js";
import Comment from "../models/Comment.js";

export async function createReport(req, res) {
  const { targetType, targetId, reason } = req.body;
  if (!["Post", "Comment", "User"].includes(targetType) || !targetId || !reason) {
    return res.status(400).json({ message: "targetType, targetId, and reason are required" });
  }

  const report = await Report.create({ reporter: req.user.id, targetType, targetId, reason });
  res.status(201).json(report);
}

export async function listReports(req, res) {
  const { status = "pending" } = req.query;
  const reports = await Report.find({ status }).sort({ createdAt: 1 }).populate("reporter", "username");
  res.json(reports);
}

export async function resolveReport(req, res) {
  const { action, resolutionNote } = req.body;
  const report = await Report.findById(req.params.id);
  if (!report) return res.status(404).json({ message: "Report not found" });

  if (action === "remove") {
    const Model = report.targetType === "Post" ? Post : report.targetType === "Comment" ? Comment : null;
    if (Model) await Model.findByIdAndUpdate(report.targetId, { isRemoved: true });
    report.status = "actioned";
  } else {
    report.status = "dismissed";
  }

  report.resolvedBy = req.user.id;
  report.resolutionNote = resolutionNote;
  await report.save();
  res.json(report);
}
