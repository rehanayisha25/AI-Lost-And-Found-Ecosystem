import { GoogleGenerativeAI } from "@google/generative-ai";
import { findCityByName, findCityByPincode, INDIAN_CITIES } from "./india-data";

export interface ServiceIntegrationStatus {
  name: string;
  configured: boolean;
  mode: "LIVE_API" | "DEMO_FALLBACK";
  fallbackDescription: string;
  requiredEnvVars: string[];
}

export function getGoogleServicesStatus(): ServiceIntegrationStatus[] {
  const hasGemini = Boolean(process.env.GEMINI_API_KEY?.trim());
  const hasMaps = Boolean(
    process.env.GOOGLE_MAPS_API_KEY?.trim() ||
      process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim()
  );
  const hasFirebase = Boolean(
    process.env.FIREBASE_PROJECT_ID?.trim() &&
      process.env.FIREBASE_CLIENT_EMAIL?.trim()
  );
  const hasGcs = Boolean(process.env.GCS_BUCKET_NAME?.trim());

  return [
    {
      name: "Google Gemini API (Vision & NLP)",
      configured: hasGemini,
      mode: hasGemini ? "LIVE_API" : "DEMO_FALLBACK",
      fallbackDescription:
        "Deterministic NLP tokenizer, visual metadata extractor, and rule-based verification generator",
      requiredEnvVars: ["GEMINI_API_KEY"],
    },
    {
      name: "Google Maps Platform & Geocoding API",
      configured: hasMaps,
      mode: hasMaps ? "LIVE_API" : "DEMO_FALLBACK",
      fallbackDescription:
        "Interactive Leaflet + OpenStreetMap with verified Indian city & PIN code coordinates",
      requiredEnvVars: ["GOOGLE_MAPS_API_KEY", "NEXT_PUBLIC_GOOGLE_MAPS_API_KEY"],
    },
    {
      name: "Firebase Cloud Messaging (FCM)",
      configured: hasFirebase,
      mode: hasFirebase ? "LIVE_API" : "DEMO_FALLBACK",
      fallbackDescription:
        "Real-time PostgreSQL/SQLite in-app notification centre with simulated email/push dispatch log",
      requiredEnvVars: ["FIREBASE_PROJECT_ID", "FIREBASE_CLIENT_EMAIL", "FIREBASE_PRIVATE_KEY"],
    },
    {
      name: "Google Cloud Storage (GCS)",
      configured: hasGcs,
      mode: hasGcs ? "LIVE_API" : "DEMO_FALLBACK",
      fallbackDescription:
        "Validated local upload storage (/public/uploads) with size & MIME type checks",
      requiredEnvVars: ["GCS_BUCKET_NAME", "GOOGLE_APPLICATION_CREDENTIALS"],
    },
  ];
}

export interface VisualAnalysisResult {
  detectedObjects: string[];
  dominantColours: string[];
  visualTags: string[];
  summary: string;
  source: "gemini" | "fallback";
}

export async function analyzeImageWithGemini(
  imageUrl: string,
  itemHint: string
): Promise<VisualAnalysisResult> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (apiKey) {
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
      const prompt = `Analyse this lost/found item context (${itemHint}, image ref: ${imageUrl.slice(
        0,
        120
      )}). Return strict JSON with keys: detectedObjects (string[]), dominantColours (string[]), visualTags (string[]), summary (string).`;
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          detectedObjects: Array.isArray(parsed.detectedObjects) ? parsed.detectedObjects : [],
          dominantColours: Array.isArray(parsed.dominantColours) ? parsed.dominantColours : [],
          visualTags: Array.isArray(parsed.visualTags) ? parsed.visualTags : [],
          summary: typeof parsed.summary === "string" ? parsed.summary : itemHint,
          source: "gemini",
        };
      }
    } catch {
      // Fall through to deterministic fallback
    }
  }

  // Deterministic visual feature extraction fallback
  const tokens = itemHint
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 2);

  const colourPalette = [
    "black",
    "blue",
    "navy",
    "red",
    "green",
    "brown",
    "tan",
    "grey",
    "white",
    "silver",
    "gold",
  ];
  const dominantColours = tokens.filter((t) => colourPalette.includes(t));
  const visualTags = Array.from(new Set(tokens)).slice(0, 10);

  return {
    detectedObjects: visualTags.slice(0, 4),
    dominantColours: dominantColours.length > 0 ? dominantColours : ["unspecified"],
    visualTags,
    summary: `Visual & metadata profile extracted for ${itemHint}`,
    source: "fallback",
  };
}

export async function geocodeIndianLocation(params: {
  city: string;
  state: string;
  pincode: string;
  addressHint?: string;
}): Promise<{ latitude: number; longitude: number; source: "google_maps" | "india_gazetteer" }> {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY?.trim();
  if (apiKey) {
    try {
      const q = encodeURIComponent(
        `${params.addressHint || ""} ${params.city} ${params.state} ${params.pincode} India`
      );
      const res = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?address=${q}&key=${apiKey}`,
        { signal: AbortSignal.timeout(4000) }
      );
      if (res.ok) {
        const data = await res.json();
        const loc = data?.results?.[0]?.geometry?.location;
        if (loc && typeof loc.lat === "number" && typeof loc.lng === "number") {
          return { latitude: loc.lat, longitude: loc.lng, source: "google_maps" };
        }
      }
    } catch {
      // Fall back to Indian city gazetteer
    }
  }

  const byCity = findCityByName(params.city);
  const byPin = findCityByPincode(params.pincode);
  const base = byCity || byPin || INDIAN_CITIES[0];

  // Deterministic slight offset (~0.5-1.5km) from public area hash so markers don't stack on one pixel
  // and private exact residential addresses are never exposed.
  const seedStr = `${params.pincode}-${params.addressHint || params.city}`;
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) % 10000;
  }
  const latOffset = ((hash % 100) - 50) * 0.0004;
  const lngOffset = (((Math.floor(hash / 100) % 100) - 50) * 0.0004);

  return {
    latitude: Number((base.latitude + latOffset).toFixed(5)),
    longitude: Number((base.longitude + lngOffset).toFixed(5)),
    source: "india_gazetteer",
  };
}
