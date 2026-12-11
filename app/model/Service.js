import mongoose from "mongoose";

const ServiceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ["Automobile Electronics", "Money Counting Machine", "CCTV Installation", "Other"],
      default: "Other",
    },
    description: { type: String, required: true },
    imageUrl: { type: String, required: true },
    imagePublicId: { type: String, default: "" }, // Used to delete/replace images on Cloudinary
    priceNote: { type: String, default: "Ask on WhatsApp" }, // Optional label like "Starting Rs. 1500" or "Ask on WhatsApp"
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.models.Service || mongoose.model("Service", ServiceSchema);