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
} from "lucide-react";
import { ReservationsTab } from "./ReservationsTab";
import { FleetTab } from "./FleetTab";
import { GalleryTab } from "./GalleryTab";

type PortalTab = "reservations" | "fleet" | "gallery";

export function AdminDashboard() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [passwordConfigured, setPasswordConfigured] = useState(true);

  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<PortalTab>("reservations");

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
        setAuthError(data.error || "Invalid password.");
        return;
      }
      setAuthenticated(true);
      setPassword("");
    } catch {
      setAuthError("Unable to verify password. Please try again.");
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
        dir="ltr"
        className="flex min-h-screen flex-col items-center justify-center bg-[#1D1D1B] px-4 py-12 text-white"
      >
        <div className="w-full max-w-md rounded-3xl border border-[#434343] bg-[#262623] p-7 shadow-2xl sm:p-8 animate-fade-up">
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="mb-4 overflow-hidden rounded-xl bg-black p-2 ring-1 ring-[#434343]">
              <img
                src="/images/logo.jpg"
                alt="JOY Car Rental"
                className="h-12 w-auto object-contain"
              />
            </div>
            <div className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#1D1D1B] text-[#FFBD00] ring-1 ring-[#434343]">
              <Lock className="h-4 w-4" />
            </div>
            <h1 className="text-xl font-extrabold text-white">
              JOY Operations Portal
            </h1>
            <p className="mt-1 text-xs text-[#B5B5B0]">
              Enter the portal password to manage reservations, fleet, and
              gallery.
            </p>
          </div>

          {!passwordConfigured && (
            <div className="mb-4 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
              <code>ADMIN_PASSWORD</code> is not set in environment variables.
              Configure it in <code>.env.local</code> or Vercel Project Settings.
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
                Portal Password
              </label>
              <input
                id="portal-password"
                type="password"
                required
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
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
              <span>Unlock Portal</span>
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B5B5B0] hover:text-[#FFBD00]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Return to Public Site</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  /* UNLOCKED 3-TAB ADMIN DASHBOARD */
  const tabs: { key: PortalTab; label: string; icon: React.ElementType }[] = [
    { key: "reservations", label: "Reservations", icon: CalendarClock },
    { key: "fleet", label: "Fleet Management", icon: Car },
    { key: "gallery", label: "Overview Gallery", icon: Images },
  ];

  return (
    <div dir="ltr" className="min-h-screen bg-[#1D1D1B] text-white">
      {/* Top Portal Header */}
      <header className="sticky top-0 z-30 border-b border-[#434343] bg-[#1D1D1B]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="overflow-hidden rounded-lg bg-black p-1 ring-1 ring-[#434343]"
            >
              <img
                src="/images/logo.jpg"
                alt="JOY Car Rental"
                className="h-8 w-auto object-contain"
              />
            </Link>
            <div>
              <h1 className="text-sm font-extrabold tracking-wide text-white uppercase">
                JOY Portal
              </h1>
              <p className="text-[10px] font-semibold tracking-[0.18em] text-[#FFBD00] uppercase">
                Admin Dashboard
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="hidden rounded-full border border-[#434343] px-4 py-1.5 text-xs font-semibold text-white/80 hover:border-[#FFBD00] hover:text-white sm:inline-flex"
            >
              View Public Site
            </Link>
            <button
              id="portal-logout-btn"
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#434343] bg-[#262623] px-4 py-1.5 text-xs font-semibold text-white hover:border-red-500/70 hover:text-red-300 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Dashboard Body */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* 3 Admin Tabs */}
        <div className="mb-8 flex flex-wrap gap-2 border-b border-[#434343]/70 pb-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold transition-colors sm:text-sm cursor-pointer ${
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

        {activeTab === "reservations" && <ReservationsTab />}
        {activeTab === "fleet" && <FleetTab />}
        {activeTab === "gallery" && <GalleryTab />}
      </main>
    </div>
  );
}
