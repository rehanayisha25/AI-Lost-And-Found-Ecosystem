import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { geocodeIndianLocation } from "@/lib/google-services";
import { runMultiAgentMatchingPipeline } from "@/lib/ai/orchestrator";

const createFoundSchema = z.object({
  title: z.string().min(3).max(120),
  category: z.string().min(2),
  description: z.string().min(10).max(2000),
  brand: z.string().max(80).optional(),
  colour: z.string().max(40).optional(),
  visibleCharacteristics: z.string().min(3).max(1000),
  privateCharacteristics: z.string().min(5, "Withheld details help verify the true owner").max(1000),
  contactPreference: z.enum(["IN_APP_ONLY", "VERIFIED_HANDOVER"]).optional(),
  foundDate: z.string(),
  approximateTime: z.string().max(40).optional(),
  state: z.string().min(2),
  city: z.string().min(2),
  district: z.string().optional(),
  pincode: z.string().regex(/^\d{6}$/, "Valid 6-digit Indian PIN code is required"),
  addressHint: z.string().min(2).max(200),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  imageUrls: z.array(z.string()).optional(),
});

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  const category = searchParams.get("category")?.trim();
  const city = searchParams.get("city")?.trim();
  const state = searchParams.get("state")?.trim();
  const pincode = searchParams.get("pincode")?.trim();
  const mine = searchParams.get("mine") === "true";
  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || 12)));

  let userIdFilter: string | undefined;
  if (mine) {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    userIdFilter = user.id;
  }

  const where: Record<string, unknown> = {};
  if (userIdFilter) where.userId = userIdFilter;
  if (category && category !== "All") where.category = category;
  if (q) {
    where.OR = [
      { title: { contains: q } },
      { description: { contains: q } },
      { brand: { contains: q } },
      { colour: { contains: q } },
    ];
  }
  if (city || state || pincode) {
    where.location = {
      ...(city && city !== "All" ? { city: { contains: city } } : {}),
      ...(state && state !== "All" ? { state: { contains: state } } : {}),
      ...(pincode ? { pincode } : {}),
    };
  }

  const [items, total] = await Promise.all([
    prisma.foundItem.findMany({
      where,
      include: {
        location: true,
        images: true,
        user: { select: { id: true, name: true, city: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.foundItem.count({ where }),
  ]);

  const currentUser = await getCurrentUser();
  const sanitized = items.map((item) => ({
    ...item,
    privateCharacteristics:
      currentUser && (currentUser.id === item.userId || currentUser.role === "ADMIN")
        ? item.privateCharacteristics
        : "[Withheld for Ownership Verification]",
  }));

  return NextResponse.json({
    items: sanitized,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in to report a found item." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = createFoundSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid report data" }, { status: 400 });
    }

    const d = parsed.data;
    const coords =
      typeof d.latitude === "number" && typeof d.longitude === "number"
        ? { latitude: d.latitude, longitude: d.longitude }
        : await geocodeIndianLocation({
            city: d.city,
            state: d.state,
            pincode: d.pincode,
            addressHint: d.addressHint,
          });

    const location = await prisma.location.create({
      data: {
        state: d.state,
        city: d.city,
        district: d.district || d.city,
        pincode: d.pincode,
        addressHint: d.addressHint,
        latitude: coords.latitude,
        longitude: coords.longitude,
      },
    });

    const urls = d.imageUrls && d.imageUrls.length > 0 ? d.imageUrls : ["/demo/black-backpack.svg"];

    const foundItem = await prisma.foundItem.create({
      data: {
        userId: user.id,
        locationId: location.id,
        title: d.title.trim(),
        category: d.category,
        description: d.description.trim(),
        brand: d.brand?.trim() || null,
        colour: d.colour?.trim() || null,
        visibleCharacteristics: d.visibleCharacteristics.trim(),
        privateCharacteristics: d.privateCharacteristics.trim(),
        contactPreference: d.contactPreference || "IN_APP_ONLY",
        foundDate: new Date(d.foundDate),
        approximateTime: d.approximateTime?.trim() || null,
        status: "SUBMITTED",
        images: {
          create: urls.map((url, idx) => ({
            url,
            altText: d.title.trim(),
            isPrimary: idx === 0,
          })),
        },
      },
      include: { location: true, images: true },
    });

    await prisma.activityLog.create({
      data: {
        userId: user.id,
        action: "FOUND_ITEM_REPORTED",
        entityType: "FoundItem",
        entityId: foundItem.id,
      },
    });

    const aiResult = await runMultiAgentMatchingPipeline({
      triggerType: "FOUND",
      itemId: foundItem.id,
    });

    return NextResponse.json(
      {
        item: foundItem,
        aiOrchestration: aiResult,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create found item error:", error);
    return NextResponse.json({ error: "Failed to submit found item report." }, { status: 500 });
  }
}
