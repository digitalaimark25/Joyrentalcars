import type { Car, GalleryItem } from "./types";

export const V_CLASS_360_FRAMES: string[] = [
  "/images/v-class-360/frame-02.webp", // 45° Front-Right 3/4 (Hero default)
  "/images/v-class-360/frame-03.webp", // 90° Right Side Profile
  "/images/v-class-360/frame-04.webp", // 115° Rear-Right Side
  "/images/v-class-360/frame-05.webp", // 140° Rear-Right 3/4
  "/images/v-class-360/frame-06.webp", // 165° Rear-Right Deep
  "/images/v-class-360/frame-07.webp", // 195° Rear-Left Deep
  "/images/v-class-360/frame-08.webp", // 220° Rear-Left 3/4
  "/images/v-class-360/frame-09.webp", // 245° Rear-Left Side
  "/images/v-class-360/frame-10.webp", // 270° Left Side Profile
  "/images/v-class-360/frame-11.webp", // 315° Front-Left 3/4
  "/images/v-class-360/frame-01.webp", // 0° Direct Front
];

export const SEED_CARS: Car[] = [
  {
    id: "mercedes-e-class",
    name: "Mercedes-Benz E-Class",
    brand: "Mercedes-Benz",
    category: "Luxury Sedan",
    year: 2025,
    passengers: 4,
    luggage: 3,
    transmission: "Automatic",
    fuelType: "Hybrid",
    hasAC: true,
    hasWifi: true,
    hasChauffeur: true,
    features: [
      "Nappa Leather Interior",
      "Ambient Lighting",
      "Burmester Sound",
      "VIP Airport Meet & Greet",
      "Tinted Privacy Glass",
    ],
    description:
      "Refined executive comfort engineered for Cairo business transfers, diplomatic itineraries, and seamless airport arrivals.",
    coverImage: "/images/mercedes-e-class.jpg",
    galleryImages: [
      "/images/mercedes-e-class.jpg",
      "/images/gallery-portraits.jpg",
      "/images/gallery-vip.jpg",
      "/images/gallery-events.jpg",
    ],
    model3dUrl: "",
    visible: true,
    sortOrder: 1,
  },
  {
    id: "bmw-x5",
    name: "BMW X5 M-Sport",
    brand: "BMW",
    category: "Luxury SUV",
    year: 2025,
    passengers: 5,
    luggage: 4,
    transmission: "Automatic",
    fuelType: "Petrol",
    hasAC: true,
    hasWifi: true,
    hasChauffeur: true,
    features: [
      "Panoramic Sky Lounge",
      "Adaptive Air Suspension",
      "4-Zone Climate Control",
      "Wireless Apple CarPlay",
      "Executive Chauffeur Ready",
    ],
    description:
      "Commanding presence and effortless highway poise for Cairo, North Coast, and Red Sea luxury escapes.",
    coverImage: "/images/bmw-x5.jpg",
    galleryImages: [
      "/images/bmw-x5.jpg",
      "/images/gallery-portraits.jpg",
      "/images/gallery-events.jpg",
    ],
    model3dUrl: "",
    visible: true,
    sortOrder: 2,
  },
  {
    id: "toyota-land-cruiser",
    name: "Toyota Land Cruiser 300",
    brand: "Toyota",
    category: "Luxury SUV",
    year: 2025,
    passengers: 7,
    luggage: 5,
    transmission: "Automatic",
    fuelType: "Petrol",
    hasAC: true,
    hasWifi: true,
    hasChauffeur: true,
    features: [
      "Full-Time 4WD",
      "Cool Box & Rear Climate",
      "Ventilated Leather Seats",
      "Long-Distance Comfort",
      "Desert & City Ready",
    ],
    description:
      "Egypt's icon of prestige and reliability—equally at home at five-star Giza resorts, Siwa excursions, and VIP convoys.",
    coverImage: "/images/toyota-land-cruiser.jpg",
    galleryImages: [
      "/images/toyota-land-cruiser.jpg",
      "/images/gallery-portraits.jpg",
      "/images/gallery-vip.jpg",
    ],
    model3dUrl: "",
    visible: true,
    sortOrder: 3,
  },
  {
    id: "mercedes-v-class",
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
    coverImage: "/images/v-class-360/frame-02.webp",
    galleryImages: [
      "/images/v-class-360/frame-02.webp",
      "/images/gallery-events.jpg",
      "/images/gallery-vip.jpg",
    ],
    spinFrames: V_CLASS_360_FRAMES,
    model3dUrl: "",
    visible: true,
    sortOrder: 4,
  },
  {
    id: "kia-carnival",
    name: "Kia Carnival Hi-Limousine",
    brand: "Kia",
    category: "Executive MPV",
    year: 2025,
    passengers: 7,
    luggage: 6,
    transmission: "Automatic",
    fuelType: "Petrol",
    hasAC: true,
    hasWifi: true,
    hasChauffeur: true,
    features: [
      "Reclining Captain Chairs",
      "Extended High Roof Cabin",
      "Dual Power Sliding Doors",
      "Tri-Zone Climate Control",
      "Generous Luggage Bay",
    ],
    description:
      "Spacious lounge-grade MPV ideal for families and small groups seeking relaxed inter-city transfers from Cairo to Alexandria or Ain Sokhna.",
    coverImage: "/images/kia-carnival.jpg",
    galleryImages: [
      "/images/kia-carnival.jpg",
      "/images/gallery-events.jpg",
      "/images/gallery-portraits.jpg",
    ],
    model3dUrl: "",
    visible: true,
    sortOrder: 5,
  },
  {
    id: "hyundai-staria",
    name: "Hyundai Staria Lounge VIP",
    brand: "Hyundai",
    category: "VIP Van",
    year: 2025,
    passengers: 9,
    luggage: 8,
    transmission: "Automatic",
    fuelType: "Diesel",
    hasAC: true,
    hasWifi: true,
    hasChauffeur: true,
    features: [
      "Panoramic Lounge Windows",
      "Relaxation Captain Seats",
      "64-Color Ambient Cabin",
      "360° Surround View Safety",
      "Ideal for Sightseeing Groups",
    ],
    description:
      "Futuristic panoramic luxury shuttle designed for unobstructed views of the Pyramids, Luxor temples, and Cairo's skyline.",
    coverImage: "/images/hyundai-staria.jpg",
    galleryImages: [
      "/images/hyundai-staria.jpg",
      "/images/gallery-events.jpg",
      "/images/gallery-vip.jpg",
    ],
    model3dUrl: "",
    visible: true,
    sortOrder: 6,
  },
];

export const SEED_GALLERY: GalleryItem[] = [
  {
    id: "gal-events-1",
    title: "Cairo International Summit Fleet",
    caption:
      "Coordinated executive sedans and VIP vans serving international delegates across five-star Cairo venues.",
    category: "Events",
    imageUrl: "/images/gallery-events.jpg",
    sortOrder: 1,
  },
  {
    id: "gal-vip-1",
    title: "Private Aviation Tarmac Transfer",
    caption:
      "Discreet, punctual tarmac-to-hotel VIP chauffeur reception at Cairo, Sharm El-Sheikh, and Hurghada airports.",
    category: "VIP / Celebrities",
    imageUrl: "/images/gallery-vip.jpg",
    sortOrder: 2,
  },
  {
    id: "gal-portraits-1",
    title: "Golden Hour by the Pyramids",
    caption:
      "Curated editorial portrait of our flagship executive fleet on the Giza plateau boulevard.",
    category: "Portraits",
    imageUrl: "/images/gallery-portraits.jpg",
    sortOrder: 3,
  },
  {
    id: "gal-portraits-2",
    title: "Executive Studio — E-Class",
    caption:
      "Obsidian finish, immaculate detailing, and whisper-quiet cabin prepared before every handover.",
    category: "Portraits",
    imageUrl: "/images/mercedes-e-class.jpg",
    sortOrder: 4,
  },
  {
    id: "gal-vip-2",
    title: "V-Class Executive Lounge",
    caption:
      "Private mobile boardroom trusted by visiting dignitaries, film crews, and VIP families.",
    category: "VIP / Celebrities",
    imageUrl: "/images/mercedes-v-class.jpg",
    sortOrder: 5,
  },
  {
    id: "gal-events-2",
    title: "Land Cruiser Diplomatic Convoy",
    caption:
      "Commanding 4x4 flagship presence for desert gala dinners, coastal summits, and grand openings.",
    category: "Events",
    imageUrl: "/images/toyota-land-cruiser.jpg",
    sortOrder: 6,
  },
];
