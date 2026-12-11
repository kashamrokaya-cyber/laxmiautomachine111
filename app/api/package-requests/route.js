import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import PackageRequest from "@/models/PackageRequest";
import Package from "@/models/Package";
import User from "@/models/User";
import { requireUser } from "@/lib/auth";

export async function GET(req) {
  try {
    const authUser = await requireUser(req);
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const scope = req.nextUrl.searchParams.get("scope");
    if (authUser.role === "admin" && scope === "mine") {
      return NextResponse.json({ requests: [], userPhone: "", isAdmin: true });
    }

    const filter = authUser.role === "admin" ? {} : { user: authUser.userId };

    const [requests, dbUser] = await Promise.all([
      PackageRequest.find(filter).sort({ createdAt: -1 }),
      User.findById(authUser.userId).select("phone"),
    ]);

    return NextResponse.json({
      requests,
      userPhone: dbUser?.phone || "",
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch package requests" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const authUser = await requireUser(req);
    if (!authUser) {
      return NextResponse.json({ error: "Please log in to request a package." }, { status: 401 });
    }
    if (authUser.role === "admin") {
      return NextResponse.json(
        { error: "Admins cannot request approval from themselves." },
        { status: 403 }
      );
    }

    await dbConnect();
    const { packageId, phone } = await req.json();
    if (!packageId) {
      return NextResponse.json({ error: "Package ID is required." }, { status: 400 });
    }

    const [dbUser, pkg] = await Promise.all([
      User.findById(authUser.userId),
      Package.findById(packageId),
    ]);

    if (!dbUser || dbUser.isBlocked) {
      return NextResponse.json({ error: "Account not eligible." }, { status: 403 });
    }
    if (!pkg || !pkg.isActive) {
      return NextResponse.json({ error: "Package not found or unavailable." }, { status: 404 });
    }

    const contactPhone = String(phone ?? "").trim() || dbUser.phone || "";
    if (contactPhone && !dbUser.phone) {
      dbUser.phone = contactPhone;
      await dbUser.save();
    }

    const existingPending = await PackageRequest.findOne({
      user: dbUser._id,
      package: pkg._id,
      status: "pending",
    });

    if (existingPending) {
      if (contactPhone && existingPending.userPhone !== contactPhone) {
        existingPending.userPhone = contactPhone;
        await existingPending.save();
      }
      return NextResponse.json({ request: existingPending, message: "Request already pending." });
    }

    const created = await PackageRequest.create({
      user: dbUser._id,
      package: pkg._id,
      userName: dbUser.name,
      userEmail: dbUser.email,
      userPhone: contactPhone,
      packageName: pkg.name,
      packageDuration: pkg.duration,
      packagePrice: pkg.price,
      status: "pending",
    });

    return NextResponse.json({ request: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to submit package request" }, { status: 500 });
  }
}
