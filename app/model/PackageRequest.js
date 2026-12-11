import mongoose from "mongoose";

const PackageRequestSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    package: { type: mongoose.Schema.Types.ObjectId, ref: "Package", required: true },
    userName: { type: String, required: true },
    userEmail: { type: String, required: true },
    userPhone: { type: String, default: "" },
    packageName: { type: String, required: true },
    packageDuration: { type: String, required: true },
    packagePrice: { type: String, required: true },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    approvedWhatsApp: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.models.PackageRequest ||
  mongoose.model("PackageRequest", PackageRequestSchema);
