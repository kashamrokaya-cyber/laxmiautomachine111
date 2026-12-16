import { NextResponse } from "next/server";
import dbConnect from "../../lib/dbConnect";
import SiteSetting from "../../model/SiteSetting";
import { requireAdmin } from "../../lib/auth";

export async function GET() {
  try {
    await dbConnect();
    let settings = await SiteSetting.findOne();
    if (!settings) {
      settings = await SiteSetting.create({});
    }
    return NextResponse.json({ settings });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const admin = await requireAdmin(req);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const { businessName, logoUrl, whatsappNumber, heroTitle, heroSubtitle, heroImageUrl, address } =
      await req.json();

    const updateData = {};
    if (businessName !== undefined) updateData.businessName = businessName;
    if (logoUrl !== undefined) updateData.logoUrl = logoUrl;
    if (whatsappNumber !== undefined) updateData.whatsappNumber = whatsappNumber;
    if (heroTitle !== undefined) updateData.heroTitle = heroTitle;
    if (heroSubtitle !== undefined) updateData.heroSubtitle = heroSubtitle;
    if (heroImageUrl !== undefined) updateData.heroImageUrl = heroImageUrl;
    if (address !== undefined) updateData.address = address;

    let settings = await SiteSetting.findOne();
    if (!settings) {
      settings = await SiteSetting.create(updateData);
    } else {
      settings = await SiteSetting.findByIdAndUpdate(settings._id, updateData, { new: true });
    }

    return NextResponse.json({ settings });
  } catch (error) {
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}