"use client";

import React, { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Calendar } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";

interface DateRangePickerProps {
  pickupDate: string;
  returnDate: string;
  onChange: (pickup: string, ret: string) => void;
}

function toIsoDate(year: number, monthIndex: number, day: number): string {
  const mm = String(monthIndex + 1).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${year}-${mm}-${dd}`;
}

function getTodayIso(): string {
  const now = new Date();
  return toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
}

export function DateRangePicker({
  pickupDate,
  returnDate,
  onChange,
}: DateRangePickerProps) {
  const { t, dir } = useI18n();
  const todayIso = useMemo(() => getTodayIso(), []);
  const now = useMemo(() => new Date(), []);

  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const canGoPrevMonth =
    viewYear > now.getFullYear() ||
    (viewYear === now.getFullYear() && viewMonth > now.getMonth());

  const goPrevMonth = () => {
    if (!canGoPrevMonth) return;
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleDayClick = (iso: string) => {
    if (iso < todayIso) return;

    if (!pickupDate || (pickupDate && returnDate)) {
      onChange(iso, "");
      return;
    }

    if (iso < pickupDate) {
      onChange(iso, "");
      return;
    }

    onChange(pickupDate, iso);
  };

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDayOfMonth; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="rounded-xl border border-[#434343] bg-[#181816] p-3.5 sm:p-4">
      {/* Selected Range Readout */}
      <div className="mb-3 grid grid-cols-2 gap-2">
        <div className="rounded-lg border border-[#434343]/80 bg-[#262623] px-3 py-2">
          <p className="text-[10px] font-semibold tracking-wider text-[#B5B5B0] uppercase">
            {t.reservation.pickupDate}
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-white sm:text-sm">
            <Calendar className="h-3.5 w-3.5 text-[#FFBD00]" />
            <span>{pickupDate || t.reservation.selectPickupDate}</span>
          </p>
        </div>
        <div className="rounded-lg border border-[#434343]/80 bg-[#262623] px-3 py-2">
          <p className="text-[10px] font-semibold tracking-wider text-[#B5B5B0] uppercase">
            {t.reservation.returnDate}
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-white sm:text-sm">
            <Calendar className="h-3.5 w-3.5 text-[#FFBD00]" />
            <span>{returnDate || t.reservation.selectReturnDate}</span>
          </p>
        </div>
      </div>

      {/* Month Header */}
      <div className="mb-2.5 flex items-center justify-between">
        <button
          type="button"
          onClick={goPrevMonth}
          disabled={!canGoPrevMonth}
          aria-label="Previous month"
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#434343] bg-[#262623] text-white transition-colors hover:border-[#FFBD00] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
        >
          <ChevronLeft className={`h-4 w-4 ${dir === "rtl" ? "rotate-180" : ""}`} />
        </button>

        <span className="text-sm font-bold text-white">
          {t.reservation.months[viewMonth]} {viewYear}
        </span>

        <button
          type="button"
          onClick={goNextMonth}
          aria-label="Next month"
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#434343] bg-[#262623] text-white transition-colors hover:border-[#FFBD00] cursor-pointer"
        >
          <ChevronRight className={`h-4 w-4 ${dir === "rtl" ? "rotate-180" : ""}`} />
        </button>
      </div>

      {/* Weekday Row */}
      <div className="mb-1 grid grid-cols-7 text-center">
        {t.reservation.weekdays.map((wd) => (
          <div
            key={wd}
            className="py-1 text-[11px] font-semibold text-[#B5B5B0]"
          >
            {wd}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, idx) => {
          if (day === null) {
            return <div key={`empty-${idx}`} className="h-9" />;
          }

          const iso = toIsoDate(viewYear, viewMonth, day);
          const isPast = iso < todayIso;
          const isStart = iso === pickupDate;
          const isEnd = iso === returnDate;
          const isInRange =
            Boolean(pickupDate && returnDate) &&
            iso > pickupDate &&
            iso < returnDate;

          return (
            <button
              key={iso}
              type="button"
              disabled={isPast}
              onClick={() => handleDayClick(iso)}
              className={`flex h-10 items-center justify-center rounded-lg text-xs font-semibold transition-all active:scale-95 sm:h-9 ${
                isPast
                  ? "text-[#555550] cursor-not-allowed"
                  : isStart || isEnd
                    ? "bg-[#FFBD00] text-[#1D1D1B] shadow-sm cursor-pointer"
                    : isInRange
                      ? "bg-[#FFBD00]/20 text-[#FFBD00] cursor-pointer"
                      : "text-white hover:bg-[#434343]/70 cursor-pointer"
              }`}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}
