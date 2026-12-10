"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Cpu } from "lucide-react";
import { useApp } from "@/components/AppProvider";

interface AgentLog {
  id: string;
  orchestratorRunId: string;
  agentName: string;
  status: string;
  durationMs: number;
  outputSummary: string | null;
  errorMessage: string | null;
  createdAt: string;
}

export default function AdminAiMonitoringPage() {
  const { user } = useApp();
  const [logs, setLogs] = useState<AgentLog[]>([]);

  useEffect(() => {
    if (user?.role !== "ADMIN") return;
    fetch("/api/admin")
      .then((r) => r.json())
      .then((d) => setLogs(d.agentLogs || []));
  }, [user]);

  if (user?.role !== "ADMIN") {
    return <div className="mx-auto max-w-xl px-4 py-16 text-center text-sm">Administrator access required.</div>;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Cpu className="h-6 w-6 text-blue-700" />
          <h1 className="text-2xl font-extrabold text-slate-900">7-Agent AI Execution Monitor</h1>
        </div>
        <Link href="/admin" className="text-xs font-semibold text-blue-700 hover:underline">&larr; Back to Admin</Link>
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-4">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="py-2">Run ID</th>
              <th className="py-2">Agent</th>
              <th className="py-2">Status</th>
              <th className="py-2">Latency</th>
              <th className="py-2">Summary</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id} className="border-b border-slate-100">
                <td className="py-2 font-mono text-[11px] text-slate-500">{l.orchestratorRunId.slice(0, 16)}</td>
                <td className="py-2 font-bold text-slate-900">{l.agentName}</td>
                <td className="py-2">
                  <span className={`rounded-full px-2 py-0.5 font-semibold ${
                    l.status === "COMPLETED" ? "bg-emerald-100 text-emerald-800" :
                    l.status === "FALLBACK" ? "bg-amber-100 text-amber-800" : "bg-red-100 text-red-800"
                  }`}>
                    {l.status}
                  </span>
                </td>
                <td className="py-2 text-slate-600">{l.durationMs} ms</td>
                <td className="py-2 text-slate-700">{l.outputSummary || l.errorMessage || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
