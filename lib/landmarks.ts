import type { LanguageCode } from "./types";

export type LandmarkCategory =
  | "historic"
  | "museums"
  | "entertainment"
  | "day_trips";

export type LandmarkFilter = "all" | LandmarkCategory;

export interface LandmarkCopy {
  name: string;
  shortName: string;
  region: string;
  description: string;
  bestTime: string;
  visitorTip: string;
  keyHighlight: string;
}

export type LandmarkLabelPos = "top" | "bottom" | "left" | "right";

export interface EgyptLandmark {
  id: string;
  category: LandmarkCategory;
  secondaryCategories?: LandmarkCategory[];
  lat: number;
  lng: number;
  /** Preferred directional anchor for the floating thumbnail card to prevent overlap */
  labelPosition: LandmarkLabelPos;
  /** Position on legacy canvas (kept for fallback compatibility) */
  mapX: number;
  mapY: number;
  /** Primary & curated gallery views (same-origin static assets) */
  images: { src: string; captionEn: string; captionAr: string; focal?: string }[];
  downtownDriveMin: number;
  airportDriveMin: number;
  en: LandmarkCopy;
  ar: LandmarkCopy;
}

export const EGYPT_LANDMARKS: EgyptLandmark[] = [
  {
    id: "pyramids",
    category: "historic",
    lat: 29.9792,
    lng: 31.1342,
    labelPosition: "bottom",
    mapX: 252,
    mapY: 440,
    images: [
      {
        src: "/images/landmarks/pyramids.jpg",
        captionEn: "Great Pyramids & Sphinx at Golden Hour",
        captionAr: "أهرامات الجيزة وأبو الهول وقت الغروب الذهبي",
        focal: "center",
      },
      {
        src: "/images/landmarks/pyramids.jpg",
        captionEn: "Giza Plateau Panoramic Viewpoint",
        captionAr: "إطلالة بانورامية على هضبة الجيزة",
        focal: "right center",
      },
      {
        src: "/images/landmarks/gem.jpg",
        captionEn: "Nearby: Grand Egyptian Museum Axis",
        captionAr: "بالقرب: محور المتحف المصري الكبير",
        focal: "right center",
      },
    ],
    downtownDriveMin: 35,
    airportDriveMin: 55,
    en: {
      name: "The Great Pyramids of Giza",
      shortName: "Pyramids of Giza",
      region: "Giza Plateau",
      description:
        "The last surviving Wonder of the Ancient World. Witness the colossal pyramids of Khufu, Khafre, and Menkaure alongside the enigmatic Great Sphinx rising over golden desert dunes.",
      bestTime: "08:00 AM – 10:30 AM or Sunset",
      visitorTip:
        "Ask your JOY chauffeur to drop you at the Panorama Gate and wait at the Sphinx Exit for a seamless, effortless route.",
      keyHighlight: "4,500-Year-Old Ancient Wonder & Private Panorama",
    },
    ar: {
      name: "أهرامات الجيزة وأبو الهول",
      shortName: "أهرامات الجيزة",
      region: "هضبة الجيزة",
      description:
        "آخر عجائب الدنيا السبع القديمة الباقية. استمتع بمشهد أهرامات خوفو وخفرع ومنقرع الشامخة إلى جانب تمثال أبو الهول العظيم وسط إطلالة بانورامية ساحرة على الصحراء الذهبية.",
      bestTime: "8:00 صباحاً – 10:30 صباحاً أو وقت الغروب",
      visitorTip:
        "يمكن لسائق JOY الخاص توصيلك إلى بوابة البانوراما وانتظارك عند مخرج أبو الهول لتجربة مريحة وسلسة دون عناء.",
      keyHighlight: "أعجوبة أثرية عمرها 4,500 عام وإطلالة بانورامية",
    },
  },
  {
    id: "gem",
    category: "museums",
    secondaryCategories: ["historic"],
    lat: 29.9946,
    lng: 31.1194,
    labelPosition: "top",
    mapX: 205,
    mapY: 355,
    images: [
      {
        src: "/images/landmarks/gem.jpg",
        captionEn: "Grand Egyptian Museum Illuminated Facade",
        captionAr: "الواجهة المضيئة للمتحف المصري الكبير",
        focal: "center",
      },
      {
        src: "/images/landmarks/gem.jpg",
        captionEn: "Grand Alabaster Atrium & Pyramid Horizon",
        captionAr: "البهو العظيم وإطلالة الأهرامات",
        focal: "left center",
      },
      {
        src: "/images/landmarks/pyramids.jpg",
        captionEn: "Direct Pyramids Panorama View",
        captionAr: "إطلالة مباشرة على هضبة الأهرامات",
        focal: "center",
      },
    ],
    downtownDriveMin: 35,
    airportDriveMin: 50,
    en: {
      name: "Grand Egyptian Museum (GEM)",
      shortName: "Grand Egyptian Museum",
      region: "Giza Plateau",
      description:
        "The world's largest archaeological museum dedicated to a single civilization, featuring the colossal statue of Ramses II, the Grand Staircase, and the complete Tutankhamun collection.",
      bestTime: "09:30 AM – 01:00 PM",
      visitorTip:
        "Pair your GEM morning tour with a sunset visit to the Pyramids—both lie just 5 minutes apart along the same avenue.",
      keyHighlight: "World's Largest Archaeological Museum & Grand Staircase",
    },
    ar: {
      name: "المتحف المصري الكبير (GEM)",
      shortName: "المتحف المصري الكبير",
      region: "هضبة الجيزة",
      description:
        "أكبر متحف أثري في العالم مخصص لحضارة واحدة، يضم تمثال رمسيس الثاني المهيب والدرج العظيم والمجموعة الكاملة لكنوز الملك توت عنخ آمون بتصميم معماري عالمي.",
      bestTime: "9:30 صباحاً – 1:00 ظهراً",
      visitorTip:
        "احجز جولة تجمع بين المتحف المصري الكبير صباحاً وأهرامات الجيزة عصراً، فالمسافة بينهما 5 دقائق فقط.",
      keyHighlight: "أكبر متحف أثري في العالم والدرج العظيم",
    },
  },
  {
    id: "citadel",
    category: "historic",
    lat: 30.0299,
    lng: 31.2611,
    labelPosition: "right",
    mapX: 745,
    mapY: 332,
    images: [
      {
        src: "/images/landmarks/citadel.jpg",
        captionEn: "Citadel of Saladin & Mohamed Ali Mosque at Dusk",
        captionAr: "قلعة صلاح الدين وجامع محمد علي وقت الغسق",
        focal: "center",
      },
      {
        src: "/images/landmarks/citadel.jpg",
        captionEn: "Alabaster Mosque Domes & Cairo Skyline",
        captionAr: "قباب مسجد المرمر وإطلالة سماء القاهرة",
        focal: "right top",
      },
    ],
    downtownDriveMin: 20,
    airportDriveMin: 35,
    en: {
      name: "The Citadel & Mohamed Ali Mosque",
      shortName: "Saladin Citadel",
      region: "Mokattam Hills, Historic Cairo",
      description:
        "Perched high atop Mokattam Hill since 1176, Saladin's medieval fortress crowns the Cairo skyline with the soaring Ottoman domes and twin minarets of the Alabaster Mosque.",
      bestTime: "03:00 PM – 05:00 PM (Golden Skyline)",
      visitorTip:
        "Step out onto the western terrace after visiting the mosque for sweeping panoramic views all the way to the Giza Pyramids.",
      keyHighlight: "Sweeping Cairo Skyline & Iconic Alabaster Mosque",
    },
    ar: {
      name: "قلعة صلاح الدين الأيوبي وجامع محمد علي",
      shortName: "قلعة صلاح الدين",
      region: "تلال المقطم، القاهرة التاريخية",
      description:
        "حصن تاريخي شامخ فوق هضبة المقطم منذ عام 1176م، يتوج أفق القاهرة بقباب ومآذن جامع محمد علي المصنوع من المرمر وبإطلالة ساحرة على القاهرة التاريخية.",
      bestTime: "3:00 عصراً – 5:00 مساءً (إطلالة الغروب)",
      visitorTip:
        "لا تفوت الوقوف في الشرفة الغربية بعد زيارة المسجد للاستمتاع بإطلالة بانورامية على القاهرة تصل حتى أهرامات الجيزة.",
      keyHighlight: "إطلالة بانورامية على القاهرة ومسجد المرمر الشهير",
    },
  },
  {
    id: "cairo-tower",
    category: "entertainment",
    lat: 30.0459,
    lng: 31.2243,
    labelPosition: "left",
    mapX: 542,
    mapY: 268,
    images: [
      {
        src: "/images/landmarks/cairo-tower.jpg",
        captionEn: "Cairo Tower & Shimmering Nile at Nightfall",
        captionAr: "برج القاهرة ونهر النيل المتلألئ ليلاً",
        focal: "center",
      },
      {
        src: "/images/landmarks/cairo-tower.jpg",
        captionEn: "Zamalek Island & Nile Waterfront",
        captionAr: "جزيرة الزمالك وكورنيش النيل",
        focal: "left center",
      },
    ],
    downtownDriveMin: 12,
    airportDriveMin: 35,
    en: {
      name: "Cairo Tower",
      shortName: "Cairo Tower",
      region: "Gezira Island, Zamalek",
      description:
        "Rising 187 meters above the Nile on lush Gezira Island, this sculpted lotus-lattice landmark delivers breathtaking 360-degree views of Cairo, the Nile, and the distant pyramids.",
      bestTime: "05:30 PM – 09:00 PM (Sunset & City Lights)",
      visitorTip:
        "Arrive 30 minutes before sunset to watch golden daylight fade into Cairo's glittering Nile nightscape, then dine in upscale Zamalek.",
      keyHighlight: "360° Panoramic Observation Deck Over the Nile",
    },
    ar: {
      name: "برج القاهرة",
      shortName: "برج القاهرة",
      region: "جزيرة الزمالك، وسط النيل",
      description:
        "يرتفع 187 متراً فوق نهر النيل في قلب جزيرة الزمالك بتصميم مستوحى من زهرة اللوتس، ليمنحك إطلالة بانورامية 360 درجة على القاهرة ونهر النيل وأهرامات الجيزة.",
      bestTime: "5:30 مساءً – 9:00 مساءً (الغروب وأضواء المدينة)",
      visitorTip:
        "احرص على الوصول قبل الغروب بنصف ساعة لمشاهدة تحوّل السماء إلى أضواء النيل الساحرة، ثم استمتع بعشاء فاخر في الزمالك.",
      keyHighlight: "منصة مشاهدة بانورامية 360° فوق نهر النيل",
    },
  },
  {
    id: "nmec",
    category: "museums",
    lat: 30.0085,
    lng: 31.2483,
    labelPosition: "right",
    mapX: 694,
    mapY: 446,
    images: [
      {
        src: "/images/landmarks/nmec.jpg",
        captionEn: "NMEC Reflecting Over Ain El-Sira Lake",
        captionAr: "متحف الحضارة المصرية وإطلالة بحيرة عين الصيرة",
        focal: "center",
      },
      {
        src: "/images/landmarks/nmec.jpg",
        captionEn: "Modern Architectural Pavilion at Dusk",
        captionAr: "الواجهة المعمارية الحديثة وقت الغروب",
        focal: "right center",
      },
    ],
    downtownDriveMin: 22,
    airportDriveMin: 35,
    en: {
      name: "National Museum of Egyptian Civilization (NMEC)",
      shortName: "NMEC Museum",
      region: "Al-Fustat, Old Cairo",
      description:
        "Set beside serene Ain El-Sira lake, NMEC chronicles Egypt's unbroken history from prehistory to the modern era—crowned by the extraordinary underground Royal Mummies Hall.",
      bestTime: "10:00 AM – 02:00 PM",
      visitorTip:
        "Enjoy lakeside espresso on the museum's terrace after exploring the Royal Mummies Hall, then continue 10 minutes to Coptic Cairo.",
      keyHighlight: "Home of the 22 Royal Mummies & Lakeside Architecture",
    },
    ar: {
      name: "المتحف القومي للحضارة المصرية (NMEC)",
      shortName: "متحف الحضارة المصرية",
      region: "الفسطاط، مصر القديمة",
      description:
        "يطل على بحيرة عين الصيرة الهادئة ويروي مسيرة الحضارة المصرية عبر جميع العصور، ويتصدره قاعة المومياوات الملكية الاستثنائية التي تحتضن ملوك وملكات مصر العظام.",
      bestTime: "10:00 صباحاً – 2:00 ظهراً",
      visitorTip:
        "استمتع بقهوة هادئة على شرفة البحيرة بعد زيارة قاعة المومياوات الملكية، ثم انطلق في 10 دقائق فقط إلى مجمع الأديان.",
      keyHighlight: "قاعة المومياوات الملكية وإطلالة بحيرة عين الصيرة",
    },
  },
  {
    id: "khan-khalili",
    category: "entertainment",
    secondaryCategories: ["historic"],
    lat: 30.0477,
    lng: 31.2623,
    labelPosition: "top",
    mapX: 758,
    mapY: 220,
    images: [
      {
        src: "/images/landmarks/khan-khalili.jpg",
        captionEn: "Al-Muizz Street & Lantern-Lit Bazaar",
        captionAr: "شارع المعز وخان الخليلي بأنوار الفوانيس الذهبية",
        focal: "center",
      },
      {
        src: "/images/landmarks/khan-khalili.jpg",
        captionEn: "Artisan Brasswork & Historic Mamluk Arches",
        captionAr: "الحرف اليدوية التراثية والأقواس المملوكية العريقة",
        focal: "left center",
      },
    ],
    downtownDriveMin: 18,
    airportDriveMin: 30,
    en: {
      name: "Khan El Khalili & Al-Muizz Street",
      shortName: "Khan El Khalili",
      region: "Islamic Cairo",
      description:
        "Step into Cairo's 14th-century golden bazaar and open-air museum of Fatimid and Mamluk architecture, alive with handcrafted brass lanterns, fine spices, jewelry, and legendary heritage cafés.",
      bestTime: "06:00 PM – 10:30 PM (Illuminated Evenings)",
      visitorTip:
        "Visit after dusk when Al-Muizz Street's medieval domes and brass lanterns glow in warm gold; your chauffeur will coordinate drop-off right at Bab El-Futuh.",
      keyHighlight: "14th-Century Golden Bazaar & Illuminated Mamluk Heritage",
    },
    ar: {
      name: "خان الخليلي وشارع المعز",
      shortName: "خان الخليلي والمعز",
      region: "القاهرة الإسلامية",
      description:
        "اكتشف سحر السوق التاريخي العريق منذ القرن الرابع عشر ومتحف العمارة الفاطمية والمملوكية المفتوح، بين فوانيس النحاس المضيئة والعطور الشرقية والمقاهي التراثية الأصيلة.",
      bestTime: "6:00 مساءً – 10:30 مساءً (الأمسيات المضيئة)",
      visitorTip:
        "أجمل توقيت للزيارة بعد الغروب حين تتلألأ القباب التاريخية والفوانيس النحاسية باللون الذهبي؛ سيقوم سائقك بتوصيلك مباشرة لباب الفتوح.",
      keyHighlight: "سوق تاريخي منذ القرن الـ 14 وعمارة مملوكية مضيئة",
    },
  },
  {
    id: "saqqara",
    category: "day_trips",
    secondaryCategories: ["historic"],
    lat: 29.8713,
    lng: 31.2165,
    labelPosition: "bottom",
    mapX: 432,
    mapY: 590,
    images: [
      {
        src: "/images/landmarks/saqqara.jpg",
        captionEn: "Step Pyramid of Djoser at Golden Sunset",
        captionAr: "هرم زوسر المدرج في سقارة وقت الغروب",
        focal: "center",
      },
      {
        src: "/images/landmarks/saqqara.jpg",
        captionEn: "Ancient Royal Necropolis & Palm Oasis",
        captionAr: "الجبانة الملكية القديمة وواحة النخيل",
        focal: "right center",
      },
    ],
    downtownDriveMin: 45,
    airportDriveMin: 65,
    en: {
      name: "Saqqara Step Pyramid",
      shortName: "Saqqara Pyramid",
      region: "Memphis Necropolis, South Giza",
      description:
        "Home to Pharaoh Djoser's 4,700-year-old six-tiered Step Pyramid—humanity's oldest monumental stone structure—surrounded by vibrantly painted nobles' tombs and palm-fringed desert vistas.",
      bestTime: "08:30 AM – 11:30 AM or Late Afternoon",
      visitorTip:
        "Ideal as a private chauffeur half-day excursion combined with Memphis and Dahshur's Red Pyramid for a crowd-free archaeological journey.",
      keyHighlight: "World's Oldest Colossal Stone Building (2670 BC)",
    },
    ar: {
      name: "هرم سقارة المدرج (هرم زوسر)",
      shortName: "هرم سقارة المدرج",
      region: "جبانة منف، جنوب الجيزة",
      description:
        "يحتضن هرم الملك زوسر المدرج ذي المصاطب الست وعمره 4,700 عام — أقدم بناء حجري ضخم في تاريخ البشرية — محاطاً بمقابر النبلاء المزخرفة وإطلالات واحة النخيل الساحرة.",
      bestTime: "8:30 صباحاً – 11:30 صباحاً أو قبل الغروب",
      visitorTip:
        "مثالي كرحلة يومية خاصة بسائق لتجمع بين سقارة ومنف ودهشور في جولة أثرية هادئة بعيداً عن الزحام.",
      keyHighlight: "أقدم بناء حجري ضخم في العالم (2670 ق.م)",
    },
  },
  {
    id: "coptic-cairo",
    category: "historic",
    lat: 30.0059,
    lng: 31.2305,
    labelPosition: "left",
    mapX: 575,
    mapY: 482,
    images: [
      {
        src: "/images/landmarks/coptic-cairo.jpg",
        captionEn: "The Hanging Church & Historic Courtyard",
        captionAr: "الكنيسة المعلقة وساحتها التاريخية المضيئة",
        focal: "center",
      },
      {
        src: "/images/landmarks/coptic-cairo.jpg",
        captionEn: "Babylon Fortress & Sacred Heritage Quarter",
        captionAr: "حصن بابليون ومجمع الأديان التراثي",
        focal: "left center",
      },
    ],
    downtownDriveMin: 20,
    airportDriveMin: 40,
    en: {
      name: "Coptic Cairo & Hanging Church",
      shortName: "Coptic Cairo",
      region: "Old Cairo (Babylon Fortress)",
      description:
        "A tranquil historic enclave built atop the ancient Roman Babylon Fortress, uniting the iconic 3rd-century Hanging Church, Abu Serga Crypt, Coptic Museum, and Amr Ibn Al-As Mosque.",
      bestTime: "09:00 AM – 01:00 PM",
      visitorTip:
        "Wear comfortable walking shoes for the shaded stone alleys and ask your chauffeur to link this stop seamlessly with nearby NMEC.",
      keyHighlight: "Roman Babylon Fortress, Hanging Church & Holy Sites",
    },
    ar: {
      name: "مجمع الأديان والكنيسة المعلقة",
      shortName: "مجمع الأديان",
      region: "مصر القديمة (حصن بابليون)",
      description:
        "معلم تاريخي وروحاني فريد يقع فوق أسوار حصن بابليون الروماني العريق، ويجمع بين الكنيسة المعلقة الأثرية وكنيسة أبي سرجة والمتحف القبطي وجامع عمرو بن العاص.",
      bestTime: "9:00 صباحاً – 1:00 ظهراً",
      visitorTip:
        "يُنصح بارتداء حذاء مريح للمشي في الممرات الحجرية المظللة، ويمكن دمج الزيارة بسهولة مع متحف الحضارة القريب.",
      keyHighlight: "حصن بابليون الروماني والكنيسة المعلقة والمعالم المقدسة",
    },
  },
  {
    id: "alexandria",
    category: "day_trips",
    lat: 31.2001,
    lng: 29.9187,
    labelPosition: "top",
    mapX: 245,
    mapY: 118,
    images: [
      {
        src: "/images/landmarks/alexandria.jpg",
        captionEn: "Citadel of Qaitbay & Mediterranean Corniche",
        captionAr: "قلعة قايتباي وكورنيش البحر المتوسط بالإسكندرية",
        focal: "center",
      },
      {
        src: "/images/landmarks/alexandria.jpg",
        captionEn: "Alexandria Eastern Harbor at Twilight",
        captionAr: "الميناء الشرقي بالإسكندرية وقت الغروب",
        focal: "right center",
      },
    ],
    downtownDriveMin: 150,
    airportDriveMin: 165,
    en: {
      name: "Alexandria & Citadel of Qaitbay",
      shortName: "Alexandria Coast",
      region: "Mediterranean Coast (Day Trip)",
      description:
        "Escape to Egypt's Mediterranean pearl on a chauffeured luxury day trip—discover the 15th-century Qaitbay Fortress built on the Lighthouse site, Bibliotheca Alexandrina, and seafront dining.",
      bestTime: "07:30 AM Departure from Cairo (Full Day)",
      visitorTip:
        "Book an Executive Sedan or VIP Van for the scenic 2.5-hour desert highway cruise, complete with onboard Wi-Fi and seafront drop-off.",
      keyHighlight: "Mediterranean Seafront Fortress & Bibliotheca Alexandrina",
    },
    ar: {
      name: "الإسكندرية وقلعة قايتباي",
      shortName: "الإسكندرية وقايتباي",
      region: "ساحل البحر المتوسط (رحلة يومية)",
      description:
        "استمتع برحلة يومية فاخرة إلى عروس البحر المتوسط لزيارة قلعة قايتباي التاريخية المقامة على موقع فنار الإسكندرية القديم، ومكتبة الإسكندرية العريقة، وأرقى مطاعم الكورنيش.",
      bestTime: "الانطلاق 7:30 صباحاً من القاهرة (رحلة اليوم كامل)",
      visitorTip:
        "احجز سيارة سيدان تنفيذية أو فان VIP للاستمتاع برحلة مريحة لمدة ساعتين ونصف عبر الطريق الصحراوي مع واي فاي ومكيف هواء.",
      keyHighlight: "قلعة قايتباي البحرية ومكتبة الإسكندرية وكورنيش المتوسط",
    },
  },
];

/** Haversine distance in kilometers between two GPS coordinates */
export function calculateDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/** Realistic Egyptian road drive time estimate from straight-line distance */
export function estimateDriveMinutes(distanceKm: number): number {
  const roadKm = distanceKm * 1.28;
  // Faster average speed for highway trips (> 60km), urban Cairo speed for city trips
  const avgKmh = roadKm > 60 ? 78 : 32;
  const mins = Math.round((roadKm / avgKmh) * 60);
  return Math.max(5, mins);
}

/** Map a real GPS coordinate in Greater Cairo onto the 1000x700 SVG map */
export function projectCairoGpsToMap(
  lat: number,
  lng: number
): { x: number; y: number; inCairoBounds: boolean } {
  // Greater Cairo bounding box aligned with our landmarks:
  // lat: 29.83..30.12, lng: 31.05..31.35
  const minLat = 29.83;
  const maxLat = 30.12;
  const minLng = 31.05;
  const maxLng = 31.35;

  const inCairoBounds =
    lat >= 29.65 && lat <= 31.5 && lng >= 29.6 && lng <= 31.7;

  // Handle Alexandria corridor separately
  if (lat > 30.4 && inCairoBounds) {
    return { x: 290, y: 155, inCairoBounds: true };
  }

  const normX = (lng - minLng) / (maxLng - minLng);
  const normY = 1 - (lat - minLat) / (maxLat - minLat);
  const x = Math.max(85, Math.min(915, 110 + normX * 780));
  const y = Math.max(95, Math.min(625, 130 + normY * 500));

  return { x, y, inCairoBounds };
}

export interface ExploreUiStrings {
  badge: string;
  title: string;
  subtitle: string;
  showNearMe: string;
  locating: string;
  locatedNearYou: string;
  outsideEgyptNote: string;
  locationDenied: string;
  locationUnsupported: string;
  filters: Record<LandmarkFilter, string>;
  driveAway: (mins: number) => string;
  fromDowntown: (mins: number) => string;
  fromAirport: (mins: number) => string;
  privateChauffeurNote: string;
  bestTimeLabel: string;
  keyHighlightLabel: string;
  visitorTipLabel: string;
  bookRideCta: string;
  dragZoomHint: string;
  resetMap: string;
  landmarksCount: (count: number) => string;
  youAreHere: string;
  nileLabel: string;
  gizaLabel: string;
  cairoLabel: string;
  alexCorridorLabel: string;
  saqqaraLabel: string;
}

export const EXPLORE_UI: Record<LanguageCode, ExploreUiStrings> = {
  en: {
    badge: "LUXURY TRAVEL DISCOVERY",
    title: "Explore Egypt",
    subtitle:
      "Discover Cairo's timeless wonders & coastal escapes — tap any golden beacon to preview and book a private chauffeured ride.",
    showNearMe: "Show Near Me",
    locating: "Locating...",
    locatedNearYou: "Live GPS Active",
    outsideEgyptNote:
      "You're browsing outside Egypt — showing drive times from Downtown Cairo.",
    locationDenied:
      "Location permission was declined. Showing drive times from Downtown Cairo.",
    locationUnsupported: "Geolocation is not supported by your browser.",
    filters: {
      all: "All",
      historic: "Historic",
      museums: "Museums",
      entertainment: "Entertainment",
      day_trips: "Day Trips",
    },
    driveAway: (mins) =>
      mins >= 60
        ? `~${Math.floor(mins / 60)}h ${mins % 60 ? `${mins % 60}m ` : ""}drive`
        : `${mins} min drive`,
    fromDowntown: (mins) =>
      mins >= 60
        ? `~${Math.floor(mins / 60)}h ${mins % 60 ? `${mins % 60}m ` : ""}from Downtown Cairo`
        : `~${mins} min from Downtown Cairo`,
    fromAirport: (mins) =>
      mins >= 60
        ? `~${Math.floor(mins / 60)}h ${mins % 60 ? `${mins % 60}m ` : ""}from Cairo Airport`
        : `~${mins} min from Cairo Airport`,
    privateChauffeurNote: "Private Chauffeur Service",
    bestTimeLabel: "Best Time to Visit",
    keyHighlightLabel: "Signature Highlight",
    visitorTipLabel: "JOY Concierge Tip",
    bookRideCta: "Book Private Ride Here",
    dragZoomHint: "Drag to pan • Pinch or scroll to zoom • Tap a golden pin",
    resetMap: "Reset View",
    landmarksCount: (n) => `${n} Destinations`,
    youAreHere: "Your Location",
    nileLabel: "NILE RIVER",
    gizaLabel: "GIZA PLATEAU",
    cairoLabel: "HISTORIC CAIRO",
    alexCorridorLabel: "ALEXANDRIA COAST",
    saqqaraLabel: "SAQQARA NECROPOLIS",
  },
  ar: {
    badge: "خريطة السياحة الفاخرة",
    title: "استكشف مصر",
    subtitle:
      "تعرّف على أبرز المعالم التاريخية والوجهات الساحرة في مصر — اضغط على أي معلم ذهبي للمعاينة وحجز سيارة خاصة بسائق.",
    showNearMe: "تحديد موقعي",
    locating: "جاري تحديد الموقع...",
    locatedNearYou: "موقعك المباشر مفعّل",
    outsideEgyptNote:
      "أنت تتصفح من خارج مصر — يتم عرض أوقات القيادة من وسط القاهرة.",
    locationDenied:
      "لم يتم السماح بالوصول للموقع. يتم عرض أوقات القيادة من وسط القاهرة.",
    locationUnsupported: "متصفحك لا يدعم خاصية تحديد الموقع الجغرافي.",
    filters: {
      all: "الكل",
      historic: "تاريخي وأثري",
      museums: "ثقافي ومتاحف",
      entertainment: "ترفيهي وتسوق",
      day_trips: "رحلات يومية",
    },
    driveAway: (mins) =>
      mins >= 60
        ? `تبعد ${Math.floor(mins / 60)} ساعة${mins % 60 ? ` و${mins % 60} د` : ""}`
        : `تبعد ${mins} دقيقة`,
    fromDowntown: (mins) =>
      mins >= 60
        ? `حوالي ${Math.floor(mins / 60)} ساعة${mins % 60 ? ` و${mins % 60} دقيقة` : ""} من وسط البلد`
        : `حوالي ${mins} دقيقة من وسط البلد`,
    fromAirport: (mins) =>
      mins >= 60
        ? `حوالي ${Math.floor(mins / 60)} ساعة${mins % 60 ? ` و${mins % 60} دقيقة` : ""} من مطار القاهرة`
        : `حوالي ${mins} دقيقة من مطار القاهرة`,
    privateChauffeurNote: "خدمة سائق خاص",
    bestTimeLabel: "أفضل وقت للزيارة",
    keyHighlightLabel: "أبرز ما يميز المعلم",
    visitorTipLabel: "نصيحة فريق JOY",
    bookRideCta: "احجز سيارة خاصة إلى هذا المعلم",
    dragZoomHint: "اسحب للتحريك • قرّب للتكبير • اضغط على أي معلم ذهبي",
    resetMap: "إعادة العرض",
    landmarksCount: (n) => `${n} معالم مختارة`,
    youAreHere: "موقعك الحالي",
    nileLabel: "نهر النيل",
    gizaLabel: "هضبة الجيزة",
    cairoLabel: "القاهرة التاريخية",
    alexCorridorLabel: "ساحل الإسكندرية",
    saqqaraLabel: "جبانة سقارة",
  },
  fr: {
    badge: "DÉCOUVERTE DE LUXE",
    title: "Explorer l'Égypte",
    subtitle:
      "Explorez les merveilles du Caire et de la côte — cliquez sur un repère doré pour réserver un chauffeur privé.",
    showNearMe: "Autour de moi",
    locating: "Localisation...",
    locatedNearYou: "GPS Actif",
    outsideEgyptNote:
      "Navigation hors d'Égypte — temps de trajet depuis le centre du Caire.",
    locationDenied:
      "Accès à la position refusé. Temps affichés depuis le centre du Caire.",
    locationUnsupported: "La géolocalisation n'est pas prise en charge.",
    filters: {
      all: "Tous",
      historic: "Historique",
      museums: "Musées",
      entertainment: "Loisirs",
      day_trips: "Excursions",
    },
    driveAway: (mins) =>
      mins >= 60 ? `~${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins} min`,
    fromDowntown: (mins) =>
      mins >= 60
        ? `~${Math.floor(mins / 60)}h ${mins % 60}m du centre-ville`
        : `~${mins} min du centre-ville`,
    fromAirport: (mins) =>
      mins >= 60
        ? `~${Math.floor(mins / 60)}h ${mins % 60}m de l'aéroport`
        : `~${mins} min de l'aéroport`,
    privateChauffeurNote: "Service Chauffeur Privé",
    bestTimeLabel: "Meilleur Moment",
    keyHighlightLabel: "Point Fort",
    visitorTipLabel: "Conseil Conciergerie JOY",
    bookRideCta: "Réserver un Trajet Privé Ici",
    dragZoomHint: "Glissez pour déplacer • Zoomez • Cliquez sur un repère",
    resetMap: "Réinitialiser",
    landmarksCount: (n) => `${n} Destinations`,
    youAreHere: "Votre Position",
    nileLabel: "LE NIL",
    gizaLabel: "PLATEAU DE GIZEH",
    cairoLabel: "LE CAIRE HISTORIQUE",
    alexCorridorLabel: "CÔTE D'ALEXANDRIE",
    saqqaraLabel: "SAQQARAH",
  },
  de: {
    badge: "LUXUS-REISEENTDECKUNG",
    title: "Ägypten Entdecken",
    subtitle:
      "Entdecken Sie Kairos zeitlose Wunder — tippen Sie auf einen goldenen Pin für eine private Chauffeurfahrt.",
    showNearMe: "In meiner Nähe",
    locating: "Standortsuche...",
    locatedNearYou: "Live-GPS Aktiv",
    outsideEgyptNote:
      "Außerhalb Ägyptens — Fahrzeiten ab Kairo Stadtzentrum.",
    locationDenied:
      "Standortzugriff abgelehnt. Fahrzeiten ab Kairo Stadtzentrum.",
    locationUnsupported: "Geolokalisierung wird nicht unterstützt.",
    filters: {
      all: "Alle",
      historic: "Historisch",
      museums: "Museen",
      entertainment: "Unterhaltung",
      day_trips: "Tagesausflüge",
    },
    driveAway: (mins) =>
      mins >= 60 ? `~${Math.floor(mins / 60)} Std. ${mins % 60} Min.` : `${mins} Min. Fahrt`,
    fromDowntown: (mins) =>
      mins >= 60
        ? `~${Math.floor(mins / 60)} Std. ${mins % 60} Min. ab Zentrum`
        : `~${mins} Min. ab Zentrum`,
    fromAirport: (mins) =>
      mins >= 60
        ? `~${Math.floor(mins / 60)} Std. ${mins % 60} Min. ab Flughafen`
        : `~${mins} Min. ab Flughafen`,
    privateChauffeurNote: "Privater Chauffeurservice",
    bestTimeLabel: "Beste Besuchszeit",
    keyHighlightLabel: "Besonderes Highlight",
    visitorTipLabel: "JOY Concierge-Tipp",
    bookRideCta: "Private Fahrt Hierher Buchen",
    dragZoomHint: "Ziehen zum Verschieben • Zoomen • Goldenen Pin tippen",
    resetMap: "Zurücksetzen",
    landmarksCount: (n) => `${n} Reiseziele`,
    youAreHere: "Ihr Standort",
    nileLabel: "NIL",
    gizaLabel: "GIZEH-PLATEAU",
    cairoLabel: "ALT-KAIRO",
    alexCorridorLabel: "ALEXANDRIA-KÜSTE",
    saqqaraLabel: "SAKKARA",
  },
  it: {
    badge: "ESPLORAZIONE DI LUSSO",
    title: "Esplora l'Egitto",
    subtitle:
      "Scopri le meraviglie del Cairo e della costa — tocca un segnaposto dorato per prenotare un'auto con autista.",
    showNearMe: "Vicino a me",
    locating: "Localizzazione...",
    locatedNearYou: "GPS Attivo",
    outsideEgyptNote:
      "Navigazione fuori dall'Egitto — tempi di guida dal centro del Cairo.",
    locationDenied:
      "Posizione negata. Tempi di guida dal centro del Cairo.",
    locationUnsupported: "Geolocalizzazione non supportata dal browser.",
    filters: {
      all: "Tutti",
      historic: "Storici",
      museums: "Musei",
      entertainment: "Intrattenimento",
      day_trips: "Gite di un Giorno",
    },
    driveAway: (mins) =>
      mins >= 60 ? `~${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins} min in auto`,
    fromDowntown: (mins) =>
      mins >= 60
        ? `~${Math.floor(mins / 60)}h ${mins % 60}m dal centro`
        : `~${mins} min dal centro`,
    fromAirport: (mins) =>
      mins >= 60
        ? `~${Math.floor(mins / 60)}h ${mins % 60}m dall'aeroporto`
        : `~${mins} min dall'aeroporto`,
    privateChauffeurNote: "Servizio Autista Privato",
    bestTimeLabel: "Momento Migliore",
    keyHighlightLabel: "Attrazione Principale",
    visitorTipLabel: "Consiglio Concierge JOY",
    bookRideCta: "Prenota Auto Privata Qui",
    dragZoomHint: "Trascina per spostare • Pizzica per zoom • Tocca un pin",
    resetMap: "Ripristina",
    landmarksCount: (n) => `${n} Destinazioni`,
    youAreHere: "La Tua Posizione",
    nileLabel: "FIUME NILO",
    gizaLabel: "ALTOPIANO DI GIZA",
    cairoLabel: "IL CAIRO STORICO",
    alexCorridorLabel: "COSTA DI ALESSANDRIA",
    saqqaraLabel: "SAQQARA",
  },
  ru: {
    badge: "ПРЕМИАЛЬНЫЙ ГИД",
    title: "Исследовать Египет",
    subtitle:
      "Откройте чудеса Каира и побережья — нажмите на золотую метку, чтобы забронировать авто с водителем.",
    showNearMe: "Рядом со мной",
    locating: "Определение...",
    locatedNearYou: "GPS Активен",
    outsideEgyptNote:
      "Вы вне Египта — показано время в пути от центра Каира.",
    locationDenied:
      "Доступ к геолокации отклонен. Показано время от центра Каира.",
    locationUnsupported: "Геолокация не поддерживается вашим браузером.",
    filters: {
      all: "Все",
      historic: "История",
      museums: "Музеи",
      entertainment: "Досуг",
      day_trips: "Экскурсии",
    },
    driveAway: (mins) =>
      mins >= 60 ? `~${Math.floor(mins / 60)} ч ${mins % 60} мин` : `${mins} мин на авто`,
    fromDowntown: (mins) =>
      mins >= 60
        ? `~${Math.floor(mins / 60)} ч ${mins % 60} мин от центра`
        : `~${mins} мин от центра`,
    fromAirport: (mins) =>
      mins >= 60
        ? `~${Math.floor(mins / 60)} ч ${mins % 60} мин от аэропорта`
        : `~${mins} мин от аэропорта`,
    privateChauffeurNote: "Услуга Личного Водителя",
    bestTimeLabel: "Лучшее Время",
    keyHighlightLabel: "Главное Достоинство",
    visitorTipLabel: "Совет Консьержа JOY",
    bookRideCta: "Забронировать Поездку Сюда",
    dragZoomHint: "Перетаскивайте карту • Масштабируйте • Выберите метку",
    resetMap: "Сбросить Вид",
    landmarksCount: (n) => `${n} Локаций`,
    youAreHere: "Вы Здесь",
    nileLabel: "РЕКА НИЛ",
    gizaLabel: "ПЛАТО ГИЗА",
    cairoLabel: "ИСТОРИЧЕСКИЙ КАИР",
    alexCorridorLabel: "АЛЕКСАНДРИЯ",
    saqqaraLabel: "САККАРА",
  },
};

export function getLandmarkCopy(
  landmark: EgyptLandmark,
  lang: LanguageCode
): LandmarkCopy {
  return lang === "ar" ? landmark.ar : landmark.en;
}
