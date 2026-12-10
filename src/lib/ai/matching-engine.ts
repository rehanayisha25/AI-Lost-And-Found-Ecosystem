import { calculateDistanceKm } from "../india-data";

export interface MatchableItem {
  id: string;
  title: string;
  category: string;
  description: string;
  brand?: string | null;
  colour?: string | null;
  identifyingDetails: string;
  eventDate: Date;
  latitude: number;
  longitude: number;
  city: string;
  imageTags: string[];
}

export interface MatchingWeights {
  image: number;
  description: number;
  category: number;
  colourBrand: number;
  location: number;
  time: number;
}

export const DEFAULT_MATCHING_WEIGHTS: MatchingWeights = {
  image: 0.25,
  description: 0.25,
  category: 0.15,
  colourBrand: 0.15,
  location: 0.12,
  time: 0.08,
};

export interface MatchScoreResult {
  overallScore: number;
  imageScore: number;
  textScore: number;
  categoryScore: number;
  colourBrandScore: number;
  locationScore: number;
  timeScore: number;
  distanceKm: number;
  explanations: string[];
}

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "near", "lost", "found", "item", "this", "that",
  "from", "into", "around", "very", "have", "has", "was", "were", "are", "inside",
]);

export function tokenizeText(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

export function computeTokenSimilarity(tokensA: string[], tokensB: string[]): number {
  if (tokensA.length === 0 || tokensB.length === 0) return 0;
  const setA = new Set(tokensA);
  const setB = new Set(tokensB);
  let intersection = 0;
  for (const t of setA) {
    if (setB.has(t)) intersection++;
  }
  const union = new Set([...setA, ...setB]).size;
  if (union === 0) return 0;
  // Blend Jaccard and overlap coefficient so concise descriptions still score fairly
  const jaccard = intersection / union;
  const overlap = intersection / Math.min(setA.size, setB.size);
  return Math.round(((jaccard * 0.45 + overlap * 0.55) * 100) * 10) / 10;
}

export function computeCategoryScore(catA: string, catB: string): number {
  const a = catA.trim().toLowerCase();
  const b = catB.trim().toLowerCase();
  if (a === b) return 100;
  const relatedGroups = [
    ["bags", "backpacks", "wallets"],
    ["mobile phones", "earbuds", "laptops"],
    ["watches", "jewellery"],
  ];
  for (const group of relatedGroups) {
    if (group.includes(a) && group.includes(b)) return 65;
  }
  return 0;
}

export function computeColourBrandScore(
  itemA: Pick<MatchableItem, "colour" | "brand">,
  itemB: Pick<MatchableItem, "colour" | "brand">
): number {
  let score = 0;
  let factors = 0;

  if (itemA.colour && itemB.colour) {
    factors++;
    const cA = itemA.colour.trim().toLowerCase();
    const cB = itemB.colour.trim().toLowerCase();
    if (cA === cB) score += 100;
    else if (cA.includes(cB) || cB.includes(cA)) score += 75;
  }

  if (itemA.brand && itemB.brand) {
    factors++;
    const bA = itemA.brand.trim().toLowerCase();
    const bB = itemB.brand.trim().toLowerCase();
    if (bA === bB) score += 100;
    else if (bA.includes(bB) || bB.includes(bA)) score += 70;
  }

  if (factors === 0) return 50; // Neutral when neither specifies colour/brand
  return Math.round((score / factors) * 10) / 10;
}

export function computeLocationScore(distanceKm: number): number {
  if (distanceKm <= 2) return 100;
  if (distanceKm <= 5) return 92;
  if (distanceKm <= 15) return 80;
  if (distanceKm <= 35) return 65;
  if (distanceKm <= 75) return 40;
  if (distanceKm <= 200) return 15;
  return 0;
}

export function computeTimeScore(lostDate: Date, foundDate: Date): number {
  const diffDays = (foundDate.getTime() - lostDate.getTime()) / (1000 * 60 * 60 * 24);
  // Found item reported before lost item by > 2 days is unlikely
  if (diffDays < -2) return 10;
  const absDays = Math.abs(diffDays);
  if (absDays <= 1) return 100;
  if (absDays <= 3) return 90;
  if (absDays <= 7) return 78;
  if (absDays <= 14) return 60;
  if (absDays <= 30) return 40;
  return 20;
}

export function evaluateMatch(
  lost: MatchableItem,
  found: MatchableItem,
  weights: MatchingWeights = DEFAULT_MATCHING_WEIGHTS
): MatchScoreResult {
  const lostTokens = tokenizeText(
    `${lost.title} ${lost.description} ${lost.brand || ""} ${lost.colour || ""}`
  );
  const foundTokens = tokenizeText(
    `${found.title} ${found.description} ${found.brand || ""} ${found.colour || ""}`
  );

  const textScore = computeTokenSimilarity(lostTokens, foundTokens);
  const imageTagsA = lost.imageTags.length > 0 ? lost.imageTags : lostTokens;
  const imageTagsB = found.imageTags.length > 0 ? found.imageTags : foundTokens;
  const imageScore = computeTokenSimilarity(imageTagsA, imageTagsB);

  const categoryScore = computeCategoryScore(lost.category, found.category);
  const colourBrandScore = computeColourBrandScore(lost, found);
  const distanceKm = calculateDistanceKm(
    lost.latitude,
    lost.longitude,
    found.latitude,
    found.longitude
  );
  const locationScore = computeLocationScore(distanceKm);
  const timeScore = computeTimeScore(lost.eventDate, found.eventDate);

  const overallRaw =
    imageScore * weights.image +
    textScore * weights.description +
    categoryScore * weights.category +
    colourBrandScore * weights.colourBrand +
    locationScore * weights.location +
    timeScore * weights.time;

  const overallScore = Math.round(overallRaw * 10) / 10;

  const explanations: string[] = [];
  if (categoryScore === 100) {
    explanations.push(`Matching category: ${lost.category}`);
  } else if (categoryScore > 0) {
    explanations.push(`Related category: ${lost.category} ↔ ${found.category}`);
  }
  if (imageScore >= 45) {
    explanations.push(`Similar visual characteristics (${imageScore}% visual overlap)`);
  }
  if (textScore >= 40) {
    explanations.push(`Compatible description & keywords (${textScore}% semantic match)`);
  }
  if (colourBrandScore >= 75) {
    explanations.push(
      `Matching colour/brand (${[lost.colour, lost.brand].filter(Boolean).join(", ")})`
    );
  }
  if (distanceKm <= 35) {
    explanations.push(`Compatible location: ${distanceKm} km apart (${lost.city})`);
  }
  if (timeScore >= 75) {
    explanations.push(`Compatible timeline (${timeScore}% date alignment)`);
  }

  return {
    overallScore,
    imageScore,
    textScore,
    categoryScore,
    colourBrandScore,
    locationScore,
    timeScore,
    distanceKm,
    explanations,
  };
}
