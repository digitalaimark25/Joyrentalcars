"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import type { LanguageCode } from "@/lib/types";
import { useI18n } from "@/lib/i18n/context";

interface BeforeAfterWrapSliderProps {
  beforeImageUrl: string;
  afterImageUrl: string;
  carName: string;
}

const SLIDER_COPY: Record<
  LanguageCode,
  { before: string; after: string; dragHint: string }
> = {
  en: {
    before: "Stock Vehicle",
    after: "Branded Wrap",
    dragHint: "Drag left or right to compare",
  },
  ar: {
    before: "قبل التغليف (ستوك)",
    after: "بعد التغليف الدعائي",
    dragHint: "اسحب يميناً أو يساراً للمقارنة",
  },
  fr: {
    before: "Véhicule d'origine",
    after: "Covering Publicitaire",
    dragHint: "Glissez à gauche ou à droite pour comparer",
  },
  de: {
    before: "Serienfahrzeug",
    after: "Werbefolierung",
    dragHint: "Zum Vergleichen nach links oder rechts ziehen",
  },
  it: {
    before: "Veicolo Stock",
    after: "Wrapping Brandizzato",
    dragHint: "Trascina a sinistra o destra per confrontare",
  },
  ru: {
    before: "Стоковый авто",
    after: "Брендирование",
    dragHint: "Потяните влево или вправо для сравнения",
  },
};

export function BeforeAfterWrapSlider({
  beforeImageUrl,
  afterImageUrl,
  carName,
}: BeforeAfterWrapSliderProps) {
  const { lang } = useI18n();
  const copy = SLIDER_COPY[lang] || SLIDER_COPY.en;

  const containerRef = useRef<HTMLDivElement>(null);
  const hasInteractedRef = useRef(false);
  const [position, setPosition] = useState(50);
  const [dragging, setDragging] = useState(false);

  // Subtle one-time hint animation (50% -> 38% -> 62% -> 50%) so users notice it's draggable
  useEffect(() => {
    let rafId = 0;
    const startTimer = window.setTimeout(() => {
      if (hasInteractedRef.current) return;
      const startTime = performance.now();
      const duration = 1500;

      const animate = (now: number) => {
        if (hasInteractedRef.current) return;
        const t = Math.min(1, (now - startTime) / duration);
        // Smooth sine wave: 50 -> 39 -> 61 -> 50
        const offset = -Math.sin(t * Math.PI * 2) * 11 * Math.sin(t * Math.PI);
        setPosition(50 + offset);
        if (t < 1) {
          rafId = requestAnimationFrame(animate);
        } else {
          setPosition(50);
        }
      };

      rafId = requestAnimationFrame(animate);
    }, 450);

    return () => {
      window.clearTimeout(startTimer);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const updatePositionFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(0, Math.min(100, pct)));
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    hasInteractedRef.current = true;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    updatePositionFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    updatePositionFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDragging(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      hasInteractedRef.current = true;
      setPosition((p) => Math.max(0, p - 4));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      hasInteractedRef.current = true;
      setPosition((p) => Math.min(100, p + 4));
    }
  };

  return (
    <div className="space-y-2.5">
      {/* Force dir="ltr" on the physical comparison stage so drag coordinates never invert in RTL */}
      <div
        ref={containerRef}
        dir="ltr"
        role="slider"
        tabIndex={0}
        aria-label={`${carName} — ${copy.before} / ${copy.after}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(position)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
        className={`relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#D4AF37]/40 bg-[#141413] shadow-2xl shadow-black/60 select-none touch-none sm:aspect-[16/9] ${
          dragging ? "cursor-grabbing" : "cursor-ew-resize"
        }`}
      >
        {/* Base Layer (Right Side Revealed): Branded / Wrapped Car */}
        <img
          src={afterImageUrl}
          alt={`${carName} — ${copy.after}`}
          draggable={false}
          className="pointer-events-none h-full w-full object-cover select-none"
        />

        {/* Top Clipped Layer (Left Side Revealed): Stock / Unwrapped Car */}
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <img
            src={beforeImageUrl}
            alt={`${carName} — ${copy.before}`}
            draggable={false}
            className="h-full w-full object-cover select-none"
          />
        </div>

        {/* Subtle Dark-Glass Corner Labels */}
        <div
          className={`pointer-events-none absolute left-3 top-3 z-10 rounded-full border border-white/15 bg-[#141413]/80 px-3 py-1.5 text-[11px] font-bold text-white shadow-lg backdrop-blur-md transition-opacity duration-200 sm:left-4 sm:top-4 sm:text-xs ${
            position < 16 ? "opacity-0" : "opacity-100"
          }`}
        >
          {copy.before}
        </div>

        <div
          className={`pointer-events-none absolute right-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/50 bg-[#141413]/85 px-3 py-1.5 text-[11px] font-bold text-[#FFBD00] shadow-lg backdrop-blur-md transition-opacity duration-200 sm:right-4 sm:top-4 sm:text-xs ${
            position > 84 ? "opacity-0" : "opacity-100"
          }`}
        >
          <Sparkles className="h-3 w-3 shrink-0" />
          <span>{copy.after}</span>
        </div>

        {/* Vertical Gold Divider Line + Luxury Circular Drag Handle */}
        <div
          className="pointer-events-none absolute inset-y-0 z-20 -translate-x-1/2"
          style={{ left: `${position}%` }}
        >
          <div className="h-full w-0.5 bg-gradient-to-b from-[#FFBD00]/70 via-[#FFBD00] to-[#FFBD00]/70 shadow-[0_0_14px_rgba(255,189,0,0.75)]" />

          <div
            className={`absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#FFBD00] bg-[#141413]/92 text-[#FFBD00] shadow-[0_0_24px_rgba(0,0,0,0.85)] backdrop-blur-md transition-transform duration-150 ${
              dragging ? "scale-110 ring-4 ring-[#FFBD00]/25" : ""
            }`}
          >
            <ChevronLeft className="h-4 w-4 -me-1" />
            <ChevronRight className="h-4 w-4 -ms-1" />
          </div>
        </div>

        {/* Subtle Bottom Drag Hint Pill */}
        <div className="pointer-events-none absolute inset-x-0 bottom-3 z-10 flex justify-center">
          <span className="rounded-full border border-white/10 bg-black/65 px-3.5 py-1 text-[11px] font-semibold text-white/85 backdrop-blur-md">
            {copy.dragHint}
          </span>
        </div>
      </div>
    </div>
  );
}
