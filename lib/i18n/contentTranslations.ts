import type { Car, GalleryItem, LanguageCode } from "@/lib/types";

type LocalizedMap = Record<LanguageCode, string>;

const CATEGORY_TRANSLATIONS: Record<string, LocalizedMap> = {
  "Luxury Sedan": {
    en: "Luxury Sedan",
    ar: "سيدان فاخرة",
    fr: "Berline de Luxe",
    de: "Luxuslimousine",
    it: "Berlina di Lusso",
    ru: "Люксовый Седан",
  },
  "Luxury SUV": {
    en: "Luxury SUV",
    ar: "دفع رباعي فاخرة",
    fr: "SUV de Luxe",
    de: "Luxus-SUV",
    it: "SUV di Lusso",
    ru: "Люксовый Внедорожник",
  },
  "VIP Van": {
    en: "VIP Van",
    ar: "فان VIP",
    fr: "Van VIP",
    de: "VIP-Van",
    it: "Van VIP",
    ru: "VIP-Минивэн",
  },
  "Executive MPV": {
    en: "Executive MPV",
    ar: "عائلية تنفيذية MPV",
    fr: "Monospace Exécutif",
    de: "Executive-MPV",
    it: "MPV Executive",
    ru: "Бизнес-Минивэн",
  },
};

const GALLERY_TITLE_TRANSLATIONS: Record<string, LocalizedMap> = {
  "Cairo International Summit Fleet": {
    en: "Cairo International Summit Fleet",
    ar: "سيارات مؤتمرات القاهرة الدولية",
    fr: "Flotte du Sommet International du Caire",
    de: "Flotte für Internationale Gipfel in Kairo",
    it: "Flotta Summit Internazionale del Cairo",
    ru: "Автопарк Международного Саммита в Каире",
  },
  "Private Aviation Tarmac Transfer": {
    en: "Private Aviation Tarmac Transfer",
    ar: "استقبال الطيران الخاص من ساحة المطار",
    fr: "Transfert Aviation Privée sur Tarmac",
    de: "Privatjet-Transfer direkt am Vorfeld",
    it: "Transfer Aviazione Privata in Pista",
    ru: "VIP-Трансфер от Трапа Частного Самолета",
  },
  "Golden Hour by the Pyramids": {
    en: "Golden Hour by the Pyramids",
    ar: "لحظات الغروب عند الأهرامات",
    fr: "L'Heure Dorée près des Pyramides",
    de: "Goldene Stunde an den Pyramiden",
    it: "Ora d'Oro alle Piramidi",
    ru: "Золотой Час у Пирамид",
  },
  "Executive Studio — E-Class": {
    en: "Executive Studio — E-Class",
    ar: "استوديو الفخامة — مرسيدس E-Class",
    fr: "Studio Exécutif — Classe E",
    de: "Executive Studio — E-Klasse",
    it: "Studio Executive — Classe E",
    ru: "Представительский Класс — E-Class",
  },
  "V-Class Executive Lounge": {
    en: "V-Class Executive Lounge",
    ar: "صالة كبار الشخصيات — مرسيدس V-Class",
    fr: "Salon Exécutif Classe V",
    de: "V-Klasse Executive Lounge",
    it: "Lounge Executive Classe V",
    ru: "VIP-Лаунж — Mercedes V-Class",
  },
  "Land Cruiser Diplomatic Convoy": {
    en: "Land Cruiser Diplomatic Convoy",
    ar: "موكب لاند كروزر الدبلوماسي",
    fr: "Convoi Diplomatique Land Cruiser",
    de: "Land Cruiser Diplomaten-Konvoi",
    it: "Convoglio Diplomatico Land Cruiser",
    ru: "Дипломатический Кортеж Land Cruiser",
  },
};

const GALLERY_CAPTION_TRANSLATIONS: Record<string, LocalizedMap> = {
  "Coordinated executive sedans and VIP vans serving international delegates across five-star Cairo venues.":
    {
      en: "Coordinated executive sedans and VIP vans serving international delegates across five-star Cairo venues.",
      ar: "مجموعة متكاملة من سيارات السيدان التنفيذية وفانات VIP لخدمة الوفود الدولية في فنادق القاهرة الخمس نجوم.",
      fr: "Berlines exécutives et vans VIP coordonnés au service des délégations internationales dans les hôtels cinq étoiles du Caire.",
      de: "Koordinierte Business-Limousinen und VIP-Vans für internationale Delegationen an Fünf-Sterne-Standorten in Kairo.",
      it: "Berline executive e van VIP coordinati al servizio di delegazioni internazionali nei migliori hotel cinque stelle del Cairo.",
      ru: "Слаженный парк представительских седанов и VIP-минивэнов для международных делегаций в пятизвездочных отелях Каира.",
    },
  "Discreet, punctual tarmac-to-hotel VIP chauffeur reception at Cairo, Sharm El-Sheikh, and Hurghada airports.":
    {
      en: "Discreet, punctual tarmac-to-hotel VIP chauffeur reception at Cairo, Sharm El-Sheikh, and Hurghada airports.",
      ar: "استقبال خاص ودقيق بسائق محترف من ساحة المطار إلى الفندق في مطارات القاهرة وشرم الشيخ والغردقة.",
      fr: "Accueil VIP discret et ponctuel avec chauffeur du tarmac à l'hôtel aux aéroports du Caire, Charm el-Cheikh et Hurghada.",
      de: "Diskreter, pünktlicher VIP-Chauffeurservice vom Rollfeld bis zum Hotel an den Flughäfen Kairo, Sharm El-Sheikh und Hurghada.",
      it: "Accoglienza VIP discreta e puntuale con autista dalla pista all'hotel negli aeroporti del Cairo, Sharm El-Sheikh e Hurghada.",
      ru: "Конфиденциальная и пунктуальная VIP-встреча с водителем от трапа до отеля в аэропортах Каира, Шарм-эль-Шейха и Хургады.",
    },
  "Curated editorial portrait of our flagship executive fleet on the Giza plateau boulevard.":
    {
      en: "Curated editorial portrait of our flagship executive fleet on the Giza plateau boulevard.",
      ar: "لقطة حصرية لمعرضنا التنفيذي الفاخر على طريق هضبة أهرامات الجيزة.",
      fr: "Portrait éditorial de notre flotte exécutive phare sur le boulevard du plateau de Gizeh.",
      de: "Redaktionelles Porträt unserer Flaggschiff-Flotte auf dem Boulevard des Gizeh-Plateaus.",
      it: "Ritratto editoriale della nostra flotta executive ammiraglia lungo il viale dell'altopiano di Giza.",
      ru: "Редакционный портрет нашего флагманского представительского автопарка на бульваре плато Гиза.",
    },
  "Obsidian finish, immaculate detailing, and whisper-quiet cabin prepared before every handover.":
    {
      en: "Obsidian finish, immaculate detailing, and whisper-quiet cabin prepared before every handover.",
      ar: "طلاء أسود فاخر، عناية فائقة بالتفاصيل، ومقصورة هادئة مجهزة بعناية قبل كل رحلة.",
      fr: "Finition obsidienne, préparation irréprochable et habitacle silencieux avant chaque remise des clés.",
      de: "Obsidianschwarzes Finish, makellose Aufbereitung und flüsterleise Kabine vor jeder Übergabe.",
      it: "Finitura ossidiana, detailing impeccabile e abitacolo silenzioso preparato prima di ogni consegna.",
      ru: "Глубокий черный цвет, безупречный детейлинг и тихий салон, подготовленный перед каждой подачей.",
    },
  "Private mobile boardroom trusted by visiting dignitaries, film crews, and VIP families.":
    {
      en: "Private mobile boardroom trusted by visiting dignitaries, film crews, and VIP families.",
      ar: "غرفة اجتماعات متنقلة تحظى بثقة كبار الشخصيات وفرق التصوير والعائلات المتميزة.",
      fr: "Salle de réunion mobile privée plébiscitée par les dignitaires, équipes de tournage et familles VIP.",
      de: "Privater mobiler Konferenzraum, geschätzt von Würdenträgern, Filmteams und VIP-Familien.",
      it: "Sala riunioni mobile privata scelta da dignitari, troupe cinematografiche e famiglie VIP.",
      ru: "Приватный мобильный офис, которому доверяют официальные лица, съемочные группы и VIP-семьи.",
    },
  "Commanding 4x4 flagship presence for desert gala dinners, coastal summits, and grand openings.":
    {
      en: "Commanding 4x4 flagship presence for desert gala dinners, coastal summits, and grand openings.",
      ar: "حضور قوي لسيارات الدفع الرباعي الفاخرة لحفلات العشاء الصحراوية والقمم الساحلية والافتتاحات الكبرى.",
      fr: "Présence imposante en 4x4 pour dîners de gala dans le désert, sommets côtiers et grandes inaugurations.",
      de: "Souveräner 4x4-Auftritt für Wüsten-Galadinner, Küstengipfel und exklusive Eröffnungen.",
      it: "Presenza imponente 4x4 per cene di gala nel deserto, summit costieri e grandi inaugurazioni.",
      ru: "Внушительный внедорожник 4x4 для гала-ужинов в пустыне, прибрежных форумов и торжественных открытий.",
    },
};

const CAR_DESCRIPTION_TRANSLATIONS: Record<string, LocalizedMap> = {
  "Refined executive comfort engineered for Cairo business transfers, diplomatic itineraries, and seamless airport arrivals.":
    {
      en: "Refined executive comfort engineered for Cairo business transfers, diplomatic itineraries, and seamless airport arrivals.",
      ar: "راحة تنفيذية راقية مصممة لتنقلات رجال الأعمال في القاهرة والوفود الدبلوماسية واستقبال المطار السلس.",
      fr: "Confort exécutif raffiné conçu pour les transferts d'affaires au Caire, les itinéraires diplomatiques et les arrivées à l'aéroport.",
      de: "Kultivierter Executive-Komfort für Geschäftstransfers in Kairo, diplomatische Termine und reibungslose Flughafenankünfte.",
      it: "Comfort executive raffinato pensato per trasferimenti business al Cairo, itinerari diplomatici e arrivi in aeroporto.",
      ru: "Изысканный бизнес-комфорт для деловых поездок по Каиру, дипломатических маршрутов и трансферов из аэропорта.",
    },
  "Commanding presence and effortless highway poise for Cairo, North Coast, and Red Sea luxury escapes.":
    {
      en: "Commanding presence and effortless highway poise for Cairo, North Coast, and Red Sea luxury escapes.",
      ar: "حضور فخم وثبات رائع على الطرق السريعة لرحلات القاهرة والساحل الشمالي والبحر الأحمر.",
      fr: "Présence imposante et aisance sur autoroute pour vos escapades de luxe au Caire, sur la Côte Nord et en mer Rouge.",
      de: "Souveräne Präsenz und mühelose Autobahnkultur für luxuriöse Reisen nach Kairo, an die Nordküste und ans Rote Meer.",
      it: "Presenza imponente ed eleganza su strada per soggiorni di lusso tra Il Cairo, Costa Nord e Mar Rosso.",
      ru: "Впечатляющий облик и безупречная плавность хода для поездок в Каир, на Северное побережье и Красное море.",
    },
  "Egypt's icon of prestige and reliability—equally at home at five-star Giza resorts, Siwa excursions, and VIP convoys.":
    {
      en: "Egypt's icon of prestige and reliability—equally at home at five-star Giza resorts, Siwa excursions, and VIP convoys.",
      ar: "رمز الفخامة والموثوقية في مصر — مثالية لمنتجعات الجيزة الخمس نجوم ورحلات سيوة ومواكب كبار الشخصيات.",
      fr: "Icône de prestige et de fiabilité en Égypte, aussi à l'aise dans les palaces de Gizeh qu'en excursion à Siwa ou en convoi VIP.",
      de: "Ägyptens Ikone für Prestige und Zuverlässigkeit – perfekt für Fünf-Sterne-Resorts in Gizeh, Siwa-Ausflüge und VIP-Konvois.",
      it: "Icona di prestigio e affidabilità in Egitto, perfetta per i resort a cinque stelle di Giza, escursioni a Siwa e convogli VIP.",
      ru: "Символ престижа и надежности в Египте — идеален для пятизвездочных курортов Гизы, поездок в Сиву и VIP-кортежей.",
    },
  "First-class mobile lounge crafted for delegations, celebrity entourages, and private family tours across Egypt.":
    {
      en: "First-class mobile lounge crafted for delegations, celebrity entourages, and private family tours across Egypt.",
      ar: "صالة فاخرة متنقلة من الدرجة الأولى للوفود والمشاهير والجولات العائلية الخاصة في أنحاء مصر.",
      fr: "Salon mobile de première classe conçu pour les délégations, célébrités et circuits familiaux privés à travers l'Égypte.",
      de: "Erstklassige mobile Lounge für Delegationen, Prominente und private Familienreisen durch ganz Ägypten.",
      it: "Lounge mobile di prima classe creata per delegazioni, celebrità e tour familiari privati in tutto l'Egitto.",
      ru: "Мобильный салон первого класса для делегаций, звездных гостей и частных семейных туров по Египту.",
    },
  "Spacious lounge-grade MPV ideal for families and small groups seeking relaxed inter-city transfers from Cairo to Alexandria or Ain Sokhna.":
    {
      en: "Spacious lounge-grade MPV ideal for families and small groups seeking relaxed inter-city transfers from Cairo to Alexandria or Ain Sokhna.",
      ar: "سيارة عائلية فسيحة بمستوى صالات الضيافة مثالية للعائلات والمجموعات الصغيرة لرحلات القاهرة والإسكندرية والعين السخنة.",
      fr: "Monospace spacieux de grand confort idéal pour les familles et petits groupes entre Le Caire, Alexandrie et Ain Sokhna.",
      de: "Geräumiger Lounge-MPV, ideal für Familien und kleine Gruppen auf entspannten Transfers von Kairo nach Alexandria oder Ain Sokhna.",
      it: "Spazioso MPV di livello lounge, ideale per famiglie e piccoli gruppi tra Il Cairo, Alessandria e Ain Sokhna.",
      ru: "Просторный минивэн лаунж-класса для семей и небольших групп на маршрутах из Каира в Александрию или Айн-Сохну.",
    },
  "Futuristic panoramic luxury shuttle designed for unobstructed views of the Pyramids, Luxor temples, and Cairo's skyline.":
    {
      en: "Futuristic panoramic luxury shuttle designed for unobstructed views of the Pyramids, Luxor temples, and Cairo's skyline.",
      ar: "حافلة فاخرة بانورامية بتصميم مستقبلي تمنحك إطلالة رائعة على الأهرامات ومعابد الأقصر وأفق القاهرة.",
      fr: "Navette panoramique futuriste offrant une vue imprenable sur les Pyramides, les temples de Louxor et Le Caire.",
      de: "Futuristischer Panorama-Luxusshuttle für freie Sicht auf die Pyramiden, die Tempel von Luxor und die Skyline von Kairo.",
      it: "Shuttle panoramico futuristico progettato per viste spettacolari sulle Piramidi, i templi di Luxor e lo skyline del Cairo.",
      ru: "Футуристичный панорамный люкс-шаттл для впечатляющего обзора Пирамид, храмов Луксора и панорамы Каира.",
    },
};

const FEATURE_TRANSLATIONS: Record<string, LocalizedMap> = {
  "Nappa Leather Interior": {
    en: "Nappa Leather Interior",
    ar: "فرش جلد نابا فاخر",
    fr: "Intérieur Cuir Nappa",
    de: "Nappaleder-Interieur",
    it: "Interni in Pelle Nappa",
    ru: "Салон из Кожи Наппа",
  },
  "Ambient Lighting": {
    en: "Ambient Lighting",
    ar: "إضاءة داخلية محيطية",
    fr: "Éclairage d'Ambiance",
    de: "Ambientebeleuchtung",
    it: "Illuminazione Ambientale",
    ru: "Атмосферная Подсветка",
  },
  "Burmester Sound": {
    en: "Burmester Sound",
    ar: "نظام صوت بورمستر",
    fr: "Son Burmester",
    de: "Burmester-Soundsystem",
    it: "Audio Burmester",
    ru: "Аудиосистема Burmester",
  },
  "VIP Airport Meet & Greet": {
    en: "VIP Airport Meet & Greet",
    ar: "استقبال VIP في المطار",
    fr: "Accueil VIP Aéroport",
    de: "VIP-Flughafenempfang",
    it: "Accoglienza VIP Aeroporto",
    ru: "VIP-Встреча в Аэропорту",
  },
  "Tinted Privacy Glass": {
    en: "Tinted Privacy Glass",
    ar: "زجاج خصوصية مظلل",
    fr: "Vitres Teintées Privatives",
    de: "Getönte Privacy-Verglasung",
    it: "Vetri Privacy Oscurati",
    ru: "Тонированные Стекла",
  },
  "Panoramic Sky Lounge": {
    en: "Panoramic Sky Lounge",
    ar: "سقف بانورامي فاخر",
    fr: "Toit Panoramique Sky Lounge",
    de: "Panorama-Glasdach",
    it: "Tetto Panoramico Sky Lounge",
    ru: "Панорамная Крыша",
  },
  "Adaptive Air Suspension": {
    en: "Adaptive Air Suspension",
    ar: "نظام تعليق هوائي متكيف",
    fr: "Suspension Pneumatique Adaptative",
    de: "Adaptive Luftfederung",
    it: "Sospensioni Pneumatiche Adattive",
    ru: "Адаптивная Пневмоподвеска",
  },
  "4-Zone Climate Control": {
    en: "4-Zone Climate Control",
    ar: "تكييف رباعي المناطق",
    fr: "Climatisation 4 Zones",
    de: "4-Zonen-Klimaautomatik",
    it: "Climatizzatore 4 Zone",
    ru: "4-Зонный Климат-контроль",
  },
  "Wireless Apple CarPlay": {
    en: "Wireless Apple CarPlay",
    ar: "أبل كار بلاي لاسلكي",
    fr: "Apple CarPlay Sans Fil",
    de: "Kabelloses Apple CarPlay",
    it: "Apple CarPlay Wireless",
    ru: "Беспроводной Apple CarPlay",
  },
  "Executive Chauffeur Ready": {
    en: "Executive Chauffeur Ready",
    ar: "جاهزة بخدمة السائق التنفيذي",
    fr: "Chauffeur Exécutif Disponible",
    de: "Mit Executive-Chauffeur",
    it: "Pronta con Autista Executive",
    ru: "Доступен Бизнес-Водитель",
  },
  "Full-Time 4WD": {
    en: "Full-Time 4WD",
    ar: "دفع رباعي دائم 4WD",
    fr: "Transmission Intégrale 4x4",
    de: "Permanenter Allradantrieb",
    it: "Trazione Integrale 4WD",
    ru: "Постоянный Полный Привод",
  },
  "Cool Box & Rear Climate": {
    en: "Cool Box & Rear Climate",
    ar: "ثلاجة وتكييف خلفي مستقل",
    fr: "Glacière & Climatisation Arrière",
    de: "Kühlbox & Fond-Klimaanlage",
    it: "Frigo Box & Clima Posteriore",
    ru: "Холодильник и Задний Климат",
  },
  "Ventilated Leather Seats": {
    en: "Ventilated Leather Seats",
    ar: "مقاعد جلدية مهواة",
    fr: "Sièges Cuir Ventilés",
    de: "Belüftete Ledersitze",
    it: "Sedili in Pelle Ventilati",
    ru: "Вентилируемые Кожаные Сиденья",
  },
  "Long-Distance Comfort": {
    en: "Long-Distance Comfort",
    ar: "راحة فائقة للمسافات الطويلة",
    fr: "Confort Longue Distance",
    de: "Langstreckenkomfort",
    it: "Comfort Lunghe Distanze",
    ru: "Комфорт в Дальних Поездках",
  },
  "Desert & City Ready": {
    en: "Desert & City Ready",
    ar: "مثالية للمدينة والصحراء",
    fr: "Ville & Désert",
    de: "Stadt- & Wüstentauglich",
    it: "Città & Deserto",
    ru: "Для Города и Пустыни",
  },
  "Conference Face-to-Face Seating": {
    en: "Conference Face-to-Face Seating",
    ar: "مقاعد اجتماعات متقابلة",
    fr: "Sièges Conférence Face-à-Face",
    de: "Konferenz-Sitzgruppe",
    it: "Sedili Conferenza Vis-à-Vis",
    ru: "Конференц-Рассадка Салона",
  },
  "Electric Sliding Doors": {
    en: "Electric Sliding Doors",
    ar: "أبواب منزلقة كهربائية",
    fr: "Portes Coulissantes Électriques",
    de: "Elektrische Schiebetüren",
    it: "Porte Scorrevoli Elettriche",
    ru: "Электропривод Сдвижных Дверей",
  },
  "High-Speed Onboard Wi-Fi": {
    en: "High-Speed Onboard Wi-Fi",
    ar: "واي فاي عالي السرعة",
    fr: "Wi-Fi Haut Débit à Bord",
    de: "Highspeed-WLAN an Bord",
    it: "Wi-Fi ad Alta Velocità",
    ru: "Скоростной Wi-Fi в Салоне",
  },
  "USB-C at Every Seat": {
    en: "USB-C at Every Seat",
    ar: "منافذ USB-C لكل مقعد",
    fr: "USB-C à Chaque Place",
    de: "USB-C an jedem Platz",
    it: "USB-C per Ogni Posto",
    ru: "USB-C у Каждого Места",
  },
  "Chilled Refreshments": {
    en: "Chilled Refreshments",
    ar: "مشروبات باردة مجانية",
    fr: "Rafraîchissements Frais",
    de: "Gekühlte Erfrischungen",
    it: "Rinfreschi Freschi",
    ru: "Прохладительные Напитки",
  },
  "Reclining Captain Chairs": {
    en: "Reclining Captain Chairs",
    ar: "مقاعد كابتن قابلة للاستلقاء",
    fr: "Fauteuils Capitaine Inclinables",
    de: "Verstellbare Einzelsitze",
    it: "Poltrone Captain Reclinabili",
    ru: "Откидные Капитанские Кресла",
  },
  "Extended High Roof Cabin": {
    en: "Extended High Roof Cabin",
    ar: "سقف مرتفع لمقصورة أوسع",
    fr: "Toit Surélevé Spacieux",
    de: "Erhöhte Hochdach-Kabine",
    it: "Tetto Rialzato Spazioso",
    ru: "Высокая Крыша Салона",
  },
  "Dual Power Sliding Doors": {
    en: "Dual Power Sliding Doors",
    ar: "أبواب كهربائية مزدوجة",
    fr: "Doubles Portes Électriques",
    de: "Doppelte E-Schiebetüren",
    it: "Doppie Porte Elettriche",
    ru: "Две Сдвижные Электродвери",
  },
  "Tri-Zone Climate Control": {
    en: "Tri-Zone Climate Control",
    ar: "تكييف ثلاثي المناطق",
    fr: "Climatisation Tri-Zone",
    de: "3-Zonen-Klimaautomatik",
    it: "Climatizzatore Tri-Zona",
    ru: "3-Зонный Климат-контроль",
  },
  "Generous Luggage Bay": {
    en: "Generous Luggage Bay",
    ar: "مساحة حقائب واسعة جداً",
    fr: "Grand Coffre à Bagages",
    de: "Großzügiger Gepäckraum",
    it: "Ampio Vano Bagagli",
    ru: "Вместительный Багажник",
  },
  "Panoramic Lounge Windows": {
    en: "Panoramic Lounge Windows",
    ar: "نوافذ بانورامية واسعة",
    fr: "Fenêtres Panoramiques Lounge",
    de: "Panorama-Lounge-Fenster",
    it: "Finestrini Panoramici Lounge",
    ru: "Панорамные Окна Салона",
  },
  "Relaxation Captain Seats": {
    en: "Relaxation Captain Seats",
    ar: "مقاعد استرخاء فاخرة",
    fr: "Sièges Relaxation",
    de: "Relax-Einzelsitze",
    it: "Sedili Relax",
    ru: "Комфортные Кресла Релакс",
  },
  "64-Color Ambient Cabin": {
    en: "64-Color Ambient Cabin",
    ar: "إضاءة داخلية 64 لوناً",
    fr: "Ambiance Lumineuse 64 Couleurs",
    de: "64-Farben-Ambientelicht",
    it: "Luce Ambiente 64 Colori",
    ru: "64-Цветная Подсветка Салона",
  },
  "360° Surround View Safety": {
    en: "360° Surround View Safety",
    ar: "كاميرات أمان محيطية 360°",
    fr: "Caméra Sécurité 360°",
    de: "360°-Rundumsicht-Sicherheit",
    it: "Sicurezza Visione 360°",
    ru: "Круговой Обзор 360°",
  },
  "Ideal for Sightseeing Groups": {
    en: "Ideal for Sightseeing Groups",
    ar: "مثالية للمجموعات السياحية",
    fr: "Idéal pour Groupes Touristiques",
    de: "Ideal für Ausflugsgruppen",
    it: "Ideale per Gruppi Turistici",
    ru: "Идеально для Экскурсий",
  },
};

export function localizeCategory(category: string, lang: LanguageCode): string {
  const match = CATEGORY_TRANSLATIONS[category.trim()];
  return match ? match[lang] : category;
}

export function localizeGalleryItem(
  item: GalleryItem,
  lang: LanguageCode
): { title: string; caption: string } {
  const titleMatch = GALLERY_TITLE_TRANSLATIONS[item.title.trim()];
  const captionMatch = GALLERY_CAPTION_TRANSLATIONS[item.caption.trim()];
  return {
    title: titleMatch ? titleMatch[lang] : item.title,
    caption: captionMatch ? captionMatch[lang] : item.caption,
  };
}

export function localizeCarContent(
  car: Car,
  lang: LanguageCode
): { category: string; description: string; features: string[] } {
  const descMatch = CAR_DESCRIPTION_TRANSLATIONS[car.description.trim()];
  return {
    category: localizeCategory(car.category, lang),
    description: descMatch ? descMatch[lang] : car.description,
    features: (car.features || []).map((feat) => {
      const m = FEATURE_TRANSLATIONS[feat.trim()];
      return m ? m[lang] : feat;
    }),
  };
}

export function getViewerLoadingLabel(lang: LanguageCode): string {
  const map: LocalizedMap = {
    en: "360° Loading",
    ar: "جاري تحميل 360°",
    fr: "Chargement 360°",
    de: "360° wird geladen",
    it: "Caricamento 360°",
    ru: "Загрузка 360°",
  };
  return map[lang];
}

export function getViewer3dLabel(lang: LanguageCode): string {
  const map: LocalizedMap = {
    en: "3D Interactive",
    ar: "عرض ثلاثي الأبعاد",
    fr: "3D Interactif",
    de: "3D Interaktiv",
    it: "3D Interattivo",
    ru: "3D Интерактив",
  };
  return map[lang];
}
