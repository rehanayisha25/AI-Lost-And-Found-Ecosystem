"use client";

import React, { useEffect, useState } from "react";
import { useApp } from "@/components/AppProvider";
import { INDIAN_CITIES, INDIAN_STATES } from "@/lib/india-data";

export default function ProfilePage() {
  const { user, refreshUser } = useApp();
  const [name, setName] = useState("");
  const [city, setCity] = useState("Hyderabad");
  const [state, setState] = useState("Telangana");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setCity(user.city || "Hyderabad");
      setState(user.state || "Telangana");
    }
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, city, state }),
    });
    if (res.ok) {
      await refreshUser();
      setSaved(true);
    }
  };

  if (!user) return <div className="mx-auto max-w-xl px-4 py-16 text-center text-sm">Please log in to view your profile.</div>;

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <h1 className="text-2xl font-extrabold text-slate-900">User Profile</h1>
        <p className="mt-1 text-xs text-slate-500">Role: {user.role} &bull; Email: {user.email}</p>

        {saved && (
          <div className="mt-4 rounded-xl bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800">
            Profile updated successfully.
          </div>
        )}

        <form onSubmit={handleSave} className="mt-6 space-y-4">
          <div>
            <label htmlFor="prof-name" className="block text-xs font-bold uppercase text-slate-600">
              Full Name
            </label>
            <input
              id="prof-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="prof-city" className="block text-xs font-bold uppercase text-slate-600">
                City
              </label>
              <select
                id="prof-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                {INDIAN_CITIES.map((c) => (
                  <option key={c.name} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="prof-state" className="block text-xs font-bold uppercase text-slate-600">
                State
              </label>
              <select
                id="prof-state"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
          <button type="submit" className="rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white">
            Save Profile
          </button>
        </form>
      </div>
    </div>
  );
}
