import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await context.params;
  const match = await prisma.aIMatch.findUnique({
    where: { id },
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
      questions: {
        orderBy: { orderIndex: "asc" },
        include: {
          answers: {
            orderBy: { createdAt: "desc" },
            include: { user: { select: { id: true, name: true } } },
          },
        },
      },
      recoveryRequest: true,
    },
  });

  if (!match) {
    return NextResponse.json({ error: "Match not found." }, { status: 404 });
  }

  const isParticipant =
    user.role === "ADMIN" ||
    match.lostItem.userId === user.id ||
    match.foundItem.userId === user.id;

  if (!isParticipant) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  // Never expose expectedHint to regular users
  const safeQuestions = match.questions.map((q) => ({
    id: q.id,
    matchId: q.matchId,
    questionText: q.questionText,
    orderIndex: q.orderIndex,
    isAiGenerated: q.isAiGenerated,
    expectedHint: user.role === "ADMIN" ? q.expectedHint : undefined,
    answers: q.answers,
  }));

  return NextResponse.json({
    match: {
      ...match,
      questions: safeQuestions,
      lostItem: {
        ...match.lostItem,
        identifyingFeatures:
          match.lostItem.userId === user.id || user.role === "ADMIN"
            ? match.lostItem.identifyingFeatures
            : "[Withheld for Verification]",
      },
      foundItem: {
        ...match.foundItem,
        privateCharacteristics:
          match.foundItem.userId === user.id || user.role === "ADMIN"
            ? match.foundItem.privateCharacteristics
            : "[Withheld for Verification]",
      },
    },
  });
}
