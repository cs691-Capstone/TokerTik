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

export async function respondToSupportRequest(req, res) {
  const { response } = req.body;
  if (typeof response !== "string" || !response.trim()) {
    return res.status(400).json({ message: "response is required" });
  }

  const request = await SupportRequest.findById(req.params.id);
  if (!request) return res.status(404).json({ message: "Support request not found" });

  request.response = response.trim();
  request.resolvedBy = req.user.id;
  await request.save();

  await notify(request.requester, "support_response", `A staff member responded to your support request: ${request.response}`);
  res.json(request);
}

export async function resolveSupportRequest(req, res) {
  const request = await SupportRequest.findById(req.params.id);
  if (!request) return res.status(404).json({ message: "Support request not found" });
  if (!request.response || !request.response.trim()) {
    return res.status(400).json({ message: "Send a response before marking this resolved" });
  }

  request.status = "resolved";
  request.resolvedBy = req.user.id;
  await request.save();

  await notify(request.requester, "support_resolved", `Your support request was resolved: ${request.response}`);
  res.json(request);
}

export async function reopenSupportRequest(req, res) {
  const request = await SupportRequest.findOne({ _id: req.params.id, requester: req.user.id });
  if (!request) return res.status(404).json({ message: "Support request not found" });
  if (request.status !== "resolved") {
    return res.status(400).json({ message: "Only resolved requests can be reopened" });
  }

  request.status = "open";
  await request.save();

  if (request.resolvedBy) {
    await notify(request.resolvedBy, "support_reopened", `${req.user.username} reopened a support request you resolved: "${request.subject}"`);
  }
  res.json(request);
}
