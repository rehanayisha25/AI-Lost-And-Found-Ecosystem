"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Cpu, FileText, Shield, Users } from "lucide-react";
import { useApp } from "@/components/AppProvider";

interface AdminData {
  users: { id: string; name: string; email: string; role: string; city: string; isSuspended: boolean }[];
  lostItems: { id: string; title: string; status: string; isFlagged: boolean; location: { city: string } }[];
  foundItems: { id: string; title: string; status: string; isFlagged: boolean; location: { city: string } }[];
  matches: { id: string; overallScore: number; status: string }[];
  agentLogs: { id: string; agentName: string; status: string; durationMs: number; outputSummary: string }[];
  pendingAnswers: {
    id: string;
    answerText: string;
    evaluatorNotes: string;
    user: { name: string };
    question: { questionText: string };
  }[];
  cityStats: { city: string; state: string; lost: number; found: number }[];
}

export default function AdminDashboardPage() {
  const { user, loadingUser } = useApp();
  const [data, setData] = useState<AdminData | null>(null);
  const [error, setError] = useState("");

  const load = async () => {
    const res = await fetch("/api/admin");
    if (!res.ok) {
      const d = await res.json();
      setError(d.error || "Administrator access required.");
      return;
    }
    setData(await res.json());
  };

  useEffect(() => {
    if (user?.role === "ADMIN") load();
  }, [user]);

  const adminAction = async (actionType: string, targetId: string) => {
    await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ actionType, targetId }),
    });
    await load();
  };

  if (!loadingUser && (!user || user.role !== "ADMIN")) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <Shield className="mx-auto h-10 w-10 text-blue-700" />
        <h1 className="mt-3 text-2xl font-bold text-slate-900">Administrator Console</h1>
        <p className="mt-2 text-sm text-slate-600">{error || "Sign in with an ADMIN account (e.g. admin@lostfound.in)."}</p>
        <Link href="/login" className="mt-4 inline-block rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white">
          Go to Login
        </Link>
      </div>
    );
  }

  if (!data) return <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate-500">Loading Admin Console...</div>;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Administrator Console
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Platform analytics, verification review, user governance, and 7-agent AI monitoring.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/users" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            <Users className="h-4 w-4" /> Users
          </Link>
          <Link href="/admin/reports" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            <FileText className="h-4 w-4" /> Reports
          </Link>
          <Link href="/admin/ai-monitoring" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            <Cpu className="h-4 w-4" /> AI Monitoring
          </Link>
        </div>
      </div>

      {/* KPIs */}
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-bold uppercase text-slate-500">Registered Users</p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{data.users.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-bold uppercase text-slate-500">Total Reports</p>
          <p className="mt-2 text-3xl font-extrabold text-blue-700">
            {data.lostItems.length + data.foundItems.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-bold uppercase text-slate-500">AI Matches</p>
          <p className="mt-2 text-3xl font-extrabold text-purple-700">{data.matches.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-bold uppercase text-slate-500">Pending Reviews</p>
          <p className="mt-2 text-3xl font-extrabold text-amber-600">{data.pendingAnswers.length}</p>
        </div>
      </div>

      {/* City-wise Stats */}
      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-bold text-slate-900">City &amp; State Breakdown</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2">City</th>
                <th className="py-2">State</th>
                <th className="py-2">Lost</th>
                <th className="py-2">Found</th>
              </tr>
            </thead>
            <tbody>
              {data.cityStats.map((c) => (
                <tr key={c.city} className="border-b border-slate-100">
                  <td className="py-2 font-bold text-slate-900">{c.city}</td>
                  <td className="py-2 text-slate-600">{c.state}</td>
                  <td className="py-2 text-red-600 font-semibold">{c.lost}</td>
                  <td className="py-2 text-green-600 font-semibold">{c.found}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pending Verification Reviews */}
      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-bold text-slate-900">
          Flagged Verification Answers Requiring Review ({data.pendingAnswers.length})
        </h2>
        <div className="mt-4 space-y-3">
          {data.pendingAnswers.length === 0 ? (
            <p className="text-xs text-slate-500">All verification answers are currently reviewed.</p>
          ) : (
            data.pendingAnswers.map((ans) => (
              <div key={ans.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 p-4 text-xs">
                <div>
                  <p className="font-bold text-slate-900">{ans.question.questionText}</p>
                  <p className="mt-1 text-slate-700">
                    <strong>{ans.user.name}:</strong> {ans.answerText}
                  </p>
                  <p className="mt-1 text-amber-700">{ans.evaluatorNotes}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => adminAction("APPROVE_ANSWER", ans.id)}
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => adminAction("REJECT_ANSWER", ans.id)}
                    className="rounded-lg bg-red-600 px-3 py-1.5 font-semibold text-white"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
