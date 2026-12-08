"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
  const [hoveredLandmarkId, setHoveredLandmarkId] = useState<string | null>(
    null
  );
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);

  // Interactive Pan & Zoom Camera State (centered around 0,0 offset at zoom=1)
  const [zoom, setZoom] = useState(1.06);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [compassAngle, setCompassAngle] = useState(0);

  // Geolocation State
  const [locating, setLocating] = useState(false);
  const [userCoords, setUserCoords] = useState<{
    lat: number;
    lng: number;
    mapX: number;
    mapY: number;
    inCairoBounds: boolean;
  } | null>(null);
  const [geoNotice, setGeoNotice] = useState<string | null>(null);

  // Mobile sheet swipe-down-to-close tracking
  const sheetTouchStartY = useRef<number | null>(null);

  // Pointer & Pinch-to-Zoom refs
  const stageRef = useRef<HTMLDivElement>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const dragStartRef = useRef<{
    x: number;
    y: number;
    panX: number;
    panY: number;
  } | null>(null);
  const pinchStartRef = useRef<{ dist: number; zoom: number } | null>(null);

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

  // Notify parent when drawer opens/closes (so Floating WhatsApp hides cleanly on mobile)
  useEffect(() => {
    onDrawerChange?.(Boolean(selectedLandmark));
    return () => onDrawerChange?.(false);
  }, [selectedLandmark, onDrawerChange]);

  // Reset gallery index when switching landmark
  useEffect(() => {
    setActivePhotoIdx(0);
  }, [selectedLandmarkId]);

  const clampPan = useCallback((x: number, y: number, targetZoom: number) => {
    const maxPanX = 340 * targetZoom;
    const maxPanY = 240 * targetZoom;
    return {
      x: Math.max(-maxPanX, Math.min(maxPanX, x)),
      y: Math.max(-maxPanY, Math.min(maxPanY, y)),
    };
  }, []);

  // Smoothly focus camera on any map point (mapX: 0..1000, mapY: 0..700)
  const focusMapPoint = useCallback(
    (mapX: number, mapY: number, targetZoom = 1.48) => {
      const el = stageRef.current;
      const w = el ? el.clientWidth : 1000;
      const h = el ? el.clientHeight : 650;

      // Offset from center of the 1000x700 coordinate plane
      const relX = (0.5 - mapX / 1000) * w;
      const relY = (0.5 - mapY / 700) * h;

      // On desktop, gently shift landmark slightly toward the opposite side of the open drawer
      const desktopShiftX = w >= 1024 ? (dir === "rtl" ? -w * 0.14 : w * 0.14) : 0;
      const mobileShiftY = w < 1024 ? -h * 0.14 : 0;

      const clampedZoom = Math.max(0.95, Math.min(2.6, targetZoom));
      setZoom(clampedZoom);
      setPan(
        clampPan(
          relX * clampedZoom + desktopShiftX,
          relY * clampedZoom + mobileShiftY,
          clampedZoom
        )
      );
      setCompassAngle(((mapX - 500) / 500) * 14);
    },
    [clampPan, dir]
  );

  const handleSelectLandmark = useCallback(
    (landmark: EgyptLandmark) => {
      setSelectedLandmarkId(landmark.id);
      focusMapPoint(landmark.mapX, landmark.mapY, 1.42);
    },
    [focusMapPoint]
  );

  const handleResetView = useCallback(() => {
    setZoom(1.06);
    setPan({ x: 0, y: 0 });
    setCompassAngle(0);
  }, []);

  const handleZoomStep = (delta: number) => {
    setZoom((prev) => {
      const next = Math.max(0.92, Math.min(2.6, Number((prev + delta).toFixed(2))));
      setPan((p) => clampPan(p.x, p.y, next));
      return next;
    });
  };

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
          mapX: projected.x,
          mapY: projected.y,
          inCairoBounds: projected.inCairoBounds,
        });
        setLocating(false);

        if (projected.inCairoBounds) {
          focusMapPoint(projected.x, projected.y, 1.38);
          setGeoNotice(null);
        } else {
          // User is traveling/planning from abroad — show helpful note & highlight Giza/Cairo
          setGeoNotice(ui.outsideEgyptNote);
          handleResetView();
        }
      },
      () => {
        setLocating(false);
        setGeoNotice(ui.locationDenied);
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
    );
  };

  // Pointer Pan & Two-Finger Pinch Handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Ignore pointer down originating from interactive pins/buttons
    if ((e.target as HTMLElement).closest("button, a")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 1) {
      setIsDragging(true);
      dragStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        panX: pan.x,
        panY: pan.y,
      };
      pinchStartRef.current = null;
    } else if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      pinchStartRef.current = { dist, zoom };
      dragStartRef.current = null;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (pinchStartRef.current.dist > 0) {
        const scaleRatio = dist / pinchStartRef.current.dist;
        const nextZoom = Math.max(
          0.92,
          Math.min(2.6, pinchStartRef.current.zoom * scaleRatio)
        );
        setZoom(nextZoom);
        setPan((prev) => clampPan(prev.x, prev.y, nextZoom));
      }
      return;
    }

    if (pointersRef.current.size === 1 && dragStartRef.current) {
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      setPan(
        clampPan(
          dragStartRef.current.panX + dx,
          dragStartRef.current.panY + dy,
          zoom
        )
      );
      setCompassAngle(Math.max(-22, Math.min(22, dx * 0.06)));
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (pointersRef.current.size === 0) {
      setIsDragging(false);
      dragStartRef.current = null;
      pinchStartRef.current = null;
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("[data-drawer-scroll='true']")) return;
    e.preventDefault();
    const step = e.deltaY < 0 ? 0.14 : -0.14;
    handleZoomStep(step);
  };

  // Origin hub for animated golden concierge route arc (user GPS or Downtown Cairo)
  const routeOrigin = useMemo(() => {
    if (userCoords && userCoords.inCairoBounds) {
      return { x: userCoords.mapX, y: userCoords.mapY };
    }
    // Downtown Cairo / Tahrir hub on our 1000x700 map
    return { x: 605, y: 292 };
  }, [userCoords]);

  const activeRoutePath = useMemo(() => {
    if (!selectedLandmark) return null;
    const x1 = routeOrigin.x;
    const y1 = routeOrigin.y;
    const x2 = selectedLandmark.mapX;
    const y2 = selectedLandmark.mapY;
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2 - Math.min(85, Math.hypot(x2 - x1, y2 - y1) * 0.22);
    return `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;
  }, [routeOrigin, selectedLandmark]);

  const pinCounterScale = 1 / Math.pow(zoom, 0.55);

  return (
    <section className="relative h-[calc(100dvh-4rem)] min-h-[620px] w-full overflow-hidden bg-[#0B0B0A] sm:h-[calc(100dvh-5rem)] animate-fade-up">
      {/* FULL-VIEWPORT INTERACTIVE MAP STAGE */}
      <div
        ref={stageRef}
        dir="ltr"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        className={`relative h-full w-full overflow-hidden select-none touch-none ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        {/* Subtle Radial Obsidian & Antique Gold Ambient Atmosphere */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 54% 44%, rgba(212,175,55,0.09) 0%, rgba(22,22,20,0.92) 48%, rgba(11,11,10,1) 100%)",
          }}
        />

        {/* TRANSFORMABLE CARTOGRAPHIC LAYER (Pan + Zoom + Pinch) */}
        <div
          className={`absolute inset-0 origin-center ${
            isDragging
              ? ""
              : "transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
          }`}
          style={{
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
          }}
        >
          {/* BESPOKE DARK-GOLD CARTOGRAPHIC SVG OF EGYPT / GREATER CAIRO & NILE */}
          <svg
            viewBox="0 0 1000 700"
            preserveAspectRatio="xMidYMid slice"
            className="pointer-events-none h-full w-full"
            aria-hidden="true"
          >
            <defs>
              {/* Nile Glowing Water Gradient */}
              <linearGradient id="nileBaseGrad" x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#14324A" stopOpacity="0.85" />
                <stop offset="50%" stopColor="#1E4D6B" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#265E7E" stopOpacity="0.9" />
              </linearGradient>

              <linearGradient id="nileGoldLight" x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.15" />
                <stop offset="45%" stopColor="#FFBD00" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#7DD3FC" stopOpacity="0.95" />
              </linearGradient>

              <linearGradient id="goldBorderGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.65" />
                <stop offset="50%" stopColor="#FFBD00" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#D4AF37" stopOpacity="0.65" />
              </linearGradient>

              <filter id="nileGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="6" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              <filter id="routeGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Luxury Antique-Gold Latitude/Longitude Cartographic Grid */}
            <g stroke="#D4AF37" strokeOpacity="0.08" strokeWidth="0.8">
              {[100, 200, 300, 400, 500, 600, 700, 800, 900].map((x) => (
                <line key={`gx-${x}`} x1={x} y1={0} x2={x} y2={700} />
              ))}
              {[100, 200, 300, 400, 500, 600].map((y) => (
                <line key={`gy-${y}`} x1={0} y1={y} x2={1000} y2={y} />
              ))}
            </g>

            {/* Mediterranean Sea Upper Coastline Shimmer (Alexandria North Edge) */}
            <path
              d="M 0 0 L 1000 0 L 1000 72 Q 760 112 520 82 Q 300 58 145 112 Q 70 135 0 120 Z"
              fill="#0E1D2A"
              fillOpacity="0.58"
            />
            <path
              d="M 0 120 Q 70 135 145 112 Q 300 58 520 82 Q 760 112 1000 72"
              fill="none"
              stroke="#D4AF37"
              strokeOpacity="0.35"
              strokeWidth="1.5"
              strokeDasharray="6 6"
            />

            {/* Topographic Desert & Plateau Contours (Giza, Mokattam, Saqqara) */}
            <g fill="none" stroke="#D4AF37" strokeOpacity="0.14" strokeWidth="1">
              {/* Giza Plateau Elevation Rings */}
              <ellipse cx="230" cy="400" rx="135" ry="92" />
              <ellipse cx="230" cy="400" rx="95" ry="62" strokeOpacity="0.2" />
              <ellipse cx="230" cy="400" rx="55" ry="36" strokeOpacity="0.24" />
              {/* Mokattam Hills & Citadel Ridge */}
              <ellipse cx="770" cy="340" rx="120" ry="88" />
              <ellipse cx="770" cy="340" rx="76" ry="54" strokeOpacity="0.2" />
              {/* Saqqara Necropolis Ridge */}
              <ellipse cx="430" cy="590" rx="115" ry="60" />
              <ellipse cx="430" cy="590" rx="68" ry="34" strokeOpacity="0.2" />
            </g>

            {/* Subtle Cairo Luxury Arterial Axes & Desert Highway Corridors */}
            <g
              fill="none"
              stroke="#D4AF37"
              strokeOpacity="0.18"
              strokeWidth="1.25"
              strokeDasharray="3 5"
            >
              {/* Cairo-Alexandria Desert Highway */}
              <path d="M 205 355 Q 170 235 245 118" />
              {/* Pyramids Avenue to Zamalek & Downtown */}
              <path d="M 252 440 Q 395 360 542 268" />
              {/* Downtown to Historic Islamic Cairo & Citadel */}
              <path d="M 542 268 Q 655 240 758 220" />
              <path d="M 758 220 Q 768 275 745 332" />
              {/* Citadel to NMEC & Coptic Cairo */}
              <path d="M 745 332 Q 722 395 694 446" />
              <path d="M 694 446 Q 630 468 575 482" />
              {/* South Corridor to Saqqara */}
              <path d="M 575 482 Q 505 545 432 590" />
              <path d="M 252 440 Q 335 530 432 590" />
            </g>

            {/* ILLUMINATED NILE RIVER RIBBON + DELTA BRANCHES */}
            {/* Ambient Outer River Glow */}
            <g filter="url(#nileGlow)">
              {/* Main Nile Trunk (South -> Cairo -> Delta Split) */}
              <path
                d="M 515 700 C 520 620, 540 540, 545 468 C 550 398, 565 336, 568 272 C 572 208, 542 158, 520 120"
                fill="none"
                stroke="url(#nileBaseGrad)"
                strokeWidth="22"
                strokeLinecap="round"
              />
              {/* Delta West Branch (Rosetta toward Alexandria) */}
              <path
                d="M 520 120 C 460 95, 365 92, 268 88"
                fill="none"
                stroke="url(#nileBaseGrad)"
                strokeWidth="12"
                strokeLinecap="round"
              />
              {/* Delta East Branch (Damietta) */}
              <path
                d="M 520 120 C 595 95, 685 88, 760 80"
                fill="none"
                stroke="url(#nileBaseGrad)"
                strokeWidth="11"
                strokeLinecap="round"
              />
            </g>

            {/* Antique Gold Riverbanks */}
            <g fill="none" stroke="#D4AF37" strokeOpacity="0.45" strokeWidth="1.2">
              <path d="M 505 700 C 510 620, 530 540, 535 468 C 540 398, 555 336, 558 272 C 562 208, 532 158, 512 124" />
              <path d="M 525 700 C 530 620, 550 540, 555 468 C 560 398, 575 336, 578 272 C 582 208, 552 158, 528 124" />
            </g>

            {/* Gezira (Zamalek) Island Silhouette inside the Nile */}
            <ellipse
              cx="556"
              cy="268"
              rx="10"
              ry="34"
              fill="#151513"
              stroke="#D4AF37"
              strokeOpacity="0.55"
              strokeWidth="1"
              transform="rotate(7 556 268)"
            />

            {/* Animated Flowing Water-Light Shimmer along the Nile */}
            <path
              d="M 515 700 C 520 620, 540 540, 545 468 C 550 398, 565 336, 568 272 C 572 208, 542 158, 520 120 C 460 95, 365 92, 268 88"
              fill="none"
              stroke="url(#nileGoldLight)"
              strokeWidth="2.6"
              strokeDasharray="16 24"
              strokeLinecap="round"
              className="animate-nile-flow"
            />
            <path
              d="M 520 120 C 595 95, 685 88, 760 80"
              fill="none"
              stroke="url(#nileGoldLight)"
              strokeWidth="2"
              strokeDasharray="12 22"
              strokeLinecap="round"
              className="animate-nile-flow"
            />

            {/* Animated Concierge Route Arc to Selected Landmark */}
            {activeRoutePath && (
              <g filter="url(#routeGlow)">
                <path
                  d={activeRoutePath}
                  fill="none"
                  stroke="#FFBD00"
                  strokeOpacity="0.35"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <path
                  d={activeRoutePath}
                  fill="none"
                  stroke="#FFBD00"
                  strokeWidth="2"
                  strokeDasharray="8 8"
                  strokeLinecap="round"
                  className="animate-nile-flow"
                />
              </g>
            )}

            {/* Subtle Cartographic Region Labels */}
            <g
              fill="#D4AF37"
              fillOpacity="0.42"
              fontSize="11"
              fontWeight="700"
              letterSpacing="3.5"
              textAnchor="middle"
            >
              <text x="232" y="492">{ui.gizaLabel}</text>
              <text x="795" y="275">{ui.cairoLabel}</text>
              <text x="432" y="646">{ui.saqqaraLabel}</text>
              <text x="245" y="72">{ui.alexCorridorLabel}</text>
              <text
                x="534"
                y="386"
                transform="rotate(-84 534 386)"
                fill="#7DD3FC"
                fillOpacity="0.5"
                fontSize="10"
              >
                {ui.nileLabel}
              </text>
            </g>

            {/* Luxury Antique-Gold Cartographic Inner Frame */}
            <rect
              x="26"
              y="22"
              width="948"
              height="656"
              rx="22"
              fill="none"
              stroke="url(#goldBorderGrad)"
              strokeWidth="1.2"
            />
          </svg>

          {/* INTERACTIVE OVERLAY PINS LAYER (Aligned 1:1 with 1000x700 SVG) */}
          <div className="pointer-events-none absolute inset-0">
            {/* User Live GPS Pulsing Blue & Gold Radar Dot */}
            {userCoords && userCoords.inCairoBounds && (
              <div
                className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: `${(userCoords.mapX / 1000) * 100}%`,
                  top: `${(userCoords.mapY / 700) * 100}%`,
                }}
              >
                <div
                  className="relative flex flex-col items-center"
                  style={{ transform: `scale(${pinCounterScale})` }}
                >
                  <span className="relative flex h-6 w-6 items-center justify-center">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-sky-400/60 animate-radar-ping" />
                    <span
                      className="absolute inline-flex h-8 w-8 rounded-full border border-[#FFBD00]/70 animate-radar-ping"
                      style={{ animationDelay: "0.7s" }}
                    />
                    <span className="relative inline-flex h-4 w-4 rounded-full border-2 border-white bg-sky-400 shadow-[0_0_16px_rgba(56,189,248,0.95)]" />
                  </span>
                  <span className="mt-1.5 whitespace-nowrap rounded-full border border-sky-400/60 bg-[#0B0B0A]/90 px-2.5 py-0.5 text-[10px] font-bold text-sky-200 shadow-lg backdrop-blur-md">
                    {ui.youAreHere}
                  </span>
                </div>
              </div>
            )}

            {/* Pulsing Golden Landmark Pins */}
            {visibleLandmarks.map((landmark) => {
              const Icon = getCategoryIcon(landmark.category);
              const copy = getLandmarkCopy(landmark, lang);
              const isSelected = selectedLandmarkId === landmark.id;
              const isHovered = hoveredLandmarkId === landmark.id;
              const drive = getDriveTimeInfo(landmark);

              return (
                <div
                  key={landmark.id}
                  className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 ${
                    isSelected ? "z-30" : isHovered ? "z-25" : "z-10"
                  }`}
                  style={{
                    left: `${(landmark.mapX / 1000) * 100}%`,
                    top: `${(landmark.mapY / 700) * 100}%`,
                  }}
                >
                  <div
                    className="relative flex flex-col items-center"
                    style={{ transform: `scale(${pinCounterScale})` }}
                  >
                    {/* Hover / Active Mini Visual Tooltip with Thumbnail + Drive Time */}
                    <button
                      type="button"
                      onClick={() => handleSelectLandmark(landmark)}
                      onMouseEnter={() => setHoveredLandmarkId(landmark.id)}
                      onMouseLeave={() => setHoveredLandmarkId(null)}
                      aria-label={copy.name}
                      className={`group relative flex flex-col items-center focus:outline-none cursor-pointer`}
                    >
                      <div
                        dir={dir}
                        className={`mb-2 flex items-center gap-2 rounded-xl border px-2 py-1.5 shadow-2xl backdrop-blur-md transition-all duration-300 ${
                          isSelected
                            ? "border-[#FFBD00] bg-[#141413]/95 scale-105 shadow-[0_8px_28px_rgba(255,189,0,0.3)]"
                            : isHovered
                            ? "border-[#D4AF37]/80 bg-[#141413]/95 -translate-y-0.5"
                            : "border-[#D4AF37]/35 bg-[#141413]/82 hover:border-[#FFBD00]/80"
                        }`}
                      >
                        <img
                          src={landmark.images[0].src}
                          alt={copy.shortName}
                          className="h-8 w-10 shrink-0 rounded-lg object-cover ring-1 ring-white/15"
                        />
                        <div className="min-w-0 text-start">
                          <p className="max-w-[130px] truncate text-[11px] font-bold text-white">
                            {copy.shortName}
                          </p>
                          <p className="flex items-center gap-1 text-[10px] font-semibold text-[#FFBD00]">
                            <span>🚗</span>
                            <span className="truncate">{drive.shortLabel}</span>
                          </p>
                        </div>
                      </div>

                      {/* Pulsing Golden Beacon Pin */}
                      <span className="relative flex h-10 w-10 items-center justify-center">
                        <span
                          className={`absolute inline-flex h-full w-full rounded-full bg-[#FFBD00]/45 animate-radar-ping ${
                            isSelected ? "opacity-100" : "opacity-70"
                          }`}
                        />
                        <span
                          className={`relative flex h-9 w-9 items-center justify-center rounded-full border-2 shadow-xl transition-all duration-300 ${
                            isSelected
                              ? "scale-115 border-white bg-[#FFBD00] text-[#1D1D1B] shadow-[0_0_24px_rgba(255,189,0,0.85)]"
                              : "border-[#FFBD00] bg-[#141413]/92 text-[#FFBD00] group-hover:scale-110 group-hover:bg-[#FFBD00] group-hover:text-[#1D1D1B]"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* FLOATING TOP HUD: Luxury Title + Filter Pills + Show Near Me */}
        <div
          dir={dir}
          className="pointer-events-none absolute inset-x-0 top-0 z-30 flex flex-col gap-3 p-3 sm:p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            {/* Compact Luxury Map Header Pill */}
            <div className="pointer-events-auto max-w-md rounded-2xl border border-[#D4AF37]/35 bg-[#141413]/85 px-4 py-2.5 shadow-2xl shadow-black/70 backdrop-blur-md">
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-[#FFBD00]" />
                <span className="text-[10px] font-bold tracking-[0.22em] text-[#FFBD00] uppercase">
                  {ui.badge}
                </span>
                <span className="rounded-full bg-[#FFBD00]/15 px-2 py-0.5 text-[10px] font-bold text-[#FFBD00]">
                  {ui.landmarksCount(visibleLandmarks.length)}
                </span>
              </div>
              <h1 className="mt-0.5 text-base font-extrabold text-white sm:text-xl">
                {ui.title}
              </h1>
              <p className="mt-0.5 hidden text-xs leading-relaxed text-[#B5B5B0] sm:block">
                {ui.subtitle}
              </p>
            </div>

            {/* Floating "Show Near Me / تحديد موقعي" Geolocation Button */}
            <button
              id="explore-locate-me-btn"
              type="button"
              onClick={handleLocateMe}
              disabled={locating}
              className={`pointer-events-auto inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-bold shadow-2xl shadow-black/70 backdrop-blur-md transition-all active:scale-95 sm:text-sm cursor-pointer ${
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
              <span>
                {locating
                  ? ui.locating
                  : userCoords?.inCairoBounds
                  ? ui.locatedNearYou
                  : ui.showNearMe}
              </span>
            </button>
          </div>

          {/* Floating Glassmorphic Landmark Category Filter Bar */}
          <div className="pointer-events-auto no-scrollbar -mx-3 flex flex-nowrap items-center gap-2 overflow-x-auto px-3 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
            {FILTER_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeFilter === item.id;
              return (
                <button
                  key={item.id}
                  id={`explore-filter-${item.id}`}
                  type="button"
                  onClick={() => setActiveFilter(item.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-2 text-xs font-bold shadow-lg shadow-black/50 backdrop-blur-md transition-all active:scale-95 cursor-pointer ${
                    active
                      ? "border-[#FFBD00] bg-gradient-to-r from-[#FFBD00] to-[#E5A800] text-[#1D1D1B]"
                      : "border-[#D4AF37]/30 bg-[#141413]/85 text-[#E5E5DF] hover:border-[#FFBD00]/65 hover:text-white"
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

        {/* FLOATING MAP CONTROLS + ANIMATED ROTATING COMPASS ROSE (Bottom-End) */}
        <div className="pointer-events-auto absolute right-3 bottom-24 z-30 flex flex-col items-center gap-2 sm:right-5 sm:bottom-6">
          {/* Animated Luxury Compass Rose */}
          <div
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#D4AF37]/45 bg-[#141413]/88 text-[#FFBD00] shadow-xl backdrop-blur-md"
            title="Compass"
          >
            <Compass
              className="h-5 w-5 transition-transform duration-300"
              style={{ transform: `rotate(${compassAngle}deg)` }}
            />
          </div>

          {/* Zoom In / Out / Reset Stack */}
          <div className="flex flex-col overflow-hidden rounded-2xl border border-[#D4AF37]/35 bg-[#141413]/90 shadow-xl backdrop-blur-md">
            <button
              type="button"
              onClick={() => handleZoomStep(0.25)}
              aria-label="Zoom in"
              className="flex h-10 w-10 items-center justify-center text-white transition-colors hover:bg-[#FFBD00] hover:text-[#1D1D1B] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
            </button>
            <div className="h-px bg-[#434343]/70" />
            <button
              type="button"
              onClick={() => handleZoomStep(-0.25)}
              aria-label="Zoom out"
              className="flex h-10 w-10 items-center justify-center text-white transition-colors hover:bg-[#FFBD00] hover:text-[#1D1D1B] cursor-pointer"
            >
              <Minus className="h-4 w-4" />
            </button>
            <div className="h-px bg-[#434343]/70" />
            <button
              type="button"
              onClick={handleResetView}
              aria-label={ui.resetMap}
              title={ui.resetMap}
              className="flex h-10 w-10 items-center justify-center text-[#FFBD00] transition-colors hover:bg-[#FFBD00] hover:text-[#1D1D1B] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* BOTTOM QUICK-BROWSE LANDMARK CAROUSEL (Shown when no drawer is open) */}
        {!selectedLandmark && (
          <div
            dir={dir}
            className="pointer-events-none absolute inset-x-0 bottom-3 z-25 flex flex-col items-center gap-2 px-3 sm:bottom-5 sm:px-5"
          >
            <span className="hidden rounded-full border border-white/10 bg-black/65 px-3.5 py-1 text-[11px] font-medium text-white/80 backdrop-blur-md sm:inline-block">
              {ui.dragZoomHint}
            </span>
            <div className="pointer-events-auto no-scrollbar flex w-full max-w-5xl flex-nowrap gap-2.5 overflow-x-auto pb-1">
              {visibleLandmarks.map((lm) => {
                const copy = getLandmarkCopy(lm, lang);
                const drive = getDriveTimeInfo(lm);
                return (
                  <button
                    key={lm.id}
                    type="button"
                    onClick={() => handleSelectLandmark(lm)}
                    className="group flex shrink-0 items-center gap-2.5 rounded-2xl border border-[#D4AF37]/30 bg-[#141413]/88 p-2 pe-3.5 text-start shadow-xl backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-[#FFBD00] cursor-pointer"
                  >
                    <img
                      src={lm.images[0].src}
                      alt={copy.shortName}
                      className="h-11 w-14 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0">
                      <p className="max-w-[140px] truncate text-xs font-bold text-white group-hover:text-[#FFBD00]">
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
            data-drawer-scroll="true"
            onTouchStart={(e) => {
              sheetTouchStartY.current = e.touches[0].clientY;
            }}
            onTouchEnd={(e) => {
              if (sheetTouchStartY.current === null) return;
              const dy = e.changedTouches[0].clientY - sheetTouchStartY.current;
              sheetTouchStartY.current = null;
              if (dy > 90) setSelectedLandmarkId(null);
            }}
            className="pointer-events-auto absolute inset-x-0 bottom-0 z-40 flex max-h-[78%] flex-col overflow-hidden rounded-t-3xl border-t border-[#D4AF37]/45 bg-[#141413]/96 shadow-[0_-16px_50px_rgba(0,0,0,0.85)] backdrop-blur-xl animate-fade-up lg:inset-y-5 lg:start-5 lg:end-auto lg:max-h-none lg:w-[410px] lg:rounded-3xl lg:border lg:animate-drawer-in"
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
                  <div className="flex justify-center pt-2.5 pb-1 lg:hidden">
                    <div className="h-1 w-11 rounded-full bg-[#434343]" />
                  </div>

                  {/* High-Res Image Carousel Header */}
                  <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-[#0B0B0A]">
                    <img
                      src={currentPhoto.src}
                      alt={copy.name}
                      style={{ objectPosition: currentPhoto.focal || "center" }}
                      className="h-full w-full object-cover transition-all duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#141413] via-[#141413]/25 to-transparent" />

                    {/* Top Category Badge & Close Button */}
                    <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/50 bg-[#141413]/85 px-3 py-1 text-[11px] font-bold text-[#FFBD00] backdrop-blur-md">
                        <CategoryIcon className="h-3.5 w-3.5" />
                        <span>{ui.filters[selectedLandmark.category]}</span>
                      </span>

                      <button
                        type="button"
                        onClick={() => setSelectedLandmarkId(null)}
                        aria-label="Close"
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white backdrop-blur-md transition-colors hover:border-[#FFBD00] hover:bg-[#FFBD00] hover:text-[#1D1D1B] cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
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

                  {/* Scrollable Landmark Details */}
                  <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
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

                  {/* Glowing Gold Primary CTA Footer */}
                  <div className="border-t border-[#434343]/70 bg-[#111110] px-5 pt-3.5 pb-[calc(0.95rem+env(safe-area-inset-bottom))]">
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
