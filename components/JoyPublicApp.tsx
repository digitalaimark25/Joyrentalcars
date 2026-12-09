"use client";

import React, { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import type { Car, GalleryItem } from "@/lib/types";
import type { EgyptLandmark } from "@/lib/landmarks";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { SEED_CARS, SEED_GALLERY } from "@/lib/seed-data";
import { useI18n } from "@/lib/i18n/context";
import { Header, type MainTab } from "./Header";
import { OverviewTab } from "./OverviewTab";
import { CatalogueTab, type CatalogueSection } from "./CatalogueTab";
import { ExploreEgyptTab } from "./ExploreEgyptTab";
import { VehicleDetailModal } from "./VehicleDetailModal";
import { ReservationModal } from "./ReservationModal";
import { FloatingWhatsApp } from "./FloatingWhatsApp";

interface LandmarkBookingContext {
  destination: string;
  tourContextNote: string;
}

function tabFromHash(): MainTab | null {
  if (typeof window === "undefined") return null;
  const hash = window.location.hash.replace("#", "").toLowerCase();
  if (hash === "explore") return "explore";
  if (hash === "catalogue" || hash === "catalog") return "catalogue";
  if (hash === "overview") return "overview";
  return null;
}

interface JoyPublicAppProps {
  initialTab?: MainTab;
}

export function JoyPublicApp({ initialTab = "overview" }: JoyPublicAppProps) {
  const { t, lang } = useI18n();
  const [activeTab, setActiveTab] = useState<MainTab>(initialTab);
  const [catalogueSection, setCatalogueSection] =
    useState<CatalogueSection>("tourism_events");

  const [cars, setCars] = useState<Car[]>(SEED_CARS);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>(SEED_GALLERY);

  const [selectedCar, setSelectedCar] = useState<Car | null>(null);
  const [lastViewedCar, setLastViewedCar] = useState<Car | null>(null);
  const [reservingCar, setReservingCar] = useState<Car | null>(null);
  const [landmarkBooking, setLandmarkBooking] =
    useState<LandmarkBookingContext | null>(null);
  const [overviewLightboxOpen, setOverviewLightboxOpen] = useState(false);
  const [exploreDrawerOpen, setExploreDrawerOpen] = useState(false);

  // Sync client-side hash routing (#explore, #catalogue, #overview)
  useEffect(() => {
    const applyHash = () => {
      const parsed = tabFromHash();
      if (parsed) setActiveTab(parsed);
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);

  // Lock outer document scroll on iOS/Android while Explore Egypt full-bleed map is active
  useEffect(() => {
    if (typeof document === "undefined") return;
    const html = document.documentElement;
    const body = document.body;

    if (activeTab === "explore") {
      window.scrollTo({ top: 0, behavior: "auto" });
      html.classList.add("explore-scroll-lock");
      body.classList.add("explore-scroll-lock");
    } else {
      html.classList.remove("explore-scroll-lock");
      body.classList.remove("explore-scroll-lock");
    }

    return () => {
      html.classList.remove("explore-scroll-lock");
      body.classList.remove("explore-scroll-lock");
    };
  }, [activeTab]);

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

  const tourismCars = useMemo(() => {
    const visible = cars.filter(
      (c) => c.visible !== false && c.catalogueCategory !== "advertising"
    );
    return visible.length > 0 ? visible : cars.filter((c) => c.visible !== false);
  }, [cars]);

  const handleTabChange = (tab: MainTab) => {
    setActiveTab(tab);
    if (typeof window !== "undefined") {
      const nextHash = tab === "overview" ? "" : `#${tab}`;
      window.history.replaceState(
        null,
        "",
        nextHash || window.location.pathname
      );
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleBookLandmark = (landmark: EgyptLandmark) => {
    const preferredCar =
      lastViewedCar && lastViewedCar.catalogueCategory !== "advertising"
        ? lastViewedCar
        : tourismCars[0] || cars[0];
    if (!preferredCar) return;

    const destinationLabel =
      lang === "ar"
        ? `${landmark.ar.name} / ${landmark.en.name}`
        : `${landmark.en.name} / ${landmark.ar.name}`;
    const tourNote = `طلب جولة سياحية إلى: ${landmark.ar.name} (${landmark.en.name})`;

    setLandmarkBooking({
      destination: destinationLabel,
      tourContextNote: tourNote,
    });
    setReservingCar(preferredCar);
  };

  const isAdvertisingContext = Boolean(
    !landmarkBooking &&
      reservingCar &&
      (catalogueSection === "advertising" ||
        reservingCar.catalogueCategory === "advertising")
  );
  const showAdvertisingOption = Boolean(
    !landmarkBooking &&
      reservingCar &&
      (catalogueSection === "advertising" ||
        reservingCar.catalogueCategory === "advertising" ||
        reservingCar.catalogueCategory === "both")
  );

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-[#1D1D1B] text-white">
      <Header activeTab={activeTab} onTabChange={handleTabChange} />

      <main className="flex-1">
        {activeTab === "overview" ? (
          <OverviewTab
            galleryItems={galleryItems}
            onExploreCatalogue={() => handleTabChange("catalogue")}
            onLightboxChange={(open) => setOverviewLightboxOpen(open)}
          />
        ) : activeTab === "catalogue" ? (
          <CatalogueTab
            cars={cars}
            activeSection={catalogueSection}
            onSectionChange={setCatalogueSection}
            onSelectCar={(car) => {
              setSelectedCar(car);
              setLastViewedCar(car);
            }}
          />
        ) : (
          <ExploreEgyptTab
            onBookLandmark={handleBookLandmark}
            onDrawerChange={setExploreDrawerOpen}
          />
        )}
      </main>

      {/* Clean Public Footer — NO admin/login links (hidden on full-viewport Explore map) */}
      {activeTab !== "explore" && (
        <footer className="border-t border-[#434343]/60 bg-[#151513] pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-[env(safe-area-inset-bottom)]">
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
      )}

      {/* Floating WhatsApp Contact Widget — auto-hides during modals/fullscreen/lightboxes/explore map */}
      <FloatingWhatsApp
        hidden={Boolean(
          selectedCar ||
            reservingCar ||
            overviewLightboxOpen ||
            exploreDrawerOpen ||
            activeTab === "explore"
        )}
      />

      {/* Vehicle Detail View */}
      {selectedCar && (
        <VehicleDetailModal
          car={selectedCar}
          onClose={() => setSelectedCar(null)}
          onReserve={(car) => {
            setSelectedCar(null);
            setLandmarkBooking(null);
            setReservingCar(car);
          }}
        />
      )}

      {/* Reservation Inquiry Modal */}
      {reservingCar && (
        <ReservationModal
          car={reservingCar}
          availableCars={landmarkBooking ? tourismCars : undefined}
          initialPurpose={
            landmarkBooking
              ? "tourism"
              : isAdvertisingContext
              ? "advertising"
              : "tourism"
          }
          includeAdvertisingOption={showAdvertisingOption}
          initialDestination={landmarkBooking?.destination}
          tourContextNote={landmarkBooking?.tourContextNote}
          onClose={() => {
            setReservingCar(null);
            setLandmarkBooking(null);
          }}
        />
      )}
    </div>
  );
}
