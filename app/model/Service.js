import mongoose from "mongoose";

const ServiceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ["Computer & Laptop", "Printer Repair & Service", "CCTV Installation", "Photocopy Machine", "Money Counting Machine", "Office Equipment","Wifi CCTV Camera"],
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