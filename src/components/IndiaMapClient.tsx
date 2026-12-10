"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import { formatIndianDate } from "@/lib/i18n";

export interface MapMarker {
  id: string;
  markerType: "LOST" | "FOUND" | "MATCH" | "RECOVERED";
  title: string;
  category: string;
  city: string;
  state: string;
  pincode: string;
  addressHint: string;
  latitude: number;
  longitude: number;
  reportDate: string;
  status: string;
  imageUrl: string;
  matchId?: string;
  matchScore?: number;
  distanceKm?: number;
}

interface IndiaMapClientProps {
  markers: MapMarker[];
  center?: [number, number];
  zoom?: number;
  heightClass?: string;
  selectable?: boolean;
  selectedPin?: [number, number] | null;
  onSelectLocation?: (lat: number, lng: number) => void;
}

const MARKER_COLORS: Record<MapMarker["markerType"], string> = {
  LOST: "#DC2626",
  FOUND: "#16A34A",
  MATCH: "#9333EA",
  RECOVERED: "#2563EB",
};

function createPinIcon(color: string, pulse = false) {
  return L.divIcon({
    className: "custom-lfd-marker",
    html: `<div style="position:relative;display:flex;align-items:center;justify-content:center;width:28px;height:28px;">
      ${
        pulse
          ? `<span style="position:absolute;width:28px;height:28px;border-radius:9999px;background:${color};opacity:0.25;"></span>`
          : ""
      }
      <span style="width:16px;height:16px;border-radius:9999px;background:${color};border:3px solid #ffffff;box-shadow:0 2px 6px rgba(15,23,42,0.35);"></span>
    </div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -12],
  });
}

export default function IndiaMapClient({
  markers,
  center = [20.5937, 78.9629],
  zoom = 5,
  heightClass = "h-[480px]",
  selectable = false,
  selectedPin = null,
  onSelectLocation,
}: IndiaMapClientProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center,
      zoom,
      scrollWheelZoom: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 18,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;
    mapRef.current.setView(center, zoom, { animate: true });
  }, [center, zoom]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectable || !onSelectLocation) return;

    const handler = (e: L.LeafletMouseEvent) => {
      onSelectLocation(
        Number(e.latlng.lat.toFixed(5)),
        Number(e.latlng.lng.toFixed(5))
      );
    };
    map.on("click", handler);
    return () => {
      map.off("click", handler);
    };
  }, [selectable, onSelectLocation]);

  useEffect(() => {
    const group = layerGroupRef.current;
    if (!group) return;
    group.clearLayers();

    for (const m of markers) {
      const color = MARKER_COLORS[m.markerType];
      const marker = L.marker([m.latitude, m.longitude], {
        icon: createPinIcon(color, m.markerType === "MATCH"),
      });

      const detailsHref = m.matchId
        ? `/matches/${m.matchId}`
        : `/browse?q=${encodeURIComponent(m.title)}`;

      const badgeLabel =
        m.markerType === "LOST"
          ? "Lost Item"
          : m.markerType === "FOUND"
          ? "Found Item"
          : m.markerType === "MATCH"
          ? "Potential AI Match"
          : "Recovered Item";

      const popupHtml = `
        <div style="width:230px;font-family:Inter,sans-serif;padding:4px;">
          <img src="${m.imageUrl}" alt="${m.title}" style="width:100%;height:110px;object-fit:cover;border-radius:10px;background:#f1f5f9;margin-bottom:8px;" />
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;">
            <span style="font-size:10px;font-weight:700;padding:2px 8px;border-radius:9999px;background:${color}18;color:${color};">${badgeLabel}</span>
            <span style="font-size:10px;color:#64748b;">${formatIndianDate(m.reportDate)}</span>
          </div>
          <div style="font-size:13px;font-weight:700;color:#0f172a;margin-bottom:2px;">${m.title}</div>
          <div style="font-size:11px;color:#475569;margin-bottom:2px;">Category: ${m.category}</div>
          <div style="font-size:11px;color:#475569;margin-bottom:4px;">${m.addressHint}, ${m.city} (${m.pincode})</div>
          ${m.distanceKm !== undefined ? `<div style="font-size:11px;color:#1d4ed8;font-weight:600;margin-bottom:4px;">~${m.distanceKm} km away</div>` : ""}
          <div style="font-size:11px;color:#334155;margin-bottom:8px;">Status: <strong>${m.status.replace(/_/g, " ")}</strong></div>
          <a href="${detailsHref}" style="display:block;text-align:center;background:#1d4ed8;color:#ffffff;font-size:12px;font-weight:600;padding:6px 10px;border-radius:8px;text-decoration:none;">View Details</a>
        </div>
      `;

      marker.bindPopup(popupHtml);
      marker.addTo(group);
    }

    if (selectedPin) {
      L.marker(selectedPin, {
        icon: createPinIcon("#1D4ED8", true),
      })
        .bindPopup("Selected approximate location")
        .addTo(group);
    }
  }, [markers, selectedPin]);

  return (
    <div
      ref={containerRef}
      className={`w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 ${heightClass}`}
      aria-label="Interactive India Lost and Found Map"
    />
  );
}
