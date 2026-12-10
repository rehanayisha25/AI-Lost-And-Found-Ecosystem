import React from "react";
import Link from "next/link";
import { Cpu, Lock, MapPin, ShieldCheck } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
          About THE LOST &amp; FOUND DETECTIVE
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600">
          Built for India&apos;s metro stations, campuses, airports, and public spaces — combining
          multi-agent AI intelligence with strict privacy and ownership verification.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
        {[
          {
            icon: Cpu,
            title: "7 Specialised AI Agents",
            desc: "Image Analysis, Description Understanding, Matching, Location & Time, Verification, Notification, and Recovery Coordination agents collaborate automatically.",
          },
          {
            icon: ShieldCheck,
            title: "Zero Auto-Claim Policy",
            desc: "An AI match score alone is never treated as proof of ownership. Every claimant must answer private verification questions about withheld item details.",
          },
          {
            icon: MapPin,
            title: "India-First Geospatial Design",
            desc: "Supports 6-digit Indian PIN codes, 16+ major Indian cities, IST (Asia/Kolkata) timestamps, ₹ rewards, and English, Hindi, and Telugu.",
          },
          {
            icon: Lock,
            title: "Privacy-By-Default",
            desc: "Exact residential addresses and personal phone numbers are never shown publicly. Handovers are coordinated at verified public Metro or Railway Police hubs.",
          },
        ].map((card) => (
          <div key={card.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <card.icon className="h-6 w-6 text-blue-700" />
            <h2 className="mt-3 text-lg font-bold text-slate-900">{card.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{card.desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 rounded-2xl border border-blue-200 bg-blue-50/60 p-8 text-center">
        <h2 className="text-xl font-bold text-slate-900">View Our Technical Evaluation</h2>
        <p className="mt-2 text-sm text-slate-600">
          Inspect our live 7-parameter hackathon judging evaluation, test results, and Google services status.
        </p>
        <Link
          href="/evaluation-report"
          className="mt-4 inline-block rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
        >
          Open Hackathon Evaluation Report
        </Link>
      </div>
    </div>
  );
}
