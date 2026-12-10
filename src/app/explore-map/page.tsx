"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { LayoutGrid, Map as MapIcon, MapPin, Search } from "lucide-react";
import { IndiaMap, MapMarker } from "@/components/IndiaMap";
import { INDIAN_CITIES, ITEM_CATEGORIES, findCityByName } from "@/lib/india-data";
import { formatIndianDate } from "@/lib/i18n";

export default function ExploreMapPage() {
  const [markers, setMarkers] = useState<MapMarker[]>([]);
  const [loading, setLoading] = useState(true);
  const [city, setCity] = useState("All");
  const [pincode, setPincode] = useState("");
  const [category, setCategory] = useState("All");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [dateAfter, setDateAfter] = useState("");
  const [viewMode, setViewMode] = useState<"map" | "cards">("map");
  const [center, setCenter] = useState<[number, number]>([20.5937, 78.9629]);
  const [zoom, setZoom] = useState(5);

  const fetchMarkers = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (city !== "All") params.set("city", city);
    if (pincode.trim()) params.set("pincode", pincode.trim());
    if (category !== "All") params.set("category", category);
    if (typeFilter !== "ALL") params.set("type", typeFilter);

    const selectedCityObj = city !== "All" ? findCityByName(city) : undefined;
    if (selectedCityObj) {
      params.set("lat", String(selectedCityObj.latitude));
      params.set("lng", String(selectedCityObj.longitude));
      setCenter([selectedCityObj.latitude, selectedCityObj.longitude]);
      setZoom(12);
    } else {
      setCenter([20.5937, 78.9629]);
      setZoom(5);
    }

    try {
      const res = await fetch(`/api/items/map?${params.toString()}`);
      const data = await res.json();
      let list: MapMarker[] = data.markers || [];
      if (dateAfter) {
        const afterMs = new Date(dateAfter).getTime();
        list = list.filter((m) => new Date(m.reportDate).getTime() >= afterMs);
      }
      setMarkers(list);
    } catch {
      setMarkers([]);
    } finally {
      setLoading(false);
    }
  }, [city, pincode, category, typeFilter, dateAfter]);

  useEffect(() => {
    fetchMarkers();
  }, [fetchMarkers]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Explore India Lost &amp; Found Map
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Interactive OpenStreetMap discovery across 16+ Indian cities and 6-digit PIN codes.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1">
          <button
            type="button"
            onClick={() => setViewMode("map")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
              viewMode === "map" ? "bg-white text-blue-700 shadow-xs" : "text-slate-600"
            }`}
          >
            <MapIcon className="h-3.5 w-3.5" /> Map View
          </button>
          <button
            type="button"
            onClick={() => setViewMode("cards")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
              viewMode === "cards" ? "bg-white text-blue-700 shadow-xs" : "text-slate-600"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" /> Card View
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label htmlFor="map-city" className="block text-[11px] font-bold uppercase text-slate-500">
            Indian City
          </label>
          <select
            id="map-city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
          >
            <option value="All">All India</option>
            {INDIAN_CITIES.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name} ({c.state})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="map-pin" className="block text-[11px] font-bold uppercase text-slate-500">
            6-Digit PIN Code
          </label>
          <div className="relative mt-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              id="map-pin"
              type="text"
              maxLength={6}
              placeholder="e.g. 500081"
              value={pincode}
              onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm"
            />
          </div>
        </div>

        <div>
          <label htmlFor="map-cat" className="block text-[11px] font-bold uppercase text-slate-500">
            Category
          </label>
          <select
            id="map-cat"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
          >
            <option value="All">All Categories</option>
            {ITEM_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="map-type" className="block text-[11px] font-bold uppercase text-slate-500">
            Marker Type
          </label>
          <select
            id="map-type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
          >
            <option value="ALL">All Markers</option>
            <option value="LOST">Red — Lost Items</option>
            <option value="FOUND">Green — Found Items</option>
            <option value="MATCH">Purple — AI Matches</option>
            <option value="RECOVERED">Blue — Recovered Items</option>
          </select>
        </div>

        <div>
          <label htmlFor="map-date" className="block text-[11px] font-bold uppercase text-slate-500">
            Reported After
          </label>
          <input
            id="map-date"
            type="date"
            value={dateAfter}
            onChange={(e) => setDateAfter(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
          />
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-xs font-medium text-slate-600">
        <div className="flex flex-wrap items-center gap-5">
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-red-600" /> Lost Items
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-green-600" /> Found Items
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-purple-600" /> Potential AI Matches
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-blue-600" /> Recovered Items
          </span>
        </div>
        <span>
          {loading ? "Refreshing markers..." : `Showing ${markers.length} location markers`}
        </span>
      </div>

      {/* Map or Cards */}
      <div className="mt-4">
        {viewMode === "map" ? (
          <IndiaMap markers={markers} center={center} zoom={zoom} heightClass="h-[560px]" />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {markers.map((m) => (
              <div
                key={m.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
              >
                <img
                  src={m.imageUrl}
                  alt={m.title}
                  className="h-40 w-full bg-slate-50 object-cover"
                />
                <div className="p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-blue-700">{m.markerType}</span>
                    <span className="text-slate-500">{formatIndianDate(m.reportDate)}</span>
                  </div>
                  <h3 className="mt-1.5 text-base font-bold text-slate-900">{m.title}</h3>
                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-600">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    {m.addressHint}, {m.city} ({m.pincode})
                  </p>
                  {m.distanceKm !== undefined && (
                    <p className="mt-1 text-xs font-semibold text-blue-700">
                      ~{m.distanceKm} km from {city} center
                    </p>
                  )}
                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-xs font-medium text-slate-600">{m.category}</span>
                    <Link
                      href={m.matchId ? `/matches/${m.matchId}` : `/browse?q=${encodeURIComponent(m.title)}`}
                      className="text-xs font-bold text-blue-700 hover:underline"
                    >
                      View Details &rarr;
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
