"use client";

import dynamic from "next/dynamic";
import React from "react";
import type { MapMarker } from "./IndiaMapClient";

export type { MapMarker };

const IndiaMapClient = dynamic(() => import("./IndiaMapClient"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[420px] w-full items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-sm text-slate-500">
      Loading Interactive India Map...
    </div>
  ),
});

export function IndiaMap(props: {
  markers: MapMarker[];
  center?: [number, number];
  zoom?: number;
  heightClass?: string;
  selectable?: boolean;
  selectedPin?: [number, number] | null;
  onSelectLocation?: (lat: number, lng: number) => void;
}) {
  return <IndiaMapClient {...props} />;
}
