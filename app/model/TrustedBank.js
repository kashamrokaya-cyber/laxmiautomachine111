import mongoose from "mongoose";

/** Stores banks and organizations that have worked with the business. */
const TrustedBankSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    imageUrl: { type: String, required: true, trim: true },
    imagePublicId: { type: String, default: "" }, // Used to delete/replace images on Cloudinary
    note: { type: String, default: "", trim: true }, // Optional short label like "Counting Machine AMC"
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.TrustedBank ||
  mongoose.model("TrustedBank", TrustedBankSchema);
