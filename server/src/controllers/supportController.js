import SupportRequest from "../models/SupportRequest.js";
import { notify } from "../notify.js";

export async function createSupportRequest(req, res) {
  const { subject, message } = req.body;
  if (typeof subject !== "string" || !subject.trim() || subject.trim().length > 120) {
    return res.status(400).json({ message: "subject is required and must be 120 characters or fewer" });
  }
  if (typeof message !== "string" || !message.trim() || message.trim().length > 2000) {
    return res.status(400).json({ message: "message is required and must be 2000 characters or fewer" });
  }

  const request = await SupportRequest.create({
    requester: req.user.id,
    subject: subject.trim(),
    message: message.trim(),
  });
  res.status(201).json(request);
}

export async function listMySupportRequests(req, res) {
  const requests = await SupportRequest.find({ requester: req.user.id }).sort({ createdAt: -1 });
  res.json(requests);
}

export async function listAllSupportRequests(req, res) {
  const requests = await SupportRequest.find()
    .populate("requester", "username")
    .sort({ status: 1, createdAt: 1 });
  res.json(requests);
}

export async function resolveSupportRequest(req, res) {
  const { response } = req.body;
  if (typeof response !== "string" || !response.trim()) {
    return res.status(400).json({ message: "response is required" });
  }

  const request = await SupportRequest.findById(req.params.id);
  if (!request) return res.status(404).json({ message: "Support request not found" });

  request.status = "resolved";
  request.response = response.trim();
  request.resolvedBy = req.user.id;
  await request.save();

  await notify(request.requester, "support_resolved", `Your support request was answered: ${request.response}`);
  res.json(request);
}
