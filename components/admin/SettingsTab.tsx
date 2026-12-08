"use client";

import React, { useEffect, useState } from "react";
import { doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import {
  CheckCircle2,
  Loader2,
  MessageCircle,
  Save,
  ExternalLink,
} from "lucide-react";
import type { AdminTranslations } from "@/lib/i18n/adminTranslations";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { DEFAULT_WHATSAPP_NUMBER } from "@/components/FloatingWhatsApp";

interface SettingsTabProps {
  t: AdminTranslations;
}

export function SettingsTab({ t }: SettingsTabProps) {
  const [whatsappNumber, setWhatsappNumber] = useState(DEFAULT_WHATSAPP_NUMBER);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured || !db) {
      setLoading(false);
      return;
    }

    const unsub = onSnapshot(
      doc(db, "settings", "site"),
      (snap) => {
        if (snap.exists()) {
          const val = snap.data()?.whatsappNumber;
          if (typeof val === "string" && val.trim()) {
            setWhatsappNumber(val.trim());
          }
        }
        setLoading(false);
      },
      () => {
        setLoading(false);
      }
    );

    return () => unsub();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) return;

    const cleaned = whatsappNumber.replace(/[^\d]/g, "");
    if (cleaned.length < 7 || cleaned.length > 20) {
      setErrorMsg(t.settings.invalidNumber);
      setSavedMsg(null);
      return;
    }

    setSaving(true);
    setErrorMsg(null);
    setSavedMsg(null);
    try {
      await setDoc(
        doc(db, "settings", "site"),
        {
          whatsappNumber: cleaned,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      setWhatsappNumber(cleaned);
      setSavedMsg(t.settings.savedSuccess);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : t.settings.saveError
      );
    } finally {
      setSaving(false);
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

  const cleanedPreview =
    whatsappNumber.replace(/[^\d]/g, "") || DEFAULT_WHATSAPP_NUMBER;
  const previewUrl = `https://wa.me/${cleanedPreview}`;

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="text-lg font-bold text-white">{t.settings.title}</h2>
        <p className="text-xs text-[#B5B5B0]">{t.settings.subtitle}</p>
      </div>

      {savedMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/50 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{savedMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="rounded-xl border border-red-500/50 bg-red-500/10 px-4 py-3 text-xs text-red-200">
          {errorMsg}
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-2xl border border-[#434343] bg-[#262623] p-5 sm:p-6"
      >
        <div className="flex items-center gap-2.5 text-[#FFBD00]">
          <MessageCircle className="h-5 w-5 text-[#25D366]" />
          <h3 className="text-sm font-bold text-white">
            {t.settings.whatsappCardTitle}
          </h3>
        </div>

        <div>
          <label
            htmlFor="settings-whatsapp-number"
            className="mb-1.5 block text-xs font-semibold text-[#D4D4CF]"
          >
            {t.settings.whatsappLabel}
          </label>
          <input
            id="settings-whatsapp-number"
            type="tel"
            dir="ltr"
            required
            disabled={loading}
            value={whatsappNumber}
            onChange={(e) => setWhatsappNumber(e.target.value)}
            placeholder="201094166671"
            className="w-full rounded-xl border border-[#434343] bg-[#1D1D1B] px-4 py-3 text-sm font-mono font-semibold text-white placeholder-[#7a7a75] focus:border-[#FFBD00] focus:outline-none"
          />
          <p className="mt-1.5 text-[11px] text-[#8a8a85]">
            {t.settings.whatsappHint}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#434343]/70 bg-[#1D1D1B] px-4 py-3 text-xs">
          <span className="font-mono text-[#D4D4CF]" dir="ltr">
            {previewUrl}
          </span>
          <a
            href={previewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-semibold text-[#25D366] hover:underline"
          >
            <span>{t.settings.testLink}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving || loading}
            className="inline-flex items-center gap-2 rounded-full bg-[#FFBD00] px-6 py-2.5 text-xs font-bold text-[#1D1D1B] transition-colors hover:bg-[#e5aa00] disabled:opacity-50 cursor-pointer"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>{t.settings.saveBtn}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
