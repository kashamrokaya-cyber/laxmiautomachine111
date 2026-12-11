import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Package from "@/models/Package";
import "@/models/Service";
import { requireAdmin } from "@/lib/auth";

export async function PUT(req, { params }) {
  try {
    const admin = await requireAdmin(req);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const { id } = await params;
    const { name, duration, price, description, service, features, isPopular, isActive } =
      await req.json();

    const updateData = {};
    if (name !== undefined) updateData.name = String(name).trim();
    if (duration !== undefined) updateData.duration = duration;
    if (price !== undefined) updateData.price = String(price).trim();
    if (description !== undefined) updateData.description = String(description).trim();
    if (service !== undefined) updateData.service = service || null;
    if (features !== undefined) {
      updateData.features = Array.isArray(features)
        ? features.map((f) => String(f).trim()).filter(Boolean)
        : [];
    }
    if (isPopular !== undefined) updateData.isPopular = Boolean(isPopular);
    if (isActive !== undefined) updateData.isActive = Boolean(isActive);

    const updated = await Package.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    }).populate("service", "title category");

    if (!updated) {
      return NextResponse.json({ error: "Package not found" }, { status: 404 });
    }

    return NextResponse.json({ package: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update package" }, { status: 500 });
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

    const deleted = await Package.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: "Package not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Package deleted" });
  } catch {
    return NextResponse.json({ error: "Failed to delete package" }, { status: 500 });
  }
}
