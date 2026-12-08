"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from "firebase/firestore";
import {
  Phone,
  MessageCircle,
  Calendar,
  MapPin,
  Mail,
  Car as CarIcon,
  Inbox,
  Megaphone,
  Palette,
} from "lucide-react";
import type { Reservation, ReservationStatus } from "@/lib/types";
import type { AdminTranslations } from "@/lib/i18n/adminTranslations";
import { db, isFirebaseConfigured } from "@/lib/firebase";

const STATUS_OPTIONS: ReservationStatus[] = [
  "new",
  "contacted",
  "confirmed",
  "cancelled",
];

const STATUS_STYLES: Record<ReservationStatus, string> = {
  new: "bg-[#FFBD00]/20 text-[#FFBD00] border-[#FFBD00]/50",
  contacted: "bg-sky-500/20 text-sky-300 border-sky-500/40",
  confirmed: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
  cancelled: "bg-red-500/20 text-red-300 border-red-500/40",
};

interface ReservationsTabProps {
  t: AdminTranslations;
}

export function ReservationsTab({ t }: ReservationsTabProps) {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [filter, setFilter] = useState<"all" | ReservationStatus>("all");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured || !db) {
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, "reservations"),
      orderBy("createdAt", "desc")
    );

    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const list: Reservation[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Reservation, "id">),
        }));
        setReservations(list);
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error("Reservations listener error:", err);
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsub();
  }, []);

  const filtered = useMemo(() => {
    if (filter === "all") return reservations;
    return reservations.filter((r) => r.status === filter);
  }, [reservations, filter]);

  const counts = useMemo(() => {
    return {
      all: reservations.length,
      new: reservations.filter((r) => r.status === "new").length,
      contacted: reservations.filter((r) => r.status === "contacted").length,
      confirmed: reservations.filter((r) => r.status === "confirmed").length,
      cancelled: reservations.filter((r) => r.status === "cancelled").length,
    };
  }, [reservations]);

  const handleStatusChange = async (
    id: string,
    nextStatus: ReservationStatus
  ) => {
    if (!db) return;
    setUpdatingId(id);
    try {
      await updateDoc(doc(db, "reservations", id), { status: nextStatus });
    } catch (err) {
      console.error("Failed to update reservation status:", err);
      setError(t.reservations.updateError);
    } finally {
      setUpdatingId(null);
    }
  };

  if (!isFirebaseConfigured) {
    return (
      <div className="rounded-2xl border border-[#434343] bg-[#262623] p-8 text-center">
        <p className="text-sm font-semibold text-[#FFBD00]">
          {t.common.firestoreNotConfigured}
        </p>
        <p className="mt-2 text-xs text-[#B5B5B0]">{t.common.firestoreHint}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Status Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(["all", ...STATUS_OPTIONS] as const).map((status) => {
          const active = filter === status;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? "bg-[#FFBD00] text-[#1D1D1B]"
                  : "border border-[#434343] bg-[#262623] text-white/80 hover:border-[#FFBD00]/60"
              }`}
            >
              <span>{t.reservations.statuses[status]}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  active
                    ? "bg-[#1D1D1B]/15 text-[#1D1D1B]"
                    : "bg-[#1D1D1B] text-[#B5B5B0]"
                }`}
              >
                {counts[status]}
              </span>
            </button>
          );
        })}
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/50 bg-red-500/10 px-4 py-3 text-xs text-red-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-[#434343] bg-[#262623] p-10 text-center text-sm text-[#B5B5B0]">
          {t.reservations.listening}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#434343] bg-[#262623] p-12 text-center">
          <Inbox className="mx-auto h-10 w-10 text-[#666660]" />
          <p className="mt-3 text-sm font-semibold text-white">
            {t.reservations.emptyTitle}
          </p>
          <p className="mt-1 text-xs text-[#B5B5B0]">
            {t.reservations.emptySubtitle}
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((res) => {
            const cleanPhone = (res.fullPhone || res.phone || "").replace(
              /[^\d]/g,
              ""
            );
            const isAdvertising =
              res.bookingPurpose === "advertising" ||
              Boolean(res.brandOrEventName);
            const purposeText = res.bookingPurpose
              ? t.reservations.purposes[res.bookingPurpose]
              : null;
            const serviceText = res.serviceDurationType
              ? t.reservations.serviceTypes[res.serviceDurationType]
              : null;
            const wrappingText =
              res.wrappingServiceRequired === "full_service"
                ? t.reservations.wrappingFull
                : res.wrappingServiceRequired === "unwrapped"
                ? t.reservations.wrappingUnwrapped
                : null;
            const combinedBadge = [
              purposeText,
              isAdvertising ? wrappingText : serviceText,
            ]
              .filter(Boolean)
              .join(" • ");

            const brandPart = res.brandOrEventName
              ? ` — ${res.brandOrEventName}`
              : "";
            const waSummary =
              t.dir === "rtl"
                ? `مرحباً ${res.fullName}، شكراً لتواصلك مع JOY Car Rental بخصوص ${res.carName}${brandPart}${
                    combinedBadge ? ` (${combinedBadge})` : ""
                  } من ${res.pickupDate} إلى ${res.returnDate}.`
                : `Hello ${res.fullName}, thank you for contacting JOY Car Rental regarding ${res.carName}${brandPart}${
                    combinedBadge ? ` (${combinedBadge})` : ""
                  } from ${res.pickupDate} to ${res.returnDate}.`;
            const whatsappHref = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
              waSummary
            )}`;
            const telHref = `tel:${res.fullPhone || res.phone}`;

            return (
              <div
                key={res.id}
                className={`rounded-2xl border bg-[#262623] p-5 transition-colors hover:border-[#FFBD00]/50 ${
                  isAdvertising
                    ? "border-[#D4AF37]/50"
                    : "border-[#434343]"
                }`}
              >
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                  {/* Client & Vehicle Details */}
                  <div className="flex-1 space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                          STATUS_STYLES[res.status] || STATUS_STYLES.new
                        }`}
                      >
                        {t.reservations.statuses[res.status] || res.status}
                      </span>
                      {isAdvertising && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/70 bg-gradient-to-r from-[#FFBD00]/20 to-[#D4AF37]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#FFBD00]">
                          <Megaphone className="h-3 w-3" />
                          <span>{t.reservations.advertisingCampaignBadge}</span>
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#FFBD00]">
                        <CarIcon className="h-4 w-4" />
                        {res.carName}
                      </span>
                      {!isAdvertising && combinedBadge && (
                        <span className="rounded-full border border-[#FFBD00]/45 bg-[#FFBD00]/12 px-2.5 py-0.5 text-[11px] font-bold text-[#FFBD00]">
                          {combinedBadge}
                        </span>
                      )}
                      {res.language && (
                        <span className="rounded bg-[#1D1D1B] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#B5B5B0]">
                          {res.language}
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-white">
                        {res.fullName}
                      </h3>
                      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#D4D4CF]">
                        <span className="inline-flex items-center gap-1.5" dir="ltr">
                          <Phone className="h-3.5 w-3.5 text-[#FFBD00]" />
                          {res.fullPhone || res.phone}
                        </span>
                        {res.email && (
                          <span className="inline-flex items-center gap-1.5" dir="ltr">
                            <Mail className="h-3.5 w-3.5 text-[#FFBD00]" />
                            {res.email}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Dedicated Advertising Campaign Details Card */}
                    {isAdvertising && (
                      <div className="space-y-2 rounded-xl border border-[#D4AF37]/40 bg-gradient-to-br from-[#1D1D1B] to-[#161614] p-3.5 text-xs">
                        <div className="grid gap-2 sm:grid-cols-2">
                          {res.brandOrEventName && (
                            <div className="flex items-start gap-2">
                              <Megaphone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FFBD00]" />
                              <div>
                                <span className="text-[#8a8a85]">
                                  {t.reservations.brandOrEventLabel}{" "}
                                </span>
                                <span className="font-bold text-white">
                                  {res.brandOrEventName}
                                </span>
                              </div>
                            </div>
                          )}
                          {wrappingText && (
                            <div className="flex items-start gap-2">
                              <Palette className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FFBD00]" />
                              <div>
                                <span className="text-[#8a8a85]">
                                  {t.reservations.wrappingServiceLabel}{" "}
                                </span>
                                <span className="font-bold text-[#FFBD00]">
                                  {wrappingText}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                        {res.campaignDetails && (
                          <p className="border-t border-[#434343]/60 pt-2 text-[#D4D4CF]">
                            <span className="font-semibold text-[#FFBD00]">
                              {t.reservations.campaignDetailsLabel}{" "}
                            </span>
                            {res.campaignDetails}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="grid gap-2 text-xs text-[#D4D4CF] sm:grid-cols-2">
                      <div className="flex items-start gap-2 rounded-xl bg-[#1D1D1B] px-3 py-2">
                        <Calendar className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FFBD00]" />
                        <div>
                          <span className="text-[#8a8a85]">
                            {t.reservations.datesLabel}{" "}
                          </span>
                          <span className="font-semibold text-white" dir="ltr">
                            {res.pickupDate} → {res.returnDate}
                          </span>
                        </div>
                      </div>
                      {res.pickupLocation && (
                        <div className="flex items-start gap-2 rounded-xl bg-[#1D1D1B] px-3 py-2">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FFBD00]" />
                          <div>
                            <span className="text-[#8a8a85]">
                              {t.reservations.pickupLabel}{" "}
                            </span>
                            <span className="font-semibold text-white">
                              {res.pickupLocation}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    {res.destination && (
                      <p className="rounded-xl bg-[#1D1D1B] px-3 py-2 text-xs text-[#D4D4CF]">
                        <span className="font-semibold text-[#FFBD00]">
                          {t.reservations.tripPlanLabel}{" "}
                        </span>
                        {res.destination}
                      </p>
                    )}
                  </div>

                  {/* Inline Status Selector & One-Tap Actions */}
                  <div className="flex flex-col gap-2.5 sm:flex-row lg:w-56 lg:flex-col">
                    <select
                      aria-label={`Update status for ${res.fullName}`}
                      value={res.status}
                      disabled={updatingId === res.id}
                      onChange={(e) =>
                        handleStatusChange(
                          res.id,
                          e.target.value as ReservationStatus
                        )
                      }
                      className="rounded-xl border border-[#434343] bg-[#1D1D1B] px-3 py-2.5 text-xs font-semibold text-white focus:border-[#FFBD00] focus:outline-none"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {t.reservations.statusPrefix}{" "}
                          {t.reservations.statuses[opt]}
                        </option>
                      ))}
                    </select>

                    <div className="grid grid-cols-2 gap-2">
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white transition-colors hover:bg-emerald-500"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>{t.reservations.whatsapp}</span>
                      </a>
                      <a
                        href={telHref}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FFBD00] px-3 py-2.5 text-xs font-bold text-[#1D1D1B] transition-colors hover:bg-[#e5aa00]"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        <span>{t.reservations.call}</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
