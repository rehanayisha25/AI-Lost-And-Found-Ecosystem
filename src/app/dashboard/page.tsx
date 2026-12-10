"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Bell,
  CheckCircle2,
  MapPin,
  Search,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";

export default function UserDashboardPage() {
  const { user, loadingUser } = useApp();
  const [data, setData] = useState({
    lostCount: 0,
    foundCount: 0,
    matchCount: 0,
    pendingVerification: 0,
    recoveredCount: 0,
    notifications: [] as { id: string; title: string; message: string; isRead: boolean }[],
    nearbyFound: [] as { id: string; title: string; location: { city: string; addressHint: string } }[],
  });

  useEffect(() => {
    if (!user) return;
    Promise.all([
      fetch("/api/items/lost?mine=true").then((r) => r.json()),
      fetch("/api/items/found?mine=true").then((r) => r.json()),
      fetch("/api/matches").then((r) => r.json()),
      fetch("/api/recovery").then((r) => r.json()),
      fetch("/api/notifications").then((r) => r.json()),
      fetch(`/api/items/found?city=${encodeURIComponent(user.city || "Hyderabad")}&limit=4`).then((r) =>
        r.json()
      ),
    ]).then(([lost, found, matches, recovery, notif, nearby]) => {
      const recList = recovery.recoveries || [];
      setData({
        lostCount: lost.pagination?.total ?? (lost.items?.length || 0),
        foundCount: found.pagination?.total ?? (found.items?.length || 0),
        matchCount: (matches.matches || []).length,
        pendingVerification: recList.filter((r: { status: string }) => r.status === "VERIFICATION_PENDING").length,
        recoveredCount: recList.filter((r: { status: string }) => r.status === "RECOVERED" || r.status === "CLOSED").length,
        notifications: (notif.notifications || []).slice(0, 4),
        nearbyFound: nearby.items || [],
      });
    });
  }, [user]);

  if (!loadingUser && !user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard Access</h1>
        <p className="mt-2 text-sm text-slate-600">Please log in to view your personal dashboard.</p>
        <Link href="/login" className="mt-4 inline-block rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white">
          Login
        </Link>
      </div>
    );
  }

  const maxBar = Math.max(1, data.lostCount, data.foundCount, data.matchCount, data.recoveredCount);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Welcome, {user?.name || "User"}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {user?.city || "Hyderabad"}, {user?.state || "Telangana"} &bull; Real-time recovery overview
          </p>
        </div>
        <div className="flex gap-2.5">
          <Link href="/report-lost" className="rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white">
            Report Lost Item
          </Link>
          <Link href="/report-found" className="rounded-xl border border-blue-200 px-4 py-2 text-xs font-semibold text-blue-800">
            Report Found Item
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-5">
        {[
          { label: "Total Lost Reports", value: data.lostCount, icon: Search, color: "text-red-600" },
          { label: "Total Found Reports", value: data.foundCount, icon: MapPin, color: "text-green-600" },
          { label: "Potential Matches", value: data.matchCount, icon: Sparkles, color: "text-purple-700" },
          { label: "Pending Verification", value: data.pendingVerification, icon: ShieldAlert, color: "text-amber-600" },
          { label: "Successfully Recovered", value: data.recoveredCount, icon: CheckCircle2, color: "text-blue-700" },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <kpi.icon className={`h-5 w-5 ${kpi.color}`} />
            <p className="mt-3 text-2xl font-extrabold text-slate-900">{kpi.value}</p>
            <p className="mt-1 text-xs font-medium text-slate-500">{kpi.label}</p>
          </div>
        ))}
      </div>

      {/* Chart + Notifications */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-6">
          <h2 className="text-base font-bold text-slate-900">Your Activity Analytics</h2>
          <div className="mt-5 space-y-4">
            {[
              { label: "Lost Reports", val: data.lostCount, color: "bg-red-600" },
              { label: "Found Reports", val: data.foundCount, color: "bg-green-600" },
              { label: "AI Matches", val: data.matchCount, color: "bg-purple-600" },
              { label: "Recovered", val: data.recoveredCount, color: "bg-blue-700" },
            ].map((b) => (
              <div key={b.label}>
                <div className="flex justify-between text-xs font-semibold text-slate-700">
                  <span>{b.label}</span>
                  <span>{b.val}</span>
                </div>
                <div className="mt-1 h-2.5 w-full rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${b.color}`}
                    style={{ width: `${Math.round((b.val / maxBar) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Bell className="h-4 w-4 text-blue-700" /> Recent Notifications
            </h2>
            <Link href="/notifications" className="text-xs font-semibold text-blue-700 hover:underline">
              View All
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {data.notifications.length === 0 ? (
              <p className="text-xs text-slate-500">No notifications yet.</p>
            ) : (
              data.notifications.map((n) => (
                <div key={n.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <p className="text-xs font-bold text-slate-900">{n.title}</p>
                  <p className="mt-0.5 text-xs text-slate-600">{n.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Nearby Found Items */}
      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">
            Nearby Found Items in {user?.city || "Hyderabad"}
          </h2>
          <Link href="/explore-map" className="text-xs font-semibold text-blue-700 hover:underline">
            Explore on Map &rarr;
          </Link>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {data.nearbyFound.map((item) => (
            <div key={item.id} className="rounded-xl border border-slate-200 p-4">
              <p className="text-sm font-bold text-slate-900">{item.title}</p>
              <p className="mt-1 text-xs text-slate-500">
                {item.location.addressHint}, {item.location.city}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
