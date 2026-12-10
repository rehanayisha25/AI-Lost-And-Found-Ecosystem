"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  city: string;
  state: string;
  isSuspended: boolean;
}

export default function AdminUsersPage() {
  const { user } = useApp();
  const [users, setUsers] = useState<AdminUser[]>([]);

  const load = async () => {
    const res = await fetch("/api/admin");
    if (res.ok) {
      const d = await res.json();
      setUsers(d.users || []);
    }
  };

  useEffect(() => {
    if (user?.role === "ADMIN") load();
  }, [user]);

  const toggleSuspend = async (id: string) => {
    await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ actionType: "TOGGLE_SUSPEND_USER", targetId: id }),
    });
    await load();
  };

  if (user?.role !== "ADMIN") {
    return <div className="mx-auto max-w-xl px-4 py-16 text-center text-sm">Administrator access required.</div>;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-slate-900">Admin User Management</h1>
        <Link href="/admin" className="text-xs font-semibold text-blue-700 hover:underline">&larr; Back to Admin</Link>
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-4">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="py-2">Name</th>
              <th className="py-2">Email</th>
              <th className="py-2">City</th>
              <th className="py-2">Role</th>
              <th className="py-2">Status</th>
              <th className="py-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-slate-100">
                <td className="py-2.5 font-bold text-slate-900">{u.name}</td>
                <td className="py-2.5 text-slate-600">{u.email}</td>
                <td className="py-2.5 text-slate-600">{u.city || "N/A"}</td>
                <td className="py-2.5 font-semibold text-blue-700">{u.role}</td>
                <td className="py-2.5">
                  <span className={`rounded-full px-2 py-0.5 font-semibold ${u.isSuspended ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"}`}>
                    {u.isSuspended ? "Suspended" : "Active"}
                  </span>
                </td>
                <td className="py-2.5">
                  {u.role !== "ADMIN" && (
                    <button
                      type="button"
                      onClick={() => toggleSuspend(u.id)}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      {u.isSuspended ? "Restore" : "Suspend"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
