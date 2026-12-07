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
  Video,
  Images,
  RotateCw,
  CheckCircle2,
} from "lucide-react";
import type { Car, FuelType, TransmissionType } from "@/lib/types";
import type { AdminTranslations } from "@/lib/i18n/adminTranslations";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { SEED_CARS, V_CLASS_360_FRAMES } from "@/lib/seed-data";
import { uploadToVercelBlob } from "./uploadHelper";
import {
  compressPhotoBatchToWebp,
  extractFramesFromVideo,
  uploadSpinFramesInBatches,
  type SpinProcessProgress,
} from "./videoFrameExtractor";

interface CarFormState {
  name: string;
  brand: string;
  category: string;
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
  galleryImages: string[];
  spinFrames: string[];
  model3dUrl: string;
  visible: boolean;
  sortOrder: number;
}

const EMPTY_FORM: CarFormState = {
  name: "",
  brand: "",
  category: "Luxury Sedan",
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
  galleryImages: [],
  spinFrames: [],
  model3dUrl: "",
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
  const [spinProgress, setSpinProgress] = useState<SpinProcessProgress | null>(
    null
  );
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [seedingDemo360, setSeedingDemo360] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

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
    setSpinProgress(null);
  };

  const openEditForm = (car: Car) => {
    setEditingId(car.id);
    setForm({
      name: car.name,
      brand: car.brand,
      category: car.category,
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
      galleryImages: car.galleryImages || [],
      spinFrames: car.spinFrames || [],
      model3dUrl: car.model3dUrl || "",
      visible: car.visible !== false,
      sortOrder: car.sortOrder ?? 10,
    });
    setShowForm(true);
    setFeedback(null);
    setSpinProgress(null);
  };

  const handleWalkAroundVideo = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingField("spin-video");
    setFeedback(null);
    setSpinProgress({ stage: "extracting", current: 0, total: 36 });

    try {
      const frameFiles = await extractFramesFromVideo(
        file,
        (prog) => setSpinProgress(prog),
        36,
        1080,
        0.82
      );

      setSpinProgress({
        stage: "uploading",
        current: 0,
        total: frameFiles.length,
      });

      const uploadedUrls = await uploadSpinFramesInBatches(
        frameFiles,
        (prog) => setSpinProgress(prog),
        4
      );

      setForm((prev) => ({
        ...prev,
        spinFrames: uploadedUrls,
        coverImage: uploadedUrls[0] || prev.coverImage,
      }));
    } catch (err) {
      setFeedback(
        err instanceof Error
          ? err.message
          : "Failed to process 360° walk-around video."
      );
    } finally {
      setUploadingField(null);
      setSpinProgress(null);
      e.target.value = "";
    }
  };

  const handleBatchSpinPhotos = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const rawFiles = Array.from(e.target.files || []).slice(0, 72);
    if (rawFiles.length === 0) return;

    setUploadingField("spin-photos");
    setFeedback(null);
    setSpinProgress({
      stage: "compressing",
      current: 0,
      total: rawFiles.length,
    });

    try {
      const compressedFiles = await compressPhotoBatchToWebp(
        rawFiles,
        (prog) => setSpinProgress(prog),
        1080,
        0.82
      );

      setSpinProgress({
        stage: "uploading",
        current: 0,
        total: compressedFiles.length,
      });

      const uploadedUrls = await uploadSpinFramesInBatches(
        compressedFiles,
        (prog) => setSpinProgress(prog),
        4
      );

      setForm((prev) => ({
        ...prev,
        spinFrames: uploadedUrls,
        coverImage: prev.coverImage || uploadedUrls[0] || "",
      }));
    } catch (err) {
      setFeedback(
        err instanceof Error
          ? err.message
          : "Failed to process batch 360° photos."
      );
    } finally {
      setUploadingField(null);
      setSpinProgress(null);
      e.target.value = "";
    }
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

  const handleModelUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingField("model");
    setFeedback(null);
    try {
      const url = await uploadToVercelBlob(file, "models");
      setForm((prev) => ({ ...prev, model3dUrl: url }));
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : "3D model upload failed."
      );
    } finally {
      setUploadingField(null);
      e.target.value = "";
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) return;
    const resolvedCover = form.coverImage.trim() || form.spinFrames[0] || "";
    if (!form.name.trim() || !form.brand.trim() || !resolvedCover) {
      setFeedback(t.fleet.requiredError);
      return;
    }

    setSaving(true);
    setFeedback(null);
    try {
      const features = form.featuresText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 20);

      const payload = {
        name: form.name.trim(),
        brand: form.brand.trim(),
        category: form.category.trim() || "Luxury Sedan",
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
        coverImage: resolvedCover,
        galleryImages: form.galleryImages,
        spinFrames: form.spinFrames.slice(0, 72),
        model3dUrl: form.model3dUrl.trim(),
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

  const handleSeedDemo360Car = async () => {
    if (!db) return;
    setSeedingDemo360(true);
    setFeedback(null);
    setSuccessMsg(null);
    try {
      const existingVClass = cars.find((c) =>
        /v[-\s]?class|mercedes[-\s]?v/i.test(c.name || "")
      );

      if (existingVClass) {
        await updateDoc(doc(db, "cars", existingVClass.id), {
          coverImage: V_CLASS_360_FRAMES[0],
          spinFrames: V_CLASS_360_FRAMES,
          updatedAt: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, "cars"), {
          name: "Mercedes-Benz V-Class VIP",
          brand: "Mercedes-Benz",
          category: "VIP Van",
          year: 2025,
          passengers: 7,
          luggage: 7,
          transmission: "Automatic",
          fuelType: "Diesel",
          hasAC: true,
          hasWifi: true,
          hasChauffeur: true,
          features: [
            "Conference Face-to-Face Seating",
            "Electric Sliding Doors",
            "High-Speed Onboard Wi-Fi",
            "USB-C at Every Seat",
            "Chilled Refreshments",
          ],
          description:
            "First-class mobile lounge crafted for delegations, celebrity entourages, and private family tours across Egypt.",
          coverImage: V_CLASS_360_FRAMES[0],
          galleryImages: [V_CLASS_360_FRAMES[0]],
          spinFrames: V_CLASS_360_FRAMES,
          model3dUrl: "",
          visible: true,
          sortOrder: 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      setSuccessMsg(t.fleet.seedDemo360Success);
    } catch (err) {
      setFeedback(
        err instanceof Error
          ? err.message
          : "Failed to sync V-Class 360° studio frames. Make sure the updated firestore.rules are published."
      );
    } finally {
      setSeedingDemo360(false);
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

  const spinProgressPct = spinProgress
    ? Math.round((spinProgress.current / Math.max(1, spinProgress.total)) * 100)
    : 0;

  const spinProgressLabel = spinProgress
    ? spinProgress.stage === "extracting"
      ? t.fleet.extractingLabel(spinProgress.current, spinProgress.total)
      : spinProgress.stage === "compressing"
        ? t.fleet.compressingLabel(spinProgress.current, spinProgress.total)
        : t.fleet.uploadingLabel(spinProgress.current, spinProgress.total)
    : "";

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
          <button
            id="seed-demo-360-car-btn"
            type="button"
            onClick={handleSeedDemo360Car}
            disabled={seedingDemo360}
            className="inline-flex items-center gap-2 rounded-full border border-[#FFBD00]/70 bg-[#262623] px-4 py-2 text-xs font-bold text-[#FFBD00] transition-colors hover:bg-[#FFBD00]/15 disabled:opacity-50 cursor-pointer"
          >
            {seedingDemo360 ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RotateCw className="h-3.5 w-3.5" />
            )}
            <span>{t.fleet.seedDemo360Btn}</span>
          </button>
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
            className="inline-flex items-center gap-2 rounded-full bg-[#FFBD00] px-5 py-2.5 text-xs font-bold text-[#1D1D1B] hover:bg-[#e5aa00] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>{t.fleet.addBtn}</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/50 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-emerald-200">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{successMsg}</span>
          </span>
          <button
            type="button"
            onClick={() => setSuccessMsg(null)}
            className="text-emerald-300 hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {feedback && (
        <div className="rounded-xl border border-red-500/50 bg-red-500/10 px-4 py-3 text-xs text-red-200">
          {feedback}
        </div>
      )}

      {/* Add / Edit Form */}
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
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#D4D4CF]">
                  {t.fleet.nameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Mercedes-Benz E-Class"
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

            {/* AUTOMATIC 360° TURNTABLE GENERATOR */}
            <div className="space-y-4 rounded-2xl border border-[#FFBD00]/40 bg-[#1D1D1B] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="flex items-center gap-2 text-sm font-bold text-[#FFBD00]">
                    <RotateCw className="h-4 w-4" />
                    <span>{t.fleet.spinTitle}</span>
                  </h4>
                  <p className="mt-0.5 text-xs text-[#B5B5B0]">
                    {t.fleet.spinDesc}
                  </p>
                </div>
                {form.spinFrames.length > 0 && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300 ring-1 ring-emerald-500/40">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>
                      {form.spinFrames.length} {t.fleet.framesReady}
                    </span>
                  </span>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label
                  className={`flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-4 text-center transition-colors ${
                    uploadingField
                      ? "border-[#434343] bg-[#262623]/50 opacity-60 cursor-not-allowed"
                      : "border-[#FFBD00]/60 bg-[#262623] hover:border-[#FFBD00] hover:bg-[#2c2c28] cursor-pointer"
                  }`}
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFBD00]/15 text-[#FFBD00]">
                    <Video className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white sm:text-sm">
                      {t.fleet.videoTitle}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#B5B5B0]">
                      {t.fleet.videoSub}
                    </p>
                  </div>
                  <input
                    type="file"
                    accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm"
                    disabled={Boolean(uploadingField)}
                    onChange={handleWalkAroundVideo}
                    className="hidden"
                  />
                </label>

                <label
                  className={`flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-4 text-center transition-colors ${
                    uploadingField
                      ? "border-[#434343] bg-[#262623]/50 opacity-60 cursor-not-allowed"
                      : "border-[#434343] bg-[#262623] hover:border-[#FFBD00] hover:bg-[#2c2c28] cursor-pointer"
                  }`}
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1D1D1B] text-[#FFBD00] ring-1 ring-[#434343]">
                    <Images className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white sm:text-sm">
                      {t.fleet.batchTitle}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#B5B5B0]">
                      {t.fleet.batchSub}
                    </p>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={Boolean(uploadingField)}
                    onChange={handleBatchSpinPhotos}
                    className="hidden"
                  />
                </label>
              </div>

              {spinProgress && (
                <div className="space-y-2 rounded-xl border border-[#434343] bg-[#262623] p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-2 font-semibold text-white">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#FFBD00]" />
                      <span>{spinProgressLabel}</span>
                    </span>
                    <span className="font-bold text-[#FFBD00]">
                      {spinProgressPct}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#1D1D1B]">
                    <div
                      className="h-full rounded-full bg-[#FFBD00] transition-all duration-150"
                      style={{ width: `${spinProgressPct}%` }}
                    />
                  </div>
                </div>
              )}

              {form.spinFrames.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-[#B5B5B0]">
                      {t.fleet.previewHint}
                    </span>
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, spinFrames: [] })}
                      className="font-semibold text-red-400 hover:underline cursor-pointer"
                    >
                      {t.fleet.clearFrames}
                    </button>
                  </div>
                  <div className="flex gap-1.5 overflow-x-auto pb-1">
                    {form.spinFrames.slice(0, 12).map((url, idx) => (
                      <img
                        key={`${url}-${idx}`}
                        src={url}
                        alt={`Spin frame ${idx + 1}`}
                        className="h-11 w-16 shrink-0 rounded-md border border-[#434343] object-cover"
                      />
                    ))}
                    {form.spinFrames.length > 12 && (
                      <div className="flex h-11 w-16 shrink-0 items-center justify-center rounded-md border border-[#434343] bg-[#262623] text-[11px] font-bold text-[#FFBD00]">
                        +{form.spinFrames.length - 12}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Cover Photo Override & Optional .GLB */}
            <div className="grid gap-4 rounded-xl border border-[#434343] bg-[#1D1D1B] p-4 sm:grid-cols-2">
              <div>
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
                <label className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[#434343] bg-[#262623] px-3 py-2 text-xs font-semibold text-white hover:border-[#FFBD00] cursor-pointer">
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

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#FFBD00]">
                  {t.fleet.modelLabel}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={form.model3dUrl}
                  onChange={(e) =>
                    setForm({ ...form, model3dUrl: e.target.value })
                  }
                  placeholder="https://...model.glb"
                  className="mb-2 w-full rounded-lg border border-[#434343] bg-[#262623] px-3 py-2 text-xs text-white focus:border-[#FFBD00] focus:outline-none"
                />
                <label className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[#434343] bg-[#262623] px-3 py-2 text-xs font-semibold text-white hover:border-[#FFBD00] cursor-pointer">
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
          {cars.map((car) => (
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
                {car.model3dUrl ? (
                  <span className="absolute end-3 top-3 rounded-full bg-[#FFBD00] px-2 py-0.5 text-[10px] font-bold text-[#1D1D1B]">
                    3D GLB
                  </span>
                ) : car.spinFrames && car.spinFrames.length > 0 ? (
                  <span className="absolute end-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#FFBD00] px-2.5 py-0.5 text-[10px] font-bold text-[#1D1D1B]">
                    <RotateCw className="h-2.5 w-2.5" />
                    <span>360° ({car.spinFrames.length})</span>
                  </span>
                ) : null}
              </div>

              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="truncate text-sm font-bold text-white">
                    {car.name}
                  </h3>
                  <span className="text-xs text-[#B5B5B0]">{car.year}</span>
                </div>
                <p className="mt-1 text-xs text-[#B5B5B0]">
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
          ))}
        </div>
      )}
    </div>
  );
}
