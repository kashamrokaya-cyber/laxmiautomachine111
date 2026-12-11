import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Package from "@/models/Package";
import "@/models/Service";
import { requireAdmin, requireUser } from "@/lib/auth";

function normalizeFeatures(features) {
  if (!Array.isArray(features)) return [];
  return features.map((f) => String(f).trim()).filter(Boolean);
}

export async function GET(req) {
  try {
    const user = await requireUser(req);
    if (!user) {
      return NextResponse.json({ error: "Please log in to view packages." }, { status: 401 });
    }

    await dbConnect();
    const { searchParams } = req.nextUrl;
    const duration = searchParams.get("duration");
    const service = searchParams.get("service");

    const filter = user.role === "admin" ? {} : { isActive: true };
    if (duration && ["Day", "Monthly", "Annual"].includes(duration)) {
      filter.duration = duration;
    }
    if (service) {
      filter.service = service;
    }

    const packages = await Package.find(filter)
      .populate("service", "title category")
      .sort({ isPopular: -1, createdAt: -1 });

    return NextResponse.json({ packages });
  } catch {
    return NextResponse.json({ error: "Failed to fetch packages" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const admin = await requireAdmin(req);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const { name, duration, price, description, service, features, isPopular, isActive } =
      await req.json();

    if (!name?.trim() || !price?.trim()) {
      return NextResponse.json(
        { error: "Package name and price are required." },
        { status: 400 }
      );
    }

    const created = await Package.create({
      name: name.trim(),
      duration: ["Day", "Monthly", "Annual"].includes(duration) ? duration : "Monthly",
      price: price.trim(),
      description: description?.trim() || "",
      service: service || null,
      features: normalizeFeatures(features),
      isPopular: Boolean(isPopular),
      isActive: isActive === undefined ? true : Boolean(isActive),
    });

    const populated = await created.populate("service", "title category");
    return NextResponse.json({ package: populated }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create package" }, { status: 500 });
  }
}
