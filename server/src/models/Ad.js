import mongoose from "mongoose";

export const AD_THEMES = ["sand", "forest", "ink", "mint"];
export const AD_PLACEMENTS = ["sidebar", "feed"];
export const AD_STATUSES = ["active", "paused", "pending", "rejected"];

const adSchema = new mongoose.Schema(
  {
    headline: { type: String, required: true, trim: true, maxlength: 90 },
    body: { type: String, trim: true, maxlength: 240, default: "" },
    ctaText: { type: String, trim: true, maxlength: 30, default: "Learn more" },
    ctaUrl: { type: String, required: true, trim: true },
    sponsor: { type: String, required: true, trim: true, maxlength: 60 },
    imageUrl: { type: String, trim: true, default: "" },
    theme: { type: String, enum: AD_THEMES, default: "sand" },
    placement: { type: String, enum: AD_PLACEMENTS, required: true },
    status: { type: String, enum: AD_STATUSES, default: "active" },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    startsAt: { type: Date, default: null },
    endsAt: { type: Date, default: null },
    targetTopics: [{ type: String }],
    budget: { type: Number, default: null },
    spend: { type: Number, default: 0 },
    impressions: { type: Number, default: 0 },
    clicks: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("Ad", adSchema);
