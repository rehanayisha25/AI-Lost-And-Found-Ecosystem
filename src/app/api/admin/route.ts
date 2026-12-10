import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  }

  const [
    users,
    lostItems,
    foundItems,
    matches,
    recoveries,
    agentLogs,
    pendingAnswers,
    adminActions,
  ] = await Promise.all([
    prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        city: true,
        state: true,
        isSuspended: true,
        emailVerified: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.lostItem.findMany({
      include: { location: true, user: { select: { name: true, email: true } } },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.foundItem.findMany({
      include: { location: true, user: { select: { name: true, email: true } } },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.aIMatch.findMany({
      include: {
        lostItem: { select: { title: true, category: true } },
        foundItem: { select: { title: true, category: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.recoveryRequest.findMany({
      include: {
        owner: { select: { name: true } },
        finder: { select: { name: true } },
      },
      orderBy: { updatedAt: "desc" },
      take: 30,
    }),
    prisma.agentExecutionLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 70,
    }),
    prisma.verificationAnswer.findMany({
      where: { adminDecision: "PENDING" },
      include: {
        user: { select: { name: true, email: true } },
        question: {
          include: {
            match: {
              include: {
                lostItem: { select: { title: true } },
                foundItem: { select: { title: true } },
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.adminAction.findMany({
      include: { admin: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 25,
    }),
  ]);

  // City-wise and State-wise stats
  const cityStatsMap = new Map<string, { city: string; state: string; lost: number; found: number }>();
  for (const l of lostItems) {
    const key = l.location.city;
    const entry = cityStatsMap.get(key) || { city: key, state: l.location.state, lost: 0, found: 0 };
    entry.lost++;
    cityStatsMap.set(key, entry);
  }
  for (const f of foundItems) {
    const key = f.location.city;
    const entry = cityStatsMap.get(key) || { city: key, state: f.location.state, lost: 0, found: 0 };
    entry.found++;
    cityStatsMap.set(key, entry);
  }

  return NextResponse.json({
    users,
    lostItems,
    foundItems,
    matches,
    recoveries,
    agentLogs,
    pendingAnswers,
    adminActions,
    cityStats: Array.from(cityStatsMap.values()),
  });
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  }

  const body = await req.json();
  const { actionType, targetId, notes } = body as {
    actionType: string;
    targetId: string;
    notes?: string;
  };

  if (!actionType || !targetId) {
    return NextResponse.json({ error: "actionType and targetId are required." }, { status: 400 });
  }

  if (actionType === "TOGGLE_SUSPEND_USER") {
    const target = await prisma.user.findUnique({ where: { id: targetId } });
    if (!target) return NextResponse.json({ error: "User not found" }, { status: 404 });
    await prisma.user.update({
      where: { id: targetId },
      data: { isSuspended: !target.isSuspended },
    });
  } else if (actionType === "FLAG_LOST_ITEM") {
    await prisma.lostItem.update({
      where: { id: targetId },
      data: { isFlagged: true },
    });
  } else if (actionType === "FLAG_FOUND_ITEM") {
    await prisma.foundItem.update({
      where: { id: targetId },
      data: { isFlagged: true },
    });
  } else if (actionType === "APPROVE_ANSWER" || actionType === "REJECT_ANSWER") {
    const decision = actionType === "APPROVE_ANSWER" ? "APPROVED" : "REJECTED";
    const ans = await prisma.verificationAnswer.update({
      where: { id: targetId },
      data: { adminReviewed: true, adminDecision: decision },
      include: { question: true },
    });
    if (decision === "APPROVED") {
      await prisma.aIMatch.update({
        where: { id: ans.question.matchId },
        data: { status: "VERIFIED" },
      });
      await prisma.recoveryRequest.updateMany({
        where: { matchId: ans.question.matchId },
        data: { status: "OWNERSHIP_VERIFIED" },
      });
    }
  } else {
    return NextResponse.json({ error: "Unknown actionType" }, { status: 400 });
  }

  await prisma.adminAction.create({
    data: {
      adminId: user.id,
      targetType: actionType,
      targetId,
      actionType,
      notes: notes || null,
    },
  });

  return NextResponse.json({ ok: true });
}
