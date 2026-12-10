"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { LanguageCode, TRANSLATIONS } from "@/lib/i18n";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
  avatarUrl?: string | null;
  emailVerified: boolean;
  language: LanguageCode;
  city?: string | null;
  state?: string | null;
}

interface AppContextValue {
  user: AuthUser | null;
  loadingUser: boolean;
  unreadNotifications: number;
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (typeof TRANSLATIONS)["en"];
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [language, setLanguageState] = useState<LanguageCode>("en");

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user || null);
        setUnreadNotifications(data.unreadNotifications || 0);
        if (data.user?.language && ["en", "hi", "te"].includes(data.user.language)) {
          setLanguageState(data.user.language as LanguageCode);
        }
      }
    } catch {
      // ignore
    } finally {
      setLoadingUser(false);
    }
  }, []);

  useEffect(() => {
    const savedLang = typeof window !== "undefined" ? localStorage.getItem("lfd_lang") : null;
    if (savedLang && ["en", "hi", "te"].includes(savedLang)) {
      setLanguageState(savedLang as LanguageCode);
    }
    refreshUser();
  }, [refreshUser]);

  const setLanguage = useCallback(
    (lang: LanguageCode) => {
      setLanguageState(lang);
      if (typeof window !== "undefined") {
        localStorage.setItem("lfd_lang", lang);
      }
      if (user) {
        fetch("/api/auth/me", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ language: lang }),
        }).catch(() => {});
      }
    },
    [user]
  );

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setUnreadNotifications(0);
  }, []);

  return (
    <AppContext.Provider
      value={{
        user,
        loadingUser,
        unreadNotifications,
        language,
        setLanguage,
        t: TRANSLATIONS[language],
        refreshUser,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
