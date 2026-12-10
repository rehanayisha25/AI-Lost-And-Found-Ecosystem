import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { computeTokenSimilarity, tokenizeText } from "@/lib/ai/matching-engine";

const submitAnswersSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.string(),
        answerText: z.string().min(2, "Please provide a meaningful answer").max(500),
      })
    )
    .min(1),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ matchId: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { matchId } = await context.params;
  const match = await prisma.aIMatch.findUnique({
    where: { id: matchId },
    include: {
      lostItem: { include: { location: true } },
      foundItem: { include: { location: true } },
      questions: { orderBy: { orderIndex: "asc" } },
      recoveryRequest: true,
    },
  });

  if (!match) {
    return NextResponse.json({ error: "Match not found" }, { status: 404 });
  }

  if (match.lostItem.userId !== user.id && user.role !== "ADMIN") {
    return NextResponse.json(
      { error: "Only the reporting owner can submit ownership verification answers." },
      { status: 403 }
    );
  }

  const body = await req.json();
  const parsed = submitAnswersSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid answers" }, { status: 400 });
  }

  let consistentCount = 0;
  const evaluatedResults = [];

  for (const ans of parsed.data.answers) {
    const question = match.questions.find((q) => q.id === ans.questionId);
    if (!question) continue;

    const expectedTokens = tokenizeText(question.expectedHint);
    const answerTokens = tokenizeText(ans.answerText);
    const similarity = computeTokenSimilarity(expectedTokens, answerTokens);

    // Also check direct substring match for key nouns (e.g., "isro", "metro", "hitec")
    const directHit = expectedTokens.some((t) =>
      ans.answerText.toLowerCase().includes(t)
    );
    const isConsistent = similarity >= 25 || directHit;
    if (isConsistent) consistentCount++;

    const evaluatorNotes = isConsistent
      ? `Consistent with private report details (${similarity}% token overlap).`
      : `Flagged: Answer did not clearly match withheld details (${similarity}% overlap). Requires admin/finder review.`;

    const saved = await prisma.verificationAnswer.create({
      data: {
        questionId: question.id,
        userId: user.id,
        answerText: ans.answerText.trim(),
        isConsistent,
        evaluatorNotes,
        adminReviewed: false,
        adminDecision: isConsistent ? "APPROVED" : "PENDING",
      },
    });
    evaluatedResults.push(saved);
  }

  const allConsistent =
    evaluatedResults.length > 0 && consistentCount >= Math.ceil(match.questions.length * 0.66);

  const newMatchStatus = allConsistent ? "VERIFIED" : "VERIFICATION_REQUESTED";
  await prisma.aIMatch.update({
    where: { id: match.id },
    data: { status: newMatchStatus },
  });

  if (match.recoveryRequest) {
    let timeline = [];
    try {
      timeline = JSON.parse(match.recoveryRequest.timelineJson);
    } catch {
      timeline = [];
    }

    const nowIso = new Date().toISOString();
    const updatedTimeline = timeline.map((step: { step: string; completed: boolean; timestamp: string | null }) => {
      if (step.step === "Verification Pending") {
        return { ...step, completed: true, timestamp: nowIso };
      }
      if (allConsistent && step.step === "Ownership Verified") {
        return { ...step, completed: true, timestamp: nowIso };
      }
      return step;
    });

    await prisma.recoveryRequest.update({
      where: { id: match.recoveryRequest.id },
      data: {
        status: allConsistent ? "OWNERSHIP_VERIFIED" : "VERIFICATION_PENDING",
        timelineJson: JSON.stringify(updatedTimeline),
      },
    });
  }

  if (allConsistent) {
    await prisma.lostItem.update({
      where: { id: match.lostItemId },
      data: { status: "OWNERSHIP_VERIFIED" },
    });
    await prisma.foundItem.update({
      where: { id: match.foundItemId },
      data: { status: "OWNERSHIP_VERIFIED" },
    });
  }

  // Notify finder & owner
  await prisma.notification.createMany({
    data: [
      {
        userId: match.foundItem.userId,
        matchId: match.id,
        recoveryId: match.recoveryRequest?.id,
        type: "VERIFICATION_REQUEST",
        title: allConsistent
          ? "Ownership Verified — Ready to Coordinate Handover"
          : "Verification Submitted — Pending Review",
        message: allConsistent
          ? `${user.name} passed the AI ownership verification for ${match.foundItem.title}. You can now schedule a safe public meetup.`
          : `${user.name} submitted verification answers for ${match.foundItem.title}. Some answers were flagged for review.`,
      },
      {
        userId: user.id,
        matchId: match.id,
        recoveryId: match.recoveryRequest?.id,
        type: "STATUS_UPDATE",
        title: allConsistent ? "Ownership Verified!" : "Verification Under Review",
        message: allConsistent
          ? `Your ownership of ${match.lostItem.title} has been verified. Proceed to Recovery Tracking to schedule handover.`
          : `Your answers were recorded and flagged for administrator review.`,
      },
    ],
  });

  await prisma.activityLog.create({
    data: {
      userId: user.id,
      action: allConsistent ? "OWNERSHIP_VERIFIED" : "VERIFICATION_FLAGGED",
      entityType: "AIMatch",
      entityId: match.id,
    },
  });

  return NextResponse.json({
    verified: allConsistent,
    consistentCount,
    totalQuestions: match.questions.length,
    results: evaluatedResults,
  });
}
