import mongoose from "mongoose";

const SiteSettingSchema = new mongoose.Schema(
    {
        businessName: { type: String, default: "Business Name" },
        logoUrl: { type: String, default: "" },
        whatsappNumber: { type: String, default: "9848109713" }, // Country code + number, no '+' or spaces
        heroTitle: { type: String, default: "Expert Automobile Electronics, CCTV & Money Counting Machine Services" },
        heroSubtitle: { type: String, default: "Fast repairs, genuine parts, and professional installation. Message us directly on WhatsApp for instant pricing." },
        heroImageUrl: { type: String, default: "" },
        address: { type: String, default: "" },
    },
    { timestamps: true }
);

export default mongoose.models.SiteSetting || mongoose.model("SiteSetting", SiteSettingSchema);