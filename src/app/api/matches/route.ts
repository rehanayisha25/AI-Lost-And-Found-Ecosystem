import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in to view AI matches." }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const scope = searchParams.get("scope");

  const where =
    user.role === "ADMIN" && scope === "all"
      ? {}
      : {
          OR: [
            { lostItem: { userId: user.id } },
            { foundItem: { userId: user.id } },
          ],
        };

  const matches = await prisma.aIMatch.findMany({
    where,
    include: {
      lostItem: {
        include: {
          location: true,
          images: true,
          user: { select: { id: true, name: true, city: true } },
        },
      },
      foundItem: {
        include: {
          location: true,
          images: true,
          user: { select: { id: true, name: true, city: true } },
        },
      },
      recoveryRequest: true,
      questions: {
        select: { id: true, questionText: true, orderIndex: true },
        orderBy: { orderIndex: "asc" },
      },
    },
    orderBy: { overallScore: "desc" },
  });

  // Strip private fields
  const sanitized = matches.map((m) => ({
    ...m,
    lostItem: {
      ...m.lostItem,
      identifyingFeatures:
        m.lostItem.userId === user.id || user.role === "ADMIN"
          ? m.lostItem.identifyingFeatures
          : "[Withheld]",
    },
    foundItem: {
      ...m.foundItem,
      privateCharacteristics:
        m.foundItem.userId === user.id || user.role === "ADMIN"
          ? m.foundItem.privateCharacteristics
          : "[Withheld]",
    },
  }));

  return NextResponse.json({ matches: sanitized });
}
