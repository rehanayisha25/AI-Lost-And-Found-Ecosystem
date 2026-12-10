"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { formatIndianDate } from "@/lib/i18n";

interface MyItem {
  id: string;
  title: string;
  category: string;
  status: string;
  lostDate?: string;
  foundDate?: string;
  location: { city: string; pincode: string };
}

export default function MyReportsPage() {
  const { user } = useApp();
  const [lost, setLost] = useState<MyItem[]>([]);
  const [found, setFound] = useState<MyItem[]>([]);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      fetch("/api/items/lost?mine=true").then((r) => r.json()),
      fetch("/api/items/found?mine=true").then((r) => r.json()),
    ]).then(([l, f]) => {
      setLost(l.items || []);
      setFound(f.items || []);
    });
  }, [user]);

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <Link href="/login" className="rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white">
          Sign In to View Your Reports
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold text-slate-900">My Lost &amp; Found Reports</h1>
        <div className="flex gap-2">
          <Link href="/report-lost" className="rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white">
            + Report Lost
          </Link>
          <Link href="/report-found" className="rounded-xl border border-blue-200 px-4 py-2 text-xs font-semibold text-blue-800">
            + Report Found
          </Link>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div>
          <h2 className="text-base font-bold text-slate-900">Lost Reports ({lost.length})</h2>
          <div className="mt-3 space-y-3">
            {lost.map((item) => (
              <div key={item.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex justify-between text-xs">
                  <span className="font-bold text-red-600">{item.category}</span>
                  <span className="text-slate-500">{formatIndianDate(item.lostDate || new Date())}</span>
                </div>
                <h3 className="mt-1 text-sm font-bold text-slate-900">{item.title}</h3>
                <p className="text-xs text-slate-500">{item.location.city} ({item.location.pincode})</p>
                <span className="mt-2 inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                  {item.status.replace(/_/g, " ")}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-base font-bold text-slate-900">Found Reports ({found.length})</h2>
          <div className="mt-3 space-y-3">
            {found.map((item) => (
              <div key={item.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex justify-between text-xs">
                  <span className="font-bold text-green-600">{item.category}</span>
                  <span className="text-slate-500">{formatIndianDate(item.foundDate || new Date())}</span>
                </div>
                <h3 className="mt-1 text-sm font-bold text-slate-900">{item.title}</h3>
                <p className="text-xs text-slate-500">{item.location.city} ({item.location.pincode})</p>
                <span className="mt-2 inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                  {item.status.replace(/_/g, " ")}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
