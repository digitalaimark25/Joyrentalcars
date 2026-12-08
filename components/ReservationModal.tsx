"use client";

import React, { useState } from "react";
import {
  X,
  CheckCircle2,
  Loader2,
  Send,
  Heart,
  Compass,
  Megaphone,
  Navigation,
  Clock,
  Check,
  Palette,
  Car as CarIcon,
  Sparkles,
} from "lucide-react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import type {
  BookingPurpose,
  Car,
  ServiceDurationType,
  WrappingServiceType,
} from "@/lib/types";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { useI18n } from "@/lib/i18n/context";
import { localizeCategory } from "@/lib/i18n/contentTranslations";
import { DateRangePicker } from "./DateRangePicker";

interface ReservationModalProps {
  car: Car;
  availableCars?: Car[];
  initialPurpose?: BookingPurpose;
  includeAdvertisingOption?: boolean;
  initialDestination?: string;
  tourContextNote?: string;
  onClose: () => void;
}

const COUNTRY_CODES = [
  { code: "+20", label: "EG +20" },
  { code: "+971", label: "AE +971" },
  { code: "+966", label: "SA +966" },
  { code: "+965", label: "KW +965" },
  { code: "+974", label: "QA +974" },
  { code: "+44", label: "UK +44" },
  { code: "+49", label: "DE +49" },
  { code: "+33", label: "FR +33" },
  { code: "+39", label: "IT +39" },
  { code: "+7", label: "RU +7" },
  { code: "+34", label: "ES +34" },
  { code: "+41", label: "CH +41" },
  { code: "+31", label: "NL +31" },
  { code: "+1", label: "US/CA +1" },
];

export function ReservationModal({
  car,
  availableCars,
  initialPurpose = "tourism",
  includeAdvertisingOption = false,
  initialDestination = "",
  tourContextNote,
  onClose,
}: ReservationModalProps) {
  const { t, lang } = useI18n();

  const [selectedCar, setSelectedCar] = useState<Car>(car);
  const activeCar = selectedCar;

  const isAdvertisingOnlyVehicle = activeCar.catalogueCategory === "advertising";
  const [bookingPurpose, setBookingPurpose] = useState<BookingPurpose>(
    isAdvertisingOnlyVehicle ? "advertising" : initialPurpose
  );
  const [serviceDurationType, setServiceDurationType] =
    useState<ServiceDurationType>("full_day");
  const [brandOrEventName, setBrandOrEventName] = useState("");
  const [wrappingServiceRequired, setWrappingServiceRequired] =
    useState<WrappingServiceType>("full_service");
  const [campaignDetails, setCampaignDetails] = useState("");

  const [fullName, setFullName] = useState("");
  const [countryCode, setCountryCode] = useState("+20");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [pickupDate, setPickupDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [pickupLocation, setPickupLocation] = useState("");
  const [destination, setDestination] = useState(initialDestination);

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const isAdvertisingMode =
    isAdvertisingOnlyVehicle || bookingPurpose === "advertising";

  const selectedPurposeTitle =
    bookingPurpose === "wedding"
      ? t.reservation.purposeWeddingTitle
      : isAdvertisingMode
      ? t.reservation.purposeAdvertisingTitle
      : t.reservation.purposeTourismTitle;

  const selectedServiceTitle = isAdvertisingMode
    ? wrappingServiceRequired === "full_service"
      ? t.reservation.wrappingFullTitle
      : t.reservation.wrappingUnwrappedTitle
    : serviceDurationType === "transfer"
    ? t.reservation.serviceTransferTitle
    : t.reservation.serviceFullDayTitle;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = fullName.trim();
    const trimmedPhone = phone.trim();
    const trimmedEmail = email.trim();
    const trimmedPickup = pickupLocation.trim();
    const trimmedDest = destination.trim();
    const trimmedBrand = brandOrEventName.trim();
    const trimmedCampaignDetails = campaignDetails.trim();

    if (
      !trimmedName ||
      !trimmedPhone ||
      (isAdvertisingMode ? !trimmedBrand : !trimmedPickup)
    ) {
      setError(t.reservation.requiredError);
      return;
    }

    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError(t.reservation.invalidEmailError);
      return;
    }

    if (!pickupDate || !returnDate) {
      setError(t.reservation.invalidDateError);
      return;
    }

    const cleanedLocal = trimmedPhone.replace(/^0+/, "").replace(/[^\d]/g, "");
    const fullPhone = `${countryCode}${cleanedLocal}`;
    const effectivePurpose: BookingPurpose = isAdvertisingMode
      ? "advertising"
      : bookingPurpose;

    // Append tour context note cleanly for /joy-portal admin when booked via Explore Egypt
    const finalDestination = isAdvertisingMode
      ? ""
      : tourContextNote
      ? trimmedDest && !trimmedDest.includes(tourContextNote)
        ? `${tourContextNote} — ${trimmedDest}`.slice(0, 600)
        : (trimmedDest || tourContextNote).slice(0, 600)
      : trimmedDest;

    setSubmitting(true);
    try {
      // 1. Save to Firestore (reservations collection) when configured
      if (isFirebaseConfigured && db) {
        const docPayload: Record<string, unknown> = {
          carId: activeCar.id,
          carName: activeCar.name,
          carImage: activeCar.coverImage,
          fullName: trimmedName,
          countryCode,
          phone: trimmedPhone,
          fullPhone,
          email: trimmedEmail,
          pickupDate,
          returnDate,
          pickupLocation: isAdvertisingMode ? "" : trimmedPickup,
          destination: finalDestination,
          bookingPurpose: effectivePurpose,
          language: lang,
          status: "new",
          createdAt: serverTimestamp(),
        };

        if (isAdvertisingMode) {
          docPayload.brandOrEventName = trimmedBrand;
          docPayload.wrappingServiceRequired = wrappingServiceRequired;
          docPayload.campaignDetails = trimmedCampaignDetails;
        } else {
          docPayload.serviceDurationType = serviceDurationType;
        }

        await addDoc(collection(db, "reservations"), docPayload);
      }

      // 2. Trigger Telegram Bot API notification via /api/reserve
      const res = await fetch("/api/reserve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          carName: activeCar.name,
          fullName: trimmedName,
          countryCode,
          phone: trimmedPhone,
          fullPhone,
          email: trimmedEmail,
          pickupDate,
          returnDate,
          pickupLocation: isAdvertisingMode ? "" : trimmedPickup,
          destination: finalDestination,
          bookingPurpose: effectivePurpose,
          ...(isAdvertisingMode
            ? {
                brandOrEventName: trimmedBrand,
                wrappingServiceRequired,
                campaignDetails: trimmedCampaignDetails,
              }
            : { serviceDurationType }),
          language: lang,
        }),
      });

      if (!res.ok) {
        throw new Error("Reservation API error");
      }

      setSubmitted(true);
    } catch (err) {
      console.error("Reservation submission error:", err);
      setError(t.reservation.submitError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/85 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-[#434343] bg-[#1D1D1B] pb-[env(safe-area-inset-bottom)] shadow-2xl animate-fade-up sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Bottom-Sheet Drag Handle */}
        <div className="sticky top-0 z-20 flex justify-center bg-[#1D1D1B]/95 pt-2.5 pb-1 backdrop-blur-md sm:hidden">
          <div className="h-1 w-10 rounded-full bg-[#434343]" />
        </div>

        {/* Top Close Bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#434343]/80 bg-[#1D1D1B]/95 px-4 py-3.5 backdrop-blur-md sm:px-6 sm:py-4">
          <div>
            <h2 className="text-lg font-bold text-white sm:text-xl">
              {submitted ? t.reservation.successTitle : t.reservation.title}
            </h2>
            {!submitted && (
              <p className="mt-0.5 text-xs text-[#B5B5B0]">
                {t.reservation.subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.vehicleDetail.close}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#434343] bg-[#262623] text-white transition-colors hover:bg-[#FFBD00] hover:text-[#1D1D1B] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {submitted ? (
          /* LOCALIZED CONFIRMATION SCREEN */
          <div className="px-6 py-10 text-center sm:px-10 sm:py-12">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FFBD00]/15 text-[#FFBD00] ring-1 ring-[#FFBD00]/40">
              <CheckCircle2 className="h-9 w-9" />
            </div>

            <h3 className="mt-5 text-2xl font-bold text-white">
              {t.reservation.successTitle}
            </h3>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#D4D4CF]">
              {t.reservation.successMessage}
            </p>

            <div className="mx-auto mt-6 max-w-sm space-y-3 rounded-2xl border border-[#434343] bg-[#262623] p-4 text-start">
              <div className="flex items-center gap-3.5">
                <img
                  src={activeCar.coverImage}
                  alt={activeCar.name}
                  className="h-14 w-20 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold tracking-wider text-[#FFBD00] uppercase">
                    {t.reservation.successRefLabel}
                  </p>
                  <p className="truncate text-sm font-bold text-white">
                    {activeCar.name}
                  </p>
                  <p className="text-xs text-[#B5B5B0]" dir="ltr">
                    {pickupDate} → {returnDate}
                  </p>
                </div>
              </div>

              {/* Confirmed Booking Purpose & Service Type Pill */}
              <div className="flex flex-wrap items-center gap-2 border-t border-[#434343]/70 pt-3">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFBD00]/50 bg-[#FFBD00]/12 px-3 py-1 text-xs font-bold text-[#FFBD00]">
                  {selectedPurposeTitle} • {selectedServiceTitle}
                </span>
                {isAdvertisingMode && brandOrEventName.trim() && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#434343] bg-[#1D1D1B] px-3 py-1 text-xs font-semibold text-white">
                    <Megaphone className="h-3 w-3 text-[#FFBD00]" />
                    <span>{brandOrEventName.trim()}</span>
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="mt-8 inline-flex items-center justify-center rounded-full bg-[#FFBD00] px-8 py-3 text-sm font-bold text-[#1D1D1B] transition-colors hover:bg-[#e5aa00] cursor-pointer"
            >
              {t.reservation.doneButton}
            </button>
          </div>
        ) : (
          /* RESERVATION FORM */
          <form onSubmit={handleSubmit} className="space-y-5 p-4 sm:p-6">
            {/* Pre-filled Selected Vehicle Summary Card (+ Inline Switcher when booked from Explore Egypt) */}
            <div className="space-y-3 rounded-2xl border border-[#434343] bg-[#262623] p-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3.5">
                  <img
                    src={activeCar.coverImage}
                    alt={activeCar.name}
                    className="h-14 w-22 shrink-0 rounded-xl object-cover sm:h-16 sm:w-24"
                  />
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold tracking-wider text-[#FFBD00] uppercase">
                      {t.reservation.selectedVehicle}
                    </p>
                    <p className="truncate text-sm font-bold text-white sm:text-base">
                      {activeCar.name}
                    </p>
                    <p className="text-xs text-[#B5B5B0]">
                      {localizeCategory(activeCar.category, lang)} • {activeCar.year}
                    </p>
                  </div>
                </div>
                <span className="hidden shrink-0 rounded-full border border-[#FFBD00]/40 bg-[#FFBD00]/10 px-3 py-1 text-[11px] font-bold text-[#FFBD00] sm:inline-block">
                  {selectedPurposeTitle} • {selectedServiceTitle}
                </span>
              </div>

              {availableCars && availableCars.length > 1 && (
                <div className="border-t border-[#434343]/70 pt-2.5">
                  <div className="no-scrollbar flex flex-nowrap gap-2 overflow-x-auto pb-0.5">
                    {availableCars.map((candidate) => {
                      const isPicked = candidate.id === activeCar.id;
                      return (
                        <button
                          key={candidate.id}
                          type="button"
                          onClick={() => setSelectedCar(candidate)}
                          className={`flex shrink-0 items-center gap-2 rounded-xl border px-2.5 py-1.5 text-start transition-all cursor-pointer ${
                            isPicked
                              ? "border-[#FFBD00] bg-[#FFBD00]/15 text-white"
                              : "border-[#434343] bg-[#1D1D1B] text-[#B5B5B0] hover:border-[#FFBD00]/60 hover:text-white"
                          }`}
                        >
                          <img
                            src={candidate.coverImage}
                            alt={candidate.name}
                            className="h-7 w-10 shrink-0 rounded-md object-cover"
                          />
                          <span className="max-w-[120px] truncate text-[11px] font-bold">
                            {candidate.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {error && (
              <div className="rounded-xl border border-red-500/50 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-200 sm:text-sm">
                {error}
              </div>
            )}

            {/* STEP 1 (TOP): BOOKING PURPOSE SELECTOR (Hidden for Advertising-only cars, replaced by Campaign Badge) */}
            {isAdvertisingOnlyVehicle ? (
              <div className="flex items-center gap-3 rounded-2xl border border-[#D4AF37]/50 bg-gradient-to-r from-[#FFBD00]/12 via-[#262623] to-[#262623] px-4 py-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFBD00] text-[#1D1D1B]">
                  <Megaphone className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-bold text-white">
                    {t.reservation.purposeAdvertisingTitle}
                  </p>
                  <p className="text-xs text-[#B5B5B0]">
                    {t.reservation.purposeAdvertisingSubtitle}
                  </p>
                </div>
              </div>
            ) : (
            <div>
              <label className="mb-2 block text-xs font-bold tracking-wide text-[#FFBD00] uppercase">
                {t.reservation.bookingPurposeLabel}
              </label>
              {(() => {
                const showAd =
                  includeAdvertisingOption || bookingPurpose === "advertising";
                const purposeOptions = [
                  {
                    value: "wedding" as BookingPurpose,
                    icon: Heart,
                    title: t.reservation.purposeWeddingTitle,
                    subtitle: t.reservation.purposeWeddingSubtitle,
                  },
                  {
                    value: "tourism" as BookingPurpose,
                    icon: Compass,
                    title: t.reservation.purposeTourismTitle,
                    subtitle: t.reservation.purposeTourismSubtitle,
                  },
                  ...(showAd
                    ? [
                        {
                          value: "advertising" as BookingPurpose,
                          icon: Megaphone,
                          title: t.reservation.purposeAdvertisingTitle,
                          subtitle: t.reservation.purposeAdvertisingSubtitle,
                        },
                      ]
                    : []),
                ];
                return (
                  <div
                    className={`grid gap-3 ${
                      showAd ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2"
                    }`}
                  >
                    {purposeOptions.map((opt) => {
                      const Icon = opt.icon;
                      const active = bookingPurpose === opt.value;
                      return (
                        <button
                          key={opt.value}
                          id={`purpose-${opt.value}-card`}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setBookingPurpose(opt.value)}
                          className={`relative flex flex-col items-start rounded-2xl border p-3.5 text-start transition-all duration-200 active:scale-[0.98] sm:p-4 cursor-pointer ${
                            opt.value === "advertising"
                              ? "col-span-2 sm:col-span-1"
                              : ""
                          } ${
                            active
                              ? "border-[#FFBD00] bg-[#FFBD00]/12 shadow-md shadow-[#FFBD00]/10"
                              : "border-[#434343] bg-[#262623] hover:border-[#FFBD00]/50"
                          }`}
                        >
                          <div className="flex w-full items-center justify-between gap-2">
                            <span
                              className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                                active
                                  ? "bg-[#FFBD00] text-[#1D1D1B]"
                                  : "bg-[#1D1D1B] text-[#FFBD00] ring-1 ring-[#434343]"
                              }`}
                            >
                              <Icon className="h-4 w-4" />
                            </span>
                            {active && (
                              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#FFBD00] text-[#1D1D1B]">
                                <Check className="h-3 w-3 stroke-[3]" />
                              </span>
                            )}
                          </div>
                          <p className="mt-2.5 text-sm font-bold text-white sm:text-base">
                            {opt.title}
                          </p>
                          <p className="mt-0.5 text-[11px] leading-snug text-[#B5B5B0] sm:text-xs">
                            {opt.subtitle}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                );
              })()}
            </div>
            )}

            {/* Full Name */}
            <div>
              <label
                htmlFor="res-full-name"
                className="mb-1.5 block text-xs font-semibold text-[#D4D4CF]"
              >
                {t.reservation.fullName} <span className="text-[#FFBD00]">*</span>
              </label>
              <input
                id="res-full-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={t.reservation.fullNamePlaceholder}
                className="w-full rounded-xl border border-[#434343] bg-[#262623] px-4 py-3 text-sm text-white placeholder-[#7a7a75] focus:border-[#FFBD00] focus:outline-none"
              />
            </div>

            {/* Phone with Country Code + Optional Email */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="res-phone"
                  className="mb-1.5 block text-xs font-semibold text-[#D4D4CF]"
                >
                  {t.reservation.phone} <span className="text-[#FFBD00]">*</span>
                </label>
                <div className="flex gap-2" dir="ltr">
                  <select
                    aria-label="Country code"
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="w-28 shrink-0 rounded-xl border border-[#434343] bg-[#262623] px-2.5 py-3 text-xs font-semibold text-white focus:border-[#FFBD00] focus:outline-none"
                  >
                    {COUNTRY_CODES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <input
                    id="res-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={t.reservation.phonePlaceholder}
                    className="w-full rounded-xl border border-[#434343] bg-[#262623] px-3.5 py-3 text-sm text-white placeholder-[#7a7a75] focus:border-[#FFBD00] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="res-email"
                  className="mb-1.5 block text-xs font-semibold text-[#D4D4CF]"
                >
                  {t.reservation.email}
                </label>
                <input
                  id="res-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.reservation.emailPlaceholder}
                  className="w-full rounded-xl border border-[#434343] bg-[#262623] px-4 py-3 text-sm text-white placeholder-[#7a7a75] focus:border-[#FFBD00] focus:outline-none"
                />
              </div>
            </div>

            {/* Interactive Date Range Picker */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#D4D4CF]">
                {t.reservation.dateRange}{" "}
                <span className="text-[#FFBD00]">*</span>
              </label>
              <DateRangePicker
                pickupDate={pickupDate}
                returnDate={returnDate}
                onChange={(pickup, ret) => {
                  setPickupDate(pickup);
                  setReturnDate(ret);
                }}
              />
            </div>

            {isAdvertisingMode ? (
              /* DEDICATED CAMPAIGN & ACTIVATION DETAILS SECTION */
              <div className="space-y-5 rounded-2xl border border-[#D4AF37]/45 bg-gradient-to-b from-[#262623] to-[#1A1A18] p-4 sm:p-5">
                <div className="flex items-center gap-2.5 border-b border-[#434343]/70 pb-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FFBD00]/15 text-[#FFBD00] ring-1 ring-[#D4AF37]/40">
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <h3 className="text-sm font-bold tracking-wide text-[#FFBD00] uppercase">
                    {t.reservation.campaignSectionTitle}
                  </h3>
                </div>

                {/* 1. Brand or Event Name (Required) */}
                <div>
                  <label
                    htmlFor="res-brand-event"
                    className="mb-1.5 block text-xs font-semibold text-[#D4D4CF]"
                  >
                    {t.reservation.brandOrEventLabel}{" "}
                    <span className="text-[#FFBD00]">*</span>
                  </label>
                  <input
                    id="res-brand-event"
                    type="text"
                    required
                    value={brandOrEventName}
                    onChange={(e) => setBrandOrEventName(e.target.value)}
                    placeholder={t.reservation.brandOrEventPlaceholder}
                    className="w-full rounded-xl border border-[#434343] bg-[#1D1D1B] px-4 py-3 text-sm text-white placeholder-[#7a7a75] focus:border-[#FFBD00] focus:outline-none"
                  />
                </div>

                {/* 2. Design & Wrapping Service Two-Card Toggle */}
                <div>
                  <label className="block text-xs font-bold tracking-wide text-[#FFBD00] uppercase">
                    {t.reservation.wrappingServiceTitle}
                  </label>
                  <p className="mt-0.5 mb-2.5 text-xs text-[#B5B5B0]">
                    {t.reservation.wrappingServiceSubtitle}
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {[
                      {
                        value: "full_service" as WrappingServiceType,
                        icon: Palette,
                        title: t.reservation.wrappingFullTitle,
                        subtitle: t.reservation.wrappingFullSubtitle,
                      },
                      {
                        value: "unwrapped" as WrappingServiceType,
                        icon: CarIcon,
                        title: t.reservation.wrappingUnwrappedTitle,
                        subtitle: t.reservation.wrappingUnwrappedSubtitle,
                      },
                    ].map((opt) => {
                      const Icon = opt.icon;
                      const active = wrappingServiceRequired === opt.value;
                      return (
                        <button
                          key={opt.value}
                          id={`wrapping-${opt.value}-card`}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setWrappingServiceRequired(opt.value)}
                          className={`relative flex flex-col items-start rounded-2xl border p-3.5 text-start transition-all duration-200 active:scale-[0.98] sm:p-4 cursor-pointer ${
                            active
                              ? "border-[#FFBD00] bg-[#FFBD00]/12 shadow-md shadow-[#FFBD00]/10"
                              : "border-[#434343] bg-[#1D1D1B] hover:border-[#FFBD00]/50"
                          }`}
                        >
                          <div className="flex w-full items-center justify-between gap-2">
                            <span
                              className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                                active
                                  ? "bg-[#FFBD00] text-[#1D1D1B]"
                                  : "bg-[#262623] text-[#FFBD00] ring-1 ring-[#434343]"
                              }`}
                            >
                              <Icon className="h-4 w-4" />
                            </span>
                            {active && (
                              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#FFBD00] text-[#1D1D1B]">
                                <Check className="h-3 w-3 stroke-[3]" />
                              </span>
                            )}
                          </div>
                          <p className="mt-2.5 text-sm font-bold text-white">
                            {opt.title}
                          </p>
                          <p className="mt-0.5 text-[11px] leading-snug text-[#B5B5B0]">
                            {opt.subtitle}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Additional Campaign Details (Optional Textarea) */}
                <div>
                  <label
                    htmlFor="res-campaign-details"
                    className="mb-1.5 block text-xs font-semibold text-[#D4D4CF]"
                  >
                    {t.reservation.campaignDetailsLabel}
                  </label>
                  <textarea
                    id="res-campaign-details"
                    rows={3}
                    value={campaignDetails}
                    onChange={(e) => setCampaignDetails(e.target.value)}
                    placeholder={t.reservation.campaignDetailsPlaceholder}
                    className="w-full resize-none rounded-xl border border-[#434343] bg-[#1D1D1B] px-4 py-3 text-sm text-white placeholder-[#7a7a75] focus:border-[#FFBD00] focus:outline-none"
                  />
                </div>
              </div>
            ) : (
              <>
                {/* BELOW DATES: SERVICE TYPE / DURATION TWO-CARD SELECTOR */}
                <div>
                  <label className="mb-2 block text-xs font-bold tracking-wide text-[#FFBD00] uppercase">
                    {t.reservation.serviceTypeLabel}
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      {
                        value: "transfer" as ServiceDurationType,
                        icon: Navigation,
                        title: t.reservation.serviceTransferTitle,
                        subtitle: t.reservation.serviceTransferSubtitle,
                      },
                      {
                        value: "full_day" as ServiceDurationType,
                        icon: Clock,
                        title: t.reservation.serviceFullDayTitle,
                        subtitle: t.reservation.serviceFullDaySubtitle,
                      },
                    ].map((opt) => {
                      const Icon = opt.icon;
                      const active = serviceDurationType === opt.value;
                      return (
                        <button
                          key={opt.value}
                          id={`service-${opt.value}-card`}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setServiceDurationType(opt.value)}
                          className={`relative flex flex-col items-start rounded-2xl border p-3.5 text-start transition-all duration-200 active:scale-[0.98] sm:p-4 cursor-pointer ${
                            active
                              ? "border-[#FFBD00] bg-[#FFBD00]/12 shadow-md shadow-[#FFBD00]/10"
                              : "border-[#434343] bg-[#262623] hover:border-[#FFBD00]/50"
                          }`}
                        >
                          <div className="flex w-full items-center justify-between gap-2">
                            <span
                              className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                                active
                                  ? "bg-[#FFBD00] text-[#1D1D1B]"
                                  : "bg-[#1D1D1B] text-[#FFBD00] ring-1 ring-[#434343]"
                              }`}
                            >
                              <Icon className="h-4 w-4" />
                            </span>
                            {active && (
                              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#FFBD00] text-[#1D1D1B]">
                                <Check className="h-3 w-3 stroke-[3]" />
                              </span>
                            )}
                          </div>
                          <p className="mt-2.5 text-sm font-bold text-white sm:text-base">
                            {opt.title}
                          </p>
                          <p className="mt-0.5 text-[11px] leading-snug text-[#B5B5B0] sm:text-xs">
                            {opt.subtitle}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Pick-up Location */}
                <div>
                  <label
                    htmlFor="res-pickup-location"
                    className="mb-1.5 block text-xs font-semibold text-[#D4D4CF]"
                  >
                    {t.reservation.pickupLocation}{" "}
                    <span className="text-[#FFBD00]">*</span>
                  </label>
                  <input
                    id="res-pickup-location"
                    type="text"
                    required
                    value={pickupLocation}
                    onChange={(e) => setPickupLocation(e.target.value)}
                    placeholder={t.reservation.pickupLocationPlaceholder}
                    className="w-full rounded-xl border border-[#434343] bg-[#262623] px-4 py-3 text-sm text-white placeholder-[#7a7a75] focus:border-[#FFBD00] focus:outline-none"
                  />
                </div>

                {/* Destination / Trip Plan */}
                <div>
                  <label
                    htmlFor="res-destination"
                    className="mb-1.5 block text-xs font-semibold text-[#D4D4CF]"
                  >
                    {t.reservation.destination}
                  </label>
                  <textarea
                    id="res-destination"
                    rows={3}
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder={t.reservation.destinationPlaceholder}
                    className="w-full resize-none rounded-xl border border-[#434343] bg-[#262623] px-4 py-3 text-sm text-white placeholder-[#7a7a75] focus:border-[#FFBD00] focus:outline-none"
                  />
                </div>
              </>
            )}

            {/* Live Selection Summary Banner */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#434343]/80 bg-[#262623] px-4 py-2.5 text-xs">
              <span className="font-semibold text-[#B5B5B0]">
                {t.reservation.bookingSummaryLabel}
              </span>
              <span className="font-bold text-[#FFBD00]">
                {selectedPurposeTitle} • {selectedServiceTitle}
              </span>
            </div>

            {/* Submit Button */}
            <button
              id="res-submit-btn"
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#FFBD00] px-6 py-4 text-sm font-bold text-[#1D1D1B] shadow-lg shadow-[#FFBD00]/15 transition-all hover:bg-[#e5aa00] active:scale-[0.98] disabled:opacity-60 sm:text-base cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{t.reservation.submitting}</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  <span>{t.reservation.submitButton}</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
