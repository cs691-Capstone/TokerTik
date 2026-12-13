import mongoose from "mongoose";

const settings = mongoose.model("ModerationSettings", new mongoose.Schema({
  _id: String,
  threshold: { type: Number, min: 0, max: 1, required: true },
}));

const settingsId = "automated-reports";

export async function readModerationThreshold() {
  const saved = await settings.findById(settingsId).lean();
  return saved?.threshold ?? Number(process.env.CONTENT_MODERATION_THRESHOLD?.trim() || "0.8");
}

export async function saveModerationThreshold(threshold) {
  await settings.updateOne({ _id: settingsId }, { $set: { threshold } }, {
    upsert: true,
    runValidators: true,
  });
}
