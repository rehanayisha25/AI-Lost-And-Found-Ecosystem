"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { formatIndianDate } from "@/lib/i18n";

interface NotificationItem {
  id: string;
  matchId?: string | null;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  channel: string;
  createdAt: string;
}

export default function NotificationsPage() {
  const { user, refreshUser } = useApp();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const res = await fetch("/api/notifications");
    if (res.ok) {
      const d = await res.json();
      setItems(d.notifications || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (user) load();
    else setLoading(false);
  }, [user]);

  const markAllRead = async () => {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAllRead: true }),
    });
    await load();
    await refreshUser();
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="text-sm text-slate-600">Please log in to view notifications.</p>
        <Link href="/login" className="mt-4 inline-block rounded-xl bg-blue-700 px-5 py-2 text-sm font-semibold text-white">
          Login
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Bell className="h-6 w-6 text-blue-700" />
          <h1 className="text-2xl font-extrabold text-slate-900">Notifications</h1>
        </div>
        <button
          type="button"
          onClick={markAllRead}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <CheckCheck className="h-4 w-4 text-blue-700" /> Mark All Read
        </button>
      </div>

      <div className="mt-6 space-y-3">
        {loading ? (
          <p className="text-sm text-slate-500">Loading notifications...</p>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">
            No notifications yet.
          </div>
        ) : (
          items.map((n) => (
            <div
              key={n.id}
              className={`rounded-2xl border p-4 ${
                n.isRead ? "border-slate-200 bg-white" : "border-blue-200 bg-blue-50/50"
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-blue-700">{n.type.replace(/_/g, " ")}</span>
                <span className="text-slate-500">{formatIndianDate(n.createdAt)}</span>
              </div>
              <h2 className="mt-1 text-sm font-bold text-slate-900">{n.title}</h2>
              <p className="mt-1 text-xs text-slate-600">{n.message}</p>
              {n.matchId && (
                <Link
                  href={`/matches/${n.matchId}`}
                  className="mt-2 inline-block text-xs font-bold text-blue-700 hover:underline"
                >
                  Open Match &amp; Verify &rarr;
                </Link>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
