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
} from "firebase/firestore";
import { Upload, Trash2, Loader2, Sparkles, ImagePlus } from "lucide-react";
import type { GalleryCategory, GalleryItem } from "@/lib/types";
import type { AdminTranslations } from "@/lib/i18n/adminTranslations";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { SEED_GALLERY } from "@/lib/seed-data";
import { uploadToVercelBlob } from "./uploadHelper";

const GALLERY_CATEGORIES: GalleryCategory[] = [
  "Events",
  "VIP / Celebrities",
  "Portraits",
];

interface GalleryTabProps {
  t: AdminTranslations;
}

export function GalleryTab({ t }: GalleryTabProps) {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [category, setCategory] = useState<GalleryCategory>("Events");
  const [imageUrl, setImageUrl] = useState("");

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured || !db) {
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, "gallery_items"),
      orderBy("sortOrder", "asc")
    );
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const list: GalleryItem[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<GalleryItem, "id">),
        }));
        setItems(list);
        setLoading(false);
      },
      (err) => {
        console.error("Gallery listener error:", err);
        setFeedback(err.message);
        setLoading(false);
      }
    );

    return () => unsub();
  }, []);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setFeedback(null);
    try {
      const url = await uploadToVercelBlob(file, "gallery");
      setImageUrl(url);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) return;
    if (!title.trim() || !imageUrl.trim()) {
      setFeedback(t.gallery.requiredError);
      return;
    }

    setSaving(true);
    setFeedback(null);
    try {
      await addDoc(collection(db, "gallery_items"), {
        title: title.trim(),
        caption: caption.trim(),
        category,
        imageUrl: imageUrl.trim(),
        sortOrder: items.length + 1,
        createdAt: serverTimestamp(),
      });
      setTitle("");
      setCaption("");
      setImageUrl("");
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Failed to save item.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: GalleryItem) => {
    if (!db) return;
    if (!window.confirm(t.gallery.deleteConfirm(item.title))) return;
    try {
      await deleteDoc(doc(db, "gallery_items", item.id));
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  const handleSeedGallery = async () => {
    if (!db) return;
    setSeeding(true);
    setFeedback(null);
    try {
      for (const item of SEED_GALLERY) {
        const { id: _unusedId, ...rest } = item;
        void _unusedId;
        await addDoc(collection(db, "gallery_items"), {
          ...rest,
          createdAt: serverTimestamp(),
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
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">
            {t.gallery.title} ({items.length})
          </h2>
          <p className="text-xs text-[#B5B5B0]">{t.gallery.subtitle}</p>
        </div>
        {items.length === 0 && (
          <button
            type="button"
            onClick={handleSeedGallery}
            disabled={seeding}
            className="inline-flex items-center gap-2 rounded-full border border-[#FFBD00]/60 bg-[#262623] px-4 py-2 text-xs font-bold text-[#FFBD00] hover:bg-[#FFBD00]/10 cursor-pointer"
          >
            {seeding ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            <span>{t.gallery.seedBtn}</span>
          </button>
        )}
      </div>

      {feedback && (
        <div className="rounded-xl border border-red-500/50 bg-red-500/10 px-4 py-3 text-xs text-red-200">
          {feedback}
        </div>
      )}

      {/* Upload & Add Card */}
      <form
        onSubmit={handleAddItem}
        className="rounded-2xl border border-[#434343] bg-[#262623] p-5 space-y-4"
      >
        <h3 className="flex items-center gap-2 text-sm font-bold text-[#FFBD00]">
          <ImagePlus className="h-4 w-4" />
          <span>{t.gallery.addCardTitle}</span>
        </h3>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#D4D4CF]">
              {t.gallery.titleLabel}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.gallery.titlePlaceholder}
              className="w-full rounded-xl border border-[#434343] bg-[#1D1D1B] px-3.5 py-2.5 text-sm text-white focus:border-[#FFBD00] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#D4D4CF]">
              {t.gallery.categoryLabel}
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as GalleryCategory)}
              className="w-full rounded-xl border border-[#434343] bg-[#1D1D1B] px-3.5 py-2.5 text-sm text-white focus:border-[#FFBD00] focus:outline-none"
            >
              {GALLERY_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {t.gallery.categories[cat]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#D4D4CF]">
              {t.gallery.uploadLabel}
            </label>
            <label className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#434343] bg-[#1D1D1B] px-3.5 py-2.5 text-xs font-semibold text-white hover:border-[#FFBD00] cursor-pointer">
              {uploading ? (
                <Loader2 className="h-4 w-4 animate-spin text-[#FFBD00]" />
              ) : (
                <Upload className="h-4 w-4 text-[#FFBD00]" />
              )}
              <span>
                {imageUrl ? t.gallery.photoUploaded : t.gallery.chooseImage}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#D4D4CF]">
              {t.gallery.captionLabel}
            </label>
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder={t.gallery.captionPlaceholder}
              className="w-full rounded-xl border border-[#434343] bg-[#1D1D1B] px-3.5 py-2.5 text-sm text-white focus:border-[#FFBD00] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#D4D4CF]">
              {t.gallery.pasteUrlLabel}
            </label>
            <input
              type="text"
              dir="ltr"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-xl border border-[#434343] bg-[#1D1D1B] px-3.5 py-2.5 text-sm text-white focus:border-[#FFBD00] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving || uploading}
            className="inline-flex items-center gap-2 rounded-full bg-[#FFBD00] px-6 py-2.5 text-xs font-bold text-[#1D1D1B] hover:bg-[#e5aa00] disabled:opacity-50 cursor-pointer"
          >
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{t.gallery.publishBtn}</span>
          </button>
        </div>
      </form>

      {/* Existing Gallery Items */}
      {loading ? (
        <div className="rounded-2xl border border-[#434343] bg-[#262623] p-10 text-center text-sm text-[#B5B5B0]">
          {t.gallery.loading}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="overflow-hidden rounded-2xl border border-[#434343] bg-[#262623]"
            >
              <div className="relative aspect-[16/10] bg-[#141413]">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="h-full w-full object-cover"
                />
                <span className="absolute start-3 top-3 rounded-full bg-black/75 px-2.5 py-0.5 text-[10px] font-bold text-[#FFBD00]">
                  {t.gallery.categories[item.category] || item.category}
                </span>
              </div>
              <div className="flex items-start justify-between gap-3 p-4">
                <div className="min-w-0">
                  <h4 className="truncate text-sm font-bold text-white">
                    {item.title}
                  </h4>
                  {item.caption && (
                    <p className="mt-1 line-clamp-2 text-xs text-[#B5B5B0]">
                      {item.caption}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  aria-label={`Delete ${item.title}`}
                  className="shrink-0 rounded-lg border border-[#434343] bg-[#1D1D1B] p-2 text-red-400 hover:border-red-500 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
