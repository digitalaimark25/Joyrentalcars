"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  Compass,
  Landmark,
  Building2,
  Sparkles,
  Sun,
  Clock,
  Lightbulb,
  Car as CarIcon,
  X,
  Plus,
  Minus,
  RotateCcw,
  LocateFixed,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Navigation,
  Loader2,
  Award,
} from "lucide-react";
import {
  EGYPT_LANDMARKS,
  EXPLORE_UI,
  calculateDistanceKm,
  estimateDriveMinutes,
  getLandmarkCopy,
  projectCairoGpsToMap,
  type EgyptLandmark,
  type LandmarkCategory,
  type LandmarkFilter,
} from "@/lib/landmarks";
import { useI18n } from "@/lib/i18n/context";
import type { LeafletMapController } from "./ExploreLeafletMap";

const ExploreLeafletMap = dynamic(() => import("./ExploreLeafletMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-[#0B0B0A]">
      <div className="flex items-center gap-2.5 rounded-full border border-[#D4AF37]/40 bg-[#141413]/90 px-4 py-2 text-xs font-semibold text-[#FFBD00]">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span>Loading Egypt Map...</span>
      </div>
    </div>
  ),
});

interface ExploreEgyptTabProps {
  onBookLandmark: (landmark: EgyptLandmark) => void;
  onDrawerChange?: (open: boolean) => void;
}

const FILTER_ITEMS: {
  id: LandmarkFilter;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "all", icon: Sparkles },
  { id: "historic", icon: Landmark },
  { id: "museums", icon: Building2 },
  { id: "entertainment", icon: Compass },
  { id: "day_trips", icon: Sun },
];

function getCategoryIcon(category: LandmarkCategory) {
  switch (category) {
    case "museums":
      return Building2;
    case "entertainment":
      return Sparkles;
    case "day_trips":
      return Sun;
    default:
      return Landmark;
  }
}

export function ExploreEgyptTab({
  onBookLandmark,
  onDrawerChange,
}: ExploreEgyptTabProps) {
  const { lang, dir } = useI18n();
  const ui = EXPLORE_UI[lang] || EXPLORE_UI.en;

  const [activeFilter, setActiveFilter] = useState<LandmarkFilter>("all");
  const [selectedLandmarkId, setSelectedLandmarkId] = useState<string | null>(
    null
  );
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [compassAngle, setCompassAngle] = useState(0);

  // Geolocation State
  const [locating, setLocating] = useState(false);
  const [userCoords, setUserCoords] = useState<{
    lat: number;
    lng: number;
    inCairoBounds: boolean;
  } | null>(null);
  const [geoNotice, setGeoNotice] = useState<string | null>(null);

  // Leaflet Controller Ref
  const mapControllerRef = useRef<LeafletMapController | null>(null);

  // Mobile sheet swipe-down-to-close tracking
  const sheetTouchStartY = useRef<number | null>(null);

  const visibleLandmarks = useMemo(() => {
    if (activeFilter === "all") return EGYPT_LANDMARKS;
    return EGYPT_LANDMARKS.filter(
      (lm) =>
        lm.category === activeFilter ||
        lm.secondaryCategories?.includes(activeFilter)
    );
  }, [activeFilter]);

  const selectedLandmark = useMemo(
    () => EGYPT_LANDMARKS.find((lm) => lm.id === selectedLandmarkId) || null,
    [selectedLandmarkId]
  );

  // Notify parent when drawer opens/closes (so Floating WhatsApp hides cleanly)
  useEffect(() => {
    onDrawerChange?.(Boolean(selectedLandmark));
    return () => onDrawerChange?.(false);
  }, [selectedLandmark, onDrawerChange]);

  // Reset gallery index when switching landmark
  useEffect(() => {
    setActivePhotoIdx(0);
  }, [selectedLandmarkId]);

  const handleMapReady = useCallback(
    (controller: LeafletMapController | null) => {
      mapControllerRef.current = controller;
    },
    []
  );

  const handleSelectLandmark = useCallback((landmark: EgyptLandmark) => {
    setSelectedLandmarkId(landmark.id);
  }, []);

  const handleResetView = useCallback(() => {
    setSelectedLandmarkId(null);
    setCompassAngle(0);
    mapControllerRef.current?.resetView();
  }, []);

  // Compute live GPS drive time (if user is in Egypt) or fallback to Downtown Cairo
  const getDriveTimeInfo = useCallback(
    (landmark: EgyptLandmark) => {
      if (userCoords && userCoords.inCairoBounds) {
        const km = calculateDistanceKm(
          userCoords.lat,
          userCoords.lng,
          landmark.lat,
          landmark.lng
        );
        const mins = estimateDriveMinutes(km);
        return {
          minutes: mins,
          isLiveGps: true,
          shortLabel: ui.driveAway(mins),
          detailLabel: `${ui.driveAway(mins)} • ${ui.privateChauffeurNote}`,
        };
      }
      return {
        minutes: landmark.downtownDriveMin,
        isLiveGps: false,
        shortLabel: ui.driveAway(landmark.downtownDriveMin),
        detailLabel: `${ui.fromDowntown(landmark.downtownDriveMin)} • ${ui.privateChauffeurNote}`,
      };
    },
    [userCoords, ui]
  );

  const getDriveShortLabel = useCallback(
    (landmark: EgyptLandmark) => getDriveTimeInfo(landmark).shortLabel,
    [getDriveTimeInfo]
  );

  // Geolocation Handler ("Show Near Me" / "تحديد موقعي")
  const handleLocateMe = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGeoNotice(ui.locationUnsupported);
      return;
    }

    setLocating(true);
    setGeoNotice(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const projected = projectCairoGpsToMap(latitude, longitude);
        setUserCoords({
          lat: latitude,
          lng: longitude,
          inCairoBounds: projected.inCairoBounds,
        });
        setLocating(false);

        if (projected.inCairoBounds) {
          mapControllerRef.current?.flyToPoint(latitude, longitude, 13);
          setGeoNotice(null);
        } else {
          // User is browsing outside Egypt — still show their marker if they pan there,
          // keep Cairo landmarks centered, and inform them clearly.
          setGeoNotice(ui.outsideEgyptNote);
          mapControllerRef.current?.resetView();
        }
      },
      () => {
        setLocating(false);
        setGeoNotice(ui.locationDenied);
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
    );
  };

  return (
    <section className="fixed inset-0 isolate z-10 h-[100dvh] w-full overflow-hidden bg-[#0B0B0A] md:relative md:inset-auto md:z-0 md:h-[calc(100dvh-5rem)] animate-fade-up">
      {/* FULL-BLEED REAL INTERACTIVE LEAFLET MAP OF EGYPT & GREATER CAIRO */}
      <div className="absolute inset-0 h-full w-full overflow-hidden touch-none">
        <ExploreLeafletMap
          landmarks={visibleLandmarks}
          activeFilter={activeFilter}
          selectedLandmarkId={selectedLandmarkId}
          lang={lang}
          dir={dir}
          youAreHereLabel={ui.youAreHere}
          userCoords={userCoords}
          getDriveShortLabel={getDriveShortLabel}
          onSelectLandmark={handleSelectLandmark}
          onMapMoveAngle={setCompassAngle}
          onMapReady={handleMapReady}
        />

        {/* Subtle Luxury Vignette Border Overlay */}
        <div
          className="pointer-events-none absolute inset-0 z-[450]"
          style={{
            boxShadow: "inset 0 0 80px rgba(11,11,10,0.65)",
          }}
        />

        {/* FLOATING TOP HUD: Below Top Header + Safe Area on Mobile, Full Luxury Card on Desktop */}
        <div
          dir={dir}
          className="pointer-events-none absolute inset-x-0 top-[calc(64px+env(safe-area-inset-top)+8px)] z-[750] flex flex-col gap-2 px-2.5 sm:top-[calc(80px+env(safe-area-inset-top)+8px)] sm:gap-3 sm:px-5 md:top-0 md:p-5"
        >
          <div className="flex items-center justify-between gap-2 touch-none md:items-start">
            {/* Compact Mobile Pill / Full Desktop Header Card */}
            <div className="pointer-events-auto min-w-0 rounded-2xl border border-[#D4AF37]/35 bg-[#141413]/88 px-3 py-2 shadow-2xl shadow-black/70 backdrop-blur-md md:max-w-md md:px-4 md:py-2.5">
              <div className="hidden items-center gap-2 md:flex">
                <Compass className="h-4 w-4 text-[#FFBD00]" />
                <span className="text-[10px] font-bold tracking-[0.22em] text-[#FFBD00] uppercase">
                  {ui.badge}
                </span>
                <span className="rounded-full bg-[#FFBD00]/15 px-2 py-0.5 text-[10px] font-bold text-[#FFBD00]">
                  {ui.landmarksCount(visibleLandmarks.length)}
                </span>
              </div>
              <div className="flex items-center gap-2 md:mt-0.5">
                <Compass className="h-4 w-4 shrink-0 text-[#FFBD00] md:hidden" />
                <h1 className="truncate text-sm font-extrabold text-white md:text-xl">
                  {ui.title}
                </h1>
                <span className="shrink-0 rounded-full bg-[#FFBD00]/15 px-2 py-0.5 text-[10px] font-bold text-[#FFBD00] md:hidden">
                  {visibleLandmarks.length}
                </span>
              </div>
              <p className="mt-0.5 hidden text-xs leading-relaxed text-[#B5B5B0] md:block">
                {ui.subtitle}
              </p>
            </div>

            {/* Floating "Show Near Me / تحديد موقعي" Geolocation Button (44px min touch target) */}
            <button
              id="explore-locate-me-btn"
              type="button"
              onClick={handleLocateMe}
              disabled={locating}
              className={`pointer-events-auto inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold shadow-2xl shadow-black/70 backdrop-blur-md transition-all active:scale-95 sm:gap-2 sm:px-4 sm:text-sm cursor-pointer ${
                userCoords?.inCairoBounds
                  ? "border-sky-400/70 bg-sky-500/20 text-sky-200 hover:bg-sky-500/30"
                  : "border-[#D4AF37]/50 bg-[#141413]/90 text-white hover:border-[#FFBD00] hover:bg-[#1D1D1B]"
              }`}
            >
              {locating ? (
                <Loader2 className="h-4 w-4 animate-spin text-[#FFBD00]" />
              ) : (
                <LocateFixed
                  className={`h-4 w-4 ${
                    userCoords?.inCairoBounds ? "text-sky-300" : "text-[#FFBD00]"
                  }`}
                />
              )}
              <span className="whitespace-nowrap">
                {locating
                  ? ui.locating
                  : userCoords?.inCairoBounds
                  ? ui.locatedNearYou
                  : ui.showNearMe}
              </span>
            </button>
          </div>

          {/* Single Horizontally Scrollable Landmark Category Filter Row (touch-pan-x) */}
          <div className="pointer-events-auto no-scrollbar -mx-2.5 flex flex-nowrap items-center gap-1.5 overflow-x-auto px-2.5 pb-0.5 touch-pan-x sm:gap-2 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
            {FILTER_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeFilter === item.id;
              return (
                <button
                  key={item.id}
                  id={`explore-filter-${item.id}`}
                  type="button"
                  onClick={() => setActiveFilter(item.id)}
                  className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-bold shadow-lg shadow-black/50 backdrop-blur-md transition-all active:scale-95 sm:px-3.5 sm:py-2 cursor-pointer ${
                    active
                      ? "border-[#FFBD00] bg-gradient-to-r from-[#FFBD00] to-[#E5A800] text-[#1D1D1B]"
                      : "border-[#D4AF37]/30 bg-[#141413]/88 text-[#E5E5DF] hover:border-[#FFBD00]/65 hover:text-white"
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 ${
                      active ? "text-[#1D1D1B]" : "text-[#D4AF37]"
                    }`}
                  />
                  <span>{ui.filters[item.id]}</span>
                </button>
              );
            })}
          </div>

          {/* Geolocation Fallback / Info Toast */}
          {geoNotice && (
            <div className="pointer-events-auto flex max-w-md items-center justify-between gap-3 rounded-xl border border-[#D4AF37]/40 bg-[#141413]/92 px-3.5 py-2 text-xs text-[#E5E5DF] shadow-xl backdrop-blur-md animate-fade-up">
              <span>{geoNotice}</span>
              <button
                type="button"
                onClick={() => setGeoNotice(null)}
                aria-label="Dismiss"
                className="rounded-full p-1 text-[#B5B5B0] hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* FLOATING MAP CONTROLS + ANIMATED ROTATING COMPASS ROSE (44x44px Touch Targets) */}
        <div className="pointer-events-auto absolute right-3 bottom-[calc(68px+env(safe-area-inset-bottom)+84px)] z-[750] flex flex-col items-center gap-2 touch-none md:right-5 md:bottom-6">
          {/* Animated Luxury Compass Rose */}
          <div
            className="hidden h-11 w-11 items-center justify-center rounded-full border border-[#D4AF37]/45 bg-[#141413]/90 text-[#FFBD00] shadow-xl backdrop-blur-md sm:flex"
            title="Compass"
          >
            <Compass
              className="h-5 w-5 transition-transform duration-300"
              style={{ transform: `rotate(${compassAngle}deg)` }}
            />
          </div>

          {/* Zoom In / Out / Reset Stack (44px x 44px touch targets) */}
          <div className="flex flex-col overflow-hidden rounded-2xl border border-[#D4AF37]/35 bg-[#141413]/92 shadow-xl backdrop-blur-md">
            <button
              type="button"
              onClick={() => mapControllerRef.current?.zoomIn()}
              aria-label="Zoom in"
              className="flex h-11 w-11 items-center justify-center text-white transition-colors hover:bg-[#FFBD00] hover:text-[#1D1D1B] active:bg-[#FFBD00] active:text-[#1D1D1B] cursor-pointer"
            >
              <Plus className="h-4.5 w-4.5" />
            </button>
            <div className="h-px bg-[#434343]/70" />
            <button
              type="button"
              onClick={() => mapControllerRef.current?.zoomOut()}
              aria-label="Zoom out"
              className="flex h-11 w-11 items-center justify-center text-white transition-colors hover:bg-[#FFBD00] hover:text-[#1D1D1B] active:bg-[#FFBD00] active:text-[#1D1D1B] cursor-pointer"
            >
              <Minus className="h-4.5 w-4.5" />
            </button>
            <div className="h-px bg-[#434343]/70" />
            <button
              type="button"
              onClick={handleResetView}
              aria-label={ui.resetMap}
              title={ui.resetMap}
              className="flex h-11 w-11 items-center justify-center text-[#FFBD00] transition-colors hover:bg-[#FFBD00] hover:text-[#1D1D1B] active:bg-[#FFBD00] active:text-[#1D1D1B] cursor-pointer"
            >
              <RotateCcw className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>

        {/* BOTTOM QUICK-BROWSE LANDMARK CAROUSEL (Cleanly 12px above fixed Bottom Nav, touch-pan-x) */}
        {!selectedLandmark && (
          <div
            dir={dir}
            className="pointer-events-none absolute inset-x-0 bottom-[calc(58px+max(12px,env(safe-area-inset-bottom))+12px)] z-[750] flex flex-col items-center gap-2 px-2.5 md:bottom-5 md:px-5"
          >
            <span className="hidden rounded-full border border-white/10 bg-black/70 px-3.5 py-1 text-[11px] font-medium text-white/80 backdrop-blur-md md:inline-block">
              {ui.dragZoomHint}
            </span>
            <div className="pointer-events-auto no-scrollbar flex w-full max-w-5xl flex-nowrap gap-2 overflow-x-auto pb-0.5 touch-pan-x sm:gap-2.5">
              {visibleLandmarks.map((lm) => {
                const copy = getLandmarkCopy(lm, lang);
                const drive = getDriveTimeInfo(lm);
                return (
                  <button
                    key={lm.id}
                    type="button"
                    onClick={() => handleSelectLandmark(lm)}
                    className="group flex shrink-0 items-center gap-2 rounded-2xl border border-[#D4AF37]/30 bg-[#141413]/92 p-1.5 pe-3 text-start shadow-xl backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-[#FFBD00] active:scale-95 sm:gap-2.5 sm:p-2 sm:pe-3.5 cursor-pointer"
                  >
                    <img
                      src={lm.images[0].src}
                      alt={copy.shortName}
                      className="h-10 w-12 shrink-0 rounded-xl object-cover sm:h-11 sm:w-14"
                    />
                    <div className="min-w-0">
                      <p className="max-w-[125px] truncate text-xs font-bold text-white group-hover:text-[#FFBD00] sm:max-w-[140px]">
                        {copy.shortName}
                      </p>
                      <p className="mt-0.5 text-[10px] font-semibold text-[#D4AF37]">
                        🚗 {drive.shortLabel}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* FLOATING LANDMARK PREVIEW DRAWER (Side Panel on Desktop, Swipeable Bottom Sheet on Mobile) */}
        {selectedLandmark && (
          <aside
            dir={dir}
            onTouchStart={(e) => {
              sheetTouchStartY.current = e.touches[0].clientY;
            }}
            onTouchEnd={(e) => {
              if (sheetTouchStartY.current === null) return;
              const dy = e.changedTouches[0].clientY - sheetTouchStartY.current;
              sheetTouchStartY.current = null;
              if (dy > 90) setSelectedLandmarkId(null);
            }}
            className="pointer-events-auto absolute inset-x-0 bottom-0 z-[900] flex max-h-[85dvh] flex-col overflow-hidden rounded-t-3xl border-t border-[#D4AF37]/45 bg-[#141413]/97 shadow-[0_-16px_50px_rgba(0,0,0,0.85)] backdrop-blur-xl animate-fade-up lg:inset-y-5 lg:start-5 lg:end-auto lg:max-h-none lg:w-[410px] lg:rounded-3xl lg:border lg:animate-drawer-in"
          >
            {(() => {
              const copy = getLandmarkCopy(selectedLandmark, lang);
              const drive = getDriveTimeInfo(selectedLandmark);
              const photos = selectedLandmark.images;
              const currentPhoto = photos[activePhotoIdx] || photos[0];
              const CategoryIcon = getCategoryIcon(selectedLandmark.category);

              return (
                <>
                  {/* Mobile Swipe Handle */}
                  <div className="flex shrink-0 justify-center pt-2.5 pb-1 lg:hidden">
                    <div className="h-1 w-11 rounded-full bg-[#434343]" />
                  </div>

                  {/* Pinned Accessible Close Button (Always reachable even when scrolled) */}
                  <button
                    type="button"
                    onClick={() => setSelectedLandmarkId(null)}
                    aria-label="Close"
                    className="absolute end-3.5 top-3.5 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/75 text-white backdrop-blur-md transition-colors hover:border-[#FFBD00] hover:bg-[#FFBD00] hover:text-[#1D1D1B] active:scale-95 cursor-pointer"
                  >
                    <X className="h-5 w-5" />
                  </button>

                  {/* Unified Scrollable Content (Image Carousel + Title + Description + Tips) */}
                  <div className="flex-1 overflow-y-auto touch-pan-y overscroll-contain">
                    {/* Sleek Widescreen Image Carousel Banner (scrolls naturally with content) */}
                    <div className="relative h-44 max-h-[24dvh] w-full overflow-hidden bg-[#0B0B0A] md:h-auto md:max-h-none md:aspect-[16/10]">
                      <img
                        src={currentPhoto.src}
                        alt={copy.name}
                        style={{ objectPosition: currentPhoto.focal || "center" }}
                        className="h-full w-full object-cover transition-all duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#141413] via-[#141413]/25 to-transparent" />

                      {/* Top Category Badge */}
                      <div className="absolute start-3.5 top-3.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/50 bg-[#141413]/85 px-3 py-1 text-[11px] font-bold text-[#FFBD00] backdrop-blur-md">
                          <CategoryIcon className="h-3.5 w-3.5" />
                          <span>{ui.filters[selectedLandmark.category]}</span>
                        </span>
                      </div>

                      {/* Carousel Prev / Next Arrows */}
                      {photos.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              setActivePhotoIdx(
                                (activePhotoIdx - 1 + photos.length) %
                                  photos.length
                              )
                            }
                            aria-label="Previous image"
                            className="absolute start-3 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/65 text-white backdrop-blur-sm hover:bg-[#FFBD00] hover:text-[#1D1D1B] cursor-pointer"
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setActivePhotoIdx(
                                (activePhotoIdx + 1) % photos.length
                              )
                            }
                            aria-label="Next image"
                            className="absolute end-3 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/65 text-white backdrop-blur-sm hover:bg-[#FFBD00] hover:text-[#1D1D1B] cursor-pointer"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </>
                      )}

                      {/* Bottom Photo Caption + Dots */}
                      <div className="absolute inset-x-4 bottom-2.5 flex items-end justify-between gap-2">
                        <p className="truncate text-[11px] font-medium text-white/85">
                          {lang === "ar"
                            ? currentPhoto.captionAr
                            : currentPhoto.captionEn}
                        </p>
                        {photos.length > 1 && (
                          <div className="flex shrink-0 items-center gap-1.5">
                            {photos.map((_, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => setActivePhotoIdx(idx)}
                                aria-label={`Slide ${idx + 1}`}
                                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                                  idx === activePhotoIdx
                                    ? "w-5 bg-[#FFBD00]"
                                    : "w-1.5 bg-white/40 hover:bg-white/75"
                                }`}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Landmark Details */}
                    <div className="space-y-4 px-5 py-4">
                      <div>
                        <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#D4AF37]">
                          <MapPin className="h-3.5 w-3.5" />
                          <span>{copy.region}</span>
                        </p>
                        <h2 className="mt-1 text-xl font-extrabold text-white">
                          {copy.name}
                        </h2>
                        <p className="mt-2 text-xs leading-relaxed text-[#D4D4CF] sm:text-sm">
                          {copy.description}
                        </p>
                      </div>

                      {/* Travel Context Banner (Live GPS or Downtown + Airport) */}
                      <div className="space-y-1.5 rounded-2xl border border-[#D4AF37]/35 bg-gradient-to-r from-[#FFBD00]/12 via-[#1D1D1B] to-[#1D1D1B] px-3.5 py-3 text-xs">
                        <p className="flex items-center gap-2 font-bold text-[#FFBD00]">
                          <Navigation className="h-3.5 w-3.5 shrink-0" />
                          <span>⏱️ {drive.detailLabel}</span>
                        </p>
                        <p className="text-[11px] text-[#B5B5B0]">
                          ✈️ {ui.fromAirport(selectedLandmark.airportDriveMin)}
                        </p>
                      </div>

                      {/* Metadata Highlight Cards */}
                      <div className="space-y-2.5 text-xs">
                        <div className="flex items-start gap-2.5 rounded-xl border border-[#434343]/70 bg-[#1D1D1B] p-3">
                          <Award className="mt-0.5 h-4 w-4 shrink-0 text-[#FFBD00]" />
                          <div>
                            <p className="text-[10px] font-bold tracking-wider text-[#D4AF37] uppercase">
                              {ui.keyHighlightLabel}
                            </p>
                            <p className="mt-0.5 font-semibold text-white">
                              {copy.keyHighlight}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-2.5 rounded-xl border border-[#434343]/70 bg-[#1D1D1B] p-3">
                          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#FFBD00]" />
                          <div>
                            <p className="text-[10px] font-bold tracking-wider text-[#D4AF37] uppercase">
                              {ui.bestTimeLabel}
                            </p>
                            <p className="mt-0.5 font-semibold text-white">
                              {copy.bestTime}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-2.5 rounded-xl border border-[#434343]/70 bg-[#1D1D1B] p-3">
                          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#FFBD00]" />
                          <div>
                            <p className="text-[10px] font-bold tracking-wider text-[#D4AF37] uppercase">
                              {ui.visitorTipLabel}
                            </p>
                            <p className="mt-0.5 leading-relaxed text-[#D4D4CF]">
                              {copy.visitorTip}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Glowing Gold Primary CTA Footer (clears fixed Mobile Bottom Nav Bar) */}
                  <div className="shrink-0 border-t border-[#434343]/70 bg-[#111110] px-5 pt-3.5 pb-[calc(5.25rem+env(safe-area-inset-bottom))] md:pb-4">
                    <button
                      id="explore-book-private-ride-btn"
                      type="button"
                      onClick={() => onBookLandmark(selectedLandmark)}
                      className="flex w-full items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#FFBD00] via-[#FFD34E] to-[#E5A800] px-6 py-3.5 text-sm font-extrabold tracking-wide text-[#1D1D1B] shadow-[0_8px_28px_rgba(255,189,0,0.3)] transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_34px_rgba(255,189,0,0.45)] active:scale-[0.98] animate-gold-shimmer cursor-pointer"
                    >
                      <CarIcon className="h-4.5 w-4.5 shrink-0" />
                      <span>{ui.bookRideCta}</span>
                    </button>
                  </div>
                </>
              );
            })()}
          </aside>
        )}
      </div>
    </section>
  );
}
