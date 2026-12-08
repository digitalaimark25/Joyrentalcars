"use client";

import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Users,
  Briefcase,
  Settings2,
  Fuel,
  Wind,
  Wifi,
  UserCheck,
  Check,
  CalendarCheck,
  Images,
  ChevronLeft,
  ChevronRight,
  Expand,
} from "lucide-react";
import { inferCarBodyType, type Car } from "@/lib/types";
import { useI18n } from "@/lib/i18n/context";
import { localizeCarContent } from "@/lib/i18n/contentTranslations";
import { Car3DShowroom } from "./Car3DShowroom";
import { BeforeAfterWrapSlider } from "./BeforeAfterWrapSlider";

interface VehicleDetailModalProps {
  car: Car;
  onClose: () => void;
  onReserve: (car: Car) => void;
}

export function VehicleDetailModal({
  car,
  onClose,
  onReserve,
}: VehicleDetailModalProps) {
  const { t, lang } = useI18n();
  const localized = localizeCarContent(car, lang);

  // Deduplicated real photos of the vehicle (cover + galleryImages from Firestore)
  const realPhotos = useMemo(() => {
    const raw = [...(car.galleryImages || []), car.coverImage].filter(
      (url): url is string => typeof url === "string" && url.trim().length > 0
    );
    return Array.from(new Set(raw));
  }, [car.galleryImages, car.coverImage]);

  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIdx(null);
      } else if (e.key === "ArrowRight") {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % realPhotos.length
        );
      } else if (e.key === "ArrowLeft") {
        setLightboxIdx((prev) =>
          prev === null
            ? null
            : (prev - 1 + realPhotos.length) % realPhotos.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIdx, realPhotos.length]);

  const transmissionLabel =
    car.transmission === "Automatic"
      ? t.vehicleDetail.automatic
      : t.vehicleDetail.manual;

  const fuelLabel = (() => {
    switch (car.fuelType) {
      case "Hybrid":
        return t.vehicleDetail.hybrid;
      case "Diesel":
        return t.vehicleDetail.diesel;
      case "Electric":
        return t.vehicleDetail.electric;
      default:
        return t.vehicleDetail.petrol;
    }
  })();

  const specs = [
    {
      icon: Users,
      label: t.vehicleDetail.passengers,
      value: `${car.passengers} ${t.catalogue.passengersUnit}`,
    },
    {
      icon: Briefcase,
      label: t.vehicleDetail.luggage,
      value: `${car.luggage} ${t.catalogue.luggageUnit}`,
    },
    {
      icon: Settings2,
      label: t.vehicleDetail.transmission,
      value: transmissionLabel,
    },
    {
      icon: Fuel,
      label: t.vehicleDetail.fuelType,
      value: fuelLabel,
    },
    {
      icon: Wind,
      label: t.vehicleDetail.airConditioning,
      value: car.hasAC ? t.vehicleDetail.included : t.vehicleDetail.unavailable,
    },
    {
      icon: Wifi,
      label: t.vehicleDetail.wifi,
      value: car.hasWifi
        ? t.vehicleDetail.included
        : t.vehicleDetail.unavailable,
    },
    {
      icon: UserCheck,
      label: t.vehicleDetail.chauffeur,
      value: car.hasChauffeur
        ? t.vehicleDetail.available
        : t.vehicleDetail.unavailable,
    },
  ];

  const lightboxNode =
    lightboxIdx !== null && realPhotos[lightboxIdx] ? (
      <div
        className="fixed inset-0 z-[80] flex flex-col bg-black/95 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] backdrop-blur-md animate-fade-up"
        onClick={() => setLightboxIdx(null)}
      >
        {/* Lightbox Top Bar */}
        <div
          className="flex items-center justify-between px-4 py-3.5 sm:px-6"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-white">{car.name}</p>
            <p className="text-xs font-semibold text-[#FFBD00]">
              {lightboxIdx + 1} / {realPhotos.length}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            aria-label={t.vehicleDetail.close}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#434343] bg-[#1D1D1B] text-white transition-colors hover:border-[#FFBD00] hover:bg-[#FFBD00] hover:text-[#1D1D1B] active:scale-95 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Full-Screen Photo Stage */}
        <div
          className="relative flex flex-1 items-center justify-center overflow-hidden px-4 pb-6"
          onClick={(e) => e.stopPropagation()}
        >
          <img
            src={realPhotos[lightboxIdx]}
            alt={`${car.name} photo ${lightboxIdx + 1}`}
            className="max-h-full max-w-full rounded-xl object-contain shadow-2xl"
          />

          {realPhotos.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setLightboxIdx(
                    (lightboxIdx - 1 + realPhotos.length) % realPhotos.length
                  )
                }
                aria-label="Previous photo"
                className="absolute start-3 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border border-[#434343] bg-[#1D1D1B]/85 text-white backdrop-blur-md transition-colors hover:border-[#FFBD00] hover:bg-[#FFBD00] hover:text-[#1D1D1B] active:scale-95 cursor-pointer sm:start-6"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setLightboxIdx((lightboxIdx + 1) % realPhotos.length)
                }
                aria-label="Next photo"
                className="absolute end-3 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border border-[#434343] bg-[#1D1D1B]/85 text-white backdrop-blur-md transition-colors hover:border-[#FFBD00] hover:bg-[#FFBD00] hover:text-[#1D1D1B] active:scale-95 cursor-pointer sm:end-6"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>

        {/* Lightbox Bottom Thumbnail Strip */}
        {realPhotos.length > 1 && (
          <div
            className="no-scrollbar flex justify-center gap-2 overflow-x-auto px-4 pb-4"
            onClick={(e) => e.stopPropagation()}
          >
            {realPhotos.map((url, idx) => (
              <button
                key={`${url}-${idx}`}
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className={`h-12 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-all cursor-pointer ${
                  idx === lightboxIdx
                    ? "border-[#FFBD00] opacity-100"
                    : "border-transparent opacity-55 hover:opacity-90"
                }`}
              >
                <img
                  src={url}
                  alt={`${car.name} thumbnail ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>
    ) : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/85 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl border border-[#434343] bg-[#1D1D1B] shadow-2xl animate-fade-up sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Bottom-Sheet Drag Handle */}
        <div className="flex justify-center pt-2.5 pb-1 sm:hidden">
          <div className="h-1 w-10 rounded-full bg-[#434343]" />
        </div>

        {/* Sticky Modal Header */}
        <div className="flex items-center justify-between border-b border-[#434343]/80 bg-[#1D1D1B] px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="min-w-0">
            <p className="text-[11px] font-bold tracking-[0.2em] text-[#FFBD00] uppercase">
              {localized.category} • {car.year}
            </p>
            <h2 className="truncate text-lg font-extrabold text-white sm:text-2xl">
              {car.name}
            </h2>
          </div>
          <button
            id="vehicle-detail-close-btn"
            type="button"
            onClick={onClose}
            aria-label={t.vehicleDetail.close}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#434343] bg-[#262623] text-white transition-colors hover:bg-[#FFBD00] hover:text-[#1D1D1B] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-4 sm:p-6">
          {/* Interactive Before / After Wrap Slider (Advertising / Wrap Vehicles) OR Real-Time 3D WebGL Showroom */}
          {car.beforeImageUrl?.trim() && car.afterImageUrl?.trim() ? (
            <BeforeAfterWrapSlider
              beforeImageUrl={car.beforeImageUrl.trim()}
              afterImageUrl={car.afterImageUrl.trim()}
              carName={car.name}
            />
          ) : car.catalogueCategory === "advertising" ? (
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#D4AF37]/40 bg-[#141413] shadow-2xl sm:aspect-[16/9]">
              <img
                src={
                  car.afterImageUrl?.trim() ||
                  car.beforeImageUrl?.trim() ||
                  car.coverImage
                }
                alt={car.name}
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <Car3DShowroom
              carName={car.name}
              bodyType={inferCarBodyType(car.bodyType, car.category, car.name)}
              colorHex={car.colorHex || "#0B0B0B"}
              modelUrl={car.modelUrl || car.model3dUrl}
            />
          )}

          {/* Real Car Photo Gallery (directly below the 3D Showroom) */}
          {realPhotos.length > 0 && (
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#FFBD00] uppercase">
                  <Images className="h-3.5 w-3.5" />
                  <span>{t.vehicleDetail.vehicleGallery}</span>
                </h3>
                <span className="text-[11px] font-semibold text-[#B5B5B0]">
                  {realPhotos.length}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
                {realPhotos.map((photoUrl, idx) => (
                  <button
                    key={`${photoUrl}-${idx}`}
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    className="group relative aspect-[16/10] overflow-hidden rounded-xl border border-[#434343]/80 bg-[#141413] transition-all hover:border-[#FFBD00] active:scale-[0.98] cursor-pointer"
                  >
                    <img
                      src={photoUrl}
                      alt={`${car.name} photo ${idx + 1}`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute end-2 bottom-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white/90 opacity-85 ring-1 ring-white/20 backdrop-blur-sm transition-all group-hover:bg-[#FFBD00] group-hover:text-[#1D1D1B] group-hover:opacity-100">
                      <Expand className="h-3.5 w-3.5" />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Description */}
          {localized.description && (
            <p className="text-sm leading-relaxed text-[#D4D4CF] sm:text-base">
              {localized.description}
            </p>
          )}

          {/* Specifications Grid */}
          <div>
            <h3 className="mb-3 text-xs font-bold tracking-[0.2em] text-[#FFBD00] uppercase">
              {t.vehicleDetail.specsTitle}
            </h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {specs.map((spec) => {
                const Icon = spec.icon;
                return (
                  <div
                    key={spec.label}
                    className="rounded-xl border border-[#434343]/80 bg-[#262623] p-3.5"
                  >
                    <div className="flex items-center gap-2 text-[#FFBD00]">
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate text-[11px] font-medium text-[#B5B5B0]">
                        {spec.label}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-bold text-white">
                      {spec.value}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Key Features */}
          {localized.features.length > 0 && (
            <div>
              <h3 className="mb-3 text-xs font-bold tracking-[0.2em] text-[#FFBD00] uppercase">
                {t.vehicleDetail.featuresTitle}
              </h3>
              <div className="flex flex-wrap gap-2">
                {localized.features.map((feat) => (
                  <span
                    key={feat}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#434343] bg-[#262623] px-3.5 py-1.5 text-xs font-medium text-white"
                  >
                    <Check className="h-3.5 w-3.5 text-[#FFBD00]" />
                    <span>{feat}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Prominent Bottom CTA Bar */}
        <div className="border-t border-[#434343]/80 bg-[#181816] px-4 pt-3.5 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:px-6 sm:py-4">
          <button
            id="reserve-this-car-btn"
            type="button"
            onClick={() => onReserve(car)}
            className="flex w-full items-center justify-center gap-2.5 rounded-full bg-[#FFBD00] px-6 py-4 text-sm font-extrabold tracking-wide text-[#1D1D1B] shadow-lg shadow-[#FFBD00]/20 transition-all hover:bg-[#e5aa00] active:scale-[0.98] sm:text-base cursor-pointer"
          >
            <CalendarCheck className="h-5 w-5" />
            <span>{t.vehicleDetail.reserveCta}</span>
          </button>
        </div>
      </div>

      {/* Full-Screen Photo Lightbox Portal */}
      {lightboxNode && typeof document !== "undefined"
        ? createPortal(lightboxNode, document.body)
        : null}
    </div>
  );
}
