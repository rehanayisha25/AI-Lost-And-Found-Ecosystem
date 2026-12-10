"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Cpu,
  ImagePlus,
  MapPin,
  Sparkles,
  Upload,
} from "lucide-react";
import { useApp } from "./AppProvider";
import { IndiaMap } from "./IndiaMap";
import {
  INDIAN_CITIES,
  INDIAN_STATES,
  ITEM_CATEGORIES,
  ITEM_COLOURS,
  findCityByName,
} from "@/lib/india-data";

interface ReportFormProps {
  mode: "LOST" | "FOUND";
}

interface OrchestrationResponse {
  item: { id: string; title: string };
  aiOrchestration: {
    runId: string;
    matchesCreated: number;
    topMatchId: string | null;
    topScore: number | null;
    agentLogs: { agentName: string; status: string; durationMs: number; summary: string }[];
  };
}

export function ReportForm({ mode }: ReportFormProps) {
  const { user, loadingUser } = useApp();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<OrchestrationResponse | null>(null);

  const [form, setForm] = useState({
    title: "",
    category: "Backpacks",
    description: "",
    brand: "",
    colour: "Black",
    identifyingFeatures: "",
    visibleCharacteristics: "",
    privateCharacteristics: "",
    contactPreference: "IN_APP_ONLY" as "IN_APP_ONLY" | "VERIFIED_HANDOVER",
    rewardAmount: "",
    eventDate: new Date().toISOString().slice(0, 10),
    approximateTime: "06:00 PM",
    state: "Telangana",
    city: "Hyderabad",
    district: "Hyderabad",
    pincode: "500081",
    addressHint: "",
    latitude: 17.385,
    longitude: 78.4867,
    imageUrls: [] as string[],
  });

  const handleCityChange = (cityName: string) => {
    const found = findCityByName(cityName);
    if (found) {
      setForm((prev) => ({
        ...prev,
        city: found.name,
        state: found.state,
        district: found.district,
        pincode: found.pincode,
        latitude: found.latitude,
        longitude: found.longitude,
      }));
    } else {
      setForm((prev) => ({ ...prev, city: cityName }));
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    setError("");
    try {
      const uploaded: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const fd = new FormData();
        fd.append("file", files[i]);
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Upload failed");
        uploaded.push(data.url);
      }
      setForm((prev) => ({ ...prev, imageUrls: [...prev.imageUrls, ...uploaded] }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const endpoint = mode === "LOST" ? "/api/items/lost" : "/api/items/found";
      const payload =
        mode === "LOST"
          ? {
              title: form.title,
              category: form.category,
              description: form.description,
              brand: form.brand,
              colour: form.colour,
              identifyingFeatures: form.identifyingFeatures,
              rewardAmount: form.rewardAmount ? Number(form.rewardAmount) : null,
              lostDate: form.eventDate,
              approximateTime: form.approximateTime,
              state: form.state,
              city: form.city,
              district: form.district,
              pincode: form.pincode,
              addressHint: form.addressHint,
              latitude: form.latitude,
              longitude: form.longitude,
              imageUrls: form.imageUrls,
            }
          : {
              title: form.title,
              category: form.category,
              description: form.description,
              brand: form.brand,
              colour: form.colour,
              visibleCharacteristics: form.visibleCharacteristics,
              privateCharacteristics: form.privateCharacteristics,
              contactPreference: form.contactPreference,
              foundDate: form.eventDate,
              approximateTime: form.approximateTime,
              state: form.state,
              city: form.city,
              district: form.district,
              pincode: form.pincode,
              addressHint: form.addressHint,
              latitude: form.latitude,
              longitude: form.longitude,
              imageUrls: form.imageUrls,
            };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to submit report");
        return;
      }
      setResult(data);
    } catch {
      setError("Network error while submitting report.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!loadingUser && !user) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
        <AlertCircle className="mx-auto h-10 w-10 text-blue-700" />
        <h2 className="mt-3 text-xl font-bold text-slate-900">Sign In Required</h2>
        <p className="mt-2 text-sm text-slate-600">
          Please log in or create an account to submit a {mode === "LOST" ? "Lost" : "Found"} item
          report and receive real-time AI match alerts.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/login"
            className="rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
          >
            Login
          </Link>
          <Link
            href="/register"
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Sign Up
          </Link>
        </div>
      </div>
    );
  }

  if (result) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center gap-3 text-emerald-700">
          <CheckCircle2 className="h-8 w-8" />
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Report Submitted &amp; Analysed by AI Agents
            </h2>
            <p className="text-xs text-slate-500">
              Orchestrator Run ID: {result.aiOrchestration.runId}
            </p>
          </div>
        </div>

        {result.aiOrchestration.matchesCreated > 0 && result.aiOrchestration.topMatchId ? (
          <div className="mt-6 rounded-2xl border border-purple-200 bg-purple-50/70 p-5">
            <div className="flex items-center gap-2 text-purple-900">
              <Sparkles className="h-5 w-5" />
              <h3 className="text-base font-bold">
                POTENTIAL MATCH FOUND ({result.aiOrchestration.topScore}% AI Confidence)
              </h3>
            </div>
            <p className="mt-1 text-sm text-purple-800">
              Our multi-agent matching engine found {result.aiOrchestration.matchesCreated} candidate
              match(es) in the database!
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                href={`/matches/${result.aiOrchestration.topMatchId}`}
                className="rounded-xl bg-purple-700 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-800"
              >
                Inspect Match &amp; Verify Ownership
              </Link>
              <Link
                href="/explore-map"
                className="rounded-xl border border-purple-300 bg-white px-4 py-2 text-sm font-semibold text-purple-800"
              >
                View Purple Marker on India Map
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-blue-200 bg-blue-50/60 p-5">
            <p className="text-sm font-medium text-blue-900">
              No immediate match crossed the 45% threshold yet. Your report is active on the India
              Map, and Agent 6 will notify you automatically when a matching report arrives.
            </p>
          </div>
        )}

        <div className="mt-6">
          <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600">
            <Cpu className="h-4 w-4 text-blue-700" /> 7-Agent Execution Trace
          </h4>
          <div className="mt-3 space-y-2">
            {result.aiOrchestration.agentLogs.map((log, i) => (
              <div
                key={`${log.agentName}-${i}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs"
              >
                <span className="font-bold text-slate-800">{log.agentName}</span>
                <span className="text-slate-600">{log.summary}</span>
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-800">
                  {log.status} ({log.durationMs}ms)
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 flex gap-3">
          <Link
            href="/dashboard"
            className="rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Go to Dashboard
          </Link>
          <Link
            href="/my-reports"
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700"
          >
            View My Reports
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      {/* Stepper */}
      <div className="mb-8 flex items-center justify-between border-b border-slate-100 pb-4">
        {[
          { num: 1, label: "Item Details" },
          { num: 2, label: "Photographs" },
          { num: 3, label: "Location & Time" },
        ].map((s) => (
          <button
            key={s.num}
            type="button"
            onClick={() => setStep(s.num)}
            className={`flex items-center gap-2 text-xs font-bold sm:text-sm ${
              step === s.num ? "text-blue-700" : "text-slate-400"
            }`}
          >
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                step === s.num
                  ? "bg-blue-700 text-white"
                  : step > s.num
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-200 text-slate-600"
              }`}
            >
              {s.num}
            </span>
            {s.label}
          </button>
        ))}
      </div>

      {error && (
        <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {step === 1 && (
          <>
            <div>
              <label htmlFor="item-title" className="block text-xs font-bold uppercase text-slate-600">
                Item Name *
              </label>
              <input
                id="item-title"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder={
                  mode === "LOST"
                    ? "e.g. Black Wildcraft Laptop Backpack"
                    : "e.g. Black Laptop Backpack Found near Metro"
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="item-cat" className="block text-xs font-bold uppercase text-slate-600">
                  Category *
                </label>
                <select
                  id="item-cat"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                >
                  {ITEM_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="item-colour" className="block text-xs font-bold uppercase text-slate-600">
                  Colour
                </label>
                <select
                  id="item-colour"
                  value={form.colour}
                  onChange={(e) => setForm({ ...form, colour: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                >
                  {ITEM_COLOURS.map((col) => (
                    <option key={col} value={col}>
                      {col}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="item-brand" className="block text-xs font-bold uppercase text-slate-600">
                  Brand (if known)
                </label>
                <input
                  id="item-brand"
                  value={form.brand}
                  onChange={(e) => setForm({ ...form, brand: e.target.value })}
                  placeholder="e.g. Wildcraft, Apple, Titan"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="item-desc" className="block text-xs font-bold uppercase text-slate-600">
                Public Description *
              </label>
              <textarea
                id="item-desc"
                required
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe size, general appearance, and where it was lost or found..."
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
              />
            </div>

            {mode === "LOST" ? (
              <>
                <div>
                  <label htmlFor="item-ident" className="block text-xs font-bold uppercase text-slate-600">
                    Private Identifying Characteristics (Kept Secret for Verification) *
                  </label>
                  <textarea
                    id="item-ident"
                    required
                    rows={2}
                    value={form.identifyingFeatures}
                    onChange={(e) => setForm({ ...form, identifyingFeatures: e.target.value })}
                    placeholder="e.g. Blue ISRO keychain on side zipper, Metro card inside front pocket..."
                    className="mt-1 w-full rounded-xl border border-blue-200 bg-blue-50/40 px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="item-reward" className="block text-xs font-bold uppercase text-slate-600">
                    Optional Reward (₹ INR)
                  </label>
                  <input
                    id="item-reward"
                    type="number"
                    min={0}
                    value={form.rewardAmount}
                    onChange={(e) => setForm({ ...form, rewardAmount: e.target.value })}
                    placeholder="e.g. 1500"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                  />
                </div>
              </>
            ) : (
              <>
                <div>
                  <label htmlFor="item-vis" className="block text-xs font-bold uppercase text-slate-600">
                    Visible Characteristics *
                  </label>
                  <input
                    id="item-vis"
                    required
                    value={form.visibleCharacteristics}
                    onChange={(e) => setForm({ ...form, visibleCharacteristics: e.target.value })}
                    placeholder="e.g. Black fabric, reflective piping, 2 main compartments"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="item-priv" className="block text-xs font-bold uppercase text-slate-600">
                    Withheld Private Details (Never Shown Publicly — Used to Verify Owner) *
                  </label>
                  <textarea
                    id="item-priv"
                    required
                    rows={2}
                    value={form.privateCharacteristics}
                    onChange={(e) => setForm({ ...form, privateCharacteristics: e.target.value })}
                    placeholder="e.g. Keychain design, inside contents, scratch or sticker..."
                    className="mt-1 w-full rounded-xl border border-blue-200 bg-blue-50/40 px-3 py-2.5 text-sm"
                  />
                </div>
              </>
            )}

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="rounded-xl bg-blue-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
              >
                Next: Photographs &rarr;
              </button>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center">
              <ImagePlus className="mx-auto h-10 w-10 text-blue-700" />
              <p className="mt-2 text-sm font-semibold text-slate-800">
                Upload Item Photographs (JPEG, PNG, WebP — max 5 MB)
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Agent 1 (Image Analysis) extracts visual features to match against reports.
              </p>
              <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800">
                <Upload className="h-4 w-4" />
                {uploading ? "Uploading..." : "Choose Images"}
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/svg+xml"
                  onChange={handleImageUpload}
                  className="sr-only"
                />
              </label>

              <div className="mt-4">
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      imageUrls: ["/demo/black-backpack.svg"],
                    }))
                  }
                  className="text-xs font-semibold text-blue-700 hover:underline"
                >
                  Or attach sample backpack photo for quick demo
                </button>
              </div>
            </div>

            {form.imageUrls.length > 0 && (
              <div className="grid grid-cols-3 gap-3">
                {form.imageUrls.map((url, idx) => (
                  <div key={`${url}-${idx}`} className="overflow-hidden rounded-xl border border-slate-200">
                    <img src={url} alt={`Preview ${idx + 1}`} className="h-28 w-full object-cover" />
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700"
              >
                &larr; Back
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="rounded-xl bg-blue-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
              >
                Next: Location &amp; Time &rarr;
              </button>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="ev-date" className="block text-xs font-bold uppercase text-slate-600">
                  {mode === "LOST" ? "Lost Date *" : "Found Date *"}
                </label>
                <input
                  id="ev-date"
                  type="date"
                  required
                  value={form.eventDate}
                  onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="ev-time" className="block text-xs font-bold uppercase text-slate-600">
                  Approximate Time (IST)
                </label>
                <input
                  id="ev-time"
                  value={form.approximateTime}
                  onChange={(e) => setForm({ ...form, approximateTime: e.target.value })}
                  placeholder="e.g. 06:30 PM"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="ev-city" className="block text-xs font-bold uppercase text-slate-600">
                  City *
                </label>
                <select
                  id="ev-city"
                  value={form.city}
                  onChange={(e) => handleCityChange(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                >
                  {INDIAN_CITIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="ev-state" className="block text-xs font-bold uppercase text-slate-600">
                  State *
                </label>
                <select
                  id="ev-state"
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                >
                  {INDIAN_STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="ev-pin" className="block text-xs font-bold uppercase text-slate-600">
                  6-Digit PIN Code *
                </label>
                <input
                  id="ev-pin"
                  required
                  maxLength={6}
                  pattern="\d{6}"
                  value={form.pincode}
                  onChange={(e) => setForm({ ...form, pincode: e.target.value.replace(/\D/g, "") })}
                  placeholder="500081"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="ev-hint" className="block text-xs font-bold uppercase text-slate-600">
                Approximate Public Landmark / Area (Never exact home address) *
              </label>
              <input
                id="ev-hint"
                required
                value={form.addressHint}
                onChange={(e) => setForm({ ...form, addressHint: e.target.value })}
                placeholder="e.g. Near HITEC City Metro Station Gate 2"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <MapPin className="h-4 w-4 text-blue-700" />
                Click on the map to fine-tune approximate pin ({form.latitude}, {form.longitude})
              </p>
              <IndiaMap
                markers={[]}
                center={[form.latitude, form.longitude]}
                zoom={12}
                heightClass="h-[240px]"
                selectable
                selectedPin={[form.latitude, form.longitude]}
                onSelectLocation={(lat, lng) =>
                  setForm((prev) => ({ ...prev, latitude: lat, longitude: lng }))
                }
              />
            </div>

            <div className="flex justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700"
              >
                &larr; Back
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-blue-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
              >
                {submitting
                  ? "Running 7 AI Agents..."
                  : mode === "LOST"
                  ? "Submit Lost Report & Run AI Match"
                  : "Submit Found Report & Run AI Match"}
              </button>
            </div>
          </>
        )}
      </form>
    </div>
  );
}
