"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  RotateCw,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Box,
  MoveHorizontal,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import {
  getViewer3dLabel,
  getViewerLoadingLabel,
} from "@/lib/i18n/contentTranslations";

interface Car360ViewerProps {
  carName: string;
  coverImage: string;
  galleryImages: string[];
  spinFrames?: string[];
  model3dUrl?: string;
}

export function Car360Viewer({
  carName,
  coverImage,
  galleryImages,
  spinFrames,
  model3dUrl,
}: Car360ViewerProps) {
  const { t, lang } = useI18n();
  const has3dModel = Boolean(model3dUrl && model3dUrl.trim().length > 0);
  const [modelViewerReady, setModelViewerReady] = useState(false);

  // Prefer dedicated ordered 360° spinFrames; fall back to coverImage + galleryImages
  const frames = useMemo(() => {
    if (spinFrames && spinFrames.length > 0) {
      return spinFrames.filter(Boolean);
    }
    const list = [coverImage, ...(galleryImages || [])].filter(Boolean);
    return Array.from(new Set(list));
  }, [spinFrames, coverImage, galleryImages]);

  const frameCount = frames.length;

  // Preloaded HTMLImageElements in memory for zero-flicker 60fps canvas rendering
  const imagesRef = useRef<(HTMLImageElement | null)[]>([]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Continuous floating-point frame index + momentum physics state
  const frameFloatRef = useRef<number>(0);
  const velocityRef = useRef<number>(0);
  const isDraggingRef = useRef<boolean>(false);
  const lastPointerXRef = useRef<number>(0);
  const lastMoveTimeRef = useRef<number>(0);
  const autoSpinRef = useRef<boolean>(false);

  const [activeIndex, setActiveIndex] = useState(0);
  const [autoSpin, setAutoSpin] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [loadedCount, setLoadedCount] = useState(0);
  const [allPreloaded, setAllPreloaded] = useState(frameCount <= 1);

  // Fullscreen zoom (1x..3x) & pan refs for locked 60fps pinch/drag/wheel
  const zoomRef = useRef<number>(1);
  const panRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(
    new Map()
  );
  const pinchStartDistRef = useRef<number | null>(null);
  const pinchStartZoomRef = useRef<number>(1);
  const lastTapTimeRef = useRef<number>(0);
  const lastPointerYRef = useRef<number>(0);

  useEffect(() => {
    autoSpinRef.current = autoSpin;
  }, [autoSpin]);

  // Reset zoom & pan when exiting fullscreen; Escape exits fullscreen
  useEffect(() => {
    if (!isFullscreen) {
      zoomRef.current = 1;
      panRef.current = { x: 0, y: 0 };
      setZoom(1);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsFullscreen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFullscreen]);

  // Dynamically load @google/model-viewer only when a .glb URL is present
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

  const clampPan = useCallback(
    (x: number, y: number, currentZoom: number) => {
      const container = containerRef.current;
      if (!container || currentZoom <= 1.01) return { x: 0, y: 0 };
      const maxX = ((currentZoom - 1) * container.clientWidth) / 2;
      const maxY = ((currentZoom - 1) * container.clientHeight) / 2;
      return {
        x: Math.max(-maxX, Math.min(maxX, x)),
        y: Math.max(-maxY, Math.min(maxY, y)),
      };
    },
    []
  );

  // Draw the single sharp active frame onto the HiDPI canvas (zero blur/ghosting)
  const drawFrame = useCallback(
    (frameFloat: number) => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;

      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const ctx = canvas.getContext("2d", { alpha: false });
      if (!ctx) return;

      const safeIdx =
        ((Math.round(frameFloat) % frameCount) + frameCount) % frameCount;
      const candidate =
        imagesRef.current[safeIdx] ||
        imagesRef.current[0] ||
        imagesRef.current.find((el) => el && el.complete && el.naturalWidth > 0);

      if (!candidate || !candidate.complete || candidate.naturalWidth === 0) {
        return;
      }

      const img = candidate;
      ctx.fillStyle = "#1D1D1B";
      ctx.fillRect(0, 0, targetW, targetH);

      const imgRatio = img.naturalWidth / img.naturalHeight;
      const canvasRatio = targetW / targetH;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      if (isFullscreen) {
        // Object-contain in fullscreen + smooth zoom & pan
        let dw = targetW;
        let dh = targetH;
        if (imgRatio > canvasRatio) {
          dh = targetW / imgRatio;
        } else {
          dw = targetH * imgRatio;
        }
        const z = zoomRef.current;
        const scaledW = dw * z;
        const scaledH = dh * z;
        const dx = (targetW - scaledW) / 2 + panRef.current.x * dpr;
        const dy = (targetH - scaledH) / 2 + panRef.current.y * dpr;
        ctx.drawImage(
          img,
          0,
          0,
          img.naturalWidth,
          img.naturalHeight,
          dx,
          dy,
          scaledW,
          scaledH
        );
      } else {
        // Object-cover in card view
        let sx = 0;
        let sy = 0;
        let sw = img.naturalWidth;
        let sh = img.naturalHeight;

        if (imgRatio > canvasRatio) {
          sw = img.naturalHeight * canvasRatio;
          sx = (img.naturalWidth - sw) / 2;
        } else {
          sh = img.naturalWidth / canvasRatio;
          sy = (img.naturalHeight - sh) / 2;
        }

        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
      }
    },
    [frameCount, isFullscreen]
  );

  const applyZoom = useCallback(
    (nextZoomRaw: number) => {
      const nextZoom = Math.max(1, Math.min(3, Number(nextZoomRaw.toFixed(2))));
      zoomRef.current = nextZoom;
      panRef.current = clampPan(panRef.current.x, panRef.current.y, nextZoom);
      setZoom(nextZoom);
      drawFrame(frameFloatRef.current);
    },
    [clampPan, drawFrame]
  );

  // Preload & pre-decode all spinFrames into memory immediately on open
  useEffect(() => {
    if (has3dModel || frameCount === 0) return;

    let cancelled = false;
    imagesRef.current = new Array(frameCount).fill(null);
    frameFloatRef.current = 0;
    velocityRef.current = 0;
    setActiveIndex(0);
    setLoadedCount(0);
    setAllPreloaded(frameCount <= 1);

    let done = 0;

    frames.forEach((src, idx) => {
      const img = new Image();
      img.decoding = "async";

      const markReady = () => {
        if (cancelled) return;
        imagesRef.current[idx] = img;
        done += 1;
        setLoadedCount(done);

        if (idx === 0) {
          drawFrame(0);
        }
        if (done >= frameCount) {
          setAllPreloaded(true);
          drawFrame(frameFloatRef.current);
        }
      };

      img.onload = () => {
        if (typeof img.decode === "function") {
          img.decode().then(markReady).catch(markReady);
        } else {
          markReady();
        }
      };

      img.onerror = () => {
        if (cancelled) return;
        done += 1;
        setLoadedCount(done);
        if (done >= frameCount) setAllPreloaded(true);
      };

      img.src = src;
    });

    return () => {
      cancelled = true;
    };
  }, [has3dModel, frames, frameCount, drawFrame]);

  // Keep canvas crisp on resize and immediately redraw when toggling fullscreen
  useEffect(() => {
    if (has3dModel || !containerRef.current) return;
    const rafId = window.requestAnimationFrame(() => {
      drawFrame(frameFloatRef.current);
    });
    const observer = new ResizeObserver(() => {
      drawFrame(frameFloatRef.current);
    });
    observer.observe(containerRef.current);
    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [has3dModel, drawFrame, isFullscreen]);

  // 60fps requestAnimationFrame loop for momentum/inertia & smooth auto-spin
  useEffect(() => {
    if (has3dModel || frameCount <= 1) return;

    let rafId = 0;
    let lastRenderedFloat = -1;
    let lastReportedIdx = -1;

    const tick = () => {
      if (!isDraggingRef.current) {
        if (Math.abs(velocityRef.current) > 0.002) {
          frameFloatRef.current =
            (frameFloatRef.current + velocityRef.current + frameCount * 100) %
            frameCount;
          velocityRef.current *= 0.92;
        } else {
          velocityRef.current = 0;
          if (autoSpinRef.current) {
            const stepPerFrame = frameCount >= 24 ? 0.1 : frameCount / 360;
            frameFloatRef.current =
              (frameFloatRef.current + stepPerFrame) % frameCount;
          }
        }
      }

      if (Math.abs(frameFloatRef.current - lastRenderedFloat) > 0.001) {
        lastRenderedFloat = frameFloatRef.current;
        drawFrame(frameFloatRef.current);
      }

      const nextIdx =
        ((Math.round(frameFloatRef.current) % frameCount) + frameCount) %
        frameCount;
      if (nextIdx !== lastReportedIdx) {
        lastReportedIdx = nextIdx;
        setActiveIndex(nextIdx);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [has3dModel, frameCount, drawFrame]);

  // Pointer drag + 2-finger pinch-to-zoom + double-tap zoom + pan when zoomed
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (frameCount <= 1 && !isFullscreen) return;

    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    e.currentTarget.setPointerCapture(e.pointerId);

    // 2-finger pinch gesture in fullscreen
    if (isFullscreen && activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      pinchStartDistRef.current = Math.hypot(
        pts[1].x - pts[0].x,
        pts[1].y - pts[0].y
      );
      pinchStartZoomRef.current = zoomRef.current;
      isDraggingRef.current = false;
      setIsDragging(false);
      return;
    }

    // Double-tap to toggle 2x zoom in fullscreen
    if (isFullscreen && activePointersRef.current.size === 1) {
      const now = performance.now();
      if (now - lastTapTimeRef.current < 280) {
        lastTapTimeRef.current = 0;
        applyZoom(zoomRef.current > 1.2 ? 1 : 2);
        return;
      }
      lastTapTimeRef.current = now;
    }

    setAutoSpin(false);
    isDraggingRef.current = true;
    setIsDragging(true);
    velocityRef.current = 0;
    lastPointerXRef.current = e.clientX;
    lastPointerYRef.current = e.clientY;
    lastMoveTimeRef.current = performance.now();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    // Handle 2-finger pinch-to-zoom in fullscreen
    if (
      isFullscreen &&
      activePointersRef.current.size === 2 &&
      pinchStartDistRef.current
    ) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const scale = dist / Math.max(10, pinchStartDistRef.current);
      applyZoom(pinchStartZoomRef.current * scale);
      return;
    }

    if (!isDraggingRef.current) return;

    const now = performance.now();
    const dx = e.clientX - lastPointerXRef.current;
    const dy = e.clientY - lastPointerYRef.current;
    const dt = Math.max(8, now - lastMoveTimeRef.current);
    lastPointerXRef.current = e.clientX;
    lastPointerYRef.current = e.clientY;
    lastMoveTimeRef.current = now;

    // When zoomed in during fullscreen, 1-finger drag pans smoothly around the car
    if (isFullscreen && zoomRef.current > 1.05) {
      panRef.current = clampPan(
        panRef.current.x + dx,
        panRef.current.y + dy,
        zoomRef.current
      );
      drawFrame(frameFloatRef.current);
      return;
    }

    if (frameCount <= 1) return;

    const width = containerRef.current?.clientWidth || 640;
    const framesPerPx = (frameCount * 1.15) / Math.max(280, width);
    const deltaFrames = -dx * framesPerPx;

    frameFloatRef.current =
      (frameFloatRef.current + deltaFrames + frameCount * 100) % frameCount;

    const instantVel = (deltaFrames / dt) * 16.67;
    velocityRef.current = velocityRef.current * 0.4 + instantVel * 0.6;

    drawFrame(frameFloatRef.current);
    const nextIdx =
      ((Math.round(frameFloatRef.current) % frameCount) + frameCount) %
      frameCount;
    setActiveIndex(nextIdx);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size < 2) {
      pinchStartDistRef.current = null;
    }

    if (isDraggingRef.current) {
      isDraggingRef.current = false;
      setIsDragging(false);
      if (!isFullscreen || zoomRef.current <= 1.05) {
        velocityRef.current = Math.max(-2.2, Math.min(2.2, velocityRef.current));
      }
    }

    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture already released
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!isFullscreen) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.25 : -0.25;
    applyZoom(zoomRef.current + delta);
  };

  const stepFrame = (delta: number) => {
    setAutoSpin(false);
    velocityRef.current = 0;
    frameFloatRef.current =
      (Math.round(frameFloatRef.current) + delta + frameCount * 10) % frameCount;
    const nextIdx = Math.round(frameFloatRef.current) % frameCount;
    drawFrame(nextIdx);
    setActiveIndex(nextIdx);
  };

  // Mode 1: Interactive 3D .glb viewer via @google/model-viewer
  if (has3dModel && model3dUrl) {
    const viewer3d = (
      <div
        className={
          isFullscreen
            ? "fixed inset-0 z-[70] flex h-[100dvh] w-screen flex-col bg-[#1D1D1B] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
            : "relative overflow-hidden rounded-2xl border border-[#434343] bg-[#1D1D1B]"
        }
      >
        <div
          className={
            isFullscreen
              ? "relative flex-1 w-full"
              : "relative aspect-[16/10] w-full sm:aspect-[16/9]"
          }
        >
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

          {/* Fullscreen Toggle Button */}
          <button
            type="button"
            onClick={() => setIsFullscreen((prev) => !prev)}
            aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
            className="absolute end-3.5 top-3.5 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-[#434343] bg-[#1D1D1B]/85 text-white backdrop-blur-md transition-colors hover:border-[#FFBD00] hover:bg-[#FFBD00] hover:text-[#1D1D1B] active:scale-95 cursor-pointer"
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </button>
        </div>

        <div className="flex items-center justify-between border-t border-[#434343]/70 bg-[#1D1D1B]/95 px-4 py-2.5 text-xs text-[#B5B5B0]">
          <span className="inline-flex items-center gap-2 font-medium text-[#FFBD00]">
            <Box className="h-3.5 w-3.5" />
            <span>{getViewer3dLabel(lang)}</span>
          </span>
          <span>{t.vehicleDetail.dragToRotate3D}</span>
        </div>
      </div>
    );

    return isFullscreen && typeof document !== "undefined"
      ? createPortal(viewer3d, document.body)
      : viewer3d;
  }

  // Mode 2: Ultra-Smooth 60fps Canvas 360° Turntable Viewer
  const angleDegrees =
    frameCount > 1 ? Math.round((activeIndex / frameCount) * 360) : 0;
  const loadPercent =
    frameCount > 0 ? Math.min(100, Math.round((loadedCount / frameCount) * 100)) : 100;

  // SVG circular drag ring geometry
  const ringRadius = 14;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    ringCircumference - (angleDegrees / 360) * ringCircumference;

  const viewer360 = (
    <div
      className={
        isFullscreen
          ? "fixed inset-0 z-[70] flex h-[100dvh] w-screen flex-col bg-[#1D1D1B] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
          : "overflow-hidden rounded-2xl border border-[#434343] bg-[#1D1D1B]"
      }
    >
      {/* 60fps Drag Turntable Stage */}
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        className={`relative w-full select-none overflow-hidden bg-[#1D1D1B] ${
          isFullscreen ? "flex-1" : "aspect-[16/10] sm:aspect-[16/9]"
        } ${
          frameCount > 1 || isFullscreen
            ? isDragging
              ? "cursor-grabbing"
              : "cursor-grab"
            : ""
        }`}
        style={{ touchAction: isFullscreen ? "none" : "pan-y" }}
      >
        {/* Immediate fallback cover image underneath until canvas paints frame 0 */}
        <img
          src={coverImage || frames[0]}
          alt={carName}
          draggable={false}
          className={`pointer-events-none absolute inset-0 h-full w-full ${
            isFullscreen ? "object-contain" : "object-cover"
          }`}
        />

        {/* HiDPI 60fps Canvas Layer */}
        <canvas
          ref={canvasRef}
          aria-label={`${carName} interactive 360 degree view`}
          className="relative z-[1] block h-full w-full"
        />

        {/* Subtle Preloading Pill Overlay while frames decode into RAM */}
        {!allPreloaded && frameCount > 1 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-3 z-10 flex justify-center px-4">
            <div className="flex items-center gap-3 rounded-full border border-[#434343] bg-[#1D1D1B]/90 px-4 py-1.5 text-xs font-semibold text-white shadow-xl backdrop-blur-md">
              <RotateCw className="h-3.5 w-3.5 animate-spin text-[#FFBD00]" />
              <span>
                {getViewerLoadingLabel(lang)} {loadPercent}%
              </span>
              <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[#434343]">
                <div
                  className="h-full rounded-full bg-[#FFBD00] transition-all duration-150"
                  style={{ width: `${loadPercent}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* #FFBD00 360° Circular Drag Ring Indicator */}
        <div className="pointer-events-none absolute start-3.5 top-3.5 z-10 flex items-center gap-2 rounded-full border border-[#434343]/90 bg-[#1D1D1B]/85 pe-3 ps-1.5 py-1 backdrop-blur-md">
          <div className="relative flex h-8 w-8 items-center justify-center">
            <svg className="h-8 w-8 -rotate-90" viewBox="0 0 36 36">
              <circle
                cx="18"
                cy="18"
                r={ringRadius}
                fill="none"
                stroke="#434343"
                strokeWidth="2.5"
              />
              <circle
                cx="18"
                cy="18"
                r={ringRadius}
                fill="none"
                stroke="#FFBD00"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
              />
            </svg>
            <span className="absolute text-[9px] font-extrabold text-[#FFBD00]">
              360°
            </span>
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-[11px] font-bold text-white">
              {angleDegrees}°
            </span>
            {frameCount > 1 && (
              <span className="text-[9px] font-medium text-[#B5B5B0]">
                {activeIndex + 1}/{frameCount}
              </span>
            )}
          </div>
        </div>

        {/* Fullscreen Toggle Button (Top-End Corner) */}
        <button
          id="viewer-fullscreen-btn"
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            setIsFullscreen((prev) => !prev);
          }}
          aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
          className="absolute end-3.5 top-3.5 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-[#434343] bg-[#1D1D1B]/85 text-white backdrop-blur-md transition-colors hover:border-[#FFBD00] hover:bg-[#FFBD00] hover:text-[#1D1D1B] active:scale-95 cursor-pointer"
        >
          {isFullscreen ? (
            <Minimize2 className="h-4 w-4" />
          ) : (
            <Maximize2 className="h-4 w-4" />
          )}
        </button>

        {/* Left / Right Step Buttons */}
        {frameCount > 1 && (
          <>
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                stepFrame(-1);
              }}
              aria-label="Previous angle"
              className="absolute start-3 top-1/2 z-10 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-[#1D1D1B]/75 text-white ring-1 ring-[#434343] backdrop-blur-sm transition-colors hover:bg-[#FFBD00] hover:text-[#1D1D1B] active:scale-95 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                stepFrame(1);
              }}
              aria-label="Next angle"
              className="absolute end-3 top-1/2 z-10 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-[#1D1D1B]/75 text-white ring-1 ring-[#434343] backdrop-blur-sm transition-colors hover:bg-[#FFBD00] hover:text-[#1D1D1B] active:scale-95 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      {/* Showroom Controls & Drag Hint Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#434343]/70 bg-[#1D1D1B] px-4 py-2.5">
        <p className="inline-flex items-center gap-2 text-xs text-[#B5B5B0]">
          <MoveHorizontal className="h-3.5 w-3.5 text-[#FFBD00]" />
          <span>{t.vehicleDetail.dragToSpin360}</span>
        </p>

        <div className="flex items-center gap-2">
          {isFullscreen && (
            <div className="inline-flex items-center overflow-hidden rounded-full border border-[#434343] bg-[#262623]">
              <button
                type="button"
                onClick={() => applyZoom(zoomRef.current - 0.5)}
                disabled={zoom <= 1.01}
                aria-label="Zoom out"
                className="flex h-7 w-8 items-center justify-center text-white transition-colors hover:bg-[#434343] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => applyZoom(1)}
                aria-label="Reset zoom"
                className="min-w-[2.75rem] border-x border-[#434343] px-2 py-1 text-[11px] font-bold text-[#FFBD00] hover:bg-[#434343]/60 cursor-pointer"
              >
                {zoom.toFixed(1)}×
              </button>
              <button
                type="button"
                onClick={() => applyZoom(zoomRef.current + 0.5)}
                disabled={zoom >= 2.99}
                aria-label="Zoom in"
                className="flex h-7 w-8 items-center justify-center text-white transition-colors hover:bg-[#434343] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {frameCount > 1 && (
            <button
              type="button"
              onClick={() => {
                velocityRef.current = 0;
                setAutoSpin((prev) => !prev);
              }}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold transition-colors active:scale-95 cursor-pointer ${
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
          )}
        </div>
      </div>

      {/* Angle Scrubber (for 36-frame spins) OR Thumbnail Strip (for <= 12 photos) */}
      {frameCount > 12 ? (
        <div className="border-t border-[#434343]/50 bg-[#181816] px-4 py-2.5">
          <input
            type="range"
            aria-label="Rotate vehicle 360 degrees"
            min={0}
            max={frameCount - 1}
            value={activeIndex}
            onChange={(e) => {
              const idx = Number(e.target.value);
              setAutoSpin(false);
              velocityRef.current = 0;
              frameFloatRef.current = idx;
              drawFrame(idx);
              setActiveIndex(idx);
            }}
            className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#434343] accent-[#FFBD00]"
          />
        </div>
      ) : (
        frameCount > 1 && (
          <div className="flex gap-2 overflow-x-auto border-t border-[#434343]/50 bg-[#181816] p-2.5">
            {frames.map((img, idx) => (
              <button
                key={`${img}-${idx}`}
                type="button"
                onClick={() => {
                  setAutoSpin(false);
                  velocityRef.current = 0;
                  frameFloatRef.current = idx;
                  drawFrame(idx);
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
                  alt={`${carName} angle ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        )
      )}
    </div>
  );

  return isFullscreen && typeof document !== "undefined"
    ? createPortal(viewer360, document.body)
    : viewer360;
}
