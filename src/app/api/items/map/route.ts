import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calculateDistanceKm } from "@/lib/india-data";

export interface MapMarkerItem {
  id: string;
  markerType: "LOST" | "FOUND" | "MATCH" | "RECOVERED";
  title: string;
  category: string;
  city: string;
  state: string;
  pincode: string;
  addressHint: string;
  latitude: number;
  longitude: number;
  reportDate: string;
  status: string;
  imageUrl: string;
  matchId?: string;
  matchScore?: number;
  distanceKm?: number;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const city = searchParams.get("city")?.trim();
  const pincode = searchParams.get("pincode")?.trim();
  const category = searchParams.get("category")?.trim();
  const typeFilter = searchParams.get("type")?.trim(); // ALL | LOST | FOUND | MATCH | RECOVERED
  const refLat = searchParams.get("lat") ? Number(searchParams.get("lat")) : null;
  const refLng = searchParams.get("lng") ? Number(searchParams.get("lng")) : null;

  const locationWhere = {
    ...(city && city !== "All" ? { city: { contains: city } } : {}),
    ...(pincode ? { pincode } : {}),
  };

  const [lostItems, foundItems, matches] = await Promise.all([
    prisma.lostItem.findMany({
      where: {
        ...(category && category !== "All" ? { category } : {}),
        ...(Object.keys(locationWhere).length > 0 ? { location: locationWhere } : {}),
      },
      include: { location: true, images: true },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.foundItem.findMany({
      where: {
        ...(category && category !== "All" ? { category } : {}),
        ...(Object.keys(locationWhere).length > 0 ? { location: locationWhere } : {}),
      },
      include: { location: true, images: true },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.aIMatch.findMany({
      where: { status: { in: ["DETECTED", "NOTIFIED", "VERIFICATION_REQUESTED"] } },
      include: {
        lostItem: { include: { location: true, images: true } },
        foundItem: { include: { location: true, images: true } },
      },
      orderBy: { overallScore: "desc" },
      take: 50,
    }),
  ]);

  const markers: MapMarkerItem[] = [];

  for (const item of lostItems) {
    const isRecovered = item.status === "RECOVERED" || item.status === "CLOSED";
    const markerType = isRecovered ? "RECOVERED" : "LOST";
    markers.push({
      id: item.id,
      markerType,
      title: item.title,
      category: item.category,
      city: item.location.city,
      state: item.location.state,
      pincode: item.location.pincode,
      addressHint: item.location.addressHint,
      latitude: item.location.latitude,
      longitude: item.location.longitude,
      reportDate: item.lostDate.toISOString(),
      status: item.status,
      imageUrl: item.images[0]?.url || "/demo/black-backpack.svg",
      distanceKm:
        refLat !== null && refLng !== null
          ? calculateDistanceKm(refLat, refLng, item.location.latitude, item.location.longitude)
          : undefined,
    });
  }

  for (const item of foundItems) {
    const isRecovered = item.status === "RECOVERED" || item.status === "CLOSED";
    if (isRecovered) continue; // Avoid duplicate blue markers for same recovered pair
    markers.push({
      id: item.id,
      markerType: "FOUND",
      title: item.title,
      category: item.category,
      city: item.location.city,
      state: item.location.state,
      pincode: item.location.pincode,
      addressHint: item.location.addressHint,
      latitude: item.location.latitude,
      longitude: item.location.longitude,
      reportDate: item.foundDate.toISOString(),
      status: item.status,
      imageUrl: item.images[0]?.url || "/demo/black-backpack.svg",
      distanceKm:
        refLat !== null && refLng !== null
          ? calculateDistanceKm(refLat, refLng, item.location.latitude, item.location.longitude)
          : undefined,
    });
  }

  for (const m of matches) {
    const loc = m.lostItem.location;
    if (city && city !== "All" && !loc.city.toLowerCase().includes(city.toLowerCase())) continue;
    if (pincode && loc.pincode !== pincode) continue;
    if (category && category !== "All" && m.lostItem.category !== category) continue;

    markers.push({
      id: `match-${m.id}`,
      markerType: "MATCH",
      title: `AI Match: ${m.lostItem.title}`,
      category: m.lostItem.category,
      city: loc.city,
      state: loc.state,
      pincode: loc.pincode,
      addressHint: `${loc.addressHint} ↔ ${m.foundItem.location.addressHint}`,
      latitude: (loc.latitude + m.foundItem.location.latitude) / 2,
      longitude: (loc.longitude + m.foundItem.location.longitude) / 2,
      reportDate: m.createdAt.toISOString(),
      status: `${m.overallScore}% Confidence`,
      imageUrl: m.lostItem.images[0]?.url || "/demo/black-backpack.svg",
      matchId: m.id,
      matchScore: m.overallScore,
      distanceKm:
        refLat !== null && refLng !== null
          ? calculateDistanceKm(refLat, refLng, loc.latitude, loc.longitude)
          : undefined,
    });
  }

  const filtered =
    typeFilter && typeFilter !== "ALL"
      ? markers.filter((m) => m.markerType === typeFilter)
      : markers;

  return NextResponse.json({ markers: filtered });
}
