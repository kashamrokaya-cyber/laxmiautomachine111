import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Service from "@/models/Service";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  try {
    await dbConnect();
    const services = await Service.find().sort({ isFeatured: -1, createdAt: -1 });
    return NextResponse.json({ services });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch services" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const admin = await requireAdmin(req);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const body = await req.json();
    const { title, category, description, imageUrl, imagePublicId, priceNote, isFeatured } = body;

    if (!title || !description || !imageUrl) {
      return NextResponse.json(
        { error: "Title, description, and imageUrl are required." },
        { status: 400 }
      );
    }

    const service = await Service.create({
      title: title.trim(),
      category: category || "Other",
      description: description.trim(),
      imageUrl: imageUrl.trim(),
      imagePublicId: imagePublicId || "",
      priceNote: priceNote || "Ask on WhatsApp",
      isFeatured: Boolean(isFeatured),
    });

    return NextResponse.json({ service }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create service" }, { status: 500 });
  }
}
