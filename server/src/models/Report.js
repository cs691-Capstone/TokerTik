import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
  {
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    targetType: { type: String, enum: ["Post", "Comment", "User"], required: true },
    targetId: { type: mongoose.Schema.Types.ObjectId, required: true, refPath: "targetType" },
    reason: { type: String, required: true },
    status: { type: String, enum: ["pending", "dismissed", "actioned"], default: "pending" },
    action: { type: String, enum: ["remove", "suspend", "warn", "dismiss"], default: null },
    resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    resolutionNote: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model("Report", reportSchema);
