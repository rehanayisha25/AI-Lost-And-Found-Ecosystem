"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ShieldAlert, Sparkles } from "lucide-react";
import { useApp } from "@/components/AppProvider";

interface MatchItem {
  id: string;
  overallScore: number;
  status: string;
  explanationJson: string;
  lostItem: {
    id: string;
    title: string;
    category: string;
    location: { city: string };
    images: { url: string }[];
  };
  foundItem: {
    id: string;
    title: string;
    location: { city: string };
    images: { url: string }[];
  };
  recoveryRequest?: { id: string; status: string } | null;
}

export default function MatchesPage() {
  const { user, loadingUser } = useApp();
  const [matches, setMatches] = useState<MatchItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    fetch("/api/matches")
      .then((r) => r.json())
      .then((d) => setMatches(d.matches || []))
      .finally(() => setLoading(false));
  }, [user]);

  if (!loadingUser && !user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Sign In to View AI Matches</h1>
        <p className="mt-2 text-sm text-slate-600">
          AI match results and ownership verification are private to participating users.
        </p>
        <Link href="/login" className="mt-4 inline-block rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white">
          Login
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            AI Match Results
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Ranked matches combining visual features, description, colour/brand, location, and time.
          </p>
        </div>
        <Link
          href="/explore-map"
          className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50"
        >
          View Purple Markers on India Map
        </Link>
      </div>

      {loading ? (
        <div className="mt-8 text-sm text-slate-500">Loading AI matches...</div>
      ) : matches.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-10 text-center text-sm text-slate-600">
          No AI matches found for your reports yet. Submit a Lost or Found report to trigger the 7-agent matcher.
        </div>
      ) : (
        <div className="mt-8 space-y-5">
          {matches.map((m) => {
            let explanations: string[] = [];
            try {
              explanations = JSON.parse(m.explanationJson);
            } catch {
              explanations = [];
            }

            return (
              <div
                key={m.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-800">
                      <Sparkles className="h-3.5 w-3.5" />
                      POTENTIAL MATCH FOUND — {m.overallScore}% AI Confidence
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                      {m.status.replace(/_/g, " ")}
                    </span>
                  </div>
                  <span className="text-xs text-slate-500">
                    Location: {m.lostItem.location.city}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div className="flex items-center gap-4">
                    <img
                      src={m.lostItem.images[0]?.url || "/demo/black-backpack.svg"}
                      alt={m.lostItem.title}
                      className="h-20 w-24 rounded-xl bg-slate-50 object-cover"
                    />
                    <div>
                      <p className="text-[11px] font-bold uppercase text-red-600">Lost Item</p>
                      <h3 className="text-sm font-bold text-slate-900">{m.lostItem.title}</h3>
                      <p className="text-xs text-slate-500">{m.lostItem.category}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <img
                      src={m.foundItem.images[0]?.url || "/demo/black-backpack.svg"}
                      alt={m.foundItem.title}
                      className="h-20 w-24 rounded-xl bg-slate-50 object-cover"
                    />
                    <div>
                      <p className="text-[11px] font-bold uppercase text-green-600">Found Item</p>
                      <h3 className="text-sm font-bold text-slate-900">{m.foundItem.title}</h3>
                      <p className="text-xs text-slate-500">{m.foundItem.location.city}</p>
                    </div>
                  </div>
                </div>

                {explanations.length > 0 && (
                  <div className="mt-4 rounded-xl bg-slate-50 p-3.5">
                    <p className="text-xs font-bold text-slate-700">Matching Evidence:</p>
                    <ul className="mt-1.5 grid grid-cols-1 gap-1 text-xs text-slate-600 sm:grid-cols-2">
                      {explanations.map((ex) => (
                        <li key={ex} className="flex items-center gap-1.5">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> {ex}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <p className="flex items-center gap-1.5 text-xs text-amber-700">
                    <ShieldAlert className="h-4 w-4" />
                    AI confidence alone is never proof of ownership. Complete verification below.
                  </p>
                  <div className="flex gap-2.5">
                    <Link
                      href={`/matches/${m.id}`}
                      className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      View Score Breakdown
                    </Link>
                    <Link
                      href={`/verification/${m.id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                    >
                      Verify Ownership <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
