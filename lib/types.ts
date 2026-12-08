export type LanguageCode = "en" | "ar" | "fr" | "de" | "it" | "ru";

export type TransmissionType = "Automatic" | "Manual";
export type FuelType = "Petrol" | "Hybrid" | "Diesel" | "Electric";
export type CarBodyType = "sedan" | "suv" | "van" | "coupe";

export const CAR_PAINT_PRESETS: { name: string; nameAr: string; hex: string }[] = [
  { name: "Obsidian Black", nameAr: "أسود أوبسيديان", hex: "#0B0B0B" },
  { name: "Diamond White", nameAr: "أبيض ماسي", hex: "#F2F3F5" },
  { name: "Iridium Silver", nameAr: "فضي إيريديوم", hex: "#A6ACB4" },
  { name: "Graphite Gray", nameAr: "رمادي جرافيت", hex: "#3A3D42" },
  { name: "Navy Blue", nameAr: "أزرق كحلي", hex: "#10203D" },
];

export function inferCarBodyType(
  bodyType?: CarBodyType,
  category?: string,
  name?: string
): CarBodyType {
  if (
    bodyType === "sedan" ||
    bodyType === "suv" ||
    bodyType === "van" ||
    bodyType === "coupe"
  ) {
    return bodyType;
  }
  const haystack = `${category || ""} ${name || ""}`.toLowerCase();
  if (
    /van|mpv|v-class|v class|carnival|staria|minibus|shuttle|limousine/.test(
      haystack
    )
  ) {
    return "van";
  }
  if (/suv|4x4|x5|x7|land cruiser|range rover|g-class|gle|gls|escalade|jeep/.test(haystack)) {
    return "suv";
  }
  if (/coupe|sport|gt|cabrio|roadster|convertible|amg gt|porsche|ferrari/.test(haystack)) {
    return "coupe";
  }
  return "sedan";
}

export type CatalogueCategory = "tourism_events" | "advertising" | "both";

export interface Car {
  id: string;
  name: string;
  brand: string;
  category: string;
  catalogueCategory?: CatalogueCategory;
  year: number;
  passengers: number;
  luggage: number;
  transmission: TransmissionType;
  fuelType: FuelType;
  hasAC: boolean;
  hasWifi: boolean;
  hasChauffeur: boolean;
  features: string[];
  description: string;
  coverImage: string;
  beforeImageUrl?: string;
  afterImageUrl?: string;
  galleryImages: string[];
  bodyType?: CarBodyType;
  colorHex?: string;
  modelUrl?: string;
  model3dUrl: string;
  visible: boolean;
  sortOrder?: number;
}

export type GalleryCategory = "Events" | "VIP / Celebrities" | "Portraits";

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  category: GalleryCategory;
  imageUrl: string;
  sortOrder?: number;
}

export type ReservationStatus = "new" | "contacted" | "confirmed" | "cancelled";
export type BookingPurpose = "wedding" | "tourism" | "advertising";
export type ServiceDurationType = "transfer" | "full_day";
export type WrappingServiceType = "full_service" | "unwrapped";

export interface Reservation {
  id: string;
  carId: string;
  carName: string;
  carImage: string;
  fullName: string;
  countryCode: string;
  phone: string;
  fullPhone: string;
  email: string;
  pickupDate: string;
  returnDate: string;
  pickupLocation: string;
  destination: string;
  bookingPurpose?: BookingPurpose;
  serviceDurationType?: ServiceDurationType;
  brandOrEventName?: string;
  wrappingServiceRequired?: WrappingServiceType;
  campaignDetails?: string;
  language: LanguageCode;
  status: ReservationStatus;
  createdAt?: { seconds: number; nanoseconds: number } | string | null;
}
