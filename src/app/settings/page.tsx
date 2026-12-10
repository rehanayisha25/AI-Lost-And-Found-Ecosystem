"use client";

import React, { useState } from "react";
import { useApp } from "@/components/AppProvider";
import { LANGUAGES, LanguageCode } from "@/lib/i18n";

export default function SettingsPage() {
  const { user, language, setLanguage } = useApp();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState("");

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const d = await res.json();
    if (res.ok) {
      setMsg("Password changed successfully.");
      setCurrentPassword("");
      setNewPassword("");
    } else {
      setMsg(d.error || "Failed to update password.");
    }
  };

  if (!user) return <div className="mx-auto max-w-xl px-4 py-16 text-center text-sm">Please log in to manage settings.</div>;

  return (
    <div className="mx-auto max-w-xl space-y-6 px-4 py-10">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h1 className="text-2xl font-extrabold text-slate-900">Account Settings</h1>

        <div className="mt-5">
          <label htmlFor="set-lang" className="block text-xs font-bold uppercase text-slate-600">
            Preferred Language
          </label>
          <select
            id="set-lang"
            value={language}
            onChange={(e) => setLanguage(e.target.value as LanguageCode)}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.nativeLabel} ({l.label})
              </option>
            ))}
          </select>
        </div>

        <form onSubmit={handlePasswordChange} className="mt-6 space-y-4 border-t border-slate-100 pt-6">
          <h2 className="text-sm font-bold text-slate-900">Change Password</h2>
          {msg && <p className="text-xs font-semibold text-blue-700">{msg}</p>}
          <input
            type="password"
            required
            placeholder="Current Password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="New Password (min 6 chars)"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <button type="submit" className="rounded-xl bg-blue-700 px-5 py-2 text-sm font-semibold text-white">
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}
