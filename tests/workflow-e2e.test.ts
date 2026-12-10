import { describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { runMultiAgentMatchingPipeline } from "@/lib/ai/orchestrator";

describe("End-to-End Multi-Agent Lost & Found Workflow", () => {
  it("has seeded Rahul Reddy and Priya Sharma Hyderabad demo workflow", async () => {
    const rahul = await prisma.user.findUnique({ where: { email: "rahul.reddy@demo.in" } });
    const priya = await prisma.user.findUnique({ where: { email: "priya.sharma@demo.in" } });
    const admin = await prisma.user.findUnique({ where: { email: "admin@lostfound.in" } });

    expect(rahul?.name).toBe("Rahul Reddy");
    expect(priya?.name).toBe("Priya Sharma");
    expect(admin?.role).toBe("ADMIN");

    const matches = await prisma.aIMatch.findMany({
      where: { lostItem: { userId: rahul!.id } },
      include: { questions: true, recoveryRequest: true },
    });
    expect(matches.length).toBeGreaterThanOrEqual(1);
    expect(matches[0].questions.length).toBe(3);
    expect(matches[0].recoveryRequest).toBeTruthy();
  });

  it("executes all 7 AI agents when a new matching lost item is reported and cleans up", async () => {
    const rahul = await prisma.user.findUnique({ where: { email: "rahul.reddy@demo.in" } });
    expect(rahul).toBeTruthy();

    const loc = await prisma.location.create({
      data: {
        state: "Telangana",
        city: "Hyderabad",
        district: "Rangareddy",
        pincode: "500081",
        addressHint: "Test Madhapur Metro",
        latitude: 17.445,
        longitude: 78.385,
      },
    });

    const testLost = await prisma.lostItem.create({
      data: {
        userId: rahul!.id,
        locationId: loc.id,
        title: "Test Black Wildcraft Backpack",
        category: "Backpacks",
        description: "Black Wildcraft laptop backpack lost near Madhapur metro station",
        brand: "Wildcraft",
        colour: "Black",
        identifyingFeatures: "Blue ISRO keychain",
        lostDate: new Date(),
        status: "SUBMITTED",
      },
    });

    const result = await runMultiAgentMatchingPipeline({
      triggerType: "LOST",
      itemId: testLost.id,
    });

    expect(result.matchesCreated).toBeGreaterThanOrEqual(1);
    expect(result.agentLogs.length).toBeGreaterThanOrEqual(7);

    // Cleanup test records so seeded demo DB remains clean
    await prisma.agentExecutionLog.deleteMany({ where: { orchestratorRunId: result.runId } });
    await prisma.lostItem.delete({ where: { id: testLost.id } });
    await prisma.location.delete({ where: { id: loc.id } });
  });
});
