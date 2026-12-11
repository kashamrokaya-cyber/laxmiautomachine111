import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import PackageRequest from "@/models/PackageRequest";
import SiteSetting from "@/models/SiteSetting";
import { requireAdmin } from "@/lib/auth";

export async function PATCH(req, { params }) {
  try {
    const admin = await requireAdmin(req);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const { id } = await params;
    const { status, approvedWhatsApp } = await req.json();

    if (!["pending", "approved", "rejected"].includes(status)) {
      return NextResponse.json({ error: "Invalid status." }, { status: 400 });
    }

    let whatsapp = String(approvedWhatsApp ?? "").trim();
    if (status === "approved" && !whatsapp) {
      const settings = await SiteSetting.findOne();
      whatsapp = settings?.whatsappNumber || "9848109713";
    }

    const updated = await PackageRequest.findByIdAndUpdate(
      id,
      {
        status,
        approvedWhatsApp: status === "approved" ? whatsapp : "",
      },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 });
    }

    return NextResponse.json({ request: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update request" }, { status: 500 });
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

    const deleted = await PackageRequest.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Request deleted" });
  } catch {
    return NextResponse.json({ error: "Failed to delete request" }, { status: 500 });
  }
}
