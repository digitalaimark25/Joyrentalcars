export type AdminLang = "en" | "ar";

export interface AdminTranslations {
  dir: "ltr" | "rtl";
  gate: {
    title: string;
    subtitle: string;
    envMissing: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    unlockBtn: string;
    backToSite: string;
    invalidPassword: string;
    verifyError: string;
  };
  header: {
    portalTitle: string;
    portalSubtitle: string;
    viewPublicSite: string;
    logout: string;
  };
  tabs: {
    reservations: string;
    fleet: string;
    gallery: string;
    settings: string;
  };
  common: {
    firestoreNotConfigured: string;
    firestoreHint: string;
    cancel: string;
  };
  reservations: {
    statuses: {
      all: string;
      new: string;
      contacted: string;
      confirmed: string;
      cancelled: string;
    };
    purposes: {
      wedding: string;
      tourism: string;
      advertising: string;
    };
    serviceTypes: {
      transfer: string;
      full_day: string;
    };
    listening: string;
    emptyTitle: string;
    emptySubtitle: string;
    datesLabel: string;
    pickupLabel: string;
    tripPlanLabel: string;
    advertisingCampaignBadge: string;
    brandOrEventLabel: string;
    wrappingServiceLabel: string;
    wrappingFull: string;
    wrappingUnwrapped: string;
    campaignDetailsLabel: string;
    statusPrefix: string;
    whatsapp: string;
    call: string;
    updateError: string;
  };
  fleet: {
    title: string;
    subtitle: string;
    seedBtn: string;
    addBtn: string;
    editModalTitle: string;
    addModalTitle: string;
    nameLabel: string;
    brandLabel: string;
    categoryLabel: string;
    catalogueCategoryLabel: string;
    catalogueCategories: {
      tourism_events: string;
      advertising: string;
      both: string;
    };
    yearLabel: string;
    passengersLabel: string;
    luggageLabel: string;
    transmissionLabel: string;
    fuelLabel: string;
    automatic: string;
    manual: string;
    petrol: string;
    hybrid: string;
    diesel: string;
    electric: string;
    toggleAC: string;
    toggleWifi: string;
    toggleChauffeur: string;
    toggleVisible: string;
    featuresLabel: string;
    descriptionLabel: string;
    showroom3dTitle: string;
    showroom3dDesc: string;
    bodyTypeLabel: string;
    bodyTypes: {
      sedan: string;
      suv: string;
      van: string;
      coupe: string;
    };
    paintColorLabel: string;
    customHexLabel: string;
    coverLabel: string;
    coverPlaceholder: string;
    uploadCover: string;
    galleryPhotosLabel: string;
    galleryPhotosHint: string;
    uploadGalleryPhotos: string;
    clearGalleryPhotos: string;
    wrapSectionTitle: string;
    wrapSectionDesc: string;
    beforeImageLabel: string;
    beforeImageHint: string;
    uploadBeforeImage: string;
    afterImageLabel: string;
    afterImageHint: string;
    uploadAfterImage: string;
    clearImage: string;
    modelLabel: string;
    modelHint: string;
    uploadModel: string;
    clearModel: string;
    updateBtn: string;
    saveBtn: string;
    loading: string;
    seatsUnit: string;
    bagsUnit: string;
    visible: string;
    hidden: string;
    deleteConfirm: (name: string) => string;
    requiredError: string;
  };
  gallery: {
    title: string;
    subtitle: string;
    seedBtn: string;
    addCardTitle: string;
    titleLabel: string;
    titlePlaceholder: string;
    categoryLabel: string;
    categories: {
      Events: string;
      "VIP / Celebrities": string;
      Portraits: string;
    };
    uploadLabel: string;
    photoUploaded: string;
    chooseImage: string;
    captionLabel: string;
    captionPlaceholder: string;
    pasteUrlLabel: string;
    publishBtn: string;
    loading: string;
    requiredError: string;
    deleteConfirm: (title: string) => string;
  };
  settings: {
    title: string;
    subtitle: string;
    whatsappCardTitle: string;
    whatsappLabel: string;
    whatsappHint: string;
    testLink: string;
    saveBtn: string;
    savedSuccess: string;
    invalidNumber: string;
    saveError: string;
  };
}

export const ADMIN_TRANSLATIONS: Record<AdminLang, AdminTranslations> = {
  en: {
    dir: "ltr",
    gate: {
      title: "JOY Operations Portal",
      subtitle:
        "Enter the portal password to manage reservations, fleet, and gallery.",
      envMissing:
        "ADMIN_PASSWORD is not set in environment variables. Configure it in .env.local or Vercel Project Settings.",
      passwordLabel: "Portal Password",
      passwordPlaceholder: "Enter password",
      unlockBtn: "Unlock Portal",
      backToSite: "Return to Public Site",
      invalidPassword: "Invalid password.",
      verifyError: "Unable to verify password. Please try again.",
    },
    header: {
      portalTitle: "JOY Portal",
      portalSubtitle: "Admin Dashboard",
      viewPublicSite: "View Public Site",
      logout: "Logout",
    },
    tabs: {
      reservations: "Reservations",
      fleet: "Fleet Management",
      gallery: "Overview Gallery",
      settings: "Settings",
    },
    common: {
      firestoreNotConfigured: "Firestore is not configured yet.",
      firestoreHint:
        "Add your NEXT_PUBLIC_FIREBASE_* variables to .env.local or Vercel.",
      cancel: "Cancel",
    },
    reservations: {
      statuses: {
        all: "All",
        new: "New",
        contacted: "Contacted",
        confirmed: "Confirmed",
        cancelled: "Cancelled",
      },
      purposes: {
        wedding: "Wedding",
        tourism: "Tourism",
        advertising: "Advertising",
      },
      serviceTypes: {
        transfer: "Single Transfer",
        full_day: "Full Day",
      },
      listening: "Listening for live reservations...",
      emptyTitle: "No reservations in this view",
      emptySubtitle:
        "New inquiries submitted on the public site appear here instantly.",
      datesLabel: "Dates:",
      pickupLabel: "Pick-up:",
      tripPlanLabel: "Trip Plan:",
      advertisingCampaignBadge: "Advertising Campaign",
      brandOrEventLabel: "Brand / Event:",
      wrappingServiceLabel: "Wrapping Service:",
      wrappingFull: "Full Design & Wrap",
      wrappingUnwrapped: "Unwrapped (External)",
      campaignDetailsLabel: "Campaign Details:",
      statusPrefix: "Status:",
      whatsapp: "WhatsApp",
      call: "Call",
      updateError: "Failed to update status. Check Firestore rules.",
    },
    fleet: {
      title: "Fleet Vehicles",
      subtitle:
        "Configure each vehicle's cover photo, real-time 3D Showroom body silhouette, paint color, or optional custom .glb 3D model.",
      seedBtn: "Seed 6 Sample Cars",
      addBtn: "Add Vehicle",
      editModalTitle: "Edit Vehicle",
      addModalTitle: "Add New Vehicle",
      nameLabel: "Vehicle Name *",
      brandLabel: "Brand *",
      categoryLabel: "Category *",
      catalogueCategoryLabel: "Catalogue Section *",
      catalogueCategories: {
        tourism_events: "Tourism & Events",
        advertising: "Advertising & Campaigns",
        both: "Both",
      },
      yearLabel: "Year",
      passengersLabel: "Passengers",
      luggageLabel: "Luggage",
      transmissionLabel: "Transmission",
      fuelLabel: "Fuel Type",
      automatic: "Automatic",
      manual: "Manual",
      petrol: "Petrol",
      hybrid: "Hybrid",
      diesel: "Diesel",
      electric: "Electric",
      toggleAC: "Climate Control (AC)",
      toggleWifi: "Onboard Wi-Fi",
      toggleChauffeur: "Chauffeur Available",
      toggleVisible: "Visible on Public Catalogue",
      featuresLabel: "Key Features (comma-separated)",
      descriptionLabel: "Description",
      showroom3dTitle: "Real-Time 3D Showroom Model",
      showroom3dDesc:
        "Choose the 3D body silhouette and glossy showroom paint color—or upload an optional custom .glb 3D model.",
      bodyTypeLabel: "3D Model Body Type",
      bodyTypes: {
        sedan: "Executive Sedan",
        suv: "Luxury SUV",
        van: "VIP Van / MPV",
        coupe: "Sport Coupe",
      },
      paintColorLabel: "3D Car Paint Color",
      customHexLabel: "Custom Hex",
      coverLabel: "Cover Photo * (Catalogue Card)",
      coverPlaceholder: "https://... or upload below",
      uploadCover: "Upload Cover Photo",
      galleryPhotosLabel: "Real Car Gallery Photos (Exterior & Interior)",
      galleryPhotosHint: "Shown directly below the 3D showroom with tap-to-expand lightbox (up to 24 photos)",
      uploadGalleryPhotos: "Upload Gallery Photos",
      clearGalleryPhotos: "Clear all",
      wrapSectionTitle: "Before & After Wrap Preview",
      wrapSectionDesc:
        "Upload a matching pair of stock and branded-wrap photos to enable the interactive drag-to-compare slider in the Vehicle Detail View.",
      beforeImageLabel: "Stock Vehicle Photo (Before Wrap)",
      beforeImageHint:
        "Use the exact same angle as the wrapped photo for a seamless split.",
      uploadBeforeImage: "Upload Stock Photo",
      afterImageLabel: "Branded / Wrapped Vehicle Photo (After Wrap)",
      afterImageHint:
        "Upload the car with the campaign or sponsor wrap (e.g. Red Bull).",
      uploadAfterImage: "Upload Wrapped Photo",
      clearImage: "Clear",
      modelLabel: "Custom .GLB 3D File (Optional)",
      modelHint: "Leave blank to use the built-in stylized 3D showroom model",
      uploadModel: "Upload .GLB File",
      clearModel: "Clear .GLB",
      updateBtn: "Update Vehicle",
      saveBtn: "Save Vehicle",
      loading: "Loading fleet...",
      seatsUnit: "seats",
      bagsUnit: "bags",
      visible: "Visible",
      hidden: "Hidden",
      deleteConfirm: (name) => `Delete "${name}" from Firestore?`,
      requiredError: "Vehicle name, brand, and cover photo are required.",
    },
    gallery: {
      title: "Overview Gallery",
      subtitle:
        "Upload photos via Vercel Blob, categorize, caption, and curate the public Overview showcase.",
      seedBtn: "Seed Sample Gallery",
      addCardTitle: "Add Gallery Photo",
      titleLabel: "Title *",
      titlePlaceholder: "Cairo Economic Summit Fleet",
      categoryLabel: "Category *",
      categories: {
        Events: "Events & Conferences",
        "VIP / Celebrities": "VIP / Celebrities",
        Portraits: "Fleet Portraits",
      },
      uploadLabel: "Photo Upload (Vercel Blob) *",
      photoUploaded: "Photo Uploaded ✓",
      chooseImage: "Choose Image",
      captionLabel: "Caption",
      captionPlaceholder: "Short description shown under the photo",
      pasteUrlLabel: "Or Paste Image URL",
      publishBtn: "Publish to Overview Gallery",
      loading: "Loading gallery...",
      requiredError: "Title and photo are required.",
      deleteConfirm: (title) => `Delete "${title}" from Overview Gallery?`,
    },
    settings: {
      title: "Site Settings",
      subtitle:
        "Manage global contact channels and floating widget settings across the public website.",
      whatsappCardTitle: "Floating WhatsApp Contact Widget",
      whatsappLabel: "WhatsApp Phone Number (International Format)",
      whatsappHint:
        "Enter digits only including country code without + or spaces (e.g. 201094166671).",
      testLink: "Test WhatsApp Link",
      saveBtn: "Save Settings",
      savedSuccess: "Settings saved and synced live.",
      invalidNumber:
        "Please enter a valid international WhatsApp number (7 to 20 digits, numbers only).",
      saveError: "Failed to save settings. Please check Firestore rules.",
    },
  },

  ar: {
    dir: "rtl",
    gate: {
      title: "بوابة إدارة JOY",
      subtitle:
        "أدخل كلمة مرور البوابة لإدارة الحجوزات ومعرض السيارات ومعرض الصور.",
      envMissing:
        "لم يتم تعيين ADMIN_PASSWORD في متغيرات البيئة. قم بإضافته في إعدادات Vercel أو .env.local.",
      passwordLabel: "كلمة مرور البوابة",
      passwordPlaceholder: "أدخل كلمة المرور",
      unlockBtn: "دخول لوحة التحكم",
      backToSite: "العودة إلى الموقع العام",
      invalidPassword: "كلمة المرور غير صحيحة.",
      verifyError: "تعذر التحقق من كلمة المرور. يرجى المحاولة مرة أخرى.",
    },
    header: {
      portalTitle: "بوابة JOY",
      portalSubtitle: "لوحة التحكم",
      viewPublicSite: "عرض الموقع العام",
      logout: "تسجيل الخروج",
    },
    tabs: {
      reservations: "الحجوزات",
      fleet: "إدارة المعرض",
      gallery: "معرض الصور",
      settings: "الإعدادات",
    },
    common: {
      firestoreNotConfigured: "لم يتم إعداد Firestore بعد.",
      firestoreHint:
        "أضف متغيرات NEXT_PUBLIC_FIREBASE_* في ملف .env.local أو إعدادات Vercel.",
      cancel: "إلغاء",
    },
    reservations: {
      statuses: {
        all: "الكل",
        new: "جديد",
        contacted: "تم التواصل",
        confirmed: "مؤكد",
        cancelled: "ملغي",
      },
      purposes: {
        wedding: "زفاف",
        tourism: "سياحي",
        advertising: "دعاية وإعلان",
      },
      serviceTypes: {
        transfer: "توصيلة فقط",
        full_day: "اليوم كامل",
      },
      listening: "جاري متابعة الحجوزات المباشرة...",
      emptyTitle: "لا توجد حجوزات في هذا القسم",
      emptySubtitle:
        "تظهر طلبات الحجز الجديدة المرسلة من الموقع العام هنا فوراً.",
      datesLabel: "التواريخ:",
      pickupLabel: "موقع الاستلام:",
      tripPlanLabel: "خطة الرحلة:",
      advertisingCampaignBadge: "حملة دعائية",
      brandOrEventLabel: "البراند / الفعالية:",
      wrappingServiceLabel: "خدمة التغليف:",
      wrappingFull: "تصميم وتغليف شامل",
      wrappingUnwrapped: "بدون تغليف (تجهيز خارجي)",
      campaignDetailsLabel: "تفاصيل الحملة:",
      statusPrefix: "الحالة:",
      whatsapp: "واتساب",
      call: "اتصال",
      updateError: "تعذر تحديث الحالة. يرجى مراجعة قواعد Firestore.",
    },
    fleet: {
      title: "سيارات المعرض",
      subtitle:
        "أضف صورة الغلاف، واختر هيكل ولون السيارة ثلاثية الأبعاد للعرض الفوري، أو ارفع ملف .glb مخصص.",
      seedBtn: "إضافة 6 سيارات تجريبية",
      addBtn: "إضافة سيارة",
      editModalTitle: "تعديل بيانات السيارة",
      addModalTitle: "إضافة سيارة جديدة",
      nameLabel: "اسم السيارة *",
      brandLabel: "الماركة *",
      categoryLabel: "الفئة *",
      catalogueCategoryLabel: "قسم المعرض *",
      catalogueCategories: {
        tourism_events: "السياحة والمناسبات",
        advertising: "الدعاية والإعلان",
        both: "الكل",
      },
      yearLabel: "سنة الصنع",
      passengersLabel: "عدد الركاب",
      luggageLabel: "عدد الحقائب",
      transmissionLabel: "ناقل الحركة",
      fuelLabel: "نوع الوقود",
      automatic: "أوتوماتيك",
      manual: "يدوي",
      petrol: "بنزين",
      hybrid: "هايبرد",
      diesel: "ديزل",
      electric: "كهرباء",
      toggleAC: "تكييف هواء",
      toggleWifi: "واي فاي داخل السيارة",
      toggleChauffeur: "سائق خاص متاح",
      toggleVisible: "ظاهرة في المعرض العام",
      featuresLabel: "المميزات الرئيسية (مفصولة بفاصلة)",
      descriptionLabel: "الوصف",
      showroom3dTitle: "نموذج المعرض ثلاثي الأبعاد (3D)",
      showroom3dDesc:
        "اختر فئة الهيكل ثلاثي الأبعاد ولون الطلاء اللامع — أو ارفع ملف .glb مخصص إذا كان متوفراً.",
      bodyTypeLabel: "فئة الهيكل ثلاثي الأبعاد",
      bodyTypes: {
        sedan: "سيدان تنفيذية",
        suv: "دفع رباعي فاخرة SUV",
        van: "فان VIP / عائلية MPV",
        coupe: "كوبيه رياضية",
      },
      paintColorLabel: "لون طلاء السيارة ثلاثية الأبعاد",
      customHexLabel: "لون مخصص",
      coverLabel: "صورة الغلاف * (بطاقة المعرض)",
      coverPlaceholder: "https://... أو ارفع صورة بالأسفل",
      uploadCover: "رفع صورة الغلاف",
      galleryPhotosLabel: "صور المعرض الحقيقية للسيارة (خارجي وداخلي)",
      galleryPhotosHint: "تظهر مباشرة أسفل العرض ثلاثي الأبعاد مع إمكانية التكبير بملء الشاشة (حتى 24 صورة)",
      uploadGalleryPhotos: "رفع صور المعرض",
      clearGalleryPhotos: "مسح الكل",
      wrapSectionTitle: "معاينة قبل وبعد التغليف الدعائي",
      wrapSectionDesc:
        "ارفع صورتين متطابقتين للسيارة (قبل التغليف وبعد التغليف الدعائي) لتفعيل شريط المقارنة التفاعلي بدلاً من العرض ثلاثي الأبعاد.",
      beforeImageLabel: "صورة السيارة قبل التغليف (ستوك)",
      beforeImageHint:
        "استخدم نفس زاوية التصوير تماماً مثل الصورة المغلفة للحصول على مقارنة سلسة.",
      uploadBeforeImage: "رفع صورة قبل التغليف",
      afterImageLabel: "صورة السيارة بعد التغليف الدعائي",
      afterImageHint:
        "ارفع صورة السيارة بالتغليف الدعائي أو شعار الحملة (مثل ريد بُل).",
      uploadAfterImage: "رفع صورة بعد التغليف",
      clearImage: "مسح",
      modelLabel: "ملف ثلاثي الأبعاد مخصص .GLB (اختياري)",
      modelHint: "اتركه فارغاً لاستخدام النموذج ثلاثي الأبعاد المدمج",
      uploadModel: "رفع ملف .GLB",
      clearModel: "مسح .GLB",
      updateBtn: "حفظ التعديلات",
      saveBtn: "حفظ السيارة",
      loading: "جاري تحميل المعرض...",
      seatsUnit: "ركاب",
      bagsUnit: "حقائب",
      visible: "ظاهرة",
      hidden: "مخفية",
      deleteConfirm: (name) => `هل أنت متأكد من حذف "${name}" من قاعدة البيانات؟`,
      requiredError: "يرجى إدخال اسم السيارة والماركة وصورة الغلاف.",
    },
    gallery: {
      title: "معرض الصور الرئيسي",
      subtitle:
        "ارفع الصور عبر Vercel Blob، حدد التصنيف والعنوان، وأدر الصور الظاهرة في الصفحة الرئيسية.",
      seedBtn: "إضافة صور تجريبية للمعرض",
      addCardTitle: "إضافة صورة جديدة للمعرض",
      titleLabel: "العنوان *",
      titlePlaceholder: "سيارات مؤتمر القاهرة الاقتصادي",
      categoryLabel: "التصنيف *",
      categories: {
        Events: "المؤتمرات والفعاليات",
        "VIP / Celebrities": "كبار الشخصيات والمشاهير",
        Portraits: "لقطات المعرض",
      },
      uploadLabel: "رفع الصورة (Vercel Blob) *",
      photoUploaded: "تم رفع الصورة ✓",
      chooseImage: "اختر صورة",
      captionLabel: "الوصف المختصر",
      captionPlaceholder: "وصف قصير يظهر أسفل الصورة",
      pasteUrlLabel: "أو الصق رابط الصورة",
      publishBtn: "نشر في معرض الصور",
      loading: "جاري تحميل المعرض...",
      requiredError: "العنوان والصورة مطلوبان.",
      deleteConfirm: (title) => `هل تريد حذف "${title}" من معرض الصور؟`,
    },
    settings: {
      title: "إعدادات الموقع",
      subtitle:
        "إدارة قنوات التواصل وإعدادات زر واتساب العائم في الموقع العام.",
      whatsappCardTitle: "زر التواصل العائم عبر واتساب",
      whatsappLabel: "رقم واتساب (بالصيغة الدولية)",
      whatsappHint:
        "أدخل الأرقام فقط مع مفتاح الدولة بدون علامة + أو مسافات (مثال: 201094166671).",
      testLink: "تجربة رابط واتساب",
      saveBtn: "حفظ الإعدادات",
      savedSuccess: "تم حفظ الإعدادات وتحديثها مباشرة.",
      invalidNumber:
        "يرجى إدخال رقم واتساب دولي صحيح (من 7 إلى 20 رقماً فقط).",
      saveError: "تعذر حفظ الإعدادات. يرجى مراجعة قواعد Firestore.",
    },
  },
};
