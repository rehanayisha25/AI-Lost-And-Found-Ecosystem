import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const where =
    user.role === "ADMIN"
      ? {}
      : {
          OR: [{ ownerId: user.id }, { finderId: user.id }],
        };

  const recoveries = await prisma.recoveryRequest.findMany({
    where,
    include: {
      match: {
        include: {
          lostItem: { include: { location: true, images: true } },
          foundItem: { include: { location: true, images: true } },
        },
      },
      owner: { select: { id: true, name: true, city: true } },
      finder: { select: { id: true, name: true, city: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json({ recoveries });
}

const updateRecoverySchema = z.object({
  id: z.string(),
  status: z.enum([
    "OWNERSHIP_VERIFIED",
    "RECOVERY_ARRANGED",
    "RECOVERED",
    "CLOSED",
  ]),
  meetupHub: z.string().max(200).optional(),
  scheduledAt: z.string().optional(),
  handoverNotes: z.string().max(500).optional(),
});

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = updateRecoverySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid data" }, { status: 400 });
  }

  const existing = await prisma.recoveryRequest.findUnique({
    where: { id: parsed.data.id },
    include: { match: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Recovery request not found" }, { status: 404 });
  }

  const allowed =
    user.role === "ADMIN" ||
    existing.ownerId === user.id ||
    existing.finderId === user.id;
  if (!allowed) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let timeline: { step: string; completed: boolean; timestamp: string | null }[] = [];
  try {
    timeline = JSON.parse(existing.timelineJson);
  } catch {
    timeline = [];
  }

  const nowIso = new Date().toISOString();
  const stepMap: Record<string, string[]> = {
    OWNERSHIP_VERIFIED: ["Verification Pending", "Ownership Verified"],
    RECOVERY_ARRANGED: ["Verification Pending", "Ownership Verified", "Recovery Arranged"],
    RECOVERED: [
      "Verification Pending",
      "Ownership Verified",
      "Recovery Arranged",
      "Successfully Recovered",
    ],
    CLOSED: [
      "Verification Pending",
      "Ownership Verified",
      "Recovery Arranged",
      "Successfully Recovered",
      "Closed",
    ],
  };

  const toComplete = new Set(stepMap[parsed.data.status] || []);
  const updatedTimeline = timeline.map((t) =>
    toComplete.has(t.step) && !t.completed
      ? { ...t, completed: true, timestamp: nowIso }
      : t
  );

  const updated = await prisma.recoveryRequest.update({
    where: { id: existing.id },
    data: {
      status: parsed.data.status,
      meetupHub: parsed.data.meetupHub ?? existing.meetupHub,
      scheduledAt: parsed.data.scheduledAt
        ? new Date(parsed.data.scheduledAt)
        : existing.scheduledAt,
      handoverNotes: parsed.data.handoverNotes ?? existing.handoverNotes,
      timelineJson: JSON.stringify(updatedTimeline),
    },
  });

  // Sync LostItem & FoundItem statuses
  const itemStatus =
    parsed.data.status === "RECOVERED" || parsed.data.status === "CLOSED"
      ? "RECOVERED"
      : parsed.data.status;

  await prisma.lostItem.update({
    where: { id: existing.match.lostItemId },
    data: { status: itemStatus },
  });
  await prisma.foundItem.update({
    where: { id: existing.match.foundItemId },
    data: { status: itemStatus },
  });

  // Notify both parties
  const statusLabel = parsed.data.status.replace(/_/g, " ");
  await prisma.notification.createMany({
    data: [
      {
        userId: existing.ownerId,
        recoveryId: existing.id,
        matchId: existing.matchId,
        type: "RECOVERY_UPDATE",
        title: `Recovery Status: ${statusLabel}`,
        message: parsed.data.meetupHub
          ? `Meetup Hub: ${parsed.data.meetupHub}. Status updated by ${user.name}.`
          : `Recovery status updated to ${statusLabel} by ${user.name}.`,
      },
      {
        userId: existing.finderId,
        recoveryId: existing.id,
        matchId: existing.matchId,
        type: "RECOVERY_UPDATE",
        title: `Recovery Status: ${statusLabel}`,
        message: parsed.data.meetupHub
          ? `Meetup Hub: ${parsed.data.meetupHub}. Status updated by ${user.name}.`
          : `Recovery status updated to ${statusLabel} by ${user.name}.`,
      },
    ],
  });

  return NextResponse.json({ recovery: updated });
}
