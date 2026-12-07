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
    listening: string;
    emptyTitle: string;
    emptySubtitle: string;
    datesLabel: string;
    pickupLabel: string;
    tripPlanLabel: string;
    statusPrefix: string;
    whatsapp: string;
    call: string;
    updateError: string;
  };
  fleet: {
    title: string;
    subtitle: string;
    seedBtn: string;
    seedDemo360Btn: string;
    seedDemo360Success: string;
    addBtn: string;
    editModalTitle: string;
    addModalTitle: string;
    nameLabel: string;
    brandLabel: string;
    categoryLabel: string;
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
    spinTitle: string;
    spinDesc: string;
    framesReady: string;
    videoTitle: string;
    videoSub: string;
    batchTitle: string;
    batchSub: string;
    extractingLabel: (cur: number, total: number) => string;
    compressingLabel: (cur: number, total: number) => string;
    uploadingLabel: (cur: number, total: number) => string;
    previewHint: string;
    clearFrames: string;
    coverLabel: string;
    coverPlaceholder: string;
    uploadCover: string;
    modelLabel: string;
    uploadModel: string;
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
      listening: "Listening for live reservations...",
      emptyTitle: "No reservations in this view",
      emptySubtitle:
        "New inquiries submitted on the public site appear here instantly.",
      datesLabel: "Dates:",
      pickupLabel: "Pick-up:",
      tripPlanLabel: "Trip Plan:",
      statusPrefix: "Status:",
      whatsapp: "WhatsApp",
      call: "Call",
      updateError: "Failed to update status. Check Firestore rules.",
    },
    fleet: {
      title: "Fleet Vehicles",
      subtitle:
        "Upload a 360° walk-around video or batch photos to auto-generate a 60fps interactive showroom turntable.",
      seedBtn: "Seed 6 Sample Cars",
      seedDemo360Btn: "Sync V-Class 360° Studio",
      seedDemo360Success:
        "Synced Mercedes-Benz V-Class VIP with studio-matched 360° turntable frames! Open the Catalogue to test smooth 60fps rotation.",
      addBtn: "Add Vehicle",
      editModalTitle: "Edit Vehicle",
      addModalTitle: "Add New Vehicle",
      nameLabel: "Vehicle Name *",
      brandLabel: "Brand *",
      categoryLabel: "Category *",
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
      spinTitle: "Automatic 360° Showroom Turntable",
      spinDesc:
        "Record a smooth walk-around video on your phone (or upload a batch of photos). We automatically extract & compress 36 lightweight WebP frames and set the cover photo.",
      framesReady: "frames ready",
      videoTitle: "360° Walk-Around Video",
      videoSub: ".MP4, .MOV, .WEBM → auto-extracts 36 WebP frames",
      batchTitle: "Batch 360° Photos",
      batchSub: "Select multiple photos → auto-sorted & WebP compressed",
      extractingLabel: (c, t) => `Generating 360° view: ${c}/${t} frames...`,
      compressingLabel: (c, t) => `Optimizing 360° photos: ${c}/${t} frames...`,
      uploadingLabel: (c, t) => `Uploading 360° frames to cloud: ${c}/${t}...`,
      previewHint: "Preview of extracted 360° frames (Frame 1 = Cover Photo)",
      clearFrames: "Clear 360° frames",
      coverLabel: "Cover Photo * (Auto-filled from Frame 1)",
      coverPlaceholder: "https://... or upload below",
      uploadCover: "Upload Custom Cover",
      modelLabel: "3D Model (.glb, Optional)",
      uploadModel: "Upload .GLB Model",
      updateBtn: "Update Vehicle",
      saveBtn: "Save Vehicle",
      loading: "Loading fleet...",
      seatsUnit: "seats",
      bagsUnit: "bags",
      visible: "Visible",
      hidden: "Hidden",
      deleteConfirm: (name) => `Delete "${name}" from Firestore?`,
      requiredError:
        "Vehicle name, brand, and either a 360° video/photos or cover photo are required.",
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
  },

  ar: {
    dir: "rtl",
    gate: {
      title: "بوابة إدارة JOY",
      subtitle:
        "أدخل كلمة مرور البوابة لإدارة الحجوزات وأسطول السيارات ومعرض الصور.",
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
      fleet: "إدارة الأسطول",
      gallery: "معرض الصور",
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
      listening: "جاري متابعة الحجوزات المباشرة...",
      emptyTitle: "لا توجد حجوزات في هذا القسم",
      emptySubtitle:
        "تظهر طلبات الحجز الجديدة المرسلة من الموقع العام هنا فوراً.",
      datesLabel: "التواريخ:",
      pickupLabel: "موقع الاستلام:",
      tripPlanLabel: "خطة الرحلة:",
      statusPrefix: "الحالة:",
      whatsapp: "واتساب",
      call: "اتصال",
      updateError: "تعذر تحديث الحالة. يرجى مراجعة قواعد Firestore.",
    },
    fleet: {
      title: "سيارات الأسطول",
      subtitle:
        "ارفع فيديو 360° حول السيارة أو مجموعة صور لإنشاء عرض تفاعلي سلس تلقائياً بسرعة 60 إطار/ثانية.",
      seedBtn: "إضافة 6 سيارات تجريبية",
      seedDemo360Btn: "تفعيل 360° لمرسيدس V-Class",
      seedDemo360Success:
        "تم تحديث مرسيدس V-Class VIP بإطارات 360° الاستوديو المتطابقة! افتح الأسطول لتجربة التدوير السلس.",
      addBtn: "إضافة سيارة",
      editModalTitle: "تعديل بيانات السيارة",
      addModalTitle: "إضافة سيارة جديدة",
      nameLabel: "اسم السيارة *",
      brandLabel: "الماركة *",
      categoryLabel: "الفئة *",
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
      toggleVisible: "ظاهرة في الأسطول العام",
      featuresLabel: "المميزات الرئيسية (مفصولة بفاصلة)",
      descriptionLabel: "الوصف",
      spinTitle: "إنشاء عرض 360° تفاعلي تلقائياً",
      spinDesc:
        "صوّر فيديو سريع حول السيارة بهاتفك (أو ارفع مجموعة صور). نقوم تلقائياً باستخراج وضغط 36 إطاراً خفيفاً بصيغة WebP وتعيين صورة الغلاف.",
      framesReady: "إطار جاهز",
      videoTitle: "فيديو 360° حول السيارة",
      videoSub: "MP4 / MOV / WEBM ← استخراج 36 إطار WebP تلقائياً",
      batchTitle: "مجموعة صور 360°",
      batchSub: "اختر عدة صور ← ترتيب تلقائي وضغط WebP",
      extractingLabel: (c, t) => `جاري إنشاء عرض 360°: ${c}/${t} إطار...`,
      compressingLabel: (c, t) => `جاري تحسين صور 360°: ${c}/${t} إطار...`,
      uploadingLabel: (c, t) => `جاري رفع إطارات 360° للسحابة: ${c}/${t}...`,
      previewHint: "معاينة إطارات 360° المستخرجة (الإطار 1 = صورة الغلاف)",
      clearFrames: "مسح إطارات 360°",
      coverLabel: "صورة الغلاف * (تُملأ تلقائياً من الإطار 1)",
      coverPlaceholder: "https://... أو ارفع صورة بالأسفل",
      uploadCover: "رفع صورة غلاف مخصصة",
      modelLabel: "نموذج ثلاثي الأبعاد (.glb - اختياري)",
      uploadModel: "رفع ملف .GLB",
      updateBtn: "حفظ التعديلات",
      saveBtn: "حفظ السيارة",
      loading: "جاري تحميل الأسطول...",
      seatsUnit: "ركاب",
      bagsUnit: "حقائب",
      visible: "ظاهرة",
      hidden: "مخفية",
      deleteConfirm: (name) => `هل أنت متأكد من حذف "${name}" من قاعدة البيانات؟`,
      requiredError:
        "يرجى إدخال اسم السيارة والماركة ورفع فيديو/صور 360° أو صورة غلاف.",
    },
    gallery: {
      title: "معرض الصور الرئيسي",
      subtitle:
        "ارفع الصور عبر Vercel Blob، حدد التصنيف والعنوان، وأدر الصور الظاهرة في الصفحة الرئيسية.",
      seedBtn: "إضافة صور تجريبية للمعرض",
      addCardTitle: "إضافة صورة جديدة للمعرض",
      titleLabel: "العنوان *",
      titlePlaceholder: "أسطول مؤتمر القاهرة الاقتصادي",
      categoryLabel: "التصنيف *",
      categories: {
        Events: "المؤتمرات والفعاليات",
        "VIP / Celebrities": "كبار الشخصيات والمشاهير",
        Portraits: "لقطات الأسطول",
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
  },
};
