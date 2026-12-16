import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import OfferBanner from "@/models/OfferBanner";
import cloudinary from "@/lib/cloudinary";
import { requireAdmin, requireUser } from "@/lib/auth";

function normalizeHighlights(list) {
  if (!Array.isArray(list)) return [];
  return list.map((item) => String(item).trim()).filter(Boolean);
}

async function cleanupCloudinaryImage(publicId) {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch {
    // Don't block offer updates if Cloudinary cleanup fails
  }
}

export async function GET(req) {
  try {
    const user = await requireUser(req);
    if (!user) {
      return NextResponse.json({ offer: null });
    }

    await dbConnect();
    const includeInactive = req.nextUrl.searchParams.get("all") === "1";

    if (includeInactive && user.role === "admin") {
      const offer = await OfferBanner.findOne().sort({ updatedAt: -1 });
      return NextResponse.json({ offer: offer || null });
    }

    const offer = await OfferBanner.findOne({ isActive: true }).sort({ updatedAt: -1 });
    return NextResponse.json({ offer: offer || null });
  } catch {
    return NextResponse.json({ error: "Failed to fetch offer banner" }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const admin = await requireAdmin(req);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const {
      title,
      badgeText,
      subtitle,
      offerPrice,
      originalPrice,
      highlights,
      bgColor,
      textColor,
      bgImageUrl,
      bgImagePublicId,
      ctaText,
      ctaLink,
      isActive,
    } = await req.json();

    if (!title?.trim()) {
      return NextResponse.json({ error: "Offer title is required." }, { status: 400 });
    }

    const payload = {
      title: title.trim(),
      badgeText: badgeText !== undefined ? String(badgeText).trim() : "SPECIAL OFFER",
      subtitle: subtitle !== undefined ? String(subtitle).trim() : "",
      offerPrice: offerPrice !== undefined ? String(offerPrice).trim() : "",
      originalPrice: originalPrice !== undefined ? String(originalPrice).trim() : "",
      highlights: normalizeHighlights(highlights),
      bgColor: bgColor?.trim() || "#0f172a",
      textColor: textColor?.trim() || "#ffffff",
      bgImageUrl: bgImageUrl !== undefined ? String(bgImageUrl).trim() : "",
      bgImagePublicId: bgImagePublicId !== undefined ? String(bgImagePublicId).trim() : "",
      ctaText: ctaText?.trim() || "Claim Offer on WhatsApp",
      ctaLink: ctaLink !== undefined ? String(ctaLink).trim() : "",
      isActive: isActive === undefined ? true : Boolean(isActive),
    };

    const existing = await OfferBanner.findOne().sort({ updatedAt: -1 });
    if (!existing) {
      const created = await OfferBanner.create(payload);
      return NextResponse.json({ offer: created }, { status: 201 });
    }

    if (existing.bgImagePublicId && payload.bgImagePublicId !== existing.bgImagePublicId) {
      await cleanupCloudinaryImage(existing.bgImagePublicId);
    }

    const updated = await OfferBanner.findByIdAndUpdate(existing._id, payload, {
      new: true,
      runValidators: true,
    });
    return NextResponse.json({ offer: updated });
  } catch {
    return NextResponse.json({ error: "Failed to save offer banner" }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const admin = await requireAdmin(req);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const existing = await OfferBanner.findOne().sort({ updatedAt: -1 });
    if (!existing) {
      return NextResponse.json({ message: "No offer banner to delete" });
    }

    await cleanupCloudinaryImage(existing.bgImagePublicId);
    await OfferBanner.findByIdAndDelete(existing._id);
    return NextResponse.json({ message: "Offer banner deleted" });
  } catch {
    return NextResponse.json({ error: "Failed to delete offer banner" }, { status: 500 });
  }
}
