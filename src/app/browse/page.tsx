"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { LayoutGrid, List, Map as MapIcon, Search } from "lucide-react";
import { INDIAN_CITIES, INDIAN_STATES, ITEM_CATEGORIES } from "@/lib/india-data";
import { formatIndianDate, formatINR } from "@/lib/i18n";
import { IndiaMap, MapMarker } from "@/components/IndiaMap";

interface BrowseItem {
  id: string;
  type: "LOST" | "FOUND";
  title: string;
  category: string;
  description: string;
  colour?: string | null;
  brand?: string | null;
  status: string;
  rewardAmount?: number | null;
  date: string;
  location: {
    city: string;
    state: string;
    pincode: string;
    addressHint: string;
    latitude: number;
    longitude: number;
  };
  images: { url: string }[];
}

export default function BrowseItemsPage() {
  const [items, setItems] = useState<BrowseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [typeFilter, setTypeFilter] = useState<"ALL" | "LOST" | "FOUND">("ALL");
  const [category, setCategory] = useState("All");
  const [city, setCity] = useState("All");
  const [state, setState] = useState("All");
  const [pincode, setPincode] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list" | "map">("grid");

  const loadItems = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (category !== "All") params.set("category", category);
    if (city !== "All") params.set("city", city);
    if (state !== "All") params.set("state", state);
    if (pincode.trim()) params.set("pincode", pincode.trim());

    try {
      const [lostRes, foundRes] = await Promise.all([
        typeFilter === "FOUND"
          ? Promise.resolve({ items: [] })
          : fetch(`/api/items/lost?${params.toString()}`).then((r) => r.json()),
        typeFilter === "LOST"
          ? Promise.resolve({ items: [] })
          : fetch(`/api/items/found?${params.toString()}`).then((r) => r.json()),
      ]);

      const lostMapped: BrowseItem[] = (lostRes.items || []).map((i: Record<string, unknown>) => ({
        ...(i as Omit<BrowseItem, "type" | "date">),
        type: "LOST",
        date: String(i.lostDate),
      }));
      const foundMapped: BrowseItem[] = (foundRes.items || []).map((i: Record<string, unknown>) => ({
        ...(i as Omit<BrowseItem, "type" | "date">),
        type: "FOUND",
        date: String(i.foundDate),
      }));

      setItems(
        [...lostMapped, ...foundMapped].sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
        )
      );
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [q, typeFilter, category, city, state, pincode]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const mapMarkers: MapMarker[] = items.map((i) => ({
    id: i.id,
    markerType: i.status === "RECOVERED" ? "RECOVERED" : i.type,
    title: i.title,
    category: i.category,
    city: i.location.city,
    state: i.location.state,
    pincode: i.location.pincode,
    addressHint: i.location.addressHint,
    latitude: i.location.latitude,
    longitude: i.location.longitude,
    reportDate: i.date,
    status: i.status,
    imageUrl: i.images[0]?.url || "/demo/black-backpack.svg",
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Browse Lost &amp; Found Items
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Search across India by keyword, category, city, state, or 6-digit PIN code.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
          {[
            { id: "grid", icon: LayoutGrid, label: "Grid" },
            { id: "list", icon: List, label: "List" },
            { id: "map", icon: MapIcon, label: "Map" },
          ].map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setViewMode(v.id as "grid" | "list" | "map")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                viewMode === v.id ? "bg-white text-blue-700 shadow-xs" : "text-slate-600"
              }`}
            >
              <v.icon className="h-3.5 w-3.5" /> {v.label}
            </button>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-6">
        <div className="lg:col-span-2">
          <label htmlFor="br-q" className="block text-[11px] font-bold uppercase text-slate-500">
            Keyword Search
          </label>
          <div className="relative mt-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              id="br-q"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Backpack, Wildcraft, AirPods..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm"
            />
          </div>
        </div>

        <div>
          <label htmlFor="br-type" className="block text-[11px] font-bold uppercase text-slate-500">
            Report Type
          </label>
          <select
            id="br-type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as "ALL" | "LOST" | "FOUND")}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
          >
            <option value="ALL">All Reports</option>
            <option value="LOST">Lost Only</option>
            <option value="FOUND">Found Only</option>
          </select>
        </div>

        <div>
          <label htmlFor="br-cat" className="block text-[11px] font-bold uppercase text-slate-500">
            Category
          </label>
          <select
            id="br-cat"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
          >
            <option value="All">All Categories</option>
            {ITEM_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="br-city" className="block text-[11px] font-bold uppercase text-slate-500">
            City
          </label>
          <select
            id="br-city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
          >
            <option value="All">All Cities</option>
            {INDIAN_CITIES.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="br-pin" className="block text-[11px] font-bold uppercase text-slate-500">
            PIN Code
          </label>
          <input
            id="br-pin"
            maxLength={6}
            value={pincode}
            onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
            placeholder="500081"
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
        <span>{loading ? "Searching..." : `${items.length} item(s) found`}</span>
        <select
          aria-label="Filter by Indian state"
          value={state}
          onChange={(e) => setState(e.target.value)}
          className="rounded-lg border border-slate-200 px-2 py-1 text-xs"
        >
          <option value="All">All States</option>
          {INDIAN_STATES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {/* Results */}
      <div className="mt-6">
        {viewMode === "map" ? (
          <IndiaMap markers={mapMarkers} heightClass="h-[520px]" />
        ) : items.length === 0 && !loading ? (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-12 text-center text-sm text-slate-600">
            No items matched your filters. Try clearing the PIN code or switching cities.
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <div
                key={`${item.type}-${item.id}`}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
              >
                <img
                  src={item.images[0]?.url || "/demo/black-backpack.svg"}
                  alt={item.title}
                  className="h-44 w-full bg-slate-50 object-cover"
                />
                <div className="p-5">
                  <div className="flex items-center justify-between text-xs">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-bold ${
                        item.type === "LOST"
                          ? "bg-red-50 text-red-700"
                          : "bg-green-50 text-green-700"
                      }`}
                    >
                      {item.type}
                    </span>
                    <span className="text-slate-500">{formatIndianDate(item.date)}</span>
                  </div>
                  <h3 className="mt-2 text-base font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600">{item.description}</p>
                  <p className="mt-2 text-xs font-medium text-slate-500">
                    {item.location.addressHint}, {item.location.city} ({item.location.pincode})
                  </p>
                  {item.rewardAmount ? (
                    <p className="mt-1 text-xs font-semibold text-emerald-700">
                      Reward: {formatINR(item.rewardAmount)}
                    </p>
                  ) : null}
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                    <span className="font-semibold text-slate-700">
                      {item.status.replace(/_/g, " ")}
                    </span>
                    <Link href="/matches" className="font-bold text-blue-700 hover:underline">
                      Check AI Matches &rarr;
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={`${item.type}-${item.id}`}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
              >
                <img
                  src={item.images[0]?.url || "/demo/black-backpack.svg"}
                  alt={item.title}
                  className="h-24 w-32 rounded-xl bg-slate-50 object-cover"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span
                      className={`rounded-full px-2 py-0.5 font-bold ${
                        item.type === "LOST"
                          ? "bg-red-50 text-red-700"
                          : "bg-green-50 text-green-700"
                      }`}
                    >
                      {item.type}
                    </span>
                    <span className="text-slate-500">{item.category}</span>
                    <span className="text-slate-400">•</span>
                    <span className="text-slate-500">{formatIndianDate(item.date)}</span>
                  </div>
                  <h3 className="mt-1 text-base font-bold text-slate-900">{item.title}</h3>
                  <p className="text-xs text-slate-600">
                    {item.location.addressHint}, {item.location.city}, {item.location.state} (
                    {item.location.pincode})
                  </p>
                </div>
                <div className="text-right text-xs">
                  <span className="block font-semibold text-slate-700">
                    {item.status.replace(/_/g, " ")}
                  </span>
                  <Link href="/matches" className="mt-1 inline-block font-bold text-blue-700">
                    AI Matches &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
