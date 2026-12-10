"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";
import { formatIndianDate } from "@/lib/i18n";

interface MatchDetail {
  id: string;
  overallScore: number;
  imageScore: number;
  textScore: number;
  categoryScore: number;
  colourBrandScore: number;
  locationScore: number;
  timeScore: number;
  status: string;
  explanationJson: string;
  lostItem: {
    title: string;
    category: string;
    description: string;
    colour?: string | null;
    brand?: string | null;
    lostDate: string;
    location: { city: string; pincode: string; addressHint: string };
    images: { url: string }[];
    user: { name: string };
  };
  foundItem: {
    title: string;
    category: string;
    description: string;
    colour?: string | null;
    brand?: string | null;
    foundDate: string;
    location: { city: string; pincode: string; addressHint: string };
    images: { url: string }[];
    user: { name: string };
  };
}

export default function MatchDetailPage() {
  const params = useParams<{ id: string }>();
  const [match, setMatch] = useState<MatchDetail | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/matches/${params.id}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || "Unable to load match");
        setMatch(d.match);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) return <div className="mx-auto max-w-5xl px-4 py-12 text-sm text-slate-500">Loading match details...</div>;
  if (error || !match) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="text-sm font-semibold text-red-600">{error || "Match not found"}</p>
        <Link href="/login" className="mt-4 inline-block rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white">
          Sign In to View
        </Link>
      </div>
    );
  }

  let explanations: string[] = [];
  try {
    explanations = JSON.parse(match.explanationJson);
  } catch {
    explanations = [];
  }

  const scoreBars = [
    { label: "Visual / Image Similarity (25%)", value: match.imageScore },
    { label: "Description Semantics (25%)", value: match.textScore },
    { label: "Category Compatibility (15%)", value: match.categoryScore },
    { label: "Colour & Brand Match (15%)", value: match.colourBrandScore },
    { label: "Geographic Proximity (12%)", value: match.locationScore },
    { label: "Timestamp Alignment (8%)", value: match.timeScore },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-800">
            <Sparkles className="h-3.5 w-3.5" />
            AI Match Confidence: {match.overallScore}%
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900">Match Comparison &amp; Evidence</h1>
        </div>
        <Link
          href={`/verification/${match.id}`}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
        >
          <ShieldCheck className="h-4 w-4" /> Proceed to Ownership Verification
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Side by side comparison */}
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-red-200 bg-white p-5">
          <span className="text-xs font-bold uppercase text-red-600">Lost Report</span>
          <img
            src={match.lostItem.images[0]?.url || "/demo/black-backpack.svg"}
            alt={match.lostItem.title}
            className="mt-3 h-48 w-full rounded-xl bg-slate-50 object-cover"
          />
          <h2 className="mt-4 text-lg font-bold text-slate-900">{match.lostItem.title}</h2>
          <p className="mt-1 text-xs text-slate-600">{match.lostItem.description}</p>
          <div className="mt-3 space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-600">
            <p><strong>Reporter:</strong> {match.lostItem.user.name}</p>
            <p><strong>Location:</strong> {match.lostItem.location.addressHint}, {match.lostItem.location.city} ({match.lostItem.location.pincode})</p>
            <p><strong>Date:</strong> {formatIndianDate(match.lostItem.lostDate)}</p>
          </div>
        </div>

        <div className="rounded-2xl border border-green-200 bg-white p-5">
          <span className="text-xs font-bold uppercase text-green-600">Found Report</span>
          <img
            src={match.foundItem.images[0]?.url || "/demo/black-backpack.svg"}
            alt={match.foundItem.title}
            className="mt-3 h-48 w-full rounded-xl bg-slate-50 object-cover"
          />
          <h2 className="mt-4 text-lg font-bold text-slate-900">{match.foundItem.title}</h2>
          <p className="mt-1 text-xs text-slate-600">{match.foundItem.description}</p>
          <div className="mt-3 space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-600">
            <p><strong>Finder:</strong> {match.foundItem.user.name}</p>
            <p><strong>Location:</strong> {match.foundItem.location.addressHint}, {match.foundItem.location.city} ({match.foundItem.location.pincode})</p>
            <p><strong>Date:</strong> {formatIndianDate(match.foundItem.foundDate)}</p>
          </div>
        </div>
      </div>

      {/* Weighted Score Breakdown */}
      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
        <h3 className="text-base font-bold text-slate-900">Weighted AI Score Breakdown</h3>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {scoreBars.map((bar) => (
            <div key={bar.label}>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>{bar.label}</span>
                <span>{bar.value}%</span>
              </div>
              <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-blue-700"
                  style={{ width: `${Math.min(100, bar.value)}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        {explanations.length > 0 && (
          <div className="mt-6 border-t border-slate-100 pt-4">
            <p className="text-xs font-bold uppercase text-slate-500">Why AI Suggested This Match</p>
            <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
              {explanations.map((e) => (
                <li key={e} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" /> {e}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
