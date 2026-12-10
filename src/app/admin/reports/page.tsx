"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";

interface AdminReport {
  id: string;
  title: string;
  category: string;
  status: string;
  isFlagged: boolean;
  location: { city: string };
}

export default function AdminReportsPage() {
  const { user } = useApp();
  const [lost, setLost] = useState<AdminReport[]>([]);
  const [found, setFound] = useState<AdminReport[]>([]);

  const load = async () => {
    const res = await fetch("/api/admin");
    if (res.ok) {
      const d = await res.json();
      setLost(d.lostItems || []);
      setFound(d.foundItems || []);
    }
  };

  useEffect(() => {
    if (user?.role === "ADMIN") load();
  }, [user]);

  const flagItem = async (type: "FLAG_LOST_ITEM" | "FLAG_FOUND_ITEM", id: string) => {
    await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ actionType: type, targetId: id, notes: "Flagged for investigation" }),
    });
    await load();
  };

  if (user?.role !== "ADMIN") {
    return <div className="mx-auto max-w-xl px-4 py-16 text-center text-sm">Administrator access required.</div>;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-slate-900">Admin Report Management</h1>
        <Link href="/admin" className="text-xs font-semibold text-blue-700 hover:underline">&larr; Back to Admin</Link>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-base font-bold text-slate-900">Lost Reports ({lost.length})</h2>
          <div className="mt-3 space-y-2.5">
            {lost.map((item) => (
              <div key={item.id} className="flex items-center justify-between rounded-xl border border-slate-100 p-3 text-xs">
                <div>
                  <p className="font-bold text-slate-900">{item.title}</p>
                  <p className="text-slate-500">{item.location.city} &bull; {item.status}</p>
                </div>
                <button
                  type="button"
                  onClick={() => flagItem("FLAG_LOST_ITEM", item.id)}
                  className={`rounded-lg px-2.5 py-1 font-semibold ${item.isFlagged ? "bg-red-100 text-red-700" : "border border-slate-200 text-slate-700"}`}
                >
                  {item.isFlagged ? "Flagged" : "Flag"}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-base font-bold text-slate-900">Found Reports ({found.length})</h2>
          <div className="mt-3 space-y-2.5">
            {found.map((item) => (
              <div key={item.id} className="flex items-center justify-between rounded-xl border border-slate-100 p-3 text-xs">
                <div>
                  <p className="font-bold text-slate-900">{item.title}</p>
                  <p className="text-slate-500">{item.location.city} &bull; {item.status}</p>
                </div>
                <button
                  type="button"
                  onClick={() => flagItem("FLAG_FOUND_ITEM", item.id)}
                  className={`rounded-lg px-2.5 py-1 font-semibold ${item.isFlagged ? "bg-red-100 text-red-700" : "border border-slate-200 text-slate-700"}`}
                >
                  {item.isFlagged ? "Flagged" : "Flag"}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
