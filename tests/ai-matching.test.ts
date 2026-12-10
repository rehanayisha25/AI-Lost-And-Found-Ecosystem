import { describe, expect, it } from "vitest";
import {
  computeCategoryScore,
  computeColourBrandScore,
  computeLocationScore,
  computeTimeScore,
  computeTokenSimilarity,
  evaluateMatch,
  tokenizeText,
} from "@/lib/ai/matching-engine";

describe("AI Matching Engine", () => {
  it("tokenizes text and removes stop words", () => {
    const tokens = tokenizeText("Lost the black Wildcraft backpack near HITEC City");
    expect(tokens).toContain("black");
    expect(tokens).toContain("wildcraft");
    expect(tokens).not.toContain("the");
    expect(tokens).not.toContain("near");
  });

  it("scores identical category 100 and unrelated category 0", () => {
    expect(computeCategoryScore("Backpacks", "Backpacks")).toBe(100);
    expect(computeCategoryScore("Backpacks", "Watches")).toBe(0);
    expect(computeCategoryScore("Backpacks", "Bags")).toBe(65);
  });

  it("scores geographic proximity accurately", () => {
    expect(computeLocationScore(1.5)).toBe(100);
    expect(computeLocationScore(4.2)).toBe(92);
    expect(computeLocationScore(25)).toBe(65);
    expect(computeLocationScore(300)).toBe(0);
  });

  it("scores temporal alignment", () => {
    const lost = new Date("2026-12-01T10:00:00Z");
    const foundSameDay = new Date("2026-12-01T18:00:00Z");
    const foundBefore = new Date("2026-11-20T10:00:00Z");
    expect(computeTimeScore(lost, foundSameDay)).toBe(100);
    expect(computeTimeScore(lost, foundBefore)).toBe(10);
  });

  it("ranks a matching Hyderabad backpack high and an unrelated watch low", () => {
    const lostBackpack = {
      id: "l1",
      title: "Black Wildcraft Laptop Backpack",
      category: "Backpacks",
      description: "Black Wildcraft 32L laptop backpack with reflective strip",
      brand: "Wildcraft",
      colour: "Black",
      identifyingDetails: "Blue ISRO keychain",
      eventDate: new Date("2026-12-08T12:00:00Z"),
      latitude: 17.4435,
      longitude: 78.3772,
      city: "Hyderabad",
      imageTags: ["black", "wildcraft", "backpack", "laptop"],
    };

    const foundBackpack = {
      id: "f1",
      title: "Black Laptop Backpack Found at Madhapur",
      category: "Backpacks",
      description: "Found black Wildcraft backpack with reflective strip near HITEC",
      brand: "Wildcraft",
      colour: "Black",
      identifyingDetails: "Blue ISRO keychain",
      eventDate: new Date("2026-12-09T12:00:00Z"),
      latitude: 17.4483,
      longitude: 78.3915,
      city: "Hyderabad",
      imageTags: ["black", "wildcraft", "backpack", "laptop"],
    };

    const foundWatch = {
      id: "f2",
      title: "Silver Titan Watch",
      category: "Watches",
      description: "Silver stainless steel analog wristwatch at Chennai Central",
      brand: "Titan",
      colour: "Silver",
      identifyingDetails: "Minor scratch",
      eventDate: new Date("2026-12-09T12:00:00Z"),
      latitude: 13.0827,
      longitude: 80.2755,
      city: "Chennai",
      imageTags: ["silver", "titan", "watch"],
    };

    const highMatch = evaluateMatch(lostBackpack, foundBackpack);
    const lowMatch = evaluateMatch(lostBackpack, foundWatch);

    expect(highMatch.overallScore).toBeGreaterThan(75);
    expect(lowMatch.overallScore).toBeLessThan(20);
    expect(highMatch.explanations.length).toBeGreaterThan(2);
  });

  it("computes token similarity and colour/brand score", () => {
    expect(computeTokenSimilarity(["black", "bag"], ["black", "bag"])).toBe(100);
    expect(
      computeColourBrandScore(
        { colour: "Black", brand: "Wildcraft" },
        { colour: "Black", brand: "Wildcraft" }
      )
    ).toBe(100);
  });
});
