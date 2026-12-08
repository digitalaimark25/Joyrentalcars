"use client";

import React, { useEffect, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Upload,
  Loader2,
  Box,
  Sparkles,
  X,
  Palette,
  Check,
} from "lucide-react";
import {
  CAR_PAINT_PRESETS,
  inferCarBodyType,
  type Car,
  type CarBodyType,
  type CatalogueCategory,
  type FuelType,
  type TransmissionType,
} from "@/lib/types";
import type { AdminTranslations } from "@/lib/i18n/adminTranslations";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { SEED_CARS } from "@/lib/seed-data";
import { uploadToVercelBlob } from "./uploadHelper";

interface CarFormState {
  name: string;
  brand: string;
  category: string;
  catalogueCategory: CatalogueCategory;
  year: number;
  passengers: number;
  luggage: number;
  transmission: TransmissionType;
  fuelType: FuelType;
  hasAC: boolean;
  hasWifi: boolean;
  hasChauffeur: boolean;
  featuresText: string;
  description: string;
  coverImage: string;
  beforeImageUrl: string;
  afterImageUrl: string;
  galleryImages: string[];
  bodyType: CarBodyType;
  colorHex: string;
  modelUrl: string;
  visible: boolean;
  sortOrder: number;
}

const EMPTY_FORM: CarFormState = {
  name: "",
  brand: "",
  category: "Luxury Sedan",
  catalogueCategory: "tourism_events",
  year: 2025,
  passengers: 4,
  luggage: 3,
  transmission: "Automatic",
  fuelType: "Petrol",
  hasAC: true,
  hasWifi: true,
  hasChauffeur: true,
  featuresText: "Leather Interior, Ambient Lighting, VIP Chauffeur Ready",
  description: "",
  coverImage: "",
  beforeImageUrl: "",
  afterImageUrl: "",
  galleryImages: [],
  bodyType: "sedan",
  colorHex: "#0B0B0B",
  modelUrl: "",
  visible: true,
  sortOrder: 10,
};

interface FleetTabProps {
  t: AdminTranslations;
}

export function FleetTab({ t }: FleetTabProps) {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<CarFormState>(EMPTY_FORM);

  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured || !db) {
      setLoading(false);
      return;
    }

    const q = query(collection(db, "cars"), orderBy("sortOrder", "asc"));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const list: Car[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Car, "id">),
        }));
        setCars(list);
        setLoading(false);
      },
      (err) => {
        console.error("Fleet listener error:", err);
        setFeedback(err.message);
        setLoading(false);
      }
    );

    return () => unsub();
  }, []);

  const openAddForm = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, sortOrder: cars.length + 1 });
    setShowForm(true);
    setFeedback(null);
  };

  const openEditForm = (car: Car) => {
    setEditingId(car.id);
    setForm({
      name: car.name,
      brand: car.brand,
      category: car.category,
      catalogueCategory: car.catalogueCategory || "tourism_events",
      year: car.year,
      passengers: car.passengers,
      luggage: car.luggage,
      transmission: car.transmission,
      fuelType: car.fuelType,
      hasAC: car.hasAC,
      hasWifi: car.hasWifi,
      hasChauffeur: car.hasChauffeur,
      featuresText: (car.features || []).join(", "),
      description: car.description || "",
      coverImage: car.coverImage || "",
      beforeImageUrl: car.beforeImageUrl || "",
      afterImageUrl: car.afterImageUrl || "",
      galleryImages: car.galleryImages || [],
      bodyType: inferCarBodyType(car.bodyType, car.category, car.name),
      colorHex:
        car.colorHex && /^#[0-9A-Fa-f]{6}$/.test(car.colorHex)
          ? car.colorHex.toUpperCase()
          : "#0B0B0B",
      modelUrl: car.modelUrl || car.model3dUrl || "",
      visible: car.visible !== false,
      sortOrder: car.sortOrder ?? 10,
    });
    setShowForm(true);
    setFeedback(null);
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingField("cover");
    setFeedback(null);
    try {
      const url = await uploadToVercelBlob(file, "cars");
      setForm((prev) => ({ ...prev, coverImage: url }));
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Cover upload failed.");
    } finally {
      setUploadingField(null);
      e.target.value = "";
    }
  };

  const handleWrapImageUpload = async (
    side: "before" | "after",
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingField(side);
    setFeedback(null);
    try {
      const url = await uploadToVercelBlob(file, "cars");
      setForm((prev) => ({
        ...prev,
        ...(side === "before"
          ? { beforeImageUrl: url }
          : { afterImageUrl: url }),
        coverImage: prev.coverImage || url,
      }));
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : "Wrap image upload failed."
      );
    } finally {
      setUploadingField(null);
      e.target.value = "";
    }
  };

  const handleGalleryPhotosUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadingField("gallery");
    setFeedback(null);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const url = await uploadToVercelBlob(file, "cars");
        uploadedUrls.push(url);
      }
      setForm((prev) => ({
        ...prev,
        coverImage: prev.coverImage || uploadedUrls[0] || "",
        galleryImages: [...prev.galleryImages, ...uploadedUrls].slice(0, 24),
      }));
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : "Gallery photo upload failed."
      );
    } finally {
      setUploadingField(null);
      e.target.value = "";
    }
  };

  const handleModelUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingField("model");
    setFeedback(null);
    try {
      const url = await uploadToVercelBlob(file, "models");
      setForm((prev) => ({ ...prev, modelUrl: url }));
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : "3D .glb model upload failed."
      );
    } finally {
      setUploadingField(null);
      e.target.value = "";
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) return;
    if (!form.name.trim() || !form.brand.trim() || !form.coverImage.trim()) {
      setFeedback(t.fleet.requiredError);
      return;
    }

    const normalizedHex = /^#[0-9A-Fa-f]{6}$/.test(form.colorHex.trim())
      ? form.colorHex.trim().toUpperCase()
      : "#0B0B0B";

    setSaving(true);
    setFeedback(null);
    try {
      const features = form.featuresText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 20);

      const cleanModelUrl = form.modelUrl.trim();
      const savedGallery = Array.from(
        new Set(
          [form.coverImage.trim(), ...form.galleryImages].filter(Boolean)
        )
      ).slice(0, 24);

      const payload = {
        name: form.name.trim(),
        brand: form.brand.trim(),
        category: form.category.trim() || "Luxury Sedan",
        catalogueCategory: form.catalogueCategory,
        year: Number(form.year) || 2025,
        passengers: Number(form.passengers) || 4,
        luggage: Number(form.luggage) || 3,
        transmission: form.transmission,
        fuelType: form.fuelType,
        hasAC: form.hasAC,
        hasWifi: form.hasWifi,
        hasChauffeur: form.hasChauffeur,
        features,
        description: form.description.trim(),
        coverImage: form.coverImage.trim(),
        beforeImageUrl: form.beforeImageUrl.trim(),
        afterImageUrl: form.afterImageUrl.trim(),
        galleryImages: savedGallery,
        bodyType: form.bodyType,
        colorHex: normalizedHex,
        modelUrl: cleanModelUrl,
        model3dUrl: cleanModelUrl,
        visible: form.visible,
        sortOrder: Number(form.sortOrder) || 1,
        updatedAt: serverTimestamp(),
      };

      if (editingId) {
        await updateDoc(doc(db, "cars", editingId), payload);
      } else {
        await addDoc(collection(db, "cars"), {
          ...payload,
          createdAt: serverTimestamp(),
        });
      }

      setShowForm(false);
      setEditingId(null);
    } catch (err) {
      console.error("Save car error:", err);
      setFeedback(err instanceof Error ? err.message : "Failed to save car.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleVisible = async (car: Car) => {
    if (!db) return;
    try {
      await updateDoc(doc(db, "cars", car.id), {
        visible: !car.visible,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Update failed.");
    }
  };

  const handleDelete = async (car: Car) => {
    if (!db) return;
    if (!window.confirm(t.fleet.deleteConfirm(car.name))) return;
    try {
      await deleteDoc(doc(db, "cars", car.id));
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  const handleSeedFleet = async () => {
    if (!db) return;
    setSeeding(true);
    setFeedback(null);
    try {
      for (const car of SEED_CARS) {
        const { id: _unusedId, ...rest } = car;
        void _unusedId;
        await addDoc(collection(db, "cars"), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Seeding failed.");
    } finally {
      setSeeding(false);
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
      {/* Header Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">
            {t.fleet.title} ({cars.length})
          </h2>
          <p className="text-xs text-[#B5B5B0]">{t.fleet.subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {cars.length === 0 && (
            <button
              type="button"
              onClick={handleSeedFleet}
              disabled={seeding}
              className="inline-flex items-center gap-2 rounded-full border border-[#FFBD00]/60 bg-[#262623] px-4 py-2 text-xs font-bold text-[#FFBD00] hover:bg-[#FFBD00]/10 cursor-pointer"
            >
              {seeding ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              <span>{t.fleet.seedBtn}</span>
            </button>
          )}
          <button
            type="button"
            onClick={openAddForm}
            className="inline-flex items-center gap-2 rounded-full bg-[#FFBD00] px-5 py-2.5 text-xs font-bold text-[#1D1D1B] hover:bg-[#e5aa00] active:scale-95 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>{t.fleet.addBtn}</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div className="rounded-xl border border-red-500/50 bg-red-500/10 px-4 py-3 text-xs text-red-200">
          {feedback}
        </div>
      )}

      {/* Add / Edit Car Form */}
      {showForm && (
        <div className="rounded-2xl border border-[#FFBD00]/50 bg-[#262623] p-5 sm:p-6">
          <div className="mb-5 flex items-center justify-between border-b border-[#434343] pb-3">
            <h3 className="text-base font-bold text-white">
              {editingId ? t.fleet.editModalTitle : t.fleet.addModalTitle}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-full p-1.5 text-[#B5B5B0] hover:bg-[#434343] hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            {/* Core Vehicle Info */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#D4D4CF]">
                  {t.fleet.nameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Mercedes-Benz E 300"
                  className="w-full rounded-xl border border-[#434343] bg-[#1D1D1B] px-3.5 py-2.5 text-sm text-white focus:border-[#FFBD00] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#D4D4CF]">
                  {t.fleet.brandLabel}
                </label>
                <input
                  type="text"
                  required
                  value={form.brand}
                  onChange={(e) => setForm({ ...form, brand: e.target.value })}
                  placeholder="Mercedes-Benz"
                  className="w-full rounded-xl border border-[#434343] bg-[#1D1D1B] px-3.5 py-2.5 text-sm text-white focus:border-[#FFBD00] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#D4D4CF]">
                  {t.fleet.categoryLabel}
                </label>
                <input
                  type="text"
                  required
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  placeholder="Luxury Sedan / Luxury SUV / VIP Van"
                  className="w-full rounded-xl border border-[#434343] bg-[#1D1D1B] px-3.5 py-2.5 text-sm text-white focus:border-[#FFBD00] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#FFBD00]">
                  {t.fleet.catalogueCategoryLabel}
                </label>
                <select
                  value={form.catalogueCategory}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      catalogueCategory: e.target.value as CatalogueCategory,
                    })
                  }
                  className="w-full rounded-xl border border-[#FFBD00]/50 bg-[#1D1D1B] px-3.5 py-2.5 text-sm font-semibold text-white focus:border-[#FFBD00] focus:outline-none"
                >
                  <option value="tourism_events">
                    {t.fleet.catalogueCategories.tourism_events}
                  </option>
                  <option value="advertising">
                    {t.fleet.catalogueCategories.advertising}
                  </option>
                  <option value="both">
                    {t.fleet.catalogueCategories.both}
                  </option>
                </select>
              </div>
            </div>

            {/* Specs */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#D4D4CF]">
                  {t.fleet.yearLabel}
                </label>
                <input
                  type="number"
                  min={2010}
                  max={2035}
                  value={form.year}
                  onChange={(e) =>
                    setForm({ ...form, year: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-[#434343] bg-[#1D1D1B] px-3 py-2.5 text-sm text-white focus:border-[#FFBD00] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#D4D4CF]">
                  {t.fleet.passengersLabel}
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={form.passengers}
                  onChange={(e) =>
                    setForm({ ...form, passengers: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-[#434343] bg-[#1D1D1B] px-3 py-2.5 text-sm text-white focus:border-[#FFBD00] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#D4D4CF]">
                  {t.fleet.luggageLabel}
                </label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={form.luggage}
                  onChange={(e) =>
                    setForm({ ...form, luggage: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-[#434343] bg-[#1D1D1B] px-3 py-2.5 text-sm text-white focus:border-[#FFBD00] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#D4D4CF]">
                  {t.fleet.transmissionLabel}
                </label>
                <select
                  value={form.transmission}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      transmission: e.target.value as TransmissionType,
                    })
                  }
                  className="w-full rounded-xl border border-[#434343] bg-[#1D1D1B] px-3 py-2.5 text-sm text-white focus:border-[#FFBD00] focus:outline-none"
                >
                  <option value="Automatic">{t.fleet.automatic}</option>
                  <option value="Manual">{t.fleet.manual}</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#D4D4CF]">
                  {t.fleet.fuelLabel}
                </label>
                <select
                  value={form.fuelType}
                  onChange={(e) =>
                    setForm({ ...form, fuelType: e.target.value as FuelType })
                  }
                  className="w-full rounded-xl border border-[#434343] bg-[#1D1D1B] px-3 py-2.5 text-sm text-white focus:border-[#FFBD00] focus:outline-none"
                >
                  <option value="Petrol">{t.fleet.petrol}</option>
                  <option value="Hybrid">{t.fleet.hybrid}</option>
                  <option value="Diesel">{t.fleet.diesel}</option>
                  <option value="Electric">{t.fleet.electric}</option>
                </select>
              </div>
            </div>

            {/* Toggles */}
            <div className="flex flex-wrap gap-4 pt-1">
              {[
                { key: "hasAC", label: t.fleet.toggleAC },
                { key: "hasWifi", label: t.fleet.toggleWifi },
                { key: "hasChauffeur", label: t.fleet.toggleChauffeur },
                { key: "visible", label: t.fleet.toggleVisible },
              ].map((toggle) => (
                <label
                  key={toggle.key}
                  className="inline-flex items-center gap-2 text-xs font-medium text-white cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(form[toggle.key as keyof CarFormState])}
                    onChange={(e) =>
                      setForm({ ...form, [toggle.key]: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#FFBD00]"
                  />
                  <span>{toggle.label}</span>
                </label>
              ))}
            </div>

            {/* Features & Description */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#D4D4CF]">
                  {t.fleet.featuresLabel}
                </label>
                <input
                  type="text"
                  value={form.featuresText}
                  onChange={(e) =>
                    setForm({ ...form, featuresText: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#434343] bg-[#1D1D1B] px-3.5 py-2.5 text-sm text-white focus:border-[#FFBD00] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#D4D4CF]">
                  {t.fleet.descriptionLabel}
                </label>
                <input
                  type="text"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#434343] bg-[#1D1D1B] px-3.5 py-2.5 text-sm text-white focus:border-[#FFBD00] focus:outline-none"
                />
              </div>
            </div>

            {/* BEFORE & AFTER WRAP PREVIEW (Shown for Advertising & Both) */}
            {(form.catalogueCategory === "advertising" ||
              form.catalogueCategory === "both") && (
              <div className="space-y-4 rounded-2xl border border-[#D4AF37]/50 bg-[#1D1D1B] p-4 sm:p-5">
                <div>
                  <h4 className="flex items-center gap-2 text-sm font-bold text-[#FFBD00]">
                    <Sparkles className="h-4 w-4" />
                    <span>{t.fleet.wrapSectionTitle}</span>
                  </h4>
                  <p className="mt-0.5 text-xs text-[#B5B5B0]">
                    {t.fleet.wrapSectionDesc}
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {/* 1. Stock Vehicle Photo (beforeImageUrl) */}
                  <div className="space-y-2 rounded-xl border border-[#434343] bg-[#262623] p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-semibold text-white">
                        {t.fleet.beforeImageLabel}
                      </label>
                      {form.beforeImageUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setForm({ ...form, beforeImageUrl: "" })
                          }
                          className="text-[11px] font-semibold text-red-400 hover:underline cursor-pointer"
                        >
                          {t.fleet.clearImage}
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] leading-snug text-[#B5B5B0]">
                      {t.fleet.beforeImageHint}
                    </p>
                    <input
                      type="text"
                      dir="ltr"
                      value={form.beforeImageUrl}
                      onChange={(e) =>
                        setForm({ ...form, beforeImageUrl: e.target.value })
                      }
                      placeholder="https://..."
                      className="w-full rounded-lg border border-[#434343] bg-[#1D1D1B] px-3 py-2 text-xs text-white focus:border-[#FFBD00] focus:outline-none"
                    />
                    <label className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[#434343] bg-[#1D1D1B] px-3 py-2.5 text-xs font-semibold text-white hover:border-[#FFBD00] cursor-pointer">
                      {uploadingField === "before" ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-[#FFBD00]" />
                      ) : (
                        <Upload className="h-3.5 w-3.5 text-[#FFBD00]" />
                      )}
                      <span>{t.fleet.uploadBeforeImage}</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={Boolean(uploadingField)}
                        onChange={(e) => handleWrapImageUpload("before", e)}
                        className="hidden"
                      />
                    </label>
                    {form.beforeImageUrl && (
                      <div className="aspect-[16/10] overflow-hidden rounded-lg border border-[#434343] bg-[#141413]">
                        <img
                          src={form.beforeImageUrl}
                          alt="Stock preview"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                  </div>

                  {/* 2. Branded / Wrapped Vehicle Photo (afterImageUrl) */}
                  <div className="space-y-2 rounded-xl border border-[#D4AF37]/40 bg-[#262623] p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-semibold text-[#FFBD00]">
                        {t.fleet.afterImageLabel}
                      </label>
                      {form.afterImageUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setForm({ ...form, afterImageUrl: "" })
                          }
                          className="text-[11px] font-semibold text-red-400 hover:underline cursor-pointer"
                        >
                          {t.fleet.clearImage}
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] leading-snug text-[#B5B5B0]">
                      {t.fleet.afterImageHint}
                    </p>
                    <input
                      type="text"
                      dir="ltr"
                      value={form.afterImageUrl}
                      onChange={(e) =>
                        setForm({ ...form, afterImageUrl: e.target.value })
                      }
                      placeholder="https://..."
                      className="w-full rounded-lg border border-[#434343] bg-[#1D1D1B] px-3 py-2 text-xs text-white focus:border-[#FFBD00] focus:outline-none"
                    />
                    <label className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[#D4AF37]/50 bg-[#1D1D1B] px-3 py-2.5 text-xs font-semibold text-white hover:border-[#FFBD00] cursor-pointer">
                      {uploadingField === "after" ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-[#FFBD00]" />
                      ) : (
                        <Upload className="h-3.5 w-3.5 text-[#FFBD00]" />
                      )}
                      <span>{t.fleet.uploadAfterImage}</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={Boolean(uploadingField)}
                        onChange={(e) => handleWrapImageUpload("after", e)}
                        className="hidden"
                      />
                    </label>
                    {form.afterImageUrl && (
                      <div className="aspect-[16/10] overflow-hidden rounded-lg border border-[#D4AF37]/40 bg-[#141413]">
                        <img
                          src={form.afterImageUrl}
                          alt="Branded wrap preview"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* REAL-TIME 3D SHOWROOM CONFIGURATION (Hidden when strictly Advertising) */}
            {form.catalogueCategory !== "advertising" && (
              <div className="space-y-4 rounded-2xl border border-[#FFBD00]/45 bg-[#1D1D1B] p-4 sm:p-5">
                <div>
                  <h4 className="flex items-center gap-2 text-sm font-bold text-[#FFBD00]">
                    <Box className="h-4 w-4" />
                    <span>{t.fleet.showroom3dTitle}</span>
                  </h4>
                  <p className="mt-0.5 text-xs text-[#B5B5B0]">
                    {t.fleet.showroom3dDesc}
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {/* 3D Model Body Type Dropdown */}
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#D4D4CF]">
                      {t.fleet.bodyTypeLabel}
                    </label>
                    <select
                      value={form.bodyType}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          bodyType: e.target.value as CarBodyType,
                        })
                      }
                      className="w-full rounded-xl border border-[#434343] bg-[#262623] px-3.5 py-2.5 text-sm font-semibold text-white focus:border-[#FFBD00] focus:outline-none"
                    >
                      <option value="sedan">{t.fleet.bodyTypes.sedan}</option>
                      <option value="suv">{t.fleet.bodyTypes.suv}</option>
                      <option value="van">{t.fleet.bodyTypes.van}</option>
                      <option value="coupe">{t.fleet.bodyTypes.coupe}</option>
                    </select>
                  </div>

                  {/* 3D Car Paint Color Selector (Presets + Custom Hex) */}
                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#D4D4CF]">
                      <Palette className="h-3.5 w-3.5 text-[#FFBD00]" />
                      <span>{t.fleet.paintColorLabel}</span>
                    </label>

                    <div className="flex flex-wrap items-center gap-2">
                      {CAR_PAINT_PRESETS.map((preset) => {
                        const active =
                          form.colorHex.toUpperCase() ===
                          preset.hex.toUpperCase();
                        const label =
                          t.dir === "rtl" ? preset.nameAr : preset.name;
                        return (
                          <button
                            key={preset.hex}
                            type="button"
                            onClick={() =>
                              setForm({ ...form, colorHex: preset.hex })
                            }
                            title={label}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] font-semibold transition-all cursor-pointer ${
                              active
                                ? "border-[#FFBD00] bg-[#FFBD00]/15 text-white"
                                : "border-[#434343] bg-[#262623] text-[#D4D4CF] hover:border-[#FFBD00]/60"
                            }`}
                          >
                            <span
                              className="flex h-4 w-4 items-center justify-center rounded-full ring-1 ring-white/30"
                              style={{ backgroundColor: preset.hex }}
                            >
                              {active && (
                                <Check
                                  className={`h-2.5 w-2.5 ${
                                    preset.hex === "#F2F3F5"
                                      ? "text-black"
                                      : "text-[#FFBD00]"
                                  }`}
                                />
                              )}
                            </span>
                            <span>{label}</span>
                          </button>
                        );
                      })}

                      {/* Custom Hex Input + Color Picker */}
                      <div className="inline-flex items-center gap-1.5 rounded-full border border-[#434343] bg-[#262623] px-2.5 py-1">
                        <input
                          type="color"
                          aria-label={t.fleet.customHexLabel}
                          value={
                            /^#[0-9A-Fa-f]{6}$/.test(form.colorHex)
                              ? form.colorHex
                              : "#0B0B0B"
                          }
                          onChange={(e) =>
                            setForm({
                              ...form,
                              colorHex: e.target.value.toUpperCase(),
                            })
                          }
                          className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0"
                        />
                        <input
                          type="text"
                          dir="ltr"
                          maxLength={7}
                          value={form.colorHex}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              colorHex: e.target.value.toUpperCase(),
                            })
                          }
                          placeholder="#0B0B0B"
                          className="w-16 bg-transparent text-[11px] font-mono font-semibold text-white focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Cover Photo Upload & Optional Custom .GLB File Upload */}
            <div className="grid gap-4 rounded-xl border border-[#434343] bg-[#1D1D1B] p-4 sm:grid-cols-2">
              <div
                className={
                  form.catalogueCategory === "advertising"
                    ? "sm:col-span-2"
                    : ""
                }
              >
                <label className="mb-1.5 block text-xs font-semibold text-[#FFBD00]">
                  {t.fleet.coverLabel}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={form.coverImage}
                  onChange={(e) =>
                    setForm({ ...form, coverImage: e.target.value })
                  }
                  placeholder={t.fleet.coverPlaceholder}
                  className="mb-2 w-full rounded-lg border border-[#434343] bg-[#262623] px-3 py-2 text-xs text-white focus:border-[#FFBD00] focus:outline-none"
                />
                <label className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[#434343] bg-[#262623] px-3 py-2.5 text-xs font-semibold text-white hover:border-[#FFBD00] cursor-pointer">
                  {uploadingField === "cover" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#FFBD00]" />
                  ) : (
                    <Upload className="h-3.5 w-3.5 text-[#FFBD00]" />
                  )}
                  <span>{t.fleet.uploadCover}</span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={Boolean(uploadingField)}
                    onChange={handleCoverUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {form.catalogueCategory !== "advertising" && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#FFBD00]">
                    {t.fleet.modelLabel}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={form.modelUrl}
                    onChange={(e) =>
                      setForm({ ...form, modelUrl: e.target.value })
                    }
                    placeholder="https://...model.glb"
                    className="mb-2 w-full rounded-lg border border-[#434343] bg-[#262623] px-3 py-2 text-xs text-white focus:border-[#FFBD00] focus:outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <label className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-dashed border-[#434343] bg-[#262623] px-3 py-2.5 text-xs font-semibold text-white hover:border-[#FFBD00] cursor-pointer">
                      {uploadingField === "model" ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-[#FFBD00]" />
                      ) : (
                        <Box className="h-3.5 w-3.5 text-[#FFBD00]" />
                      )}
                      <span>{t.fleet.uploadModel}</span>
                      <input
                        type="file"
                        accept=".glb"
                        disabled={Boolean(uploadingField)}
                        onChange={handleModelUpload}
                        className="hidden"
                      />
                    </label>
                    {form.modelUrl && (
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, modelUrl: "" })}
                        className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2.5 text-xs font-semibold text-red-300 hover:bg-red-500/20 cursor-pointer"
                      >
                        {t.fleet.clearModel}
                      </button>
                    )}
                  </div>
                  <p className="mt-1.5 text-[11px] text-[#8a8a85]">
                    {t.fleet.modelHint}
                  </p>
                </div>
              )}

              {/* Multi-File Real Car Gallery Photos Uploader (Exterior & Interior) */}
              <div className="sm:col-span-2 border-t border-[#434343]/70 pt-4">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#FFBD00]">
                      {t.fleet.galleryPhotosLabel} ({form.galleryImages.length})
                    </label>
                    <p className="mt-0.5 text-[11px] text-[#8a8a85]">
                      {t.fleet.galleryPhotosHint}
                    </p>
                  </div>
                  {form.galleryImages.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, galleryImages: [] })}
                      className="text-[11px] font-semibold text-red-400 hover:underline cursor-pointer"
                    >
                      {t.fleet.clearGalleryPhotos}
                    </button>
                  )}
                </div>

                <label className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[#434343] bg-[#262623] px-3 py-3 text-xs font-semibold text-white hover:border-[#FFBD00] cursor-pointer">
                  {uploadingField === "gallery" ? (
                    <Loader2 className="h-4 w-4 animate-spin text-[#FFBD00]" />
                  ) : (
                    <Upload className="h-4 w-4 text-[#FFBD00]" />
                  )}
                  <span>{t.fleet.uploadGalleryPhotos}</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={Boolean(uploadingField)}
                    onChange={handleGalleryPhotosUpload}
                    className="hidden"
                  />
                </label>

                {form.galleryImages.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
                    {form.galleryImages.map((url, idx) => (
                      <div
                        key={`${url}-${idx}`}
                        className="group relative aspect-[16/10] overflow-hidden rounded-lg border border-[#434343] bg-[#262623]"
                      >
                        <img
                          src={url}
                          alt={`Car gallery ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              galleryImages: prev.galleryImages.filter(
                                (_, i) => i !== idx
                              ),
                            }))
                          }
                          aria-label="Remove photo"
                          className="absolute end-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/80 text-white hover:bg-red-500 cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-full border border-[#434343] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#434343]/40 cursor-pointer"
              >
                {t.common.cancel}
              </button>
              <button
                type="submit"
                disabled={saving || Boolean(uploadingField)}
                className="inline-flex items-center gap-2 rounded-full bg-[#FFBD00] px-6 py-2.5 text-xs font-bold text-[#1D1D1B] hover:bg-[#e5aa00] disabled:opacity-50 cursor-pointer"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{editingId ? t.fleet.updateBtn : t.fleet.saveBtn}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Fleet List */}
      {loading ? (
        <div className="rounded-2xl border border-[#434343] bg-[#262623] p-10 text-center text-sm text-[#B5B5B0]">
          {t.fleet.loading}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cars.map((car) => {
            const resolvedBody = inferCarBodyType(
              car.bodyType,
              car.category,
              car.name
            );
            const hasGlb = Boolean(car.modelUrl || car.model3dUrl);
            const hasWrap = Boolean(
              car.beforeImageUrl?.trim() && car.afterImageUrl?.trim()
            );
            return (
              <div
                key={car.id}
                className={`overflow-hidden rounded-2xl border bg-[#262623] ${
                  car.visible === false
                    ? "border-[#434343]/50 opacity-65"
                    : "border-[#434343]"
                }`}
              >
                <div className="relative aspect-[16/10] bg-[#141413]">
                  <img
                    src={car.coverImage}
                    alt={car.name}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute start-3 top-3 rounded-full bg-black/75 px-2.5 py-0.5 text-[10px] font-bold text-[#FFBD00] uppercase">
                    {car.category}
                  </span>
                  {hasWrap ? (
                    <span className="absolute end-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/80 px-2.5 py-0.5 text-[10px] font-bold text-[#FFBD00] ring-1 ring-[#D4AF37]/50">
                      <Sparkles className="h-2.5 w-2.5" />
                      <span>BEFORE / AFTER</span>
                    </span>
                  ) : (
                    <span className="absolute end-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/80 px-2.5 py-0.5 text-[10px] font-bold text-white ring-1 ring-[#434343]">
                      <span
                        className="h-2.5 w-2.5 rounded-full ring-1 ring-white/40"
                        style={{ backgroundColor: car.colorHex || "#0B0B0B" }}
                      />
                      <span>
                        {hasGlb ? "3D GLB" : `3D ${resolvedBody.toUpperCase()}`}
                      </span>
                    </span>
                  )}
                </div>

                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate text-sm font-bold text-white">
                      {car.name}
                    </h3>
                    <span className="text-xs text-[#B5B5B0]">{car.year}</span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    {(() => {
                      const cat = car.catalogueCategory || "tourism_events";
                      const badgeStyle =
                        cat === "advertising"
                          ? "border-amber-400/50 bg-amber-400/15 text-amber-300"
                          : cat === "both"
                          ? "border-sky-400/50 bg-sky-400/15 text-sky-300"
                          : "border-[#434343] bg-[#1D1D1B] text-[#D4D4CF]";
                      return (
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold ${badgeStyle}`}
                        >
                          {t.fleet.catalogueCategories[cat]}
                        </span>
                      );
                    })()}
                  </div>
                  <p className="mt-1.5 text-xs text-[#B5B5B0]">
                    {car.passengers} {t.fleet.seatsUnit} • {car.luggage}{" "}
                    {t.fleet.bagsUnit} •{" "}
                    {car.transmission === "Automatic"
                      ? t.fleet.automatic
                      : t.fleet.manual}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-[#434343]/60 pt-3">
                    <button
                      type="button"
                      onClick={() => handleToggleVisible(car)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                        car.visible === false
                          ? "bg-[#1D1D1B] text-[#8a8a85]"
                          : "bg-emerald-500/15 text-emerald-300"
                      }`}
                    >
                      {car.visible === false ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          <span>{t.fleet.hidden}</span>
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          <span>{t.fleet.visible}</span>
                        </>
                      )}
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditForm(car)}
                        aria-label={`Edit ${car.name}`}
                        className="rounded-lg border border-[#434343] bg-[#1D1D1B] p-2 text-white hover:border-[#FFBD00] hover:text-[#FFBD00] cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(car)}
                        aria-label={`Delete ${car.name}`}
                        className="rounded-lg border border-[#434343] bg-[#1D1D1B] p-2 text-red-400 hover:border-red-500 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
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
