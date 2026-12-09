"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { LanguageCode } from "@/lib/types";
import {
  getLandmarkCopy,
  type EgyptLandmark,
  type LandmarkCategory,
  type LandmarkFilter,
} from "@/lib/landmarks";

export interface LeafletMapController {
  zoomIn: () => void;
  zoomOut: () => void;
  resetView: () => void;
  flyToPoint: (lat: number, lng: number, zoom?: number) => void;
}

interface ExploreLeafletMapProps {
  landmarks: EgyptLandmark[];
  activeFilter: LandmarkFilter;
  selectedLandmarkId: string | null;
  lang: LanguageCode;
  dir: "ltr" | "rtl";
  youAreHereLabel: string;
  userCoords: { lat: number; lng: number; inCairoBounds: boolean } | null;
  getDriveShortLabel: (landmark: EgyptLandmark) => string;
  onSelectLandmark: (landmark: EgyptLandmark) => void;
  onMapMoveAngle?: (angle: number) => void;
  onMapReady?: (controller: LeafletMapController | null) => void;
}

const DEFAULT_CENTER: [number, number] = [30.025, 31.215];
const DEFAULT_ZOOM = 12;
const DOWNTOWN_CAIRO: [number, number] = [30.0444, 31.2357];

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getCategorySvg(category: LandmarkCategory): string {
  switch (category) {
    case "museums":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/></svg>`;
    case "entertainment":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/></svg>`;
    case "day_trips":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`;
    default:
      return `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><line x1="3" x2="21" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 2 20 7 4 7"/></svg>`;
  }
}

export default function ExploreLeafletMap({
  landmarks,
  activeFilter,
  selectedLandmarkId,
  lang,
  dir,
  youAreHereLabel,
  userCoords,
  getDriveShortLabel,
  onSelectLandmark,
  onMapMoveAngle,
  onMapReady,
}: ExploreLeafletMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);
  const prevFilterRef = useRef<LandmarkFilter>(activeFilter);

  const onSelectRef = useRef(onSelectLandmark);
  onSelectRef.current = onSelectLandmark;

  const onAngleRef = useRef(onMapMoveAngle);
  onAngleRef.current = onMapMoveAngle;

  const onReadyRef = useRef(onMapReady);
  onReadyRef.current = onMapReady;

  // Initialize Leaflet Map once on client mount
  useEffect(() => {
    const container = containerRef.current;
    if (!container || mapRef.current) return;

    const map = L.map(container, {
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      minZoom: 6,
      maxZoom: 17,
      dragging: true,
      touchZoom: true,
      bounceAtZoomLimits: false,
      zoomControl: false,
      attributionControl: false,
      preferCanvas: true,
    });

    // 100% Free Standard OpenStreetMap Tiles (Zero API Key Required)
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
    }).addTo(map);

    const routeGroup = L.layerGroup().addTo(map);
    const markersGroup = L.layerGroup().addTo(map);

    mapRef.current = map;
    routeLayerRef.current = routeGroup;
    markersLayerRef.current = markersGroup;

    // Ensure tiles fill the entire dynamic viewport on mount, resize, Safari URL bar changes, and rotation
    const refreshSize = () => {
      map.invalidateSize({ animate: false });
    };
    const rafId = window.requestAnimationFrame(refreshSize);
    const timerId = window.setTimeout(refreshSize, 260);
    window.addEventListener("resize", refreshSize);
    window.addEventListener("orientationchange", refreshSize);

    const vv = window.visualViewport;
    if (vv) {
      vv.addEventListener("resize", refreshSize);
      vv.addEventListener("scroll", refreshSize);
    }

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(refreshSize);
      resizeObserver.observe(container);
    }

    // Subtle compass angle response on map drag/pan
    map.on("move", () => {
      const center = map.getCenter();
      const deltaLng = (center.lng - DEFAULT_CENTER[1]) * 18;
      onAngleRef.current?.(Math.max(-25, Math.min(25, deltaLng)));
    });

    const controller: LeafletMapController = {
      zoomIn: () => map.zoomIn(),
      zoomOut: () => map.zoomOut(),
      resetView: () => {
        map.flyTo(DEFAULT_CENTER, DEFAULT_ZOOM, { duration: 1.1 });
      },
      flyToPoint: (lat: number, lng: number, zoom = 13) => {
        map.flyTo([lat, lng], zoom, { duration: 1.2 });
      },
    };
    onReadyRef.current?.(controller);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      window.removeEventListener("resize", refreshSize);
      window.removeEventListener("orientationchange", refreshSize);
      if (vv) {
        vv.removeEventListener("resize", refreshSize);
        vv.removeEventListener("scroll", refreshSize);
      }
      resizeObserver?.disconnect();
      onReadyRef.current?.(null);
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      routeLayerRef.current = null;
      userMarkerRef.current = null;
    };
  }, []);

  // Render / Update Custom Luxury Pulsing Landmark Markers
  useEffect(() => {
    const map = mapRef.current;
    const markersGroup = markersLayerRef.current;
    if (!map || !markersGroup) return;

    markersGroup.clearLayers();

    landmarks.forEach((landmark) => {
      const copy = getLandmarkCopy(landmark, lang);
      const driveText = getDriveShortLabel(landmark);
      const isSelected = landmark.id === selectedLandmarkId;
      const iconSvg = getCategorySvg(landmark.category);

      const html = `
        <div class="joy-marker-wrap ${isSelected ? "is-selected" : ""}">
          <div class="joy-marker-card" dir="${dir}">
            <img
              src="${escapeHtml(landmark.images[0].src)}"
              alt="${escapeHtml(copy.shortName)}"
              style="width:38px;height:30px;border-radius:7px;object-fit:cover;flex-shrink:0;border:1px solid rgba(255,255,255,0.16);"
            />
            <div style="min-width:0;text-align:start;">
              <div style="font-size:11px;font-weight:700;color:#ffffff;line-height:1.2;max-width:140px;overflow:hidden;text-overflow:ellipsis;">
                ${escapeHtml(copy.shortName)}
              </div>
              <div style="font-size:10px;font-weight:600;color:#FFBD00;line-height:1.25;margin-top:1px;">
                🚗 ${escapeHtml(driveText)}
              </div>
            </div>
          </div>
          <div class="joy-marker-pin">
            <span class="animate-radar-ping" style="position:absolute;inset:0;border-radius:9999px;background:rgba(255,189,0,0.45);pointer-events:none;"></span>
            <span style="position:relative;z-index:1;display:flex;align-items:center;justify-content:center;">
              ${iconSvg}
            </span>
          </div>
          <div class="joy-marker-pill" dir="${dir}">
            ${escapeHtml(copy.shortName)}
          </div>
        </div>
      `;

      const icon = L.divIcon({
        className: "joy-leaflet-marker",
        html,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });

      const marker = L.marker([landmark.lat, landmark.lng], {
        icon,
        zIndexOffset: isSelected ? 1200 : 100,
        riseOnHover: true,
        riseOffset: 1500,
      });

      marker.on("click", () => {
        onSelectRef.current(landmark);
      });

      marker.addTo(markersGroup);
    });
  }, [landmarks, selectedLandmarkId, lang, dir, getDriveShortLabel]);

  // Smooth Fly-To whenever a landmark is selected (accounting for open drawer offset)
  useEffect(() => {
    const map = mapRef.current;
    const routeGroup = routeLayerRef.current;
    if (!map || !routeGroup) return;

    routeGroup.clearLayers();

    if (!selectedLandmarkId) return;
    const target = landmarks.find((l) => l.id === selectedLandmarkId);
    if (!target) return;

    const targetZoom = target.id === "alexandria" ? 12 : 14;

    // Offset center slightly on desktop/mobile so the open drawer doesn't cover the pin
    const size = map.getSize();
    const targetPoint = map.project([target.lat, target.lng], targetZoom);
    const offsetX =
      size.x >= 1024 ? (dir === "rtl" ? 160 : -160) : 0;
    const offsetY = size.x < 1024 ? 110 : 0;
    const adjustedLatLng = map.unproject(
      targetPoint.add([offsetX, offsetY]),
      targetZoom
    );

    map.flyTo(adjustedLatLng, targetZoom, { duration: 1.2 });

    // Draw sleek golden dashed concierge route polyline from User GPS or Downtown Cairo
    const origin: [number, number] =
      userCoords && userCoords.inCairoBounds
        ? [userCoords.lat, userCoords.lng]
        : DOWNTOWN_CAIRO;

    L.polyline([origin, [target.lat, target.lng]], {
      color: "#FFBD00",
      weight: 5,
      opacity: 0.22,
      lineCap: "round",
    }).addTo(routeGroup);

    L.polyline([origin, [target.lat, target.lng]], {
      color: "#FFBD00",
      weight: 2.2,
      opacity: 0.9,
      dashArray: "8 10",
      lineCap: "round",
    }).addTo(routeGroup);
  }, [selectedLandmarkId, landmarks, dir, userCoords]);

  // Smoothly re-frame map when category filter changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (prevFilterRef.current === activeFilter) return;
    prevFilterRef.current = activeFilter;

    if (activeFilter === "all") {
      map.flyTo(DEFAULT_CENTER, DEFAULT_ZOOM, { duration: 1.2 });
      return;
    }

    if (landmarks.length === 1) {
      map.flyTo([landmarks[0].lat, landmarks[0].lng], 13, { duration: 1.2 });
      return;
    }

    if (landmarks.length > 1) {
      const bounds = L.latLngBounds(
        landmarks.map((l) => [l.lat, l.lng] as [number, number])
      );
      map.flyToBounds(bounds, {
        paddingTopLeft: [60, 145],
        paddingBottomRight: [60, 125],
        maxZoom: 13,
        duration: 1.2,
      });
    }
  }, [activeFilter, landmarks]);

  // Render / Update Real Live GPS Pulsing Blue & Gold Radar Marker
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (userMarkerRef.current) {
      userMarkerRef.current.remove();
      userMarkerRef.current = null;
    }

    if (!userCoords) return;

    const gpsHtml = `
      <div style="position:relative;display:flex;flex-direction:column;align-items:center;pointer-events:none;">
        <div style="position:relative;width:24px;height:24px;display:flex;align-items:center;justify-content:center;">
          <span class="animate-radar-ping" style="position:absolute;inset:-4px;border-radius:9999px;background:rgba(56,189,248,0.6);"></span>
          <span class="animate-radar-ping" style="position:absolute;inset:-8px;border-radius:9999px;border:1.5px solid rgba(255,189,0,0.75);animation-delay:0.65s;"></span>
          <span style="position:relative;width:14px;height:14px;border-radius:9999px;border:2px solid #ffffff;background:#38BDF8;box-shadow:0 0 16px rgba(56,189,248,0.95);"></span>
        </div>
        <span style="margin-top:6px;white-space:nowrap;border-radius:9999px;border:1px solid rgba(56,189,248,0.65);background:rgba(11,11,10,0.92);padding:2px 9px;font-size:10px;font-weight:700;color:#BAE6FD;box-shadow:0 6px 18px rgba(0,0,0,0.75);">
          ${escapeHtml(youAreHereLabel)}
        </span>
      </div>
    `;

    const gpsIcon = L.divIcon({
      className: "joy-leaflet-marker",
      html: gpsHtml,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });

    userMarkerRef.current = L.marker([userCoords.lat, userCoords.lng], {
      icon: gpsIcon,
      zIndexOffset: 900,
      interactive: false,
    }).addTo(map);
  }, [userCoords, youAreHereLabel]);

  return (
    <div
      ref={containerRef}
      className="joy-leaflet-map h-full w-full"
      aria-label="Interactive Map of Egypt and Greater Cairo"
    />
  );
}
