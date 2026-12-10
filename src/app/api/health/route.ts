import { NextResponse } from "next/server";
import { getGoogleServicesStatus } from "@/lib/google-services";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [lostCount, foundCount, recoveredCount, matchCount] = await Promise.all([
      prisma.lostItem.count(),
      prisma.foundItem.count(),
      prisma.recoveryRequest.count({ where: { status: "RECOVERED" } }),
      prisma.aIMatch.count(),
    ]);

    return NextResponse.json({
      status: "ok",
      timezone: "Asia/Kolkata",
      stats: { lostCount, foundCount, recoveredCount, matchCount },
      googleServices: getGoogleServicesStatus(),
    });
  } catch (error) {
    console.error("Health check error:", error);
    return NextResponse.json({ status: "error" }, { status: 500 });
  }
}
