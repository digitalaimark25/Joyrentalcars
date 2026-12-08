"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Check, Compass } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { LANGUAGES } from "@/lib/i18n/translations";
import { FlagIcon } from "./FlagIcons";

export type MainTab = "overview" | "catalogue" | "explore";

interface HeaderProps {
  activeTab: MainTab;
  onTabChange: (tab: MainTab) => void;
}

export function Header({ activeTab, onTabChange }: HeaderProps) {
  const { lang, setLang, t } = useI18n();
  const router = useRouter();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Hidden PWA Gesture: 5 rapid logo taps within 2 seconds -> /joy-portal
  const tapTimestampsRef = useRef<number[]>([]);

  const handleLogoTap = () => {
    const now = Date.now();
    const recent = tapTimestampsRef.current.filter((ts) => now - ts <= 2000);
    recent.push(now);
    tapTimestampsRef.current = recent;

    if (recent.length >= 5) {
      tapTimestampsRef.current = [];
      router.push("/joy-portal");
      return;
    }

    // Normal single tap navigates to Overview top
    if (activeTab !== "overview") {
      onTabChange("overview");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const currentLangObj =
    LANGUAGES.find((item) => item.code === lang) || LANGUAGES[0];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#434343]/70 bg-[#1D1D1B]/92 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-1.5 px-2.5 sm:h-20 sm:gap-3 sm:px-6 lg:px-8">
        {/* Brand Logo with Hidden 5-Tap Admin Portal Trigger */}
        <button
          id="joy-brand-logo-btn"
          type="button"
          onClick={handleLogoTap}
          className="group flex shrink-0 items-center gap-2 rounded-lg py-1 focus:outline-none select-none cursor-pointer sm:gap-3"
          aria-label="JOY Car Rental"
        >
          <div className="relative h-8 w-12 transition-transform duration-200 group-active:scale-95 sm:h-12 sm:w-24">
            <img
              src="/images/logo.png"
              alt="JOY Car Rental Logo"
              className="h-full w-full object-contain"
              draggable={false}
            />
          </div>
          <div className="hidden flex-col text-start lg:flex">
            <span className="text-sm font-bold tracking-[0.12em] text-white uppercase">
              JOY Car Rental
            </span>
            <span className="text-[10px] font-medium tracking-[0.22em] text-[#FFBD00] uppercase">
              {t.hero.tagline}
            </span>
          </div>
        </button>

        {/* Primary 3-Tab Navigation (Overview • Catalogue • Explore Egypt) */}
        <nav
          aria-label="Primary Navigation"
          className="no-scrollbar flex max-w-full items-center overflow-x-auto rounded-full border border-[#434343] bg-[#262623] p-0.5 sm:p-1"
        >
          <button
            id="nav-tab-overview"
            type="button"
            onClick={() => onTabChange("overview")}
            className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] font-semibold tracking-wide transition-all duration-200 active:scale-95 sm:px-5 sm:py-2 sm:text-sm cursor-pointer ${
              activeTab === "overview"
                ? "bg-[#FFBD00] text-[#1D1D1B] shadow-sm"
                : "text-white/80 hover:text-white"
            }`}
          >
            {t.nav.overview}
          </button>
          <button
            id="nav-tab-catalogue"
            type="button"
            onClick={() => onTabChange("catalogue")}
            className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] font-semibold tracking-wide transition-all duration-200 active:scale-95 sm:px-5 sm:py-2 sm:text-sm cursor-pointer ${
              activeTab === "catalogue"
                ? "bg-[#FFBD00] text-[#1D1D1B] shadow-sm"
                : "text-white/80 hover:text-white"
            }`}
          >
            {t.nav.catalogue}
          </button>
          <button
            id="nav-tab-explore"
            type="button"
            onClick={() => onTabChange("explore")}
            className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] font-semibold tracking-wide transition-all duration-200 active:scale-95 sm:gap-1.5 sm:px-5 sm:py-2 sm:text-sm cursor-pointer ${
              activeTab === "explore"
                ? "bg-[#FFBD00] text-[#1D1D1B] shadow-sm"
                : "text-white/85 hover:text-[#FFBD00]"
            }`}
          >
            <Compass
              className={`h-3.5 w-3.5 shrink-0 ${
                activeTab === "explore" ? "text-[#1D1D1B]" : "text-[#FFBD00]"
              }`}
            />
            <span>{t.nav.explore}</span>
          </button>
        </nav>

        {/* Persistent Multi-Language Dropdown with Inline SVG Flags */}
        <div className="relative shrink-0" ref={dropdownRef}>
          <button
            id="language-switcher-btn"
            type="button"
            onClick={() => setDropdownOpen((prev) => !prev)}
            aria-expanded={dropdownOpen}
            aria-haspopup="listbox"
            className="flex items-center gap-1.5 rounded-full border border-[#434343] bg-[#262623] px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:border-[#FFBD00]/70 active:scale-95 sm:gap-2 sm:px-3.5 sm:py-2 sm:text-sm cursor-pointer"
          >
            <FlagIcon code={currentLangObj.code} />
            <span className="hidden sm:inline">{currentLangObj.label}</span>
            <span className="uppercase sm:hidden">{currentLangObj.code}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-white/70 transition-transform duration-200 ${
                dropdownOpen ? "rotate-180 text-[#FFBD00]" : ""
              }`}
            />
          </button>

          {dropdownOpen && (
            <div
              role="listbox"
              aria-label={t.nav.language}
              className="absolute end-0 mt-2 w-48 overflow-hidden rounded-2xl border border-[#434343] bg-[#262623] p-1.5 shadow-2xl shadow-black/70 animate-fade-up"
            >
              {LANGUAGES.map((item) => {
                const isSelected = item.code === lang;
                return (
                  <button
                    key={item.code}
                    id={`lang-option-${item.code}`}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      setLang(item.code);
                      setDropdownOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-sm transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-[#FFBD00]/15 font-semibold text-[#FFBD00]"
                        : "text-white/85 hover:bg-[#434343]/50 hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <FlagIcon code={item.code} />
                      <span>{item.label}</span>
                    </span>
                    {isSelected && <Check className="h-4 w-4 text-[#FFBD00]" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
