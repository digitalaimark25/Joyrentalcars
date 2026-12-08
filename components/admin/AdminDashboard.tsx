"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Lock,
  LogOut,
  CalendarClock,
  Car,
  Images,
  Loader2,
  ArrowLeft,
  Settings,
} from "lucide-react";
import {
  ADMIN_TRANSLATIONS,
  type AdminLang,
} from "@/lib/i18n/adminTranslations";
import { FlagIcon } from "@/components/FlagIcons";
import { ReservationsTab } from "./ReservationsTab";
import { FleetTab } from "./FleetTab";
import { GalleryTab } from "./GalleryTab";
import { SettingsTab } from "./SettingsTab";

type PortalTab = "reservations" | "fleet" | "gallery" | "settings";
const ADMIN_LANG_STORAGE_KEY = "joy_portal_admin_lang";

export function AdminDashboard() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [passwordConfigured, setPasswordConfigured] = useState(true);

  const [adminLang, setAdminLang] = useState<AdminLang>("en");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<PortalTab>("reservations");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(
        ADMIN_LANG_STORAGE_KEY
      ) as AdminLang | null;
      if (saved === "en" || saved === "ar") {
        setAdminLang(saved);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleAdminLang = () => {
    const next: AdminLang = adminLang === "en" ? "ar" : "en";
    setAdminLang(next);
    try {
      window.localStorage.setItem(ADMIN_LANG_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  };

  const t = ADMIN_TRANSLATIONS[adminLang];

  useEffect(() => {
    fetch("/api/admin-auth")
      .then((res) => res.json())
      .then((data: { authenticated?: boolean; configured?: boolean }) => {
        setAuthenticated(Boolean(data.authenticated));
        setPasswordConfigured(data.configured !== false);
      })
      .catch(() => {
        setAuthenticated(false);
      })
      .finally(() => setCheckingAuth(false));
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as {
        authenticated?: boolean;
        error?: string;
      };
      if (!res.ok || !data.authenticated) {
        setAuthError(data.error || t.gate.invalidPassword);
        return;
      }
      setAuthenticated(true);
      setPassword("");
    } catch {
      setAuthError(t.gate.verifyError);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin-auth", { method: "DELETE" });
    setAuthenticated(false);
  };

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#1D1D1B] text-white">
        <Loader2 className="h-7 w-7 animate-spin text-[#FFBD00]" />
      </div>
    );
  }

  /* PASSWORD-ONLY GATE */
  if (!authenticated) {
    return (
      <div
        dir={t.dir}
        lang={adminLang}
        className="relative flex min-h-screen flex-col items-center justify-center bg-[#1D1D1B] px-4 py-12 text-white"
      >
        {/* Top-End EN / AR Switcher */}
        <button
          id="admin-lang-toggle-gate"
          type="button"
          onClick={toggleAdminLang}
          className="absolute end-4 top-4 inline-flex items-center gap-2 rounded-full border border-[#434343] bg-[#262623] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:border-[#FFBD00] cursor-pointer sm:end-6 sm:top-6"
        >
          <FlagIcon code={adminLang === "en" ? "ar" : "en"} />
          <span>{adminLang === "en" ? "العربية" : "English"}</span>
        </button>

        <div className="w-full max-w-md rounded-3xl border border-[#434343] bg-[#262623] p-7 shadow-2xl sm:p-8 animate-fade-up">
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="mb-4">
              <img
                src="/images/logo.png"
                alt="JOY Car Rental"
                className="h-14 w-auto object-contain"
              />
            </div>
            <div className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#1D1D1B] text-[#FFBD00] ring-1 ring-[#434343]">
              <Lock className="h-4 w-4" />
            </div>
            <h1 className="text-xl font-extrabold text-white">
              {t.gate.title}
            </h1>
            <p className="mt-1 text-xs text-[#B5B5B0]">{t.gate.subtitle}</p>
          </div>

          {!passwordConfigured && (
            <div className="mb-4 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
              {t.gate.envMissing}
            </div>
          )}

          {authError && (
            <div className="mb-4 rounded-xl border border-red-500/50 bg-red-500/10 px-4 py-3 text-xs text-red-200">
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="portal-password"
                className="mb-1.5 block text-xs font-semibold text-[#D4D4CF]"
              >
                {t.gate.passwordLabel}
              </label>
              <input
                id="portal-password"
                type="password"
                required
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.gate.passwordPlaceholder}
                className="w-full rounded-xl border border-[#434343] bg-[#1D1D1B] px-4 py-3 text-sm text-white placeholder-[#7a7a75] focus:border-[#FFBD00] focus:outline-none"
              />
            </div>

            <button
              id="portal-unlock-btn"
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#FFBD00] px-6 py-3.5 text-sm font-bold text-[#1D1D1B] transition-colors hover:bg-[#e5aa00] disabled:opacity-60 cursor-pointer"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Lock className="h-4 w-4" />
              )}
              <span>{t.gate.unlockBtn}</span>
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B5B5B0] hover:text-[#FFBD00]"
            >
              <ArrowLeft
                className={`h-3.5 w-3.5 ${t.dir === "rtl" ? "rotate-180" : ""}`}
              />
              <span>{t.gate.backToSite}</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  /* UNLOCKED 3-TAB BILINGUAL ADMIN DASHBOARD */
  const tabs: { key: PortalTab; label: string; icon: React.ElementType }[] = [
    { key: "reservations", label: t.tabs.reservations, icon: CalendarClock },
    { key: "fleet", label: t.tabs.fleet, icon: Car },
    { key: "gallery", label: t.tabs.gallery, icon: Images },
    { key: "settings", label: t.tabs.settings, icon: Settings },
  ];

  return (
    <div dir={t.dir} lang={adminLang} className="min-h-screen bg-[#1D1D1B] text-white">
      {/* Top Portal Header */}
      <header className="sticky top-0 z-30 border-b border-[#434343] bg-[#1D1D1B]/95 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2.5 px-3.5 sm:gap-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link href="/" className="flex shrink-0 items-center">
              <img
                src="/images/logo.png"
                alt="JOY Car Rental"
                className="h-8 w-auto object-contain sm:h-9"
              />
            </Link>
            <div>
              <h1 className="text-xs font-extrabold tracking-wide text-white uppercase sm:text-sm">
                {t.header.portalTitle}
              </h1>
              <p className="text-[10px] font-semibold tracking-[0.16em] text-[#FFBD00] uppercase">
                {t.header.portalSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Bilingual EN / AR Toggle */}
            <button
              id="admin-lang-toggle"
              type="button"
              onClick={toggleAdminLang}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#434343] bg-[#262623] px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:border-[#FFBD00] active:scale-95 sm:gap-2 sm:px-3 cursor-pointer"
            >
              <FlagIcon code={adminLang === "en" ? "ar" : "en"} />
              <span>{adminLang === "en" ? "العربية" : "English"}</span>
            </button>

            <Link
              href="/"
              className="hidden rounded-full border border-[#434343] px-4 py-1.5 text-xs font-semibold text-white/80 hover:border-[#FFBD00] hover:text-white sm:inline-flex"
            >
              {t.header.viewPublicSite}
            </Link>

            <button
              id="portal-logout-btn"
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#434343] bg-[#262623] px-3 py-1.5 text-xs font-semibold text-white hover:border-red-500/70 hover:text-red-300 active:scale-95 sm:px-3.5 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.header.logout}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Dashboard Body */}
      <main className="mx-auto max-w-7xl px-4 pt-5 pb-[calc(2rem+env(safe-area-inset-bottom))] sm:px-6 sm:py-8 lg:px-8">
        {/* Admin Tabs — Horizontal scroll on compact mobile */}
        <div className="no-scrollbar -mx-4 mb-6 flex flex-nowrap gap-2 overflow-x-auto border-b border-[#434343]/70 px-4 pb-4 sm:mx-0 sm:mb-8 sm:flex-wrap sm:overflow-visible sm:px-0">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex shrink-0 whitespace-nowrap items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold transition-colors active:scale-95 sm:px-5 sm:text-sm cursor-pointer ${
                  active
                    ? "bg-[#FFBD00] text-[#1D1D1B]"
                    : "border border-[#434343] bg-[#262623] text-white/80 hover:border-[#FFBD00]/60 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {activeTab === "reservations" && <ReservationsTab t={t} />}
        {activeTab === "fleet" && <FleetTab t={t} />}
        {activeTab === "gallery" && <GalleryTab t={t} />}
        {activeTab === "settings" && <SettingsTab t={t} />}
      </main>
    </div>
  );
}
