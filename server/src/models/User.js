import mongoose from "mongoose";

export const ROLES = ["user", "moderator", "admin"];
export const ACCOUNT_TYPES = ["subscribed_user", "advertiser", "product_management", "marketing_advertising", "trust_safety_moderation", "customer_support"];

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ROLES, default: "user" },
    accountType: {
      type: String,
      enum: ACCOUNT_TYPES,
      default: "subscribed_user",
    },
    isPremium: { type: Boolean, default: false },
    premiumSince: { type: Date, default: null },
    suspended: { type: Boolean, default: false },
    suspendedReason: { type: String, default: "" },
    suspendedAt: { type: Date, default: null },
    warnings: [{
      reason: { type: String, default: "" },
      moderator: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
      createdAt: { type: Date, default: Date.now },
    }],
    companyName: { type: String, default: "", maxlength: 120 },
    companyWebsite: { type: String, default: "" },
    billingEmail: { type: String, default: "" },
    bio: { type: String, default: "", maxlength: 240 },
    displayName: { type: String, default: "", maxlength: 60 },
    savedPosts: [{ type: mongoose.Schema.Types.ObjectId, ref: "Post" }],
    joinedCommunities: [{ type: String }],
    defaultSort: { type: String, enum: ["trending", "latest", "week"], default: "trending" },
    preferredTopics: [{ type: String }],
    hiddenTopics: [{ type: String }],
    showComments: { type: Boolean, default: true },
    showVotes: { type: Boolean, default: false },
    profileVisible: { type: Boolean, default: true },
    notifyPostReplies: { type: Boolean, default: true },
    notifyCommentReplies: { type: Boolean, default: true },
    notifyReportDecisions: { type: Boolean, default: true },
    notifyContentRemovals: { type: Boolean, default: true },
    resetTokenHash: { type: String, default: null },
    resetTokenExpires: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
