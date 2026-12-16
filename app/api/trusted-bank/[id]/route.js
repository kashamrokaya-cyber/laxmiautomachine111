import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import TrustedBank from "@/models/TrustedBank";
import cloudinary from "@/lib/cloudinary";
import { requireAdmin } from "@/lib/auth";

export async function PUT(req, { params }) {
  try {
    const admin = await requireAdmin(req);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const { id } = await params;
    const { name, imageUrl, imagePublicId, note, isActive } = await req.json();

    const existing = await TrustedBank.findById(id);
    if (!existing) {
      return NextResponse.json({ error: "Trusted bank not found" }, { status: 404 });
    }

    // Remove the previous Cloudinary image if replaced or switched to an external URL
    if (
      existing.imagePublicId &&
      imagePublicId !== undefined &&
      imagePublicId !== existing.imagePublicId
    ) {
      try {
        await cloudinary.uploader.destroy(existing.imagePublicId);
      } catch {
        // Don't block update if Cloudinary cleanup fails
      }
    }

    const updateData = {};
    if (name !== undefined) updateData.name = name.trim();
    if (imageUrl !== undefined) updateData.imageUrl = imageUrl.trim();
    if (imagePublicId !== undefined) updateData.imagePublicId = imagePublicId;
    if (note !== undefined) updateData.note = note.trim();
    if (isActive !== undefined) updateData.isActive = Boolean(isActive);

    const updated = await TrustedBank.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });
    return NextResponse.json({ bank: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update trusted bank" }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const admin = await requireAdmin(req);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const { id } = await params;

    const bank = await TrustedBank.findById(id);
    if (!bank) {
      return NextResponse.json({ error: "Trusted bank not found" }, { status: 404 });
    }

    if (bank.imagePublicId) {
      try {
        await cloudinary.uploader.destroy(bank.imagePublicId);
      } catch {
        // Don't block deletion if Cloudinary cleanup fails
      }
    }

    await TrustedBank.findByIdAndDelete(id);
    return NextResponse.json({ message: "Trusted bank deleted" });
  } catch {
    return NextResponse.json({ error: "Failed to delete trusted bank" }, { status: 500 });
  }
}
