"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  Plane,
  Compass,
  Briefcase,
  ShieldCheck,
  X,
  ChevronRight,
} from "lucide-react";
import type { GalleryCategory, GalleryItem } from "@/lib/types";
import { useI18n } from "@/lib/i18n/context";
import { localizeGalleryItem } from "@/lib/i18n/contentTranslations";

interface OverviewTabProps {
  galleryItems: GalleryItem[];
  onExploreCatalogue: () => void;
  onLightboxChange?: (open: boolean) => void;
}

type FilterOption = "All" | GalleryCategory;

export function OverviewTab({
  galleryItems,
  onExploreCatalogue,
  onLightboxChange,
}: OverviewTabProps) {
  const { t, dir, lang } = useI18n();
  const [selectedCategory, setSelectedCategory] = useState<FilterOption>("All");
  const [lightboxItem, setLightboxItemState] = useState<GalleryItem | null>(
    null
  );

  const setLightboxItem = (item: GalleryItem | null) => {
    setLightboxItemState(item);
    onLightboxChange?.(Boolean(item));
  };

  const filteredGallery = useMemo(() => {
    if (selectedCategory === "All") return galleryItems;
    return galleryItems.filter((item) => item.category === selectedCategory);
  }, [galleryItems, selectedCategory]);

  const filterButtons: { key: FilterOption; label: string }[] = [
    { key: "All", label: t.gallery.filterAll },
    { key: "Events", label: t.gallery.filterEvents },
    { key: "VIP / Celebrities", label: t.gallery.filterVip },
    { key: "Portraits", label: t.gallery.filterPortraits },
  ];

  const getCategoryLabel = (cat: GalleryCategory) => {
    if (cat === "Events") return t.gallery.filterEvents;
    if (cat === "VIP / Celebrities") return t.gallery.filterVip;
    return t.gallery.filterPortraits;
  };

  const pillars = [
    {
      icon: Plane,
      title: t.about.pillars.airport.title,
      desc: t.about.pillars.airport.desc,
    },
    {
      icon: Compass,
      title: t.about.pillars.sightseeing.title,
      desc: t.about.pillars.sightseeing.desc,
    },
    {
      icon: Briefcase,
      title: t.about.pillars.business.title,
      desc: t.about.pillars.business.desc,
    },
    {
      icon: ShieldCheck,
      title: t.about.pillars.vip.title,
      desc: t.about.pillars.vip.desc,
    },
  ];

  return (
    <div className="animate-fade-up">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-[#434343]/60">
        {/* Background Editorial Visual */}
        <div className="absolute inset-0">
          <img
            src="/images/gallery-portraits.jpg"
            alt="JOY Car Rental Egypt Luxury Fleet"
            className="h-full w-full object-cover object-center opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1D1D1B] via-[#1D1D1B]/80 to-[#1D1D1B]/60" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1D1D1B]/95 via-[#1D1D1B]/65 to-transparent" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-24 lg:px-8 lg:py-32">
          <div className="max-w-2xl">
            <div className="mb-5 inline-block sm:mb-6">
              <img
                src="/images/logo.png"
                alt="JOY Car Rental"
                className="h-14 w-auto object-contain drop-shadow-[0_4px_18px_rgba(0,0,0,0.65)] sm:h-20"
              />
            </div>

            <p className="mb-2.5 text-[11px] font-bold tracking-[0.26em] text-[#FFBD00] uppercase sm:mb-3 sm:text-sm">
              {t.hero.tagline}
            </p>

            <h1 className="text-[1.75rem] leading-[1.18] font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.35rem] lg:leading-[1.12]">
              {t.hero.headline}
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#D4D4CF] sm:mt-5 sm:text-lg">
              {t.hero.overviewCopy}
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
              <button
                id="hero-cta-catalogue"
                type="button"
                onClick={onExploreCatalogue}
                className="group inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#FFBD00] px-7 py-3.5 text-sm font-bold text-[#1D1D1B] shadow-lg shadow-[#FFBD00]/15 transition-all duration-200 hover:bg-[#e5aa00] active:scale-[0.98] sm:w-auto sm:text-base cursor-pointer"
              >
                <span>{t.hero.ctaCatalogue}</span>
                <ArrowRight
                  className={`h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 ${
                    dir === "rtl" ? "rotate-180 group-hover:-translate-x-1" : ""
                  }`}
                />
              </button>

              <a
                href="#curated-gallery"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#434343] bg-[#262623]/85 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:border-[#FFBD00]/70 hover:bg-[#2f2f2b] active:scale-[0.98] sm:w-auto sm:text-base"
              >
                {t.hero.ctaGallery}
              </a>
            </div>

            {/* Subtle Trust Metrics Bar */}
            <div className="mt-10 grid grid-cols-3 gap-3 border-t border-[#434343]/70 pt-6 sm:mt-12 sm:max-w-lg sm:gap-8 sm:pt-7">
              <div>
                <p className="text-lg font-bold text-[#FFBD00] sm:text-2xl">100%</p>
                <p className="mt-0.5 text-[11px] text-[#B5B5B0] sm:text-xs">{t.hero.statFleet}</p>
              </div>
              <div>
                <p className="text-lg font-bold text-[#FFBD00] sm:text-2xl">24/7</p>
                <p className="mt-0.5 text-[11px] text-[#B5B5B0] sm:text-xs">{t.hero.statService}</p>
              </div>
              <div>
                <p className="text-lg font-bold text-[#FFBD00] sm:text-2xl">EGY</p>
                <p className="mt-0.5 text-[11px] text-[#B5B5B0] sm:text-xs">{t.hero.statCoverage}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* COMPANY OVERVIEW & SERVICE PILLARS */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-22 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold tracking-[0.24em] text-[#FFBD00] uppercase">
            {t.about.sectionLabel}
          </p>
          <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-white sm:text-4xl">
            {t.about.title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#B5B5B0] sm:mt-3.5 sm:text-base">
            {t.about.subtitle}
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:mt-10 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="group rounded-2xl border border-[#434343]/80 bg-[#262623] p-5 transition-all duration-200 hover:border-[#FFBD00]/60 hover:bg-[#2C2C28] sm:p-6"
              >
                <div className="mb-3.5 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#1D1D1B] text-[#FFBD00] ring-1 ring-[#434343] sm:mb-4">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-white">{pillar.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#B5B5B0] sm:mt-2">
                  {pillar.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CURATED VISUAL GALLERY */}
      <section
        id="curated-gallery"
        className="border-t border-[#434343]/60 bg-[#181816]"
      >
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-22 lg:px-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end md:gap-6">
            <div className="max-w-xl">
              <p className="text-xs font-bold tracking-[0.24em] text-[#FFBD00] uppercase">
                {t.gallery.sectionLabel}
              </p>
              <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-white sm:text-4xl">
                {t.gallery.title}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#B5B5B0] sm:mt-3 sm:text-base">
                {t.gallery.subtitle}
              </p>
            </div>

            {/* Category Filter Pills — Horizontal native scroll on mobile */}
            <div className="no-scrollbar -mx-4 flex flex-nowrap gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
              {filterButtons.map((btn) => {
                const active = selectedCategory === btn.key;
                return (
                  <button
                    key={btn.key}
                    type="button"
                    onClick={() => setSelectedCategory(btn.key)}
                    className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 active:scale-95 sm:text-sm cursor-pointer ${
                      active
                        ? "bg-[#FFBD00] text-[#1D1D1B]"
                        : "border border-[#434343] bg-[#262623] text-white/80 hover:border-[#FFBD00]/60 hover:text-white"
                    }`}
                  >
                    {btn.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Gallery Grid */}
          {filteredGallery.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-[#434343]/70 bg-[#262623] p-12 text-center text-sm text-[#B5B5B0]">
              {t.gallery.empty}
            </div>
          ) : (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredGallery.map((item) => {
                const localized = localizeGalleryItem(item, lang);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLightboxItem(item)}
                    className="group relative overflow-hidden rounded-2xl border border-[#434343]/80 bg-[#262623] text-start transition-all duration-300 hover:border-[#FFBD00]/70 cursor-pointer"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[#141413]">
                      <img
                        src={item.imageUrl}
                        alt={localized.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-5">
                      <span className="inline-block rounded-md bg-[#1D1D1B] px-2.5 py-1 text-[11px] font-semibold tracking-wider text-[#FFBD00] uppercase ring-1 ring-[#434343]">
                        {getCategoryLabel(item.category)}
                      </span>
                      <h3 className="mt-3 text-base font-bold text-white group-hover:text-[#FFBD00] transition-colors">
                        {localized.title}
                      </h3>
                      {localized.caption && (
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#B5B5B0] sm:text-sm">
                          {localized.caption}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Bottom CTA Banner */}
          <div className="mt-14 flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#434343] bg-[#262623] p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <p className="text-xs font-bold tracking-[0.22em] text-[#FFBD00] uppercase">
                {t.hero.tagline}
              </p>
              <h3 className="mt-1.5 text-xl font-bold text-white sm:text-2xl">
                {t.catalogue.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={onExploreCatalogue}
              className="inline-flex items-center gap-2 rounded-full bg-[#FFBD00] px-6 py-3 text-sm font-bold text-[#1D1D1B] transition-colors hover:bg-[#e5aa00] cursor-pointer"
            >
              <span>{t.hero.ctaCatalogue}</span>
              <ChevronRight
                className={`h-4 w-4 ${dir === "rtl" ? "rotate-180" : ""}`}
              />
            </button>
          </div>
        </div>
      </section>

      {/* LIGHTBOX MODAL */}
      {lightboxItem && (() => {
        const localizedLightbox = localizeGalleryItem(lightboxItem, lang);
        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
            onClick={() => setLightboxItem(null)}
          >
            <div
              className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-[#434343] bg-[#1D1D1B] shadow-2xl animate-fade-up"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label={t.vehicleDetail.close}
                className="absolute end-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/75 text-white ring-1 ring-[#434343] transition-colors hover:bg-[#FFBD00] hover:text-[#1D1D1B] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="aspect-[16/10] w-full bg-black">
                <img
                  src={lightboxItem.imageUrl}
                  alt={localizedLightbox.title}
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="p-5 sm:p-6">
                <span className="inline-block rounded-md bg-[#262623] px-2.5 py-1 text-[11px] font-semibold tracking-wider text-[#FFBD00] uppercase">
                  {getCategoryLabel(lightboxItem.category)}
                </span>
                <h3 className="mt-2 text-lg font-bold text-white sm:text-xl">
                  {localizedLightbox.title}
                </h3>
                {localizedLightbox.caption && (
                  <p className="mt-1.5 text-sm leading-relaxed text-[#B5B5B0]">
                    {localizedLightbox.caption}
                  </p>
                )}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
