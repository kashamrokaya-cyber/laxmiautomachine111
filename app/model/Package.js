import mongoose from "mongoose";

const PackageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    duration: {
      type: String,
      enum: ["Day", "Monthly", "Annual"],
      default: "Monthly",
      required: true,
    },
    price: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    service: { type: mongoose.Schema.Types.ObjectId, ref: "Service", default: null },
    features: {
      type: [String],
      default: [],
    },
    isPopular: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.Package || mongoose.model("Package", PackageSchema);
