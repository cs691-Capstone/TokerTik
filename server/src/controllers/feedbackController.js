import Feedback from "../models/Feedback.js";

const CATEGORIES = ["bug", "idea", "other"];

export async function createFeedback(req, res) {
  const { category, message } = req.body;
  if (category !== undefined && !CATEGORIES.includes(category)) {
    return res.status(400).json({ message: "category must be one of: " + CATEGORIES.join(", ") });
  }
  if (typeof message !== "string" || !message.trim() || message.trim().length > 2000) {
    return res.status(400).json({ message: "message is required and must be 2000 characters or fewer" });
  }

  const feedback = await Feedback.create({
    submittedBy: req.user.id,
    category: category || "other",
    message: message.trim(),
  });
  res.status(201).json(feedback);
}

export async function listAllFeedback(req, res) {
  const feedback = await Feedback.find().populate("submittedBy", "username").sort({ createdAt: -1 });
  res.json(feedback);
}
