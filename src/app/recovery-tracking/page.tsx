"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Circle, MapPin } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { findCityByName } from "@/lib/india-data";

interface RecoveryItem {
  id: string;
  status: string;
  meetupHub?: string | null;
  handoverNotes?: string | null;
  timelineJson: string;
  owner: { name: string };
  finder: { name: string };
  match: {
    id: string;
    overallScore: number;
    lostItem: { title: string; location: { city: string } };
    foundItem: { title: string };
  };
}

export default function RecoveryTrackingPage() {
  const { user } = useApp();
  const [recoveries, setRecoveries] = useState<RecoveryItem[]>([]);
  const [selectedHub, setSelectedHub] = useState<Record<string, string>>({});
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const load = async () => {
    const res = await fetch("/api/recovery");
    if (res.ok) {
      const d = await res.json();
      setRecoveries(d.recoveries || []);
    }
  };

  useEffect(() => {
    if (user) load();
  }, [user]);

  const updateStatus = async (
    id: string,
    status: "RECOVERY_ARRANGED" | "RECOVERED" | "CLOSED",
    meetupHub?: string
  ) => {
    setUpdatingId(id);
    await fetch("/api/recovery", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status, meetupHub }),
    });
    await load();
    setUpdatingId(null);
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <Link href="/login" className="rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white">
          Sign In to Track Recoveries
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
        Recovery Progress &amp; Handover Coordination
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        8-stage verified recovery timeline with safe public Indian Metro &amp; Railway Police meetup hubs.
      </p>

      <div className="mt-8 space-y-6">
        {recoveries.map((rec) => {
          let timeline: { step: string; completed: boolean; timestamp: string | null }[] = [];
          try {
            timeline = JSON.parse(rec.timelineJson);
          } catch {
            timeline = [];
          }
          const cityObj = findCityByName(rec.match.lostItem.location.city);
          const hubs = cityObj?.meetupHubs || ["Local Metro Station Help Desk"];

          return (
            <div key={rec.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {rec.match.lostItem.title}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Owner: {rec.owner.name} &bull; Finder: {rec.finder.name} &bull; AI Confidence:{" "}
                    {rec.match.overallScore}%
                  </p>
                </div>
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-800">
                  {rec.status.replace(/_/g, " ")}
                </span>
              </div>

              {/* 8-Step Visual Timeline */}
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {timeline.map((t) => (
                  <div
                    key={t.step}
                    className={`rounded-xl border p-3 text-xs ${
                      t.completed
                        ? "border-emerald-200 bg-emerald-50/50 text-emerald-900"
                        : "border-slate-200 bg-slate-50 text-slate-500"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold">
                      {t.completed ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <Circle className="h-4 w-4 text-slate-400" />
                      )}
                      <span>{t.step}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Actions */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <MapPin className="h-4 w-4 text-blue-700" />
                  <select
                    aria-label="Select safe public meetup hub"
                    value={selectedHub[rec.id] || rec.meetupHub || hubs[0]}
                    onChange={(e) => setSelectedHub({ ...selectedHub, [rec.id]: e.target.value })}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs"
                  >
                    {hubs.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap gap-2">
                  {rec.status === "VERIFICATION_PENDING" && (
                    <Link
                      href={`/verification/${rec.match.id}`}
                      className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white"
                    >
                      Complete Verification
                    </Link>
                  )}
                  {(rec.status === "OWNERSHIP_VERIFIED" || rec.status === "VERIFICATION_PENDING") && (
                    <button
                      type="button"
                      disabled={updatingId === rec.id}
                      onClick={() =>
                        updateStatus(
                          rec.id,
                          "RECOVERY_ARRANGED",
                          selectedHub[rec.id] || rec.meetupHub || hubs[0]
                        )
                      }
                      className="rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                    >
                      Arrange Safe Handover
                    </button>
                  )}
                  {rec.status === "RECOVERY_ARRANGED" && (
                    <button
                      type="button"
                      disabled={updatingId === rec.id}
                      onClick={() => updateStatus(rec.id, "RECOVERED")}
                      className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      Mark Successfully Recovered
                    </button>
                  )}
                  {rec.status === "RECOVERED" && (
                    <button
                      type="button"
                      disabled={updatingId === rec.id}
                      onClick={() => updateStatus(rec.id, "CLOSED")}
                      className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
                    >
                      Close Case
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
