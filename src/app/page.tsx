"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  MapPin,
  Radar,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { IndiaMap, MapMarker } from "@/components/IndiaMap";
import { formatIndianDate, formatINR } from "@/lib/i18n";

interface ItemSummary {
  id: string;
  title: string;
  category: string;
  status: string;
  colour?: string | null;
  rewardAmount?: number | null;
  lostDate?: string;
  foundDate?: string;
  location: { city: string; state: string; pincode: string; addressHint: string };
  images: { url: string; altText?: string | null }[];
}

const FAQS = [
  {
    q: "How does AI image and description matching work?",
    a: "Our 7-agent orchestrator analyses uploaded photos, extracts visual tags, compares natural-language descriptions, colour, brand, geographic proximity, and timestamps to rank potential matches.",
  },
  {
    q: "Is an AI match score enough to claim an item?",
    a: "Never. AI match confidence only alerts the potential owner. Ownership must be verified through private identifying questions about withheld item details before handover is arranged.",
  },
  {
    q: "Are my personal phone number and home address kept private?",
    a: "Yes. Public maps and listings only show approximate public areas and PIN codes. Contact details are withheld until ownership verification succeeds.",
  },
  {
    q: "Which Indian cities are supported?",
    a: "All Indian states and PIN codes are supported, with dedicated hubs in Hyderabad, Bengaluru, Chennai, Mumbai, Delhi, Vijayawada, Visakhapatnam, Kurnool, Anantapur, Tirupati, Kochi, Pune, Kolkata, Jaipur, Ahmedabad, and Lucknow.",
  },
];

export default function HomePage() {
  const { t } = useApp();
  const [markers, setMarkers] = useState<MapMarker[]>([]);
  const [recentLost, setRecentLost] = useState<ItemSummary[]>([]);
  const [recentFound, setRecentFound] = useState<ItemSummary[]>([]);
  const [stats, setStats] = useState({ lostCount: 0, foundCount: 0, recoveredCount: 0, matchCount: 0 });
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    Promise.all([
      fetch("/api/items/map").then((r) => r.json()),
      fetch("/api/items/lost?limit=4").then((r) => r.json()),
      fetch("/api/items/found?limit=4").then((r) => r.json()),
      fetch("/api/health").then((r) => r.json()),
    ])
      .then(([mapData, lostData, foundData, healthData]) => {
        if (mapData.markers) setMarkers(mapData.markers);
        if (lostData.items) setRecentLost(lostData.items);
        if (foundData.items) setRecentFound(foundData.items);
        if (healthData.stats) setStats(healthData.stats);
      })
      .catch(() => {});
  }, []);

  const recoveredItems = recentLost.filter((i) => i.status === "RECOVERED");

  return (
    <div className="bg-white">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-blue-50/70 via-white to-white">
        {/* Subtle Hyderabad skyline SVG watermark */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-44 opacity-[0.07]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 50%, #1d4ed8 1px, transparent 1px), radial-gradient(circle at 80% 30%, #1e3a8a 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-semibold text-blue-800">
              <Sparkles className="h-3.5 w-3.5 text-blue-700" />
              India&apos;s AI-Powered Lost &amp; Found Ecosystem
            </div>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:leading-[1.12]">
              {t.heroTitleLine1}
              <br />
              <span className="text-blue-700">{t.heroTitleLine2}</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              {t.heroDesc}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/report-lost"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-800"
              >
                {t.ctaReportLost}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/report-found"
                className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-6 py-3.5 text-sm font-semibold text-blue-800 shadow-xs transition-all hover:border-blue-300 hover:bg-blue-50"
              >
                {t.ctaReportFound}
              </Link>
              <Link
                href="/explore-map"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-slate-700 hover:text-blue-700"
              >
                <MapPin className="h-4 w-4 text-blue-700" />
                Explore Full India Map
              </Link>
            </div>

            {/* Trust strip */}
            <div className="mt-8 flex flex-wrap items-center gap-6 border-t border-slate-200/80 pt-6 text-xs font-medium text-slate-600">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-red-600" /> Lost Reports
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-green-600" /> Found Reports
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-purple-600" /> AI Potential Matches
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-600" /> Recovered
              </span>
            </div>
          </motion.div>

          {/* Right side: Interactive India Map Preview */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-6"
          >
            <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-lg shadow-slate-200/60">
              <div className="mb-2.5 flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-blue-700" />
                  <span className="text-xs font-bold text-slate-800">
                    Live India Discovery Map (Hyderabad, Bengaluru, Mumbai, Delhi &amp; more)
                  </span>
                </div>
                <Link
                  href="/explore-map"
                  className="text-xs font-semibold text-blue-700 hover:underline"
                >
                  Open Full Map &rarr;
                </Link>
              </div>
              <IndiaMap markers={markers} center={[19.5, 78.9]} zoom={5} heightClass="h-[370px]" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* PLATFORM STATISTICS */}
      <section className="border-b border-slate-100 bg-white py-10">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-5 text-center">
            <p className="text-3xl font-extrabold text-slate-900">{stats.lostCount}</p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Active Lost Reports
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-5 text-center">
            <p className="text-3xl font-extrabold text-green-700">{stats.foundCount}</p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Found Items Logged
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-5 text-center">
            <p className="text-3xl font-extrabold text-purple-700">{stats.matchCount}</p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
              AI Matches Detected
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-blue-50/70 p-5 text-center">
            <p className="text-3xl font-extrabold text-blue-700">{stats.recoveredCount}</p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-blue-800">
              Successfully Recovered
            </p>
          </div>
        </div>
      </section>

      {/* FOUR FEATURE CARDS */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Built for Accuracy, Speed, and Trust
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Every feature is engineered to reunite citizens with their belongings safely.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Sparkles,
                title: t.feature1Title,
                desc: "7 specialised AI agents compare photos, descriptions, brands, colours, dates, and coordinates.",
              },
              {
                icon: TrendingUp,
                title: t.feature2Title,
                desc: "Follow an 8-stage transparent recovery timeline from submission to verified handover.",
              },
              {
                icon: Radar,
                title: t.feature3Title,
                desc: "Search by city, 6-digit Indian PIN code, category, or radius on our live India map.",
              },
              {
                icon: ShieldCheck,
                title: t.feature4Title,
                desc: "Private verification questions ensure only the rightful owner can claim a matched item.",
              },
            ].map((f) => (
              <div
                key={f.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-shadow hover:shadow-md"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOUR-STEP PROCESS */}
      <section className="border-y border-slate-200/80 bg-slate-50/70 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {t.stepsHeading}
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-4">
            {[
              {
                step: "01",
                title: t.step1Title,
                desc: "Submit photographs, description, approximate location, and private identifying traits.",
              },
              {
                step: "02",
                title: t.step2Title,
                desc: "Our multi-agent pipeline scores visual, textual, spatial, and temporal similarity.",
              },
              {
                step: "03",
                title: t.step3Title,
                desc: "Answer private AI-generated verification questions about withheld item details.",
              },
              {
                step: "04",
                title: t.step4Title,
                desc: "Coordinate a safe handover at a verified public hub like a Metro Help Desk.",
              },
            ].map((s) => (
              <div key={s.step} className="relative rounded-2xl border border-slate-200 bg-white p-6">
                <span className="inline-block rounded-lg bg-blue-700 px-2.5 py-1 text-xs font-bold text-white">
                  Step {s.step}
                </span>
                <h3 className="mt-4 text-base font-bold text-slate-900">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RECENTLY REPORTED & RECOVERED ITEMS */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">
                Recent Reports &amp; Recoveries Across India
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Live database records from Hyderabad, Bengaluru, Mumbai, Delhi, and Chennai.
              </p>
            </div>
            <Link
              href="/browse"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50"
            >
              <Search className="h-4 w-4" /> Browse All Items
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[...recentLost.slice(0, 2), ...recentFound.slice(0, 2)].map((item) => (
              <div
                key={item.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-shadow hover:shadow-md"
              >
                <img
                  src={item.images[0]?.url || "/demo/black-backpack.svg"}
                  alt={item.title}
                  className="h-40 w-full bg-slate-50 object-cover"
                />
                <div className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                      {item.category}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {formatIndianDate(item.lostDate || item.foundDate || new Date())}
                    </span>
                  </div>
                  <h3 className="mt-2 truncate text-sm font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-1 truncate text-xs text-slate-500">
                    {item.location.addressHint}, {item.location.city} ({item.location.pincode})
                  </p>
                  {item.rewardAmount ? (
                    <p className="mt-2 text-xs font-semibold text-emerald-700">
                      Reward: {formatINR(item.rewardAmount)}
                    </p>
                  ) : null}
                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                    <span className="font-medium text-slate-700">
                      {item.status.replace(/_/g, " ")}
                    </span>
                    <Link
                      href={`/browse?q=${encodeURIComponent(item.title)}`}
                      className="font-semibold text-blue-700 hover:underline"
                    >
                      Details &rarr;
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {recoveredItems.length > 0 && (
            <div className="mt-10 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-6">
              <div className="flex items-center gap-2 text-emerald-800">
                <CheckCircle2 className="h-5 w-5" />
                <h3 className="text-base font-bold">Recently Recovered Success Story</h3>
              </div>
              <p className="mt-1 text-sm text-slate-700">
                <strong>{recoveredItems[0].title}</strong> was verified and returned safely at{" "}
                {recoveredItems[0].location.city} ({recoveredItems[0].location.pincode}).
              </p>
            </div>
          )}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="border-t border-slate-200/80 bg-slate-50/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-2xl font-extrabold text-slate-900">
            Trusted by Citizens Across India
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                name: "Rahul Reddy",
                city: "Hyderabad, Telangana",
                quote:
                  "I lost my laptop backpack near HITEC City Metro. Within hours, the AI matched Priya's found report and verified my ISRO keychain.",
              },
              {
                name: "Ananya Reddy",
                city: "Vijayawada, Andhra Pradesh",
                quote:
                  "The private verification questions gave me complete peace of mind before meeting at the Railway Station RPF booth.",
              },
              {
                name: "Arjun Sharma",
                city: "Bengaluru, Karnataka",
                quote:
                  "Searching by PIN code on the India Map made it effortless to spot nearby found items around MG Road.",
              },
            ].map((item) => (
              <div key={item.name} className="rounded-2xl border border-slate-200 bg-white p-6">
                <p className="text-sm leading-relaxed text-slate-600">&ldquo;{item.quote}&rdquo;</p>
                <div className="mt-4 border-t border-slate-100 pt-3">
                  <p className="text-sm font-bold text-slate-900">{item.name}</p>
                  <p className="text-xs text-slate-500">{item.city}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-2xl font-extrabold text-slate-900">
            Frequently Asked Questions
          </h2>
          <div className="mt-8 space-y-3">
            {FAQS.map((faq, idx) => {
              const open = openFaq === idx;
              return (
                <div key={faq.q} className="rounded-2xl border border-slate-200 bg-white">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : idx)}
                    className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-bold text-slate-900"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-slate-500 transition-transform ${
                        open ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {open && (
                    <div className="border-t border-slate-100 px-5 py-3 text-sm text-slate-600">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
