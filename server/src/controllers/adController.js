import mongoose from "mongoose";
import Ad, { AD_THEMES, AD_PLACEMENTS, AD_STATUSES } from "../models/Ad.js";
import User from "../models/User.js";
import { isUploadedImagePath } from "../uploadPath.js";
import { notify } from "../notify.js";

const TEXT_LIMITS = { headline: 90, body: 240, ctaText: 30, sponsor: 60 };
const COMMUNITY_SLUGS = new Set(["general", "technology", "science", "education", "world", "business", "health", "arts-culture", "environment"]);
const COST_PER_IMPRESSION = 0.01;

function httpUrl(value, label, { required }) {
  if (value === undefined || value === null || value === "") {
    if (required) throw new Error(`${label} is required`);
    return "";
  }
  try {
    const parsed = new URL(value);
    if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("bad protocol");
    return parsed.href;
  } catch {
    throw new Error(`${label} must be a valid http or https URL`);
  }
}

function optionalDate(value, label) {
  if (value === undefined || value === null || value === "") return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw new Error(`${label} must be a valid date`);
  return date;
}

function oneOf(value, allowed, label) {
  if (!allowed.includes(value)) throw new Error(`${label} must be one of: ${allowed.join(", ")}`);
  return value;
}

function cleanAdInput(input, { partial }) {
  const out = {};
  const has = (key) => input[key] !== undefined;

  for (const [key, max] of Object.entries(TEXT_LIMITS)) {
    if (!has(key)) continue;
    const text = typeof input[key] === "string" ? input[key].trim() : "";
    if (text.length > max) throw new Error(`${key} must be ${max} characters or fewer`);
    out[key] = text;
  }
  if (has("ctaUrl") || !partial) out.ctaUrl = httpUrl(input.ctaUrl, "ctaUrl", { required: true });
  if (has("imageUrl")) {
    out.imageUrl = isUploadedImagePath(input.imageUrl)
      ? input.imageUrl
      : httpUrl(input.imageUrl, "imageUrl", { required: false });
  }
  if (has("theme")) out.theme = oneOf(input.theme, AD_THEMES, "theme");
  if (has("placement") || !partial) out.placement = oneOf(input.placement, AD_PLACEMENTS, "placement");
  if (has("status")) out.status = oneOf(input.status, AD_STATUSES, "status");
  if (has("startsAt")) out.startsAt = optionalDate(input.startsAt, "startsAt");
  if (has("endsAt")) out.endsAt = optionalDate(input.endsAt, "endsAt");
  if (has("targetTopics")) {
    if (!Array.isArray(input.targetTopics) || !input.targetTopics.every((t) => COMMUNITY_SLUGS.has(t))) {
      throw new Error("targetTopics must be a list of valid community slugs");
    }
    out.targetTopics = input.targetTopics;
  }
  if (has("budget")) {
    if (input.budget === null || input.budget === "") out.budget = null;
    else {
      const num = Number(input.budget);
      if (!Number.isFinite(num) || num <= 0) throw new Error("budget must be a positive number");
      out.budget = num;
    }
  }

  if (!partial) {
    if (!out.headline) throw new Error("headline is required");
    if (!out.sponsor) throw new Error("sponsor is required");
  } else {
    if (has("headline") && !out.headline) throw new Error("headline cannot be empty");
    if (has("sponsor") && !out.sponsor) throw new Error("sponsor cannot be empty");
  }
  return out;
}

function badRequest(res, err) {
  return res.status(400).json({ message: err.message });
}

export async function listActiveAds(req, res) {
  const { placement } = req.query;
  if (placement && !AD_PLACEMENTS.includes(placement)) {
    return res.status(400).json({ message: "Unknown placement" });
  }

  const now = new Date();
  const filter = {
    status: "active",
    $and: [
      { $or: [{ startsAt: null }, { startsAt: { $lte: now } }] },
      { $or: [{ endsAt: null }, { endsAt: { $gte: now } }] },
    ],
  };
  if (placement) filter.placement = placement;

  let ads = await Ad.find(filter).sort({ createdAt: -1 });

  const viewer = req.user ? await User.findById(req.user.id).select("preferredTopics") : null;
  const viewerTopics = viewer?.preferredTopics || [];
  ads = ads.filter((ad) => !ad.targetTopics.length || ad.targetTopics.some((t) => viewerTopics.includes(t)));

  if (ads.length) {
    await Promise.all(ads.map(async (ad) => {
      const update = { $inc: { impressions: 1 } };
      if (ad.budget != null) {
        update.$inc.spend = COST_PER_IMPRESSION;
        if (ad.spend + COST_PER_IMPRESSION >= ad.budget) {
          update.$set = { status: "paused" };
          await notify(ad.owner, "ad_paused", `Your ad "${ad.headline}" has used its full budget and has been paused.`);
        }
      }
      await Ad.updateOne({ _id: ad._id }, update);
    }));
  }

  res.json(ads.map((ad) => {
    const { impressions, clicks, startsAt, endsAt, status, owner, budget, spend, __v, ...rest } = ad.toObject();
    return rest;
  }));
}

export async function trackClick(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid ad" });
  await Ad.updateOne({ _id: req.params.id }, { $inc: { clicks: 1 } });
  res.json({ ok: true });
}

export async function listAllAds(req, res) {
  res.json(await Ad.find().sort({ createdAt: -1 }).populate("owner", "username"));
}

export async function listMyAds(req, res) {
  res.json(await Ad.find({ owner: req.user.id }).sort({ createdAt: -1 }));
}

export async function createMyAd(req, res) {
  let data;
  try {
    data = cleanAdInput(req.body, { partial: false });
  } catch (err) {
    return badRequest(res, err);
  }
  data.status = "pending";
  data.owner = req.user.id;
  res.status(201).json(await Ad.create(data));
}

export async function updateMyAd(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid ad" });
  let data;
  try {
    data = cleanAdInput(req.body, { partial: true });
  } catch (err) {
    return badRequest(res, err);
  }
  data.status = "pending";
  const ad = await Ad.findOneAndUpdate({ _id: req.params.id, owner: req.user.id }, data, { new: true });
  if (!ad) return res.status(404).json({ message: "Ad not found" });
  res.json(ad);
}

export async function deleteMyAd(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid ad" });
  const ad = await Ad.findOneAndDelete({ _id: req.params.id, owner: req.user.id });
  if (!ad) return res.status(404).json({ message: "Ad not found" });
  res.json({ ok: true });
}

export async function setMyAdPaused(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid ad" });
  const { paused } = req.body;
  if (typeof paused !== "boolean") return res.status(400).json({ message: "paused must be true or false" });

  const ad = await Ad.findOne({ _id: req.params.id, owner: req.user.id });
  if (!ad) return res.status(404).json({ message: "Ad not found" });
  if (!["active", "paused"].includes(ad.status)) {
    return res.status(400).json({ message: "Only live or paused ads can be paused or resumed" });
  }

  ad.status = paused ? "paused" : "active";
  await ad.save();
  res.json(ad);
}

export async function createAd(req, res) {
  let data;
  try {
    data = cleanAdInput(req.body, { partial: false });
  } catch (err) {
    return badRequest(res, err);
  }
  res.status(201).json(await Ad.create(data));
}

export async function updateAd(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid ad" });
  let data;
  try {
    data = cleanAdInput(req.body, { partial: true });
  } catch (err) {
    return badRequest(res, err);
  }
  const ad = await Ad.findByIdAndUpdate(req.params.id, data, { new: true });
  if (!ad) return res.status(404).json({ message: "Ad not found" });
  res.json(ad);
}

export async function deleteAd(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid ad" });
  const ad = await Ad.findByIdAndDelete(req.params.id);
  if (!ad) return res.status(404).json({ message: "Ad not found" });
  res.json({ ok: true });
}
