"use client";

import React, { useEffect, useMemo, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import {
  Users,
  Briefcase,
  UserCheck,
  ChevronRight,
  Box,
  Compass,
  Megaphone,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import type { Car } from "@/lib/types";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { DEFAULT_WHATSAPP_NUMBER } from "@/components/FloatingWhatsApp";
import { useI18n } from "@/lib/i18n/context";
import {
  localizeCarContent,
  localizeCategory,
} from "@/lib/i18n/contentTranslations";

export type CatalogueSection = "tourism_events" | "advertising";

interface CatalogueTabProps {
  cars: Car[];
  activeSection: CatalogueSection;
  onSectionChange: (section: CatalogueSection) => void;
  onSelectCar: (car: Car) => void;
}

export function CatalogueTab({
  cars,
  activeSection,
  onSectionChange,
  onSelectCar,
}: CatalogueTabProps) {
  const { t, dir, lang } = useI18n();
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [whatsappNumber, setWhatsappNumber] = useState(DEFAULT_WHATSAPP_NUMBER);

  useEffect(() => {
    if (!isFirebaseConfigured || !db) return;
    const unsub = onSnapshot(
      doc(db, "settings", "site"),
      (snap) => {
        if (snap.exists()) {
          const raw = snap.data()?.whatsappNumber;
          if (typeof raw === "string") {
            const digits = raw.replace(/[^\d]/g, "");
            if (digits.length >= 7) setWhatsappNumber(digits);
          }
        }
      },
      () => {
        // Keep default number if settings/site doesn't exist yet
      }
    );
    return () => unsub();
  }, []);

  // Reset secondary vehicle-type pill when switching top segmented tab
  const handleSectionSwitch = (next: CatalogueSection) => {
    setSelectedCategory("All");
    onSectionChange(next);
  };

  const visibleCars = useMemo(
    () => cars.filter((car) => car.visible !== false),
    [cars]
  );

  const sectionCars = useMemo(() => {
    return visibleCars.filter((car) => {
      const cat = car.catalogueCategory || "tourism_events";
      return cat === "both" || cat === activeSection;
    });
  }, [visibleCars, activeSection]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(sectionCars.map((c) => c.category)));
    return ["All", ...unique];
  }, [sectionCars]);

  const filteredCars = useMemo(() => {
    if (selectedCategory === "All") return sectionCars;
    return sectionCars.filter((car) => car.category === selectedCategory);
  }, [sectionCars, selectedCategory]);

  const emptyWhatsappHref = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    activeSection === "advertising"
      ? t.catalogue.whatsappAdvertisingGreeting
      : t.catalogue.whatsappTourismGreeting
  )}`;

  return (
    <section className="mx-auto max-w-7xl px-4 py-9 sm:px-6 sm:py-16 lg:px-8 animate-fade-up">
      {/* Section Heading */}
      <div className="max-w-2xl">
        <p className="text-xs font-bold tracking-[0.24em] text-[#FFBD00] uppercase">
          {t.catalogue.sectionLabel}
        </p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
          {t.catalogue.title}
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[#B5B5B0] sm:mt-3 sm:text-base">
          {t.catalogue.subtitle}
        </p>
      </div>

      {/* Luxury Dark-Glass & Gold Segmented Switcher (2 Categories) */}
      <div className="mt-7 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div
          role="tablist"
          aria-label={t.catalogue.title}
          className="inline-grid w-full max-w-xl grid-cols-2 rounded-2xl border border-[#D4AF37]/35 bg-[#141413]/90 p-1.5 shadow-xl shadow-black/50 backdrop-blur-md sm:w-auto"
        >
          {(
            [
              {
                id: "tourism_events" as CatalogueSection,
                label: t.catalogue.tabTourismEvents,
                icon: Compass,
              },
              {
                id: "advertising" as CatalogueSection,
                label: t.catalogue.tabAdvertising,
                icon: Megaphone,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                id={`catalogue-segment-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSectionSwitch(tab.id)}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-bold tracking-wide transition-all duration-300 active:scale-[0.98] sm:px-6 sm:text-sm cursor-pointer ${
                  active
                    ? "bg-gradient-to-r from-[#FFBD00] to-[#E5A800] text-[#1D1D1B] shadow-lg shadow-[#FFBD00]/20"
                    : "text-[#D4D4CF] hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active ? "text-[#1D1D1B]" : "text-[#D4AF37]"
                  }`}
                />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Secondary Vehicle-Type Filter Pills (shown when section has vehicles) */}
        {categories.length > 2 && (
          <div className="no-scrollbar -mx-4 flex flex-nowrap gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 active:scale-95 sm:text-sm cursor-pointer ${
                    active
                      ? "bg-[#FFBD00] text-[#1D1D1B]"
                      : "border border-[#434343] bg-[#262623] text-white/80 hover:border-[#FFBD00]/60 hover:text-white"
                  }`}
                >
                  {cat === "All"
                    ? t.catalogue.filterAll
                    : localizeCategory(cat, lang)}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Advertising & Campaigns Compact Luxury Intro Banner */}
      {activeSection === "advertising" && (
        <div className="mt-6 flex items-center gap-3.5 rounded-2xl border border-[#D4AF37]/40 bg-gradient-to-r from-[#141413] via-[#22211D] to-[#141413] px-5 py-4 shadow-lg shadow-black/40 animate-fade-up">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFBD00]/15 text-[#FFBD00] ring-1 ring-[#D4AF37]/40">
            <Sparkles className="h-5 w-5" />
          </span>
          <p className="text-xs font-semibold leading-relaxed text-[#F2F2ED] sm:text-sm">
            {t.catalogue.advertisingBanner}
          </p>
        </div>
      )}

      {/* Fleet Grid — ZERO prices, rates, or payment options */}
      {filteredCars.length === 0 ? (
        <div className="mt-10 flex flex-col items-center justify-center rounded-3xl border border-[#D4AF37]/30 bg-gradient-to-b from-[#262623] to-[#191917] px-6 py-14 text-center shadow-xl shadow-black/40">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFBD00]/12 text-[#FFBD00] ring-1 ring-[#D4AF37]/40">
            {activeSection === "advertising" ? (
              <Megaphone className="h-7 w-7" />
            ) : (
              <Compass className="h-7 w-7" />
            )}
          </span>
          <h2 className="mt-5 text-lg font-bold text-white sm:text-xl">
            {t.catalogue.emptyCategoryTitle}
          </h2>
          <p className="mt-2 max-w-md text-xs leading-relaxed text-[#B5B5B0] sm:text-sm">
            {t.catalogue.emptyCategorySubtitle}
          </p>
          <a
            href={emptyWhatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2.5 rounded-full bg-[#25D366] px-6 py-3 text-xs font-bold text-[#0F1F15] shadow-lg shadow-[#25D366]/20 transition-all hover:-translate-y-0.5 hover:bg-[#22c35e] active:scale-95 sm:text-sm"
          >
            <MessageCircle className="h-4 w-4" />
            <span>{t.catalogue.whatsappInquiryCta}</span>
          </a>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCars.map((car) => {
            const localized = localizeCarContent(car, lang);
            return (
              <button
                key={car.id}
                id={`car-card-${car.id}`}
                type="button"
                onClick={() => onSelectCar(car)}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#434343]/80 bg-[#262623] text-start transition-all duration-300 hover:-translate-y-1 hover:border-[#FFBD00]/80 hover:shadow-2xl hover:shadow-black/50 cursor-pointer"
              >
                {/* Vehicle Photo */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#141413]">
                  <img
                    src={car.coverImage}
                    alt={car.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#262623]/80 via-transparent to-transparent" />

                  {/* Category Badge */}
                  <span className="absolute start-3.5 top-3.5 rounded-full bg-black/75 px-3 py-1 text-[11px] font-semibold tracking-wider text-[#FFBD00] uppercase ring-1 ring-[#434343] backdrop-blur-sm">
                    {localized.category}
                  </span>

                  {/* 3D Showroom or Before/After Wrap Badge */}
                  {car.beforeImageUrl?.trim() && car.afterImageUrl?.trim() ? (
                    <span className="absolute end-3.5 top-3.5 inline-flex items-center gap-1 rounded-full bg-black/80 px-2.5 py-1 text-[11px] font-semibold text-[#FFBD00] ring-1 ring-[#D4AF37]/50 backdrop-blur-sm">
                      <Sparkles className="h-3 w-3 text-[#FFBD00]" />
                      <span>{lang === "ar" ? "قبل / بعد" : "Before / After"}</span>
                    </span>
                  ) : car.catalogueCategory === "advertising" ? (
                    <span className="absolute end-3.5 top-3.5 inline-flex items-center gap-1 rounded-full bg-black/80 px-2.5 py-1 text-[11px] font-semibold text-[#FFBD00] ring-1 ring-[#D4AF37]/50 backdrop-blur-sm">
                      <Megaphone className="h-3 w-3 text-[#FFBD00]" />
                      <span>{lang === "ar" ? "تغليف دعائي" : "Wrap"}</span>
                    </span>
                  ) : (
                    <span className="absolute end-3.5 top-3.5 inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-1 text-[11px] font-semibold text-white/90 ring-1 ring-[#434343] backdrop-blur-sm">
                      <Box className="h-3 w-3 text-[#FFBD00]" />
                      <span>3D</span>
                    </span>
                  )}
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h2 className="text-lg font-bold text-white transition-colors group-hover:text-[#FFBD00]">
                        {car.name}
                      </h2>
                      <span className="shrink-0 text-xs font-semibold text-[#B5B5B0]">
                        {car.year}
                      </span>
                    </div>

                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#B5B5B0]">
                      {localized.description}
                    </p>

                  {/* Key Spec Chips (No Prices!) */}
                  <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#D4D4CF]">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D1D1B] px-2.5 py-1.5 ring-1 ring-[#434343]/80">
                      <Users className="h-3.5 w-3.5 text-[#FFBD00]" />
                      <span>
                        {car.passengers} {t.catalogue.passengersUnit}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D1D1B] px-2.5 py-1.5 ring-1 ring-[#434343]/80">
                      <Briefcase className="h-3.5 w-3.5 text-[#FFBD00]" />
                      <span>
                        {car.luggage} {t.catalogue.luggageUnit}
                      </span>
                    </span>
                    {car.hasChauffeur && (
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D1D1B] px-2.5 py-1.5 ring-1 ring-[#434343]/80">
                        <UserCheck className="h-3.5 w-3.5 text-[#FFBD00]" />
                        <span>{t.catalogue.chauffeurAvailable}</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Action Footer */}
                <div className="mt-5 flex items-center justify-between border-t border-[#434343]/60 pt-4 text-xs font-bold tracking-wide text-[#FFBD00] uppercase">
                  <span>{t.catalogue.inspectVehicle}</span>
                  <ChevronRight
                    className={`h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 ${
                      dir === "rtl" ? "rotate-180 group-hover:-translate-x-1" : ""
                    }`}
                  />
                </div>
              </div>
            </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
