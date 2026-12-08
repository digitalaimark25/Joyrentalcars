"use client";

import React, { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { ArrowUpRight } from "lucide-react";
import type { LanguageCode } from "@/lib/types";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { useI18n } from "@/lib/i18n/context";

export const DEFAULT_WHATSAPP_NUMBER = "201094166671";

const WIDGET_COPY: Record<LanguageCode, { label: string; greeting: string }> = {
  en: {
    label: "Contact Us",
    greeting: "Hello, I would like to inquire about renting a car.",
  },
  ar: {
    label: "تواصل معنا",
    greeting: "مرحباً، أود الاستفسار عن حجز سيارة.",
  },
  fr: {
    label: "Contactez-nous",
    greeting: "Bonjour, je souhaite me renseigner pour louer une voiture.",
  },
  de: {
    label: "Kontakt",
    greeting: "Hallo, ich möchte mich über eine Automiete erkundigen.",
  },
  it: {
    label: "Contattaci",
    greeting: "Ciao, vorrei informazioni per noleggiare un'auto.",
  },
  ru: {
    label: "Связаться",
    greeting: "Здравствуйте, я хотел бы узнать об аренде автомобиля.",
  },
};

interface FloatingWhatsAppProps {
  hidden?: boolean;
}

export function FloatingWhatsApp({ hidden = false }: FloatingWhatsAppProps) {
  const { lang } = useI18n();
  const [whatsappNumber, setWhatsappNumber] = useState(DEFAULT_WHATSAPP_NUMBER);

  useEffect(() => {
    if (!isFirebaseConfigured || !db) return;

    const unsub = onSnapshot(
      doc(db, "settings", "site"),
      (snap) => {
        if (snap.exists()) {
          const raw = snap.data()?.whatsappNumber;
          if (typeof raw === "string") {
            const digits = raw.replace(/[^\d]/g, "");
            if (digits.length >= 7) {
              setWhatsappNumber(digits);
            }
          }
        }
      },
      () => {
        // Silently keep default number if settings/site not yet created
      }
    );

    return () => unsub();
  }, []);

  if (hidden) return null;

  const copy = WIDGET_COPY[lang] || WIDGET_COPY.en;
  const href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    copy.greeting
  )}`;

  return (
    <a
      id="floating-whatsapp-widget"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${copy.label} — WhatsApp`}
      className="group fixed left-3 bottom-[calc(76px+env(safe-area-inset-bottom))] z-40 inline-flex items-center gap-2 rounded-2xl border border-[#D4AF37]/40 bg-[#141413]/92 p-2 text-white shadow-2xl shadow-black/70 backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-[#D4AF37]/85 hover:bg-[#191917] hover:shadow-[0_10px_30px_rgba(212,175,55,0.18)] active:scale-95 sm:left-4 sm:gap-2.5 sm:py-2.5 sm:ps-3 sm:pe-3.5 md:bottom-[calc(24px+env(safe-area-inset-bottom))] md:z-50"
    >
      {/* WhatsApp Icon + Subtle Pulsing Online Indicator Dot */}
      <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#25D366]/15 ring-1 ring-[#25D366]/35">
        <svg
          viewBox="0 0 32 32"
          className="h-4.5 w-4.5 fill-[#25D366]"
          aria-hidden="true"
        >
          <path d="M16.002 3.2C8.94 3.2 3.2 8.94 3.2 16.002c0 2.26.59 4.467 1.71 6.412L3.1 28.9l6.65-1.744a12.74 12.74 0 0 0 6.252 1.646h.005c7.06 0 12.798-5.74 12.798-12.8 0-3.42-1.332-6.634-3.75-9.052A12.72 12.72 0 0 0 16.002 3.2Zm7.52 18.146c-.315.888-1.838 1.696-2.548 1.804-.65.098-1.472.14-2.376-.148-.548-.175-1.25-.408-2.148-.796-3.78-1.633-6.248-5.44-6.437-5.692-.19-.252-1.536-2.044-1.536-3.9 0-1.855.972-2.767 1.317-3.144.346-.378.754-.472 1.006-.472.25 0 .502.002.722.013.232.012.543-.088.85.648.314.756 1.07 2.61 1.164 2.798.095.19.158.41.032.662-.126.252-.19.41-.378.63-.188.22-.396.492-.566.66-.188.189-.384.394-.165.772.22.378.978 1.614 2.1 2.614 1.442 1.286 2.658 1.685 3.036 1.874.378.189.598.158.818-.094.22-.252.944-1.102 1.196-1.48.252-.378.504-.315.85-.189.346.126 2.202 1.038 2.58 1.227.378.189.63.284.724.441.095.157.095.912-.22 1.8Z" />
        </svg>
        <span className="absolute -end-0.5 -top-0.5 flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#25D366] opacity-70" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#25D366] ring-2 ring-[#141413]" />
        </span>
      </span>

      {/* Localized Label (compact mini-pill on small phones, full on sm+) */}
      <span className="hidden text-xs font-bold tracking-wide text-white sm:inline sm:text-sm">
        {copy.label}
      </span>

      {/* Subtle Expanding Arrow Micro-Interaction */}
      <ArrowUpRight className="hidden h-3.5 w-3.5 text-[#D4AF37] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FFBD00] sm:inline-block" />
    </a>
  );
}
