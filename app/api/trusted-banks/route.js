import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import TrustedBank from "@/models/TrustedBank";
import { requireAdmin } from "@/lib/auth";

export async function GET(req) {
  try {
    await dbConnect();
    const showAll = req.nextUrl.searchParams.get("all") === "1";
    const admin = showAll ? await requireAdmin(req) : null;

    // Public visitors only see active banks; admin with ?all=1 sees hidden ones too
    const filter = admin ? {} : { isActive: true };
    const banks = await TrustedBank.find(filter).sort({ createdAt: -1 });
    return NextResponse.json({ banks });
  } catch {
    return NextResponse.json({ error: "Failed to fetch trusted banks" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const admin = await requireAdmin(req);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const { name, imageUrl, imagePublicId, note, isActive } = await req.json();

    if (!name?.trim() || !imageUrl?.trim()) {
      return NextResponse.json(
        { error: "Bank name and imageUrl are required." },
        { status: 400 }
      );
    }

    const bank = await TrustedBank.create({
      name: name.trim(),
      imageUrl: imageUrl.trim(),
      imagePublicId: imagePublicId || "",
      note: note?.trim() || "",
      isActive: isActive !== false,
    });

    return NextResponse.json({ bank }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create trusted bank" }, { status: 500 });
  }
}
