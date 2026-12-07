"use client";

import React, { useEffect, useRef, useState } from "react";
import { RotateCw, Play, Pause, ChevronLeft, ChevronRight, Box } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";

interface Car360ViewerProps {
  carName: string;
  coverImage: string;
  galleryImages: string[];
  model3dUrl?: string;
}

export function Car360Viewer({
  carName,
  coverImage,
  galleryImages,
  model3dUrl,
}: Car360ViewerProps) {
  const { t } = useI18n();
  const has3dModel = Boolean(model3dUrl && model3dUrl.trim().length > 0);
  const [modelViewerReady, setModelViewerReady] = useState(false);

  // Deduplicated image list for 360° drag-to-spin fallback
  const frames = React.useMemo(() => {
    const list = [coverImage, ...(galleryImages || [])].filter(Boolean);
    return Array.from(new Set(list));
  }, [coverImage, galleryImages]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [autoSpin, setAutoSpin] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartXRef = useRef<number | null>(null);
  const dragAccumRef = useRef<number>(0);

  // Dynamically load @google/model-viewer only on client when a .glb URL exists
  useEffect(() => {
    if (!has3dModel) return;
    let mounted = true;
    import("@google/model-viewer")
      .then(() => {
        if (mounted) setModelViewerReady(true);
      })
      .catch((err) => {
        console.error("Failed to load @google/model-viewer:", err);
      });
    return () => {
      mounted = false;
    };
  }, [has3dModel]);

  // Auto-spin timer for 360° image gallery mode
  useEffect(() => {
    if (has3dModel || !autoSpin || frames.length <= 1) return;
    const interval = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % frames.length);
    }, 1400);
    return () => window.clearInterval(interval);
  }, [has3dModel, autoSpin, frames.length]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (frames.length <= 1) return;
    setAutoSpin(false);
    setIsDragging(true);
    dragStartXRef.current = e.clientX;
    dragAccumRef.current = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || dragStartXRef.current === null || frames.length <= 1) return;
    const delta = e.clientX - dragStartXRef.current;
    dragStartXRef.current = e.clientX;
    dragAccumRef.current += delta;

    const threshold = 42;
    if (Math.abs(dragAccumRef.current) >= threshold) {
      const steps = Math.trunc(dragAccumRef.current / threshold);
      dragAccumRef.current -= steps * threshold;
      setActiveIndex((prev) => (prev - steps + frames.length * 10) % frames.length);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setIsDragging(false);
    dragStartXRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture already released
    }
  };

  // Mode 1: Interactive 3D .glb viewer via @google/model-viewer
  if (has3dModel && model3dUrl) {
    return (
      <div className="relative overflow-hidden rounded-2xl border border-[#434343] bg-[#141413]">
        <div className="aspect-[16/10] w-full sm:aspect-[16/9]">
          {modelViewerReady ? (
            React.createElement("model-viewer", {
              src: model3dUrl,
              poster: coverImage,
              alt: `${carName} 3D Model`,
              "camera-controls": true,
              "auto-rotate": true,
              "auto-rotate-delay": "1000",
              "rotation-per-second": "18deg",
              "shadow-intensity": "1.2",
              exposure: "1.05",
              "touch-action": "pan-y",
              style: { width: "100%", height: "100%" },
            })
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <img
                src={coverImage}
                alt={carName}
                className="h-full w-full object-cover opacity-60"
              />
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[#434343]/70 bg-[#1D1D1B]/95 px-4 py-2.5 text-xs text-[#B5B5B0]">
          <span className="inline-flex items-center gap-2 font-medium text-[#FFBD00]">
            <Box className="h-3.5 w-3.5" />
            <span>3D Interactive</span>
          </span>
          <span>{t.vehicleDetail.dragToRotate3D}</span>
        </div>
      </div>
    );
  }

  // Mode 2: Interactive 360° Drag-to-Spin Photo Viewer
  const currentImage = frames[activeIndex] || coverImage;
  const angleDegrees =
    frames.length > 1 ? Math.round((activeIndex / frames.length) * 360) : 0;

  return (
    <div className="overflow-hidden rounded-2xl border border-[#434343] bg-[#141413]">
      {/* Drag Canvas */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`relative aspect-[16/10] w-full select-none overflow-hidden sm:aspect-[16/9] ${
          frames.length > 1
            ? isDragging
              ? "cursor-grabbing"
              : "cursor-grab"
            : ""
        }`}
        style={{ touchAction: "pan-y" }}
      >
        <img
          src={currentImage}
          alt={`${carName} — view ${activeIndex + 1}`}
          draggable={false}
          className="h-full w-full object-cover transition-opacity duration-200"
        />

        {/* 360° Indicator Badge */}
        <div className="pointer-events-none absolute start-3 top-3 flex items-center gap-1.5 rounded-full bg-black/75 px-3 py-1 text-[11px] font-semibold text-[#FFBD00] ring-1 ring-[#434343] backdrop-blur-sm">
          <RotateCw className={`h-3.5 w-3.5 ${autoSpin ? "animate-spin" : ""}`} />
          <span>360°</span>
          {frames.length > 1 && (
            <span className="text-white/75">• {angleDegrees}°</span>
          )}
        </div>

        {/* Left / Right Step Buttons */}
        {frames.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setAutoSpin(false);
                setActiveIndex((prev) => (prev - 1 + frames.length) % frames.length);
              }}
              aria-label="Previous angle"
              className="absolute start-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-white ring-1 ring-[#434343] transition-colors hover:bg-[#FFBD00] hover:text-[#1D1D1B] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setAutoSpin(false);
                setActiveIndex((prev) => (prev + 1) % frames.length);
              }}
              aria-label="Next angle"
              className="absolute end-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-white ring-1 ring-[#434343] transition-colors hover:bg-[#FFBD00] hover:text-[#1D1D1B] cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      {/* Controls & Hint Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#434343]/70 bg-[#1D1D1B] px-4 py-2.5">
        <p className="text-xs text-[#B5B5B0]">{t.vehicleDetail.dragToSpin360}</p>

        {frames.length > 1 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAutoSpin((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                autoSpin
                  ? "bg-[#FFBD00] text-[#1D1D1B]"
                  : "border border-[#434343] bg-[#262623] text-white hover:border-[#FFBD00]"
              }`}
            >
              {autoSpin ? (
                <Pause className="h-3 w-3" />
              ) : (
                <Play className="h-3 w-3" />
              )}
              <span>{t.vehicleDetail.autoSpin}</span>
            </button>
          </div>
        )}
      </div>

      {/* Thumbnail Strip */}
      {frames.length > 1 && (
        <div className="flex gap-2 overflow-x-auto border-t border-[#434343]/50 bg-[#181816] p-2.5">
          {frames.map((img, idx) => (
            <button
              key={`${img}-${idx}`}
              type="button"
              onClick={() => {
                setAutoSpin(false);
                setActiveIndex(idx);
              }}
              className={`relative h-12 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-all cursor-pointer ${
                idx === activeIndex
                  ? "border-[#FFBD00] opacity-100"
                  : "border-transparent opacity-60 hover:opacity-90"
              }`}
            >
              <img
                src={img}
                alt={`${carName} thumbnail ${idx + 1}`}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
