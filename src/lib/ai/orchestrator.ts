import { prisma } from "../prisma";
import { analyzeImageWithGemini } from "../google-services";
import { evaluateMatch, MatchableItem } from "./matching-engine";

export interface AgentStepResult {
  agentName: string;
  status: "COMPLETED" | "FALLBACK" | "FAILED";
  durationMs: number;
  summary: string;
}

export interface OrchestratorResult {
  runId: string;
  matchesCreated: number;
  topMatchId: string | null;
  topScore: number | null;
  agentLogs: AgentStepResult[];
}

async function runAgentWithRetry<T>(
  runId: string,
  agentName: string,
  inputSummary: string,
  fn: () => Promise<{ result: T; outputSummary: string; isFallback?: boolean }>
): Promise<{ result: T; log: AgentStepResult }> {
  const start = Date.now();
  let lastError: unknown = null;

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const { result, outputSummary, isFallback } = await fn();
      const durationMs = Date.now() - start;
      const status = isFallback ? "FALLBACK" : "COMPLETED";
      await prisma.agentExecutionLog.create({
        data: {
          orchestratorRunId: runId,
          agentName,
          status: attempt > 1 ? "RETRIED" : status,
          durationMs,
          inputSummary,
          outputSummary,
        },
      });
      return {
        result,
        log: { agentName, status, durationMs, summary: outputSummary },
      };
    } catch (err) {
      lastError = err;
    }
  }

  const durationMs = Date.now() - start;
  const errMsg = lastError instanceof Error ? lastError.message : "Unknown agent error";
  await prisma.agentExecutionLog.create({
    data: {
      orchestratorRunId: runId,
      agentName,
      status: "FAILED",
      durationMs,
      inputSummary,
      errorMessage: errMsg,
    },
  });
  throw new Error(`${agentName} failed: ${errMsg}`);
}

export async function runMultiAgentMatchingPipeline(params: {
  triggerType: "LOST" | "FOUND";
  itemId: string;
}): Promise<OrchestratorResult> {
  const runId = `run_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const agentLogs: AgentStepResult[] = [];

  if (params.triggerType === "LOST") {
    const lost = await prisma.lostItem.findUnique({
      where: { id: params.itemId },
      include: { location: true, images: true, user: true },
    });
    if (!lost) throw new Error("Lost item not found");

    // AGENT 1: IMAGE ANALYSIS
    const { result: visualProfile, log: log1 } = await runAgentWithRetry(
      runId,
      "AGENT 1 — IMAGE ANALYSIS",
      `LostItem:${lost.id} (${lost.images.length} images)`,
      async () => {
        const primaryUrl = lost.images[0]?.url || "";
        const analysis = await analyzeImageWithGemini(
          primaryUrl,
          `${lost.title} ${lost.colour || ""} ${lost.brand || ""} ${lost.description}`
        );
        await prisma.lostItem.update({
          where: { id: lost.id },
          data: { aiAnalysisJson: JSON.stringify(analysis), status: "AI_MATCHING" },
        });
        return {
          result: analysis,
          outputSummary: `Extracted ${analysis.visualTags.length} visual tags (${analysis.source})`,
          isFallback: analysis.source === "fallback",
        };
      }
    );
    agentLogs.push(log1);

    // AGENT 2: DESCRIPTION UNDERSTANDING
    const { result: normalizedLost, log: log2 } = await runAgentWithRetry(
      runId,
      "AGENT 2 — DESCRIPTION UNDERSTANDING",
      `Title: ${lost.title}`,
      async () => {
        const item: MatchableItem = {
          id: lost.id,
          title: lost.title,
          category: lost.category,
          description: lost.description,
          brand: lost.brand,
          colour: lost.colour,
          identifyingDetails: lost.identifyingFeatures,
          eventDate: lost.lostDate,
          latitude: lost.location.latitude,
          longitude: lost.location.longitude,
          city: lost.location.city,
          imageTags: visualProfile.visualTags,
        };
        return {
          result: item,
          outputSummary: `Parsed category=${lost.category}, colour=${lost.colour || "N/A"}, brand=${lost.brand || "N/A"}`,
        };
      }
    );
    agentLogs.push(log2);

    // Fetch candidate found items
    const candidates = await prisma.foundItem.findMany({
      where: { status: { notIn: ["RECOVERED", "CLOSED"] } },
      include: { location: true, images: true, user: true },
      take: 50,
    });

    // AGENT 3 & 4: MATCHING + LOCATION & TIME
    const { result: scoredMatches, log: log3 } = await runAgentWithRetry(
      runId,
      "AGENT 3 — MATCHING AGENT",
      `Comparing against ${candidates.length} found reports`,
      async () => {
        const results = candidates
          .map((f) => {
            let fTags: string[] = [];
            if (f.aiAnalysisJson) {
              try {
                fTags = JSON.parse(f.aiAnalysisJson).visualTags || [];
              } catch {
                fTags = [];
              }
            }
            const foundMatchable: MatchableItem = {
              id: f.id,
              title: f.title,
              category: f.category,
              description: f.description,
              brand: f.brand,
              colour: f.colour,
              identifyingDetails: f.privateCharacteristics,
              eventDate: f.foundDate,
              latitude: f.location.latitude,
              longitude: f.location.longitude,
              city: f.location.city,
              imageTags: fTags,
            };
            const score = evaluateMatch(normalizedLost, foundMatchable);
            return { found: f, score };
          })
          .filter((r) => r.score.overallScore >= 45)
          .sort((a, b) => b.score.overallScore - a.score.overallScore)
          .slice(0, 5);

        return {
          result: results,
          outputSummary: `Identified ${results.length} candidate matches (>=45% confidence)`,
        };
      }
    );
    agentLogs.push(log3);

    const { log: log4 } = await runAgentWithRetry(
      runId,
      "AGENT 4 — LOCATION & TIME AGENT",
      `Evaluating geospatial & timestamp compatibility`,
      async () => {
        const topDist = scoredMatches[0]?.score.distanceKm ?? null;
        return {
          result: true,
          outputSummary:
            topDist !== null
              ? `Top candidate distance: ${topDist} km in ${lost.location.city}`
              : `No nearby candidates within threshold`,
        };
      }
    );
    agentLogs.push(log4);

    let topMatchId: string | null = null;
    let topScore: number | null = null;
    let matchesCreated = 0;

    for (const candidate of scoredMatches) {
      const existing = await prisma.aIMatch.findUnique({
        where: {
          lostItemId_foundItemId: {
            lostItemId: lost.id,
            foundItemId: candidate.found.id,
          },
        },
      });
      if (existing) continue;

      const created = await prisma.aIMatch.create({
        data: {
          lostItemId: lost.id,
          foundItemId: candidate.found.id,
          overallScore: candidate.score.overallScore,
          imageScore: candidate.score.imageScore,
          textScore: candidate.score.textScore,
          categoryScore: candidate.score.categoryScore,
          colourBrandScore: candidate.score.colourBrandScore,
          locationScore: candidate.score.locationScore,
          timeScore: candidate.score.timeScore,
          explanationJson: JSON.stringify(candidate.score.explanations),
          status: "DETECTED",
        },
      });
      matchesCreated++;
      if (!topMatchId) {
        topMatchId = created.id;
        topScore = created.overallScore;
      }

      // AGENT 5: VERIFICATION AGENT (generate private ownership questions)
      const { log: log5 } = await runAgentWithRetry(
        runId,
        "AGENT 5 — VERIFICATION AGENT",
        `Match:${created.id}`,
        async () => {
          const questions = [
            {
              questionText: `What distinctive mark, sticker, keychain, or damage is present on this ${lost.category.toLowerCase()}?`,
              expectedHint: candidate.found.privateCharacteristics || lost.identifyingFeatures,
            },
            {
              questionText: `Which specific item(s) or compartment contents were inside or attached to the ${lost.title}?`,
              expectedHint: lost.identifyingFeatures,
            },
            {
              questionText: `Around what approximate time and nearby landmark in ${lost.location.city} was the item lost?`,
              expectedHint: `${lost.approximateTime || ""} ${lost.location.addressHint}`.trim(),
            },
          ];

          for (let i = 0; i < questions.length; i++) {
            await prisma.verificationQuestion.create({
              data: {
                matchId: created.id,
                questionText: questions[i].questionText,
                expectedHint: questions[i].expectedHint,
                isAiGenerated: true,
                orderIndex: i,
              },
            });
          }
          return {
            result: questions.length,
            outputSummary: `Generated ${questions.length} private ownership verification questions`,
          };
        }
      );
      agentLogs.push(log5);

      // AGENT 6: NOTIFICATION AGENT
      const { log: log6 } = await runAgentWithRetry(
        runId,
        "AGENT 6 — NOTIFICATION AGENT",
        `Notify owner ${lost.user.name} & finder ${candidate.found.user.name}`,
        async () => {
          await prisma.notification.create({
            data: {
              userId: lost.userId,
              matchId: created.id,
              type: "AI_MATCH",
              title: `Potential Match Found (${created.overallScore}% AI Confidence)`,
              message: `A found ${candidate.found.title} in ${candidate.found.location.city} matches your lost ${lost.title}. Complete ownership verification to proceed.`,
              channel: "IN_APP",
            },
          });
          await prisma.notification.create({
            data: {
              userId: candidate.found.userId,
              matchId: created.id,
              type: "AI_MATCH",
              title: `Potential Owner Identified`,
              message: `Your found report (${candidate.found.title}) matched a lost report in ${lost.location.city}. Verification is pending.`,
              channel: "IN_APP",
            },
          });
          await prisma.aIMatch.update({
            where: { id: created.id },
            data: { status: "NOTIFIED" },
          });
          return {
            result: true,
            outputSummary: `Dispatched in-app notifications to owner and finder`,
          };
        }
      );
      agentLogs.push(log6);

      // AGENT 7: RECOVERY COORDINATION AGENT
      const { log: log7 } = await runAgentWithRetry(
        runId,
        "AGENT 7 — RECOVERY COORDINATION AGENT",
        `Initialize recovery workflow for Match:${created.id}`,
        async () => {
          const initialTimeline = [
            { step: "Report Submitted", completed: true, timestamp: lost.createdAt.toISOString() },
            { step: "AI Matching", completed: true, timestamp: new Date().toISOString() },
            { step: "Potential Match Found", completed: true, timestamp: new Date().toISOString() },
            { step: "Verification Pending", completed: false, timestamp: null },
            { step: "Ownership Verified", completed: false, timestamp: null },
            { step: "Recovery Arranged", completed: false, timestamp: null },
            { step: "Successfully Recovered", completed: false, timestamp: null },
            { step: "Closed", completed: false, timestamp: null },
          ];
          await prisma.recoveryRequest.create({
            data: {
              matchId: created.id,
              ownerId: lost.userId,
              finderId: candidate.found.userId,
              status: "VERIFICATION_PENDING",
              timelineJson: JSON.stringify(initialTimeline),
            },
          });
          await prisma.lostItem.update({
            where: { id: lost.id },
            data: { status: "POTENTIAL_MATCH" },
          });
          await prisma.foundItem.update({
            where: { id: candidate.found.id },
            data: { status: "POTENTIAL_MATCH" },
          });
          return {
            result: true,
            outputSummary: `Created RecoveryRequest in VERIFICATION_PENDING state`,
          };
        }
      );
      agentLogs.push(log7);
    }

    return { runId, matchesCreated, topMatchId, topScore, agentLogs };
  }

  // Triggered by FOUND item
  const found = await prisma.foundItem.findUnique({
    where: { id: params.itemId },
    include: { location: true, images: true, user: true },
  });
  if (!found) throw new Error("Found item not found");

  const { result: visualProfile, log: log1 } = await runAgentWithRetry(
    runId,
    "AGENT 1 — IMAGE ANALYSIS",
    `FoundItem:${found.id}`,
    async () => {
      const primaryUrl = found.images[0]?.url || "";
      const analysis = await analyzeImageWithGemini(
        primaryUrl,
        `${found.title} ${found.colour || ""} ${found.brand || ""} ${found.description}`
      );
      await prisma.foundItem.update({
        where: { id: found.id },
        data: { aiAnalysisJson: JSON.stringify(analysis), status: "AI_MATCHING" },
      });
      return {
        result: analysis,
        outputSummary: `Extracted ${analysis.visualTags.length} visual tags (${analysis.source})`,
        isFallback: analysis.source === "fallback",
      };
    }
  );
  agentLogs.push(log1);

  const { result: normalizedFound, log: log2 } = await runAgentWithRetry(
    runId,
    "AGENT 2 — DESCRIPTION UNDERSTANDING",
    `Title: ${found.title}`,
    async () => {
      const item: MatchableItem = {
        id: found.id,
        title: found.title,
        category: found.category,
        description: found.description,
        brand: found.brand,
        colour: found.colour,
        identifyingDetails: found.privateCharacteristics,
        eventDate: found.foundDate,
        latitude: found.location.latitude,
        longitude: found.location.longitude,
        city: found.location.city,
        imageTags: visualProfile.visualTags,
      };
      return {
        result: item,
        outputSummary: `Parsed category=${found.category}, colour=${found.colour || "N/A"}`,
      };
    }
  );
  agentLogs.push(log2);

  const lostCandidates = await prisma.lostItem.findMany({
    where: { status: { notIn: ["RECOVERED", "CLOSED"] } },
    include: { location: true, images: true, user: true },
    take: 50,
  });

  const { result: scoredMatches, log: log3 } = await runAgentWithRetry(
    runId,
    "AGENT 3 — MATCHING AGENT",
    `Comparing against ${lostCandidates.length} lost reports`,
    async () => {
      const results = lostCandidates
        .map((l) => {
          let lTags: string[] = [];
          if (l.aiAnalysisJson) {
            try {
              lTags = JSON.parse(l.aiAnalysisJson).visualTags || [];
            } catch {
              lTags = [];
            }
          }
          const lostMatchable: MatchableItem = {
            id: l.id,
            title: l.title,
            category: l.category,
            description: l.description,
            brand: l.brand,
            colour: l.colour,
            identifyingDetails: l.identifyingFeatures,
            eventDate: l.lostDate,
            latitude: l.location.latitude,
            longitude: l.location.longitude,
            city: l.location.city,
            imageTags: lTags,
          };
          const score = evaluateMatch(lostMatchable, normalizedFound);
          return { lost: l, score };
        })
        .filter((r) => r.score.overallScore >= 45)
        .sort((a, b) => b.score.overallScore - a.score.overallScore)
        .slice(0, 5);

      return {
        result: results,
        outputSummary: `Identified ${results.length} candidate matches (>=45% confidence)`,
      };
    }
  );
  agentLogs.push(log3);

  const { log: log4 } = await runAgentWithRetry(
    runId,
    "AGENT 4 — LOCATION & TIME AGENT",
    `Evaluating geospatial & timestamp compatibility`,
    async () => ({
      result: true,
      outputSummary: `Evaluated ${scoredMatches.length} candidates around ${found.location.city}`,
    })
  );
  agentLogs.push(log4);

  let topMatchId: string | null = null;
  let topScore: number | null = null;
  let matchesCreated = 0;

  for (const candidate of scoredMatches) {
    const existing = await prisma.aIMatch.findUnique({
      where: {
        lostItemId_foundItemId: {
          lostItemId: candidate.lost.id,
          foundItemId: found.id,
        },
      },
    });
    if (existing) continue;

    const created = await prisma.aIMatch.create({
      data: {
        lostItemId: candidate.lost.id,
        foundItemId: found.id,
        overallScore: candidate.score.overallScore,
        imageScore: candidate.score.imageScore,
        textScore: candidate.score.textScore,
        categoryScore: candidate.score.categoryScore,
        colourBrandScore: candidate.score.colourBrandScore,
        locationScore: candidate.score.locationScore,
        timeScore: candidate.score.timeScore,
        explanationJson: JSON.stringify(candidate.score.explanations),
        status: "NOTIFIED",
      },
    });
    matchesCreated++;
    if (!topMatchId) {
      topMatchId = created.id;
      topScore = created.overallScore;
    }

    const { log: log5 } = await runAgentWithRetry(
      runId,
      "AGENT 5 — VERIFICATION AGENT",
      `Match:${created.id}`,
      async () => {
        const questions = [
          {
            questionText: `What distinctive mark, sticker, keychain, or damage is present on this ${found.category.toLowerCase()}?`,
            expectedHint: found.privateCharacteristics || candidate.lost.identifyingFeatures,
          },
          {
            questionText: `Which specific item(s) or compartment contents were inside or attached to the ${found.title}?`,
            expectedHint: candidate.lost.identifyingFeatures,
          },
          {
            questionText: `Around what approximate time and nearby landmark in ${candidate.lost.location.city} was the item lost?`,
            expectedHint: `${candidate.lost.approximateTime || ""} ${candidate.lost.location.addressHint}`.trim(),
          },
        ];
        for (let i = 0; i < questions.length; i++) {
          await prisma.verificationQuestion.create({
            data: {
              matchId: created.id,
              questionText: questions[i].questionText,
              expectedHint: questions[i].expectedHint,
              isAiGenerated: true,
              orderIndex: i,
            },
          });
        }
        return {
          result: questions.length,
          outputSummary: `Generated ${questions.length} private verification questions`,
        };
      }
    );
    agentLogs.push(log5);

    const { log: log6 } = await runAgentWithRetry(
      runId,
      "AGENT 6 — NOTIFICATION AGENT",
      `Notify ${candidate.lost.user.name}`,
      async () => {
        await prisma.notification.create({
          data: {
            userId: candidate.lost.userId,
            matchId: created.id,
            type: "AI_MATCH",
            title: `Potential Match Found (${created.overallScore}% AI Confidence)`,
            message: `${found.user.name} reported a found ${found.title} in ${found.location.city} matching your lost ${candidate.lost.title}.`,
            channel: "IN_APP",
          },
        });
        return {
          result: true,
          outputSummary: `Notified ${candidate.lost.user.name} of match ${created.id}`,
        };
      }
    );
    agentLogs.push(log6);

    const { log: log7 } = await runAgentWithRetry(
      runId,
      "AGENT 7 — RECOVERY COORDINATION AGENT",
      `Match:${created.id}`,
      async () => {
        const initialTimeline = [
          { step: "Report Submitted", completed: true, timestamp: candidate.lost.createdAt.toISOString() },
          { step: "AI Matching", completed: true, timestamp: new Date().toISOString() },
          { step: "Potential Match Found", completed: true, timestamp: new Date().toISOString() },
          { step: "Verification Pending", completed: false, timestamp: null },
          { step: "Ownership Verified", completed: false, timestamp: null },
          { step: "Recovery Arranged", completed: false, timestamp: null },
          { step: "Successfully Recovered", completed: false, timestamp: null },
          { step: "Closed", completed: false, timestamp: null },
        ];
        await prisma.recoveryRequest.create({
          data: {
            matchId: created.id,
            ownerId: candidate.lost.userId,
            finderId: found.userId,
            status: "VERIFICATION_PENDING",
            timelineJson: JSON.stringify(initialTimeline),
          },
        });
        await prisma.lostItem.update({
          where: { id: candidate.lost.id },
          data: { status: "POTENTIAL_MATCH" },
        });
        await prisma.foundItem.update({
          where: { id: found.id },
          data: { status: "POTENTIAL_MATCH" },
        });
        return {
          result: true,
          outputSummary: `Created RecoveryRequest in VERIFICATION_PENDING state`,
        };
      }
    );
    agentLogs.push(log7);
  }

  return { runId, matchesCreated, topMatchId, topScore, agentLogs };
}
