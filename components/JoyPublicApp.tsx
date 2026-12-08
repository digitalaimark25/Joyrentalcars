"use client";

import React, { useEffect, useState } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import type { Car, GalleryItem } from "@/lib/types";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { SEED_CARS, SEED_GALLERY } from "@/lib/seed-data";
import { useI18n } from "@/lib/i18n/context";
import { Header, type MainTab } from "./Header";
import { OverviewTab } from "./OverviewTab";
import { CatalogueTab, type CatalogueSection } from "./CatalogueTab";
import { VehicleDetailModal } from "./VehicleDetailModal";
import { ReservationModal } from "./ReservationModal";
import { FloatingWhatsApp } from "./FloatingWhatsApp";

export function JoyPublicApp() {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<MainTab>("overview");
  const [catalogueSection, setCatalogueSection] =
    useState<CatalogueSection>("tourism_events");

  const [cars, setCars] = useState<Car[]>(SEED_CARS);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>(SEED_GALLERY);

  const [selectedCar, setSelectedCar] = useState<Car | null>(null);
  const [reservingCar, setReservingCar] = useState<Car | null>(null);
  const [overviewLightboxOpen, setOverviewLightboxOpen] = useState(false);

  // Subscribe to Firestore `cars` & `gallery_items` when Firebase is configured
  useEffect(() => {
    if (!isFirebaseConfigured || !db) return;

    const carsQuery = query(collection(db, "cars"), orderBy("sortOrder", "asc"));
    const unsubCars = onSnapshot(
      carsQuery,
      (snapshot) => {
        if (!snapshot.empty) {
          const loaded: Car[] = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...(doc.data() as Omit<Car, "id">),
          }));
          setCars(loaded);
        }
      },
      (err) => {
        console.warn("Firestore cars listener fallback to seed data:", err.message);
      }
    );

    const galleryQuery = query(
      collection(db, "gallery_items"),
      orderBy("sortOrder", "asc")
    );
    const unsubGallery = onSnapshot(
      galleryQuery,
      (snapshot) => {
        if (!snapshot.empty) {
          const loaded: GalleryItem[] = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...(doc.data() as Omit<GalleryItem, "id">),
          }));
          setGalleryItems(loaded);
        }
      },
      (err) => {
        console.warn(
          "Firestore gallery_items listener fallback to seed data:",
          err.message
        );
      }
    );

    return () => {
      unsubCars();
      unsubGallery();
    };
  }, []);

  const handleTabChange = (tab: MainTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const isAdvertisingContext = Boolean(
    reservingCar &&
      (catalogueSection === "advertising" ||
        reservingCar.catalogueCategory === "advertising")
  );
  const showAdvertisingOption = Boolean(
    reservingCar &&
      (catalogueSection === "advertising" ||
        reservingCar.catalogueCategory === "advertising" ||
        reservingCar.catalogueCategory === "both")
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#1D1D1B] text-white">
      <Header activeTab={activeTab} onTabChange={handleTabChange} />

      <main className="flex-1">
        {activeTab === "overview" ? (
          <OverviewTab
            galleryItems={galleryItems}
            onExploreCatalogue={() => handleTabChange("catalogue")}
            onLightboxChange={(open) => setOverviewLightboxOpen(open)}
          />
        ) : (
          <CatalogueTab
            cars={cars}
            activeSection={catalogueSection}
            onSectionChange={setCatalogueSection}
            onSelectCar={(car) => setSelectedCar(car)}
          />
        )}
      </main>

      {/* Clean Public Footer — NO admin/login links */}
      <footer className="border-t border-[#434343]/60 bg-[#151513] pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-center sm:flex-row sm:px-6 sm:text-start lg:px-8">
          <div className="flex items-center gap-3">
            <img
              src="/images/logo.png"
              alt="JOY Car Rental"
              className="h-10 w-auto object-contain"
            />
            <div>
              <p className="text-xs font-bold tracking-[0.18em] text-[#FFBD00] uppercase">
                {t.footer.tagline}
              </p>
              <p className="mt-0.5 text-xs text-[#B5B5B0]">
                {t.footer.locations}
              </p>
            </div>
          </div>
          <p className="text-xs text-[#8a8a85]">
            © {new Date().getFullYear()} JOY Car Rental. {t.footer.rights}
          </p>
        </div>
      </footer>

      {/* Floating WhatsApp Contact Widget — auto-hides during modals/fullscreen/lightboxes */}
      <FloatingWhatsApp
        hidden={Boolean(selectedCar || reservingCar || overviewLightboxOpen)}
      />

      {/* Vehicle Detail View */}
      {selectedCar && (
        <VehicleDetailModal
          car={selectedCar}
          onClose={() => setSelectedCar(null)}
          onReserve={(car) => {
            setSelectedCar(null);
            setReservingCar(car);
          }}
        />
      )}

      {/* Reservation Inquiry Modal */}
      {reservingCar && (
        <ReservationModal
          car={reservingCar}
          initialPurpose={isAdvertisingContext ? "advertising" : "tourism"}
          includeAdvertisingOption={showAdvertisingOption}
          onClose={() => setReservingCar(null)}
        />
      )}
    </div>
  );
}
