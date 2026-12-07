"use client";

import React from "react";
import type { LanguageCode } from "@/lib/types";

interface FlagIconProps {
  code: LanguageCode;
  className?: string;
}

/**
 * Crisp inline SVG flag icons — never uses native OS flag emojis.
 */
export function FlagIcon({ code, className = "w-5 h-3.5 rounded-[2px] shrink-0" }: FlagIconProps) {
  switch (code) {
    case "en":
      // United Kingdom flag
      return (
        <svg viewBox="0 0 60 36" className={className} aria-hidden="true">
          <clipPath id="uk-clip">
            <rect width="60" height="36" rx="3" />
          </clipPath>
          <g clipPath="url(#uk-clip)">
            <rect width="60" height="36" fill="#012169" />
            <path d="M0,0 L60,36 M60,0 L0,36" stroke="#FFFFFF" strokeWidth="7" />
            <path d="M0,0 L60,36 M60,0 L0,36" stroke="#C8102E" strokeWidth="3.2" />
            <path d="M30,0 V36 M0,18 H60" stroke="#FFFFFF" strokeWidth="10" />
            <path d="M30,0 V36 M0,18 H60" stroke="#C8102E" strokeWidth="6" />
          </g>
        </svg>
      );

    case "ar":
      // Egypt flag (Red / White / Black with Gold Eagle emblem)
      return (
        <svg viewBox="0 0 60 36" className={className} aria-hidden="true">
          <clipPath id="eg-clip">
            <rect width="60" height="36" rx="3" />
          </clipPath>
          <g clipPath="url(#eg-clip)">
            <rect width="60" height="12" y="0" fill="#CE1126" />
            <rect width="60" height="12" y="12" fill="#FFFFFF" />
            <rect width="60" height="12" y="24" fill="#000000" />
            {/* Stylized Gold Eagle of Saladin */}
            <path
              d="M30 14.2 L32.2 15.8 L31.6 20.6 L30 22 L28.4 20.6 L27.8 15.8 Z"
              fill="#C09300"
            />
            <path
              d="M26.5 16.5 L28.2 16.5 L28.2 19.6 L26.9 19.2 Z M33.5 16.5 L31.8 16.5 L31.8 19.6 L33.1 19.2 Z"
              fill="#C09300"
            />
          </g>
        </svg>
      );

    case "fr":
      // France flag
      return (
        <svg viewBox="0 0 60 36" className={className} aria-hidden="true">
          <clipPath id="fr-clip">
            <rect width="60" height="36" rx="3" />
          </clipPath>
          <g clipPath="url(#fr-clip)">
            <rect width="20" height="36" x="0" fill="#002395" />
            <rect width="20" height="36" x="20" fill="#FFFFFF" />
            <rect width="20" height="36" x="40" fill="#ED2939" />
          </g>
        </svg>
      );

    case "de":
      // Germany flag
      return (
        <svg viewBox="0 0 60 36" className={className} aria-hidden="true">
          <clipPath id="de-clip">
            <rect width="60" height="36" rx="3" />
          </clipPath>
          <g clipPath="url(#de-clip)">
            <rect width="60" height="12" y="0" fill="#000000" />
            <rect width="60" height="12" y="12" fill="#DD0000" />
            <rect width="60" height="12" y="24" fill="#FFCE00" />
          </g>
        </svg>
      );

    case "it":
      // Italy flag
      return (
        <svg viewBox="0 0 60 36" className={className} aria-hidden="true">
          <clipPath id="it-clip">
            <rect width="60" height="36" rx="3" />
          </clipPath>
          <g clipPath="url(#it-clip)">
            <rect width="20" height="36" x="0" fill="#009246" />
            <rect width="20" height="36" x="20" fill="#FFFFFF" />
            <rect width="20" height="36" x="40" fill="#CE2B37" />
          </g>
        </svg>
      );

    case "ru":
      // Russia flag
      return (
        <svg viewBox="0 0 60 36" className={className} aria-hidden="true">
          <clipPath id="ru-clip">
            <rect width="60" height="36" rx="3" />
          </clipPath>
          <g clipPath="url(#ru-clip)">
            <rect width="60" height="12" y="0" fill="#FFFFFF" />
            <rect width="60" height="12" y="12" fill="#0039A6" />
            <rect width="60" height="12" y="24" fill="#D52B1E" />
          </g>
        </svg>
      );
  }
}
