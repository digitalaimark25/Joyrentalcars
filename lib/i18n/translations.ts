import type { LanguageCode } from "@/lib/types";

export interface TranslationDictionary {
  meta: {
    langName: string;
    nativeName: string;
    dir: "ltr" | "rtl";
  };
  nav: {
    overview: string;
    catalogue: string;
    explore: string;
    language: string;
  };
  hero: {
    tagline: string;
    headline: string;
    overviewCopy: string;
    ctaCatalogue: string;
    ctaGallery: string;
    statFleet: string;
    statService: string;
    statCoverage: string;
  };
  about: {
    sectionLabel: string;
    title: string;
    subtitle: string;
    pillars: {
      airport: { title: string; desc: string };
      sightseeing: { title: string; desc: string };
      business: { title: string; desc: string };
      vip: { title: string; desc: string };
    };
  };
  gallery: {
    sectionLabel: string;
    title: string;
    subtitle: string;
    filterAll: string;
    filterEvents: string;
    filterVip: string;
    filterPortraits: string;
    empty: string;
  };
  catalogue: {
    sectionLabel: string;
    title: string;
    subtitle: string;
    filterAll: string;
    inspectVehicle: string;
    passengersUnit: string;
    luggageUnit: string;
    chauffeurAvailable: string;
    empty: string;
    tabTourismEvents: string;
    tabAdvertising: string;
    advertisingBanner: string;
    emptyCategoryTitle: string;
    emptyCategorySubtitle: string;
    whatsappInquiryCta: string;
    whatsappTourismGreeting: string;
    whatsappAdvertisingGreeting: string;
  };
  vehicleDetail: {
    close: string;
    dragToRotate3D: string;
    dragToSpin360: string;
    autoSpin: string;
    specsTitle: string;
    vehicleGallery: string;
    passengers: string;
    luggage: string;
    transmission: string;
    fuelType: string;
    airConditioning: string;
    wifi: string;
    chauffeur: string;
    available: string;
    included: string;
    unavailable: string;
    featuresTitle: string;
    reserveCta: string;
    automatic: string;
    manual: string;
    petrol: string;
    hybrid: string;
    diesel: string;
    electric: string;
  };
  reservation: {
    title: string;
    subtitle: string;
    selectedVehicle: string;
    bookingPurposeLabel: string;
    purposeWeddingTitle: string;
    purposeWeddingSubtitle: string;
    purposeTourismTitle: string;
    purposeTourismSubtitle: string;
    purposeAdvertisingTitle: string;
    purposeAdvertisingSubtitle: string;
    campaignSectionTitle: string;
    brandOrEventLabel: string;
    brandOrEventPlaceholder: string;
    wrappingServiceTitle: string;
    wrappingServiceSubtitle: string;
    wrappingFullTitle: string;
    wrappingFullSubtitle: string;
    wrappingUnwrappedTitle: string;
    wrappingUnwrappedSubtitle: string;
    campaignDetailsLabel: string;
    campaignDetailsPlaceholder: string;
    serviceTypeLabel: string;
    serviceTransferTitle: string;
    serviceTransferSubtitle: string;
    serviceFullDayTitle: string;
    serviceFullDaySubtitle: string;
    bookingSummaryLabel: string;
    fullName: string;
    fullNamePlaceholder: string;
    phone: string;
    phonePlaceholder: string;
    email: string;
    emailPlaceholder: string;
    dateRange: string;
    pickupDate: string;
    returnDate: string;
    selectPickupDate: string;
    selectReturnDate: string;
    pickupLocation: string;
    pickupLocationPlaceholder: string;
    destination: string;
    destinationPlaceholder: string;
    submitButton: string;
    submitting: string;
    requiredError: string;
    invalidEmailError: string;
    invalidDateError: string;
    submitError: string;
    successTitle: string;
    successMessage: string;
    successRefLabel: string;
    doneButton: string;
    weekdays: [string, string, string, string, string, string, string];
    months: [
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
    ];
  };
  footer: {
    tagline: string;
    locations: string;
    rights: string;
  };
}

export const LANGUAGES: { code: LanguageCode; label: string }[] = [
  { code: "en", label: "English" },
  { code: "ar", label: "العربية" },
  { code: "fr", label: "Français" },
  { code: "de", label: "Deutsch" },
  { code: "it", label: "Italiano" },
  { code: "ru", label: "Русский" },
];

export const TRANSLATIONS: Record<LanguageCode, TranslationDictionary> = {
  en: {
    meta: { langName: "English", nativeName: "English", dir: "ltr" },
    nav: {
      overview: "Overview",
      catalogue: "Catalogue",
      explore: "Explore Egypt",
      language: "Language",
    },
    hero: {
      tagline: "YOUR JOURNEY. OUR CARS",
      headline: "Luxury Car Rental & VIP Chauffeur Across Egypt",
      overviewCopy:
        "Experience the joy of driving with our wide range of reliable cars. Whether it's for business, travel, or adventure, we make every trip smooth and hassle-free.",
      ctaCatalogue: "Explore the Fleet",
      ctaGallery: "View Gallery",
      statFleet: "Immaculate Fleet",
      statService: "24/7 Concierge",
      statCoverage: "All Over Egypt",
    },
    about: {
      sectionLabel: "TAILORED MOBILITY IN EGYPT",
      title: "Designed for Discerning Travelers & Partners",
      subtitle:
        "From private tarmac arrivals in Cairo to Red Sea coastal retreats, JOY Car Rental delivers punctual, discreet, and impeccably maintained vehicles.",
      pillars: {
        airport: {
          title: "Airport Transfers",
          desc: "Seamless meet-and-greet service at Cairo, Sphinx, Sharm El-Sheikh, Hurghada, and Alexandria airports.",
        },
        sightseeing: {
          title: "Private Sightseeing",
          desc: "Explore the Pyramids of Giza, Luxor, Alexandria, and the North Coast at your own unhurried pace.",
        },
        business: {
          title: "Executive Business",
          desc: "Punctual, quiet mobile offices for corporate roadshows, embassies, and international conferences.",
        },
        vip: {
          title: "VIP & Chauffeur Outings",
          desc: "Multilingual professional chauffeurs trained in hospitality, discretion, and VIP protocol.",
        },
      },
    },
    gallery: {
      sectionLabel: "CURATED SHOWCASE",
      title: "Moments on the Road",
      subtitle:
        "A glimpse into our fleet serving international conferences, VIP arrivals, and iconic Egyptian landscapes.",
      filterAll: "All",
      filterEvents: "Events & Conferences",
      filterVip: "VIP & Celebrity Transport",
      filterPortraits: "Fleet Portraits",
      empty: "No gallery items in this category yet.",
    },
    catalogue: {
      sectionLabel: "THE COLLECTION",
      title: "Our Curated Fleet",
      subtitle:
        "Select any vehicle to inspect in interactive 360° view, review full specifications, and request a tailored reservation.",
      filterAll: "All Vehicles",
      inspectVehicle: "Inspect Vehicle",
      passengersUnit: "Seats",
      luggageUnit: "Bags",
      chauffeurAvailable: "Chauffeur Optional",
      empty: "No vehicles found in this category.",
      tabTourismEvents: "Tourism & Events",
      tabAdvertising: "Advertising & Campaigns",
      advertisingBanner:
        "Dedicated vehicles for brand activations, roadshows, and event sponsorships",
      emptyCategoryTitle: "No vehicles listed in this category yet",
      emptyCategorySubtitle:
        "Contact our concierge directly on WhatsApp and we will arrange the ideal vehicle for your campaign or event.",
      whatsappInquiryCta: "Inquire via WhatsApp",
      whatsappTourismGreeting:
        "Hello, I would like to inquire about renting a vehicle for Tourism & Events.",
      whatsappAdvertisingGreeting:
        "Hello, I would like to inquire about vehicles for Advertising & Campaigns.",
    },
    vehicleDetail: {
      close: "Close",
      dragToRotate3D: "Drag to rotate 3D model • Pinch or scroll to zoom",
      dragToSpin360: "Swipe or drag left/right to rotate 360°",
      autoSpin: "Auto-Spin",
      specsTitle: "Vehicle Specifications",
      vehicleGallery: "Vehicle Gallery",
      passengers: "Passengers",
      luggage: "Luggage",
      transmission: "Transmission",
      fuelType: "Fuel Type",
      airConditioning: "Climate Control",
      wifi: "Onboard Wi-Fi",
      chauffeur: "VIP Chauffeur",
      available: "Available",
      included: "Included",
      unavailable: "On Request",
      featuresTitle: "Highlights & Amenities",
      reserveCta: "Reserve This Car",
      automatic: "Automatic",
      manual: "Manual",
      petrol: "Petrol",
      hybrid: "Hybrid",
      diesel: "Diesel",
      electric: "Electric",
    },
    reservation: {
      title: "Reserve Your Vehicle",
      subtitle:
        "Share your itinerary and our concierge team will contact you promptly to confirm availability.",
      selectedVehicle: "Selected Vehicle",
      bookingPurposeLabel: "Booking Purpose",
      purposeWeddingTitle: "Wedding",
      purposeWeddingSubtitle: "Weddings & Special Events",
      purposeTourismTitle: "Tourism",
      purposeTourismSubtitle: "Tours & Sightseeing",
      purposeAdvertisingTitle: "Advertising",
      purposeAdvertisingSubtitle: "Brand Campaigns & Activations",
      campaignSectionTitle: "Campaign & Activation Details",
      brandOrEventLabel: "Brand or Event Name",
      brandOrEventPlaceholder: "e.g., Red Bull, promotional launch, brand event...",
      wrappingServiceTitle: "Design & Wrapping Service",
      wrappingServiceSubtitle:
        "Do you need us to design & wrap the vehicle, or take it unwrapped?",
      wrappingFullTitle: "Full Design & Wrapping Service",
      wrappingFullSubtitle:
        "We handle design, print, and full wrap application for your brand",
      wrappingUnwrappedTitle: "Unwrapped (Self-Handle)",
      wrappingUnwrappedSubtitle:
        "Take the vehicle stock and manage wrapping externally",
      campaignDetailsLabel: "Additional Campaign Details",
      campaignDetailsPlaceholder:
        "Any extra details about the event, targeted cities, or wrapping vision...",
      serviceTypeLabel: "Service Type",
      serviceTransferTitle: "Single Transfer",
      serviceTransferSubtitle: "Point-to-point drop-off",
      serviceFullDayTitle: "Full Day",
      serviceFullDaySubtitle: "Car stays with you all day",
      bookingSummaryLabel: "Selected Plan",
      fullName: "Full Name",
      fullNamePlaceholder: "e.g. Alexander Weber",
      phone: "Phone / WhatsApp Number",
      phonePlaceholder: "100 123 4567",
      email: "Email Address",
      emailPlaceholder: "name@example.com",
      dateRange: "Rental Dates",
      pickupDate: "Pick-up Date",
      returnDate: "Return Date",
      selectPickupDate: "Select pick-up date",
      selectReturnDate: "Select return date",
      pickupLocation: "Pick-up / Current Location",
      pickupLocationPlaceholder: "Hotel name, Cairo Airport Terminal, or address",
      destination: "Destination / Trip Plan",
      destinationPlaceholder: "e.g. Giza Pyramids tour, North Coast, daily business meetings",
      submitButton: "Send Reservation Inquiry",
      submitting: "Sending Inquiry...",
      requiredError: "Please fill in all required fields.",
      invalidEmailError: "Please enter a valid email address.",
      invalidDateError: "Please select both pick-up and return dates.",
      submitError: "Could not submit your inquiry. Please try again.",
      successTitle: "Inquiry Received",
      successMessage:
        "Thank you for choosing JOY Car Rental. Our owner and concierge team have been notified and will contact you shortly via WhatsApp or phone.",
      successRefLabel: "Selected Vehicle",
      doneButton: "Back to Fleet",
      weekdays: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
      months: [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
      ],
    },
    footer: {
      tagline: "YOUR JOURNEY. OUR CARS",
      locations: "Cairo • Giza • Alexandria • North Coast • Sharm El-Sheikh • Hurghada",
      rights: "All rights reserved.",
    },
  },

  ar: {
    meta: { langName: "Arabic", nativeName: "العربية", dir: "rtl" },
    nav: {
      overview: "نظرة عامة",
      catalogue: "المعرض",
      explore: "استكشف مصر",
      language: "اللغة",
    },
    hero: {
      tagline: "رحلتك. سياراتنا",
      headline: "تأجير السيارات الفاخرة وخدمة السائق الخاص في مصر",
      overviewCopy:
        "استمتع بمتعة القيادة مع مجموعتنا الواسعة من السيارات الموثوقة. سواء كانت رحلتك للعمل أو السفر أو المغامرة، نجعل كل مشوار سلساً ومريحاً بلا عناء.",
      ctaCatalogue: "استعرض المعرض",
      ctaGallery: "معرض الصور",
      statFleet: "معرض سيارات فاخر",
      statService: "خدمة على مدار الساعة",
      statCoverage: "جميع أنحاء مصر",
    },
    about: {
      sectionLabel: "تنقل فاخر مصمم خصيصاً لك",
      title: "الاختيار الأول للمسافرين وشركاء السياحة",
      subtitle:
        "من الاستقبال الخاص في مطار القاهرة إلى رحلات الساحل الشمالي والبحر الأحمر، توفر جوي لتأجير السيارات خدمة دقيقة وراقية بأعلى معايير الفخامة.",
      pillars: {
        airport: {
          title: "توصيل المطارات",
          desc: "استقبال وتوصيل فوري ومريح من مطار القاهرة وسفنكس وشرم الشيخ والغردقة والإسكندرية.",
        },
        sightseeing: {
          title: "الجولات السياحية الخاصة",
          desc: "استكشف أهرامات الجيزة والأقصر والإسكندرية والساحل الشمالي بكل راحة وخصوصية.",
        },
        business: {
          title: "رحلات رجال الأعمال",
          desc: "تنقلات تنفيذية هادئة ودقيقة لاجتماعات الشركات والوفود الدبلوماسية والمؤتمرات الدولية.",
        },
        vip: {
          title: "خدمة كبار الشخصيات والسائق الخاص",
          desc: "سائقون محترفون متعددو اللغات مدربون على أعلى مستويات الضيافة والخصوصية.",
        },
      },
    },
    gallery: {
      sectionLabel: "معرض جوي الحصري",
      title: "لحظات من الفخامة على الطريق",
      subtitle:
        "لمحة من معرضنا في خدمة المؤتمرات الدولية وكبار الشخصيات وأجمل الوجهات المصرية.",
      filterAll: "الكل",
      filterEvents: "المؤتمرات والفعاليات",
      filterVip: "نقل كبار الشخصيات والمشاهير",
      filterPortraits: "لقطات المعرض",
      empty: "لا توجد صور في هذا القسم حالياً.",
    },
    catalogue: {
      sectionLabel: "مجموعة السيارات",
      title: "معرضنا المختار",
      subtitle:
        "اضغط على أي سيارة لاستعراضها بزاوية 360 درجة والاطلاع على المواصفات الكاملة وطلب الحجز.",
      filterAll: "جميع السيارات",
      inspectVehicle: "عرض التفاصيل",
      passengersUnit: "ركاب",
      luggageUnit: "حقائب",
      chauffeurAvailable: "سائق خاص متاح",
      empty: "لا توجد سيارات في هذه الفئة حالياً.",
      tabTourismEvents: "السياحة والمناسبات",
      tabAdvertising: "الدعاية والإعلان",
      advertisingBanner:
        "سيارات مخصصة للحملات الدعائية، الفعاليات، وتنشيط العلامات التجارية",
      emptyCategoryTitle: "لا توجد سيارات مضافة في هذا القسم حالياً",
      emptyCategorySubtitle:
        "تواصل مع فريقنا مباشرة عبر واتساب وسنوفر لك السيارات المناسبة لحملتك أو مناسبتك.",
      whatsappInquiryCta: "استفسر عبر واتساب",
      whatsappTourismGreeting:
        "مرحباً، أود الاستفسار عن حجز سيارة للسياحة والمناسبات.",
      whatsappAdvertisingGreeting:
        "مرحباً، أود الاستفسار عن سيارات الدعاية والإعلان والحملات الترويجية.",
    },
    vehicleDetail: {
      close: "إغلاق",
      dragToRotate3D: "اسحب لتدوير النموذج ثلاثي الأبعاد • قرّب للتكبير",
      dragToSpin360: "اسحب يميناً أو يساراً لتدوير السيارة 360 درجة",
      autoSpin: "تدوير تلقائي",
      specsTitle: "مواصفات السيارة",
      vehicleGallery: "معرض صور السيارة",
      passengers: "عدد الركاب",
      luggage: "سعة الحقائب",
      transmission: "ناقل الحركة",
      fuelType: "نوع الوقود",
      airConditioning: "تكييف هواء",
      wifi: "واي فاي داخل السيارة",
      chauffeur: "سائق خاص VIP",
      available: "متاح",
      included: "متوفر",
      unavailable: "حسب الطلب",
      featuresTitle: "المميزات والتجهيزات",
      reserveCta: "احجز هذه السيارة",
      automatic: "أوتوماتيك",
      manual: "يدوي",
      petrol: "بنزين",
      hybrid: "هايبرد",
      diesel: "ديزل",
      electric: "كهرباء",
    },
    reservation: {
      title: "طلب حجز السيارة",
      subtitle:
        "أدخل تفاصيل رحلتك وسيتواصل معك فريقنا فوراً لتأكيد الحجز وترتيب كافة التفاصيل.",
      selectedVehicle: "السيارة المختارة",
      bookingPurposeLabel: "الغرض من الحجز",
      purposeWeddingTitle: "زفاف",
      purposeWeddingSubtitle: "مناسبات وحفلات الزفاف",
      purposeTourismTitle: "سياحي",
      purposeTourismSubtitle: "جولات ورحلات سياحية",
      purposeAdvertisingTitle: "دعاية وإعلان",
      purposeAdvertisingSubtitle: "حملات ترويجية وتنشيط علامات تجارية",
      campaignSectionTitle: "تفاصيل الحملة الدعائية",
      brandOrEventLabel: "اسم العلامة التجارية أو الفعالية",
      brandOrEventPlaceholder: "مثال: ريد بل، حملة ترويجية، إيفنت افتتاح...",
      wrappingServiceTitle: "خدمة التصميم والتغليف",
      wrappingServiceSubtitle:
        "هل تحتاج إلى تصميم وتغليف السيارة، أم ستستلمها بدون تغليف؟",
      wrappingFullTitle: "خدمة التصميم والتغليف الشاملة",
      wrappingFullSubtitle:
        "سنقوم بتصميم وطباعة وتركيب التغليف بالكامل لعلامتك التجارية",
      wrappingUnwrappedTitle: "استلام بدون تغليف",
      wrappingUnwrappedSubtitle:
        "ستقوم بتغليف السيارة بنفسك / في مكان خارجي",
      campaignDetailsLabel: "تفاصيل أو متطلبات إضافية للحملة",
      campaignDetailsPlaceholder:
        "أي تفاصيل إضافية عن الفعالية، المدن المستهدفة، أو فكرة التغليف...",
      serviceTypeLabel: "نوع الخدمة والمدة",
      serviceTransferTitle: "توصيلة فقط",
      serviceTransferSubtitle: "توصيلة من نقطة إلى أخرى",
      serviceFullDayTitle: "اليوم كامل",
      serviceFullDaySubtitle: "السيارة والسائق معك طوال اليوم",
      bookingSummaryLabel: "ملخص الاختيار",
      fullName: "الاسم الكامل",
      fullNamePlaceholder: "مثال: أحمد المنصور",
      phone: "رقم الهاتف / واتساب",
      phonePlaceholder: "100 123 4567",
      email: "البريد الإلكتروني",
      emailPlaceholder: "name@example.com",
      dateRange: "تواريخ الإيجار",
      pickupDate: "تاريخ الاستلام",
      returnDate: "تاريخ الإرجاع",
      selectPickupDate: "اختر تاريخ الاستلام",
      selectReturnDate: "اختر تاريخ الإرجاع",
      pickupLocation: "موقع الاستلام / الموقع الحالي",
      pickupLocationPlaceholder: "اسم الفندق، صالة مطار القاهرة، أو العنوان",
      destination: "الوجهة / خطة الرحلة",
      destinationPlaceholder: "مثال: جولة الأهرامات، الساحل الشمالي، اجتماعات عمل",
      submitButton: "إرسال طلب الحجز",
      submitting: "جارٍ إرسال الطلب...",
      requiredError: "يرجى ملء جميع الحقول المطلوبة.",
      invalidEmailError: "يرجى إدخال بريد إلكتروني صحيح.",
      invalidDateError: "يرجى اختيار تاريخ الاستلام وتاريخ الإرجاع.",
      submitError: "تعذر إرسال الطلب. يرجى المحاولة مرة أخرى.",
      successTitle: "تم استلام طلبك بنجاح",
      successMessage:
        "شكراً لاختيارك JOY Car Rental. تم إبلاغ الإدارة بطلبك وسنتواصل معك في أقرب وقت عبر واتساب أو الهاتف.",
      successRefLabel: "السيارة المختارة",
      doneButton: "العودة للمعرض",
      weekdays: ["أح", "إث", "ثل", "أر", "خم", "جم", "سب"],
      months: [
        "يناير",
        "فبراير",
        "مارس",
        "أبريل",
        "مايو",
        "يونيو",
        "يوليو",
        "أغسطس",
        "سبتمبر",
        "أكتوبر",
        "نوفمبر",
        "ديسمبر",
      ],
    },
    footer: {
      tagline: "رحلتك. سياراتنا",
      locations: "القاهرة • الجيزة • الإسكندرية • الساحل الشمالي • شرم الشيخ • الغردقة",
      rights: "جميع الحقوق محفوظة.",
    },
  },

  fr: {
    meta: { langName: "French", nativeName: "Français", dir: "ltr" },
    nav: {
      overview: "Aperçu",
      catalogue: "Catalogue",
      explore: "Explorer l'Égypte",
      language: "Langue",
    },
    hero: {
      tagline: "VOTRE VOYAGE. NOS VOITURES",
      headline: "Location de Voitures de Luxe & Chauffeur VIP en Égypte",
      overviewCopy:
        "Découvrez le plaisir de conduire grâce à notre large gamme de véhicules fiables. Pour affaires, voyage ou aventure, nous rendons chaque trajet fluide et sans souci.",
      ctaCatalogue: "Découvrir la Flotte",
      ctaGallery: "Voir la Galerie",
      statFleet: "Flotte d'Exception",
      statService: "Conciergerie 24/7",
      statCoverage: "Toute l'Égypte",
    },
    about: {
      sectionLabel: "MOBILITÉ SUR MESURE EN ÉGYPTE",
      title: "Conçu pour les Voyageurs Exigeants & Partenaires",
      subtitle:
        "Des arrivées privées au Caire aux séjours sur la mer Rouge, JOY Car Rental assure un service ponctuel, discret et irréprochable.",
      pillars: {
        airport: {
          title: "Transferts Aéroport",
          desc: "Accueil personnalisé aux aéroports du Caire, Sphinx, Charm el-Cheikh, Hurghada et Alexandrie.",
        },
        sightseeing: {
          title: "Excursions Privées",
          desc: "Explorez les Pyramides de Gizeh, Louxor, Alexandrie et la Côte Nord à votre propre rythme.",
        },
        business: {
          title: "Voyages d'Affaires",
          desc: "Véhicules exécutifs silencieux et ponctuels pour roadshows, ambassades et conférences internationales.",
        },
        vip: {
          title: "Sorties VIP & Chauffeur",
          desc: "Chauffeurs professionnels multilingues formés au protocole VIP et à l'hospitalité haut de gamme.",
        },
      },
    },
    gallery: {
      sectionLabel: "GALERIE SÉLECTIONNÉE",
      title: "Instants sur la Route",
      subtitle:
        "Aperçu de notre flotte lors de conférences internationales, transferts VIP et paysages emblématiques d'Égypte.",
      filterAll: "Tout",
      filterEvents: "Événements & Conférences",
      filterVip: "Transport VIP & Célébrités",
      filterPortraits: "Portraits de la Flotte",
      empty: "Aucun élément dans cette catégorie pour le moment.",
    },
    catalogue: {
      sectionLabel: "LA COLLECTION",
      title: "Notre Flotte Sélectionnée",
      subtitle:
        "Sélectionnez un véhicule pour l'explorer à 360°, consulter ses caractéristiques complètes et envoyer une demande de réservation.",
      filterAll: "Tous les Véhicules",
      inspectVehicle: "Voir le Véhicule",
      passengersUnit: "Places",
      luggageUnit: "Bagages",
      chauffeurAvailable: "Chauffeur en Option",
      empty: "Aucun véhicule dans cette catégorie.",
      tabTourismEvents: "Tourisme & Événements",
      tabAdvertising: "Publicité & Campagnes",
      advertisingBanner:
        "Véhicules dédiés aux activations de marque, roadshows et parrainages d'événements",
      emptyCategoryTitle: "Aucun véhicule dans cette section pour le moment",
      emptyCategorySubtitle:
        "Contactez notre équipe sur WhatsApp pour organiser le véhicule idéal pour votre campagne ou événement.",
      whatsappInquiryCta: "Demander sur WhatsApp",
      whatsappTourismGreeting:
        "Bonjour, je souhaite me renseigner pour louer un véhicule (Tourisme & Événements).",
      whatsappAdvertisingGreeting:
        "Bonjour, je souhaite me renseigner sur les véhicules pour Publicité & Campagnes.",
    },
    vehicleDetail: {
      close: "Fermer",
      dragToRotate3D: "Glissez pour pivoter en 3D • Zoomez à deux doigts",
      dragToSpin360: "Glissez à gauche ou à droite pour pivoter à 360°",
      autoSpin: "Rotation Auto",
      specsTitle: "Caractéristiques du Véhicule",
      vehicleGallery: "Galerie du Véhicule",
      passengers: "Passagers",
      luggage: "Bagages",
      transmission: "Boîte de Vitesses",
      fuelType: "Carburant",
      airConditioning: "Climatisation",
      wifi: "Wi-Fi à Bord",
      chauffeur: "Chauffeur VIP",
      available: "Disponible",
      included: "Inclus",
      unavailable: "Sur Demande",
      featuresTitle: "Points Forts & Équipements",
      reserveCta: "Réserver cette Voiture",
      automatic: "Automatique",
      manual: "Manuelle",
      petrol: "Essence",
      hybrid: "Hybride",
      diesel: "Diesel",
      electric: "Électrique",
    },
    reservation: {
      title: "Réserver votre Véhicule",
      subtitle:
        "Partagez votre itinéraire et notre conciergerie vous contactera rapidement pour confirmer la disponibilité.",
      selectedVehicle: "Véhicule Sélectionné",
      bookingPurposeLabel: "Objet de la Réservation",
      purposeWeddingTitle: "Mariage",
      purposeWeddingSubtitle: "Mariages & Événements Spéciaux",
      purposeTourismTitle: "Tourisme",
      purposeTourismSubtitle: "Circuits & Excursions",
      purposeAdvertisingTitle: "Publicité",
      purposeAdvertisingSubtitle: "Campagnes & Activations de Marque",
      campaignSectionTitle: "Détails de la Campagne & Activation",
      brandOrEventLabel: "Nom de la Marque ou de l'Événement",
      brandOrEventPlaceholder: "ex. Red Bull, lancement promo, événement...",
      wrappingServiceTitle: "Service de Design & Covering",
      wrappingServiceSubtitle:
        "Souhaitez-vous que nous réalisions le design et le covering, ou prendre le véhicule nu ?",
      wrappingFullTitle: "Service Complet Design & Covering",
      wrappingFullSubtitle:
        "Nous gérons le design, l'impression et la pose complète pour votre marque",
      wrappingUnwrappedTitle: "Sans Covering (Gestion Externe)",
      wrappingUnwrappedSubtitle:
        "Prenez le véhicule d'origine et gérez le covering en externe",
      campaignDetailsLabel: "Détails Supplémentaires de la Campagne",
      campaignDetailsPlaceholder:
        "Détails sur l'événement, les villes ciblées ou la vision créative...",
      serviceTypeLabel: "Type de Service",
      serviceTransferTitle: "Transfert Simple",
      serviceTransferSubtitle: "Trajet d’un point à un autre",
      serviceFullDayTitle: "Journée Complète",
      serviceFullDaySubtitle: "Voiture et chauffeur toute la journée",
      bookingSummaryLabel: "Formule Sélectionnée",
      fullName: "Nom Complet",
      fullNamePlaceholder: "ex. Jean-Luc Moreau",
      phone: "Téléphone / WhatsApp",
      phonePlaceholder: "6 12 34 56 78",
      email: "Adresse E-mail",
      emailPlaceholder: "nom@exemple.fr",
      dateRange: "Dates de Location",
      pickupDate: "Date de Prise en Charge",
      returnDate: "Date de Retour",
      selectPickupDate: "Choisir la date de départ",
      selectReturnDate: "Choisir la date de retour",
      pickupLocation: "Lieu de Prise en Charge",
      pickupLocationPlaceholder: "Hôtel, Terminal de l'aéroport du Caire ou adresse",
      destination: "Destination / Itinéraire",
      destinationPlaceholder: "ex. Pyramides de Gizeh, Côte Nord, réunions d'affaires",
      submitButton: "Envoyer la Demande",
      submitting: "Envoi en cours...",
      requiredError: "Veuillez remplir tous les champs obligatoires.",
      invalidEmailError: "Veuillez saisir une adresse e-mail valide.",
      invalidDateError: "Veuillez sélectionner les dates de prise en charge et de retour.",
      submitError: "Impossible d'envoyer votre demande. Veuillez réessayer.",
      successTitle: "Demande Reçue",
      successMessage:
        "Merci d'avoir choisi JOY Car Rental. Notre responsable a été informé et vous contactera très prochainement par WhatsApp ou téléphone.",
      successRefLabel: "Véhicule Sélectionné",
      doneButton: "Retour à la Flotte",
      weekdays: ["Di", "Lu", "Ma", "Me", "Je", "Ve", "Sa"],
      months: [
        "Janvier",
        "Février",
        "Mars",
        "Avril",
        "Mai",
        "Juin",
        "Juillet",
        "Août",
        "Septembre",
        "Octobre",
        "Novembre",
        "Décembre",
      ],
    },
    footer: {
      tagline: "VOTRE VOYAGE. NOS VOITURES",
      locations: "Le Caire • Gizeh • Alexandrie • Côte Nord • Charm el-Cheikh • Hurghada",
      rights: "Tous droits réservés.",
    },
  },

  de: {
    meta: { langName: "German", nativeName: "Deutsch", dir: "ltr" },
    nav: {
      overview: "Übersicht",
      catalogue: "Flotte",
      explore: "Ägypten Entdecken",
      language: "Sprache",
    },
    hero: {
      tagline: "IHRE REISE. UNSERE FAHRZEUGE",
      headline: "Luxus-Mietwagen & VIP-Chauffeurservice in Ägypten",
      overviewCopy:
        "Erleben Sie die Freude am Fahren mit unserer großen Auswahl an zuverlässigen Fahrzeugen. Ob Geschäftsreise, Urlaub oder Abenteuer – wir machen jede Fahrt reibungslos und entspannt.",
      ctaCatalogue: "Flotte Entdecken",
      ctaGallery: "Galerie Ansehen",
      statFleet: "Gepflegte Flotte",
      statService: "24/7 Concierge",
      statCoverage: "Ganz Ägypten",
    },
    about: {
      sectionLabel: "MASSGESCHNEIDERTE MOBILITÄT IN ÄGYPTEN",
      title: "Für Anspruchsvolle Reisende & Partner",
      subtitle:
        "Von privaten Flughafenankünften in Kairo bis zu Resorts am Roten Meer bietet JOY Car Rental pünktliche, diskrete und erstklassige Fahrzeuge.",
      pillars: {
        airport: {
          title: "Flughafentransfers",
          desc: "Nahtloser Meet-&-Greet-Service an den Flughäfen Kairo, Sphinx, Sharm El-Sheikh, Hurghada und Alexandria.",
        },
        sightseeing: {
          title: "Private Ausflüge",
          desc: "Entdecken Sie die Pyramiden von Gizeh, Luxor, Alexandria und die Nordküste in Ihrem eigenen Tempo.",
        },
        business: {
          title: "Business & Executive",
          desc: "Pünktliche, ruhige Limousinen für Roadshows, Botschaften und internationale Konferenzen.",
        },
        vip: {
          title: "VIP & Chauffeurservice",
          desc: "Mehrsprachige Berufschauffeure mit Erfahrung in Diskretion und erstklassigem VIP-Protokoll.",
        },
      },
    },
    gallery: {
      sectionLabel: "KURATIERTE GALERIE",
      title: "Momente Unterwegs",
      subtitle:
        "Einblicke in unsere Flotte bei internationalen Konferenzen, VIP-Transfers und ikonischen Orten Ägyptens.",
      filterAll: "Alle",
      filterEvents: "Events & Konferenzen",
      filterVip: "VIP & Prominenten-Transfer",
      filterPortraits: "Flotten-Porträts",
      empty: "Derzeit keine Einträge in dieser Kategorie.",
    },
    catalogue: {
      sectionLabel: "DIE KOLLEKTION",
      title: "Unsere Ausgewählte Flotte",
      subtitle:
        "Wählen Sie ein Fahrzeug für die interaktive 360°-Ansicht, alle technischen Daten und eine unverbindliche Reservierungsanfrage.",
      filterAll: "Alle Fahrzeuge",
      inspectVehicle: "Fahrzeug Ansehen",
      passengersUnit: "Sitze",
      luggageUnit: "Koffer",
      chauffeurAvailable: "Chauffeur Optional",
      empty: "Keine Fahrzeuge in dieser Kategorie gefunden.",
      tabTourismEvents: "Tourismus & Events",
      tabAdvertising: "Werbung & Kampagnen",
      advertisingBanner:
        "Spezielle Fahrzeuge für Markenaktivierungen, Roadshows und Event-Sponsorings",
      emptyCategoryTitle: "Noch keine Fahrzeuge in dieser Kategorie",
      emptyCategorySubtitle:
        "Kontaktieren Sie uns direkt per WhatsApp – wir stellen das passende Fahrzeug für Ihre Kampagne bereit.",
      whatsappInquiryCta: "Per WhatsApp anfragen",
      whatsappTourismGreeting:
        "Hallo, ich möchte mich über Fahrzeuge für Tourismus & Events erkundigen.",
      whatsappAdvertisingGreeting:
        "Hallo, ich möchte mich über Fahrzeuge für Werbung & Kampagnen erkundigen.",
    },
    vehicleDetail: {
      close: "Schließen",
      dragToRotate3D: "Ziehen zum Drehen in 3D • Zoomen mit zwei Fingern",
      dragToSpin360: "Nach links oder rechts wischen für 360°-Ansicht",
      autoSpin: "Auto-Drehung",
      specsTitle: "Fahrzeugspezifikationen",
      vehicleGallery: "Fahrzeuggalerie",
      passengers: "Passagiere",
      luggage: "Gepäck",
      transmission: "Getriebe",
      fuelType: "Kraftstoff",
      airConditioning: "Klimaanlage",
      wifi: "WLAN an Bord",
      chauffeur: "VIP-Chauffeur",
      available: "Verfügbar",
      included: "Inklusive",
      unavailable: "Auf Anfrage",
      featuresTitle: "Highlights & Ausstattung",
      reserveCta: "Dieses Auto Reservieren",
      automatic: "Automatik",
      manual: "Schaltgetriebe",
      petrol: "Benzin",
      hybrid: "Hybrid",
      diesel: "Diesel",
      electric: "Elektrisch",
    },
    reservation: {
      title: "Fahrzeug Reservieren",
      subtitle:
        "Teilen Sie uns Ihre Reisedaten mit – unser Concierge-Team meldet sich umgehend zur Bestätigung.",
      selectedVehicle: "Ausgewähltes Fahrzeug",
      bookingPurposeLabel: "Buchungszweck",
      purposeWeddingTitle: "Hochzeit",
      purposeWeddingSubtitle: "Hochzeiten & Besondere Anlässe",
      purposeTourismTitle: "Tourismus",
      purposeTourismSubtitle: "Touren & Sightseeing",
      purposeAdvertisingTitle: "Werbung",
      purposeAdvertisingSubtitle: "Markenkampagnen & Aktivierungen",
      campaignSectionTitle: "Kampagnen- & Aktivierungsdetails",
      brandOrEventLabel: "Marken- oder Eventname",
      brandOrEventPlaceholder: "z. B. Red Bull, Produktlaunch, Markenevent...",
      wrappingServiceTitle: "Design- & Folierungsservice",
      wrappingServiceSubtitle:
        "Benötigen Sie Design & Folierung durch uns, oder übernehmen Sie das Fahrzeug unfoliert?",
      wrappingFullTitle: "Komplettservice Design & Folierung",
      wrappingFullSubtitle:
        "Wir übernehmen Design, Druck und komplette Folierung für Ihre Marke",
      wrappingUnwrappedTitle: "Unfoliert (Eigenregie)",
      wrappingUnwrappedSubtitle:
        "Fahrzeug im Serienzustand übernehmen und extern folieren lassen",
      campaignDetailsLabel: "Zusätzliche Kampagnendetails",
      campaignDetailsPlaceholder:
        "Weitere Angaben zum Event, Zielstädten oder Folierungskonzept...",
      serviceTypeLabel: "Serviceart",
      serviceTransferTitle: "Einzeltransfer",
      serviceTransferSubtitle: "Punkt-zu-Punkt-Fahrt",
      serviceFullDayTitle: "Ganzer Tag",
      serviceFullDaySubtitle: "Fahrzeug & Chauffeur den ganzen Tag",
      bookingSummaryLabel: "Ausgewählter Service",
      fullName: "Vollständiger Name",
      fullNamePlaceholder: "z. B. Lukas Schneider",
      phone: "Telefon / WhatsApp-Nummer",
      phonePlaceholder: "170 1234567",
      email: "E-Mail-Adresse",
      emailPlaceholder: "name@beispiel.de",
      dateRange: "Mietzeitraum",
      pickupDate: "Abholdatum",
      returnDate: "Rückgabedatum",
      selectPickupDate: "Abholdatum wählen",
      selectReturnDate: "Rückgabedatum wählen",
      pickupLocation: "Abholort / Aktueller Standort",
      pickupLocationPlaceholder: "Hotel, Flughafen Kairo Terminal oder Adresse",
      destination: "Ziel / Reiseplan",
      destinationPlaceholder: "z. B. Pyramiden von Gizeh, Nordküste, Geschäftstermine",
      submitButton: "Reservierungsanfrage Senden",
      submitting: "Anfrage wird gesendet...",
      requiredError: "Bitte füllen Sie alle Pflichtfelder aus.",
      invalidEmailError: "Bitte geben Sie eine gültige E-Mail-Adresse ein.",
      invalidDateError: "Bitte wählen Sie Abhol- und Rückgabedatum.",
      submitError: "Anfrage konnte nicht gesendet werden. Bitte erneut versuchen.",
      successTitle: "Anfrage Erhalten",
      successMessage:
        "Vielen Dank für Ihr Vertrauen in JOY Car Rental. Unser Inhaber wurde benachrichtigt und kontaktiert Sie in Kürze per WhatsApp oder Telefon.",
      successRefLabel: "Ausgewähltes Fahrzeug",
      doneButton: "Zurück zur Flotte",
      weekdays: ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"],
      months: [
        "Januar",
        "Februar",
        "März",
        "April",
        "Mai",
        "Juni",
        "Juli",
        "August",
        "September",
        "Oktober",
        "November",
        "Dezember",
      ],
    },
    footer: {
      tagline: "IHRE REISE. UNSERE FAHRZEUGE",
      locations: "Kairo • Gizeh • Alexandria • Nordküste • Sharm El-Sheikh • Hurghada",
      rights: "Alle Rechte vorbehalten.",
    },
  },

  it: {
    meta: { langName: "Italian", nativeName: "Italiano", dir: "ltr" },
    nav: {
      overview: "Panoramica",
      catalogue: "Catalogo",
      explore: "Esplora l'Egitto",
      language: "Lingua",
    },
    hero: {
      tagline: "IL TUO VIAGGIO. LE NOSTRE AUTO",
      headline: "Noleggio Auto di Lusso & Autista VIP in Egitto",
      overviewCopy:
        "Vivi il piacere di guidare con la nostra ampia gamma di auto affidabili. Per lavoro, viaggio o avventura, rendiamo ogni spostamento fluido e senza pensieri.",
      ctaCatalogue: "Esplora la Flotta",
      ctaGallery: "Vedi la Galleria",
      statFleet: "Flotta Impeccabile",
      statService: "Concierge 24/7",
      statCoverage: "In Tutto l'Egitto",
    },
    about: {
      sectionLabel: "MOBILITÀ SU MISURA IN EGITTO",
      title: "Pensato per Viaggiatori Esigenti & Partner",
      subtitle:
        "Dagli arrivi privati al Cairo ai resort sul Mar Rosso, JOY Car Rental garantisce puntualità, discrezione e vetture impeccabili.",
      pillars: {
        airport: {
          title: "Transfer Aeroportuali",
          desc: "Accoglienza dedicata negli aeroporti di Il Cairo, Sphinx, Sharm El-Sheikh, Hurghada e Alessandria.",
        },
        sightseeing: {
          title: "Tour Privati",
          desc: "Scopri le Piramidi di Giza, Luxor, Alessandria e la Costa Nord con il massimo comfort.",
        },
        business: {
          title: "Viaggi Executive",
          desc: "Vetture silenziose e puntuali per roadshow aziendali, ambasciate e conferenze internazionali.",
        },
        vip: {
          title: "Servizio VIP con Autista",
          desc: "Autisti professionisti multilingue formati per l'accoglienza e la riservatezza VIP.",
        },
      },
    },
    gallery: {
      sectionLabel: "GALLERIA SELEZIONATA",
      title: "Momenti su Strada",
      subtitle:
        "Uno sguardo alla nostra flotta tra conferenze internazionali, trasferimenti VIP e scenari iconici d'Egitto.",
      filterAll: "Tutti",
      filterEvents: "Eventi & Conferenze",
      filterVip: "Trasporto VIP & Celebrità",
      filterPortraits: "Ritratti della Flotta",
      empty: "Nessun elemento in questa categoria al momento.",
    },
    catalogue: {
      sectionLabel: "LA COLLEZIONE",
      title: "La Nostra Flotta",
      subtitle:
        "Seleziona un'auto per esplorarla in vista interattiva a 360°, consultare le specifiche complete e inviare una richiesta di prenotazione.",
      filterAll: "Tutti i Veicoli",
      inspectVehicle: "Esplora Veicolo",
      passengersUnit: "Posti",
      luggageUnit: "Valigie",
      chauffeurAvailable: "Autista Opzionale",
      empty: "Nessun veicolo trovato in questa categoria.",
      tabTourismEvents: "Turismo & Eventi",
      tabAdvertising: "Pubblicità & Campagne",
      advertisingBanner:
        "Veicoli dedicati ad attivazioni di brand, roadshow e sponsorizzazioni di eventi",
      emptyCategoryTitle: "Nessun veicolo in questa sezione al momento",
      emptyCategorySubtitle:
        "Contattaci direttamente su WhatsApp e organizzeremo il veicolo ideale per la tua campagna o evento.",
      whatsappInquiryCta: "Richiedi su WhatsApp",
      whatsappTourismGreeting:
        "Ciao, vorrei informazioni per noleggiare un veicolo (Turismo & Eventi).",
      whatsappAdvertisingGreeting:
        "Ciao, vorrei informazioni sui veicoli per Pubblicità & Campagne.",
    },
    vehicleDetail: {
      close: "Chiudi",
      dragToRotate3D: "Trascina per ruotare il modello 3D • Pizzica per zoomare",
      dragToSpin360: "Scorri a sinistra o destra per ruotare a 360°",
      autoSpin: "Rotazione Auto",
      specsTitle: "Specifiche del Veicolo",
      vehicleGallery: "Galleria del Veicolo",
      passengers: "Passeggeri",
      luggage: "Bagagli",
      transmission: "Cambio",
      fuelType: "Carburante",
      airConditioning: "Climatizzatore",
      wifi: "Wi-Fi a Bordo",
      chauffeur: "Autista VIP",
      available: "Disponibile",
      included: "Incluso",
      unavailable: "Su Richiesta",
      featuresTitle: "Dotazioni & Comfort",
      reserveCta: "Prenota Questa Auto",
      automatic: "Automatico",
      manual: "Manuale",
      petrol: "Benzina",
      hybrid: "Ibrida",
      diesel: "Diesel",
      electric: "Elettrica",
    },
    reservation: {
      title: "Prenota il Tuo Veicolo",
      subtitle:
        "Condividi il tuo itinerario e il nostro team ti contatterà al più presto per confermare la disponibilità.",
      selectedVehicle: "Veicolo Selezionato",
      bookingPurposeLabel: "Scopo della Prenotazione",
      purposeWeddingTitle: "Matrimonio",
      purposeWeddingSubtitle: "Matrimoni & Eventi Speciali",
      purposeTourismTitle: "Turismo",
      purposeTourismSubtitle: "Tour & Visite Guidate",
      purposeAdvertisingTitle: "Pubblicità",
      purposeAdvertisingSubtitle: "Campagne & Attivazioni Brand",
      campaignSectionTitle: "Dettagli Campagna & Attivazione",
      brandOrEventLabel: "Nome Brand o Evento",
      brandOrEventPlaceholder: "es. Red Bull, lancio promozionale, evento...",
      wrappingServiceTitle: "Servizio Design & Wrapping",
      wrappingServiceSubtitle:
        "Hai bisogno che progettiamo e rivestiamo il veicolo, o preferisci ritirarlo senza wrap?",
      wrappingFullTitle: "Servizio Completo Design & Wrapping",
      wrappingFullSubtitle:
        "Ci occupiamo di grafica, stampa e applicazione completa per il tuo brand",
      wrappingUnwrappedTitle: "Senza Wrap (Gestione Autonoma)",
      wrappingUnwrappedSubtitle:
        "Ritira il veicolo stock e gestisci il wrapping esternamente",
      campaignDetailsLabel: "Dettagli Aggiuntivi della Campagna",
      campaignDetailsPlaceholder:
        "Eventuali dettagli su evento, città target o idea grafica...",
      serviceTypeLabel: "Tipo di Servizio",
      serviceTransferTitle: "Transfer Singolo",
      serviceTransferSubtitle: "Trasferimento da punto a punto",
      serviceFullDayTitle: "Giornata Intera",
      serviceFullDaySubtitle: "Auto e autista con te tutto il giorno",
      bookingSummaryLabel: "Opzione Selezionata",
      fullName: "Nome Completo",
      fullNamePlaceholder: "es. Marco Rossi",
      phone: "Telefono / WhatsApp",
      phonePlaceholder: "333 123 4567",
      email: "Indirizzo Email",
      emailPlaceholder: "nome@esempio.it",
      dateRange: "Date di Noleggio",
      pickupDate: "Data di Ritiro",
      returnDate: "Data di Riconsegna",
      selectPickupDate: "Seleziona data di ritiro",
      selectReturnDate: "Seleziona data di riconsegna",
      pickupLocation: "Luogo di Ritiro / Posizione Attuale",
      pickupLocationPlaceholder: "Hotel, Terminal Aeroporto del Cairo o indirizzo",
      destination: "Destinazione / Piano di Viaggio",
      destinationPlaceholder: "es. Tour Piramidi di Giza, Costa Nord, incontri di lavoro",
      submitButton: "Invia Richiesta di Prenotazione",
      submitting: "Invio in corso...",
      requiredError: "Compila tutti i campi obbligatori.",
      invalidEmailError: "Inserisci un indirizzo email valido.",
      invalidDateError: "Seleziona sia la data di ritiro che quella di riconsegna.",
      submitError: "Impossibile inviare la richiesta. Riprova.",
      successTitle: "Richiesta Ricevuta",
      successMessage:
        "Grazie per aver scelto JOY Car Rental. Il titolare è stato avvisato e ti contatterà a breve tramite WhatsApp o telefono.",
      successRefLabel: "Veicolo Selezionato",
      doneButton: "Torna alla Flotta",
      weekdays: ["Do", "Lu", "Ma", "Me", "Gi", "Ve", "Sa"],
      months: [
        "Gennaio",
        "Febbraio",
        "Marzo",
        "Aprile",
        "Maggio",
        "Giugno",
        "Luglio",
        "Agosto",
        "Settembre",
        "Ottobre",
        "Novembre",
        "Dicembre",
      ],
    },
    footer: {
      tagline: "IL TUO VIAGGIO. LE NOSTRE AUTO",
      locations: "Il Cairo • Giza • Alessandria • Costa Nord • Sharm El-Sheikh • Hurghada",
      rights: "Tutti i diritti riservati.",
    },
  },

  ru: {
    meta: { langName: "Russian", nativeName: "Русский", dir: "ltr" },
    nav: {
      overview: "Обзор",
      catalogue: "Автопарк",
      explore: "Исследовать Египет",
      language: "Язык",
    },
    hero: {
      tagline: "ВАШЕ ПУТЕШЕСТВИЕ. НАШИ АВТОМОБИЛИ",
      headline: "Аренда Люксовых Авто и VIP-Водитель в Египте",
      overviewCopy:
        "Испытайте удовольствие от вождения с нашим широким выбором надежных автомобилей. Для бизнеса, путешествий или приключений — мы сделаем каждую поездку комфортной и беззаботной.",
      ctaCatalogue: "Смотреть Автопарк",
      ctaGallery: "Галерея",
      statFleet: "Премиальный Парк",
      statService: "Консьерж 24/7",
      statCoverage: "По Всему Египту",
    },
    about: {
      sectionLabel: "ИНДИВИДУАЛЬНЫЙ СЕРВИС В ЕГИПТЕ",
      title: "Для Взыскательных Путешественников и Партнеров",
      subtitle:
        "От VIP-встречи у трапа в Каире до поездок на курорты Красного моря — JOY Car Rental гарантирует пунктуальность, конфиденциальность и безупречный сервис.",
      pillars: {
        airport: {
          title: "Трансферы из Аэропорта",
          desc: "Комфортная встреча в аэропортах Каира, Сфинкса, Шарм-эль-Шейха, Хургады и Александрии.",
        },
        sightseeing: {
          title: "Частные Экскурсии",
          desc: "Посещайте пирамиды Гизы, Луксор, Александрию и Северное побережье в удобном для вас ритме.",
        },
        business: {
          title: "Бизнес-Поездки",
          desc: "Пунктуальные представительские автомобили для делегаций, посольств и международных конференций.",
        },
        vip: {
          title: "VIP и Персональный Водитель",
          desc: "Профессиональные водители со знанием иностранных языков и опытом VIP-сопровождения.",
        },
      },
    },
    gallery: {
      sectionLabel: "ИЗБРАННАЯ ГАЛЕРЕЯ",
      title: "Моменты в Пути",
      subtitle:
        "Наш автопарк на международных форумах, VIP-трансферах и на фоне знаковых пейзажей Египта.",
      filterAll: "Все",
      filterEvents: "События и Конференции",
      filterVip: "VIP и Звездный Трансфер",
      filterPortraits: "Портреты Автопарка",
      empty: "В этой категории пока нет фотографий.",
    },
    catalogue: {
      sectionLabel: "КОЛЛЕКЦИЯ",
      title: "Наш Автопарк",
      subtitle:
        "Выберите автомобиль для интерактивного 360° обзора, изучения характеристик и оформления заявки на бронирование.",
      filterAll: "Все Автомобили",
      inspectVehicle: "Подробнее",
      passengersUnit: "Мест",
      luggageUnit: "Багаж",
      chauffeurAvailable: "Доступен Водитель",
      empty: "Автомобили в этой категории не найдены.",
      tabTourismEvents: "Туризм и События",
      tabAdvertising: "Реклама и Кампании",
      advertisingBanner:
        "Специальные автомобили для бренд-активаций, роуд-шоу и спонсорства мероприятий",
      emptyCategoryTitle: "В этом разделе пока нет автомобилей",
      emptyCategorySubtitle:
        "Напишите нам в WhatsApp, и мы подберем идеальный автомобиль для вашей кампании или мероприятия.",
      whatsappInquiryCta: "Связаться в WhatsApp",
      whatsappTourismGreeting:
        "Здравствуйте, я хотел бы узнать об аренде автомобиля для туризма и мероприятий.",
      whatsappAdvertisingGreeting:
        "Здравствуйте, я хотел бы узнать об автомобилях для рекламы и промо-кампаний.",
    },
    vehicleDetail: {
      close: "Закрыть",
      dragToRotate3D: "Потяните для вращения 3D-модели • Масштабируйте жестом",
      dragToSpin360: "Проведите влево или вправо для обзора 360°",
      autoSpin: "Автоповорот",
      specsTitle: "Характеристики Автомобиля",
      vehicleGallery: "Галерея Автомобиля",
      passengers: "Пассажиры",
      luggage: "Багаж",
      transmission: "Коробка Передач",
      fuelType: "Топливо",
      airConditioning: "Климат-контроль",
      wifi: "Wi-Fi в Салоне",
      chauffeur: "VIP-Водитель",
      available: "Доступно",
      included: "Включено",
      unavailable: "По Запросу",
      featuresTitle: "Особенности и Оснащение",
      reserveCta: "Забронировать Этот Автомобиль",
      automatic: "Автомат",
      manual: "Механика",
      petrol: "Бензин",
      hybrid: "Гибрид",
      diesel: "Дизель",
      electric: "Электро",
    },
    reservation: {
      title: "Заявка на Бронирование",
      subtitle:
        "Укажите детали вашей поездки, и наш консьерж свяжется с вами в ближайшее время для подтверждения.",
      selectedVehicle: "Выбранный Автомобиль",
      bookingPurposeLabel: "Цель Бронирования",
      purposeWeddingTitle: "Свадьба",
      purposeWeddingSubtitle: "Свадьбы и Торжества",
      purposeTourismTitle: "Туризм",
      purposeTourismSubtitle: "Туры и Экскурсии",
      purposeAdvertisingTitle: "Реклама",
      purposeAdvertisingSubtitle: "Бренд-кампании и Промо-акции",
      campaignSectionTitle: "Детали Рекламной Кампании",
      brandOrEventLabel: "Название Бренда или Мероприятия",
      brandOrEventPlaceholder: "напр., Red Bull, промо-запуск, бренд-ивент...",
      wrappingServiceTitle: "Услуга Дизайна и Оклейки",
      wrappingServiceSubtitle:
        "Нужен ли вам дизайн и оклейка авто под ключ, или вы заберете авто без оклейки?",
      wrappingFullTitle: "Дизайн и Оклейка Под Ключ",
      wrappingFullSubtitle:
        "Мы выполним дизайн, печать и полную оклейку под ваш бренд",
      wrappingUnwrappedTitle: "Без Оклейки (Своими Силами)",
      wrappingUnwrappedSubtitle:
        "Заберите стоковый автомобиль и выполните оклейку самостоятельно",
      campaignDetailsLabel: "Дополнительные Детали Кампании",
      campaignDetailsPlaceholder:
        "Подробности о мероприятии, городах проведения или идее оклейки...",
      serviceTypeLabel: "Тип Услуги",
      serviceTransferTitle: "Один Трансфер",
      serviceTransferSubtitle: "Поездка из точки в точку",
      serviceFullDayTitle: "Весь День",
      serviceFullDaySubtitle: "Авто и водитель с вами весь день",
      bookingSummaryLabel: "Выбранный Формат",
      fullName: "Полное Имя",
      fullNamePlaceholder: "например, Дмитрий Соколов",
      phone: "Телефон / WhatsApp",
      phonePlaceholder: "916 123 4567",
      email: "Электронная Почта",
      emailPlaceholder: "name@example.ru",
      dateRange: "Даты Аренды",
      pickupDate: "Дата Получения",
      returnDate: "Дата Возврата",
      selectPickupDate: "Выберите дату получения",
      selectReturnDate: "Выберите дату возврата",
      pickupLocation: "Место Подачи / Текущий Адрес",
      pickupLocationPlaceholder: "Отель, терминал аэропорта Каира или адрес",
      destination: "Маршрут / План Поездки",
      destinationPlaceholder: "например, пирамиды Гизы, Северное побережье, деловые встречи",
      submitButton: "Отправить Заявку",
      submitting: "Отправка...",
      requiredError: "Пожалуйста, заполните все обязательные поля.",
      invalidEmailError: "Пожалуйста, введите корректный адрес электронной почты.",
      invalidDateError: "Пожалуйста, выберите даты получения и возврата.",
      submitError: "Не удалось отправить заявку. Попробуйте снова.",
      successTitle: "Заявка Принята",
      successMessage:
        "Благодарим за выбор JOY Car Rental. Владелец компании уведомлен и свяжется с вами в ближайшее время по WhatsApp или телефону.",
      successRefLabel: "Выбранный Автомобиль",
      doneButton: "Вернуться в Автопарк",
      weekdays: ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"],
      months: [
        "Январь",
        "Февраль",
        "Март",
        "Апрель",
        "Май",
        "Июнь",
        "Июль",
        "Август",
        "Сентябрь",
        "Октябрь",
        "Ноябрь",
        "Декабрь",
      ],
    },
    footer: {
      tagline: "ВАШЕ ПУТЕШЕСТВИЕ. НАШИ АВТОМОБИЛИ",
      locations: "Каир • Гиза • Александрия • Северное Побережье • Шарм-эль-Шейх • Хургада",
      rights: "Все права защищены.",
    },
  },
};
