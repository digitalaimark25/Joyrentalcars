"use client";

import React, { useMemo, useState } from "react";
import { Users, Briefcase, UserCheck, ChevronRight, RotateCw } from "lucide-react";
import type { Car } from "@/lib/types";
import { useI18n } from "@/lib/i18n/context";
import {
  localizeCarContent,
  localizeCategory,
} from "@/lib/i18n/contentTranslations";

interface CatalogueTabProps {
  cars: Car[];
  onSelectCar: (car: Car) => void;
}

export function CatalogueTab({ cars, onSelectCar }: CatalogueTabProps) {
  const { t, dir, lang } = useI18n();
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const visibleCars = useMemo(
    () => cars.filter((car) => car.visible !== false),
    [cars]
  );

  const categories = useMemo(() => {
    const unique = Array.from(new Set(visibleCars.map((c) => c.category)));
    return ["All", ...unique];
  }, [visibleCars]);

  const filteredCars = useMemo(() => {
    if (selectedCategory === "All") return visibleCars;
    return visibleCars.filter((car) => car.category === selectedCategory);
  }, [visibleCars, selectedCategory]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-9 sm:px-6 sm:py-16 lg:px-8 animate-fade-up">
      {/* Header & Category Filter */}
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end md:gap-6">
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
      </div>

      {/* Fleet Grid — ZERO prices, rates, or payment options */}
      {filteredCars.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[#434343] bg-[#262623] p-12 text-center text-sm text-[#B5B5B0]">
          {t.catalogue.empty}
        </div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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

                  {/* 360 / 3D Badge */}
                  <span className="absolute end-3.5 top-3.5 inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-1 text-[11px] font-semibold text-white/90 ring-1 ring-[#434343] backdrop-blur-sm">
                    <RotateCw className="h-3 w-3 text-[#FFBD00]" />
                    <span>{car.model3dUrl ? "3D" : "360°"}</span>
                  </span>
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
