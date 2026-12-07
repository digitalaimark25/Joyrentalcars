export type LanguageCode = "en" | "ar" | "fr" | "de" | "it" | "ru";

export type TransmissionType = "Automatic" | "Manual";
export type FuelType = "Petrol" | "Hybrid" | "Diesel" | "Electric";

export interface Car {
  id: string;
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
  features: string[];
  description: string;
  coverImage: string;
  galleryImages: string[];
  spinFrames?: string[];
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
  language: LanguageCode;
  status: ReservationStatus;
  createdAt?: { seconds: number; nanoseconds: number } | string | null;
}
