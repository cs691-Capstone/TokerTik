import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["user", "moderator", "admin"], default: "user" },
    accountType: {
      type: String,
      enum: ["subscribed_user", "advertiser", "product_management", "marketing_advertising", "trust_safety_moderation", "customer_support"],
      default: "subscribed_user",
    },
    isPremium: { type: Boolean, default: false },
    bio: { type: String, default: "", maxlength: 240 },
    displayName: { type: String, default: "", maxlength: 60 },
    savedPosts: [{ type: mongoose.Schema.Types.ObjectId, ref: "Post" }],
    showComments: { type: Boolean, default: true },
    showVotes: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
