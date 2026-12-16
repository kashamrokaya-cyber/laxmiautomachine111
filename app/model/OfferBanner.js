import mongoose from "mongoose";

const OfferBannerSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    badgeText: { type: String, default: "SPECIAL OFFER", trim: true },
    subtitle: { type: String, default: "", trim: true },
    offerPrice: { type: String, default: "", trim: true },
    originalPrice: { type: String, default: "", trim: true },
    highlights: { type: [String], default: [] },
    bgColor: { type: String, default: "#0f172a", trim: true },
    textColor: { type: String, default: "#ffffff", trim: true },
    bgImageUrl: { type: String, default: "", trim: true },
    bgImagePublicId: { type: String, default: "", trim: true },
    ctaText: { type: String, default: "Claim Offer on WhatsApp", trim: true },
    ctaLink: { type: String, default: "", trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.OfferBanner ||
  mongoose.model("OfferBanner", OfferBannerSchema);
