export type LanguageCode = 'ha' | 'en' | 'fr' | 'ar' | 'sw' | 'yo' | 'ig' | 'pt';

export interface LanguageOption {
  code: LanguageCode;
  nativeName: string;
  region: string;
  dir: 'ltr' | 'rtl';
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'ha', nativeName: 'Hausa', region: 'West Africa', dir: 'ltr' },
  { code: 'en', nativeName: 'English', region: 'Global', dir: 'ltr' },
  { code: 'fr', nativeName: 'Français', region: 'Africa & Global', dir: 'ltr' },
  { code: 'ar', nativeName: 'العربية', region: 'North Africa & Global', dir: 'rtl' },
  { code: 'sw', nativeName: 'Kiswahili', region: 'East Africa', dir: 'ltr' },
  { code: 'yo', nativeName: 'Yorùbá', region: 'Nigeria / West Africa', dir: 'ltr' },
  { code: 'ig', nativeName: 'Igbo', region: 'Nigeria / West Africa', dir: 'ltr' },
  { code: 'pt', nativeName: 'Português', region: 'Lusophone Africa & Global', dir: 'ltr' },
];

export interface UIStrings {
  nav: {
    animals: string;
    poultry: string;
    medicines: string;
    diseases: string;
    tools: string;
    cta: string;
  };
  theme: {
    dark: string;
    light: string;
    langLabel: string;
  };
  hero: {
    kicker: string;
    title: string;
    subtitle: string;
    primaryBtn: string;
    secondaryBtn: string;
    statAnimals: string;
    statMedicines: string;
    statDiseases: string;
    statRules: string;
  };
  spotlights: {
    labKicker: string;
    labTitle: string;
    labDesc: string;
    labBtn: string;
    fishBtn: string;
    premiumKicker: string;
    premiumTitle: string;
    premiumDesc: string;
    premiumBtn: string;
  };
  home: {
    chooseAnimal: string;
    chooseAnimalSub: string;
    viewAllAnimals: string;
    medCardTitle: string;
    medCardDesc: string;
    poultryCardTitle: string;
    poultryCardDesc: string;
    rulesCardTitle: string;
    rulesCardDesc: string;
    emergencyTitle: string;
    emergencySub: string;
    viewAllDiseases: string;
    viewFirstAid: string;
  };
  premium: {
    kicker: string;
    title: string;
    subtitle: string;
    tabPlan: string;
    tabAI: string;
    freeTitle: string;
    freePrice: string;
    freeDesc: string;
    freeFeatures: string[];
    proTitle: string;
    proPriceNaira: string;
    proPriceUsd: string;
    proCycle: string;
    proDesc: string;
    proFeatures: string[];
    unlockBtn: string;
    unlockedBtn: string;
    lockBtn: string;
    previewNote: string;
    activeStatus: string;
    aiLockedTitle: string;
    aiLockedDesc: string;
    aiHeading: string;
    aiSub: string;
    aiWelcome: string;
    aiSpeciesLabel: string;
    aiSpeciesAll: string;
    aiPlaceholder: string;
    aiSend: string;
    aiThinking: string;
    aiCopy: string;
    aiCopied: string;
    aiClear: string;
    aiExamplesLabel: string;
    aiExamples: string[];
    aiSafetyNote: string;
    aiErrorFallback: string;
    aiOfflineError: string;
  };
  footer: {
    safetyTitle: string;
    safetyBody: string;
    tagline: string;
    farmLab: string;
    fishRabbit: string;
    principles: string;
    premiumAI: string;
    copyright: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, UIStrings> = {
  ha: {
    nav: {
      animals: 'Dabbobi',
      poultry: 'Kaji',
      medicines: 'Magunguna',
      diseases: 'Cututtuka',
      tools: 'Kayan Aiki',
      cta: 'Premium & AI',
    },
    theme: { dark: 'Yanayin Dare', light: 'Yanayin Rana', langLabel: 'Harshe' },
    hero: {
      kicker: 'Jagorar manoma · Afirka da duniya · Harsuna 8',
      title: 'Koyi kiwon dabbobi cikin tsari, lafiya da riba mai ɗorewa.',
      subtitle:
        'Cikakkiyar manhajar koyon kiwon kaji, shanu, akuya, tumaki, zomo, kifi da sauran dabbobi. Ta haɗa magunguna da adadin sha, gidan gwaji mai motsi, da AI mai amsa tambayoyi mataki-mataki.',
      primaryBtn: 'Cibiyar Kaji & Sirrika',
      secondaryBtn: 'Magunguna da Adadin Sha',
      statAnimals: 'Nau’ikan dabbobi da kiwo',
      statMedicines: 'Magunguna da adadin sha',
      statDiseases: 'Cututtuka da hanyoyin magani',
      statRules: 'Ƙa’idojin kiwo na gari',
    },
    spotlights: {
      labKicker: 'Gidan Gwaji · Kayan Aiki Guda Huɗu Masu Motsi',
      labTitle: 'Gwada gidan kaji mai motsi, zanen gini, haɗin magani da girman broiler.',
      labDesc:
        'Sarrafa zafi, labule da fanka ka ga yadda kaji suke amsawa; zana girman gidan kaji da kasafin kuɗi (₦); bincika haɗin magunguna; ka kuma kalli broiler yana girma har ranar riba.',
      labBtn: 'Buɗe Gidan Gwaji',
      fishBtn: 'Kifi & Zomo',
      premiumKicker: 'Sabon Tsarin Premium · AI Masanin Kiwo',
      premiumTitle: 'Tambayi AI kowace matsalar dabba — ya baka amsa mataki-mataki.',
      premiumDesc:
        'Rubuta kamar: “Kazana ta kamu da ciwon calcium” ko “Kaji na suna kashin jini” — AI mai basira zai baka dalili, magani, adadin sha, da rigakafi a yaren da ka zaɓa.',
      premiumBtn: 'Buɗe Premium & AI',
    },
    home: {
      chooseAnimal: 'Zaɓi dabbar da kake son koya',
      chooseAnimalSub: 'Daga tsarin gida da abinci har zuwa jadawalin allura da riba.',
      viewAllAnimals: 'Duba dukkan dabbobi',
      medCardTitle: 'Magunguna da Adadin Sha',
      medCardDesc: 'Sunayen magungunan dabbobi, kalkuletan auna gram/ml a ruwa, da lokacin jira kafin yanka.',
      poultryCardTitle: 'Cibiyar Kaji & Alamomin Ciwo',
      poultryCardDesc: 'Duba jikin kaza da launin kashi, kalandar zuba kaji da riba, da sirrikan masu kiwo.',
      rulesCardTitle: 'Ƙa’idojin Kiwo 7',
      rulesCardDesc: 'Muhimman ƙa’idojin tsafta da tsaron gona tare da gwajin tsafta na kai tsaye.',
      emergencyTitle: 'Cututtukan gaggawa da ya kamata ka sani',
      emergencySub: 'Sanin alamominsu da wuri yana ceton dukkan garke.',
      viewAllDiseases: 'Duba dukkan cututtuka',
      viewFirstAid: 'Duba taimakon farko',
    },
    premium: {
      kicker: 'Tsarin Premium · Afirka da Duniya',
      title: 'Samu AI Masanin Kiwo mai amsa kowace tambaya mataki-mataki',
      subtitle:
        'Canja yare zuwa Hausa, English, Français, العربية, Kiswahili, Yorùbá, Igbo ko Português — AI zai fahimci matsalar dabbobinka ya baka mafita mai aiki nan take.',
      tabPlan: 'Tsarin Premium',
      tabAI: 'AI Masanin Kiwo',
      freeTitle: 'Tsarin Kyauta (Free)',
      freePrice: '₦0 / $0',
      freeDesc: 'Kayan aikin koyo na yau da kullum da duk jagororin kiwo.',
      freeFeatures: [
        'Jagororin dabbobi 8 da jadawalin allura',
        'Kundin magunguna 25 da kalkuletan ruwa',
        'Gidan Gwaji mai motsi da zanen gida',
        'Littafin gona da amfani offline (PWA)',
      ],
      proTitle: 'Tsarin Premium (AI)',
      proPriceNaira: '₦2,500',
      proPriceUsd: '$2.50',
      proCycle: '/ wata',
      proDesc: 'Cikakken iko akan AI mai basira da ke aiki da dukkan harsuna 8.',
      proFeatures: [
        'AI Masanin Kiwo mara iyaka (24/7)',
        'Binciken cututtuka da magani mataki-mataki',
        'Yana amsa tambayoyi a harsuna 8 na Afirka da duniya',
        'Yana ba da adadin sha, haɗin magani da lokacin jira',
        'Tattaunawa mai ci gaba don bin sawun jinyar garke',
      ],
      unlockBtn: 'Kunna Gwajin Premium (Kyauta Yanzu)',
      unlockedBtn: 'Premium Yana Aiki — Buɗe AI',
      lockBtn: 'Koma Tsarin Kyauta',
      previewNote:
        'Sanarwa: Wannan buɗewar Premium tsarin gwaji ne (Preview) a cikin na’urarka — ba a cire kuɗi ko neman katin banki ba.',
      activeStatus: 'Premium Yana Aiki',
      aiLockedTitle: 'AI Masanin Kiwo yana cikin tsarin Premium',
      aiLockedDesc:
        'Kunna gwajin Premium don fara tambayar AI game da cututtukan kaji, shanu, akuya, kifi da zomo mataki-mataki.',
      aiHeading: 'AI Masanin Kiwo (Mataki-Mataki)',
      aiSub: 'Rubuta matsalar dabbobinka a yaren da ka zaɓa — zai baka mafita nan take.',
      aiWelcome:
        'Barka da zuwa! Rubuta tambayarka game da kowace dabba — misali ciwon rashin calcium, kashin jini, mura, ko abinci — zan baka bayani mataki-mataki.',
      aiSpeciesLabel: 'Zaɓi dabba:',
      aiSpeciesAll: 'Duk dabbobi',
      aiPlaceholder: 'Rubuta tambayarka (misali: Kazana ta kamu da ciwon calcium, ta kasa tashi...)',
      aiSend: 'Aika Tambaya',
      aiThinking: 'AI yana nazari...',
      aiCopy: 'Kwafi Amsa',
      aiCopied: 'An Kwafi',
      aiClear: 'Share Tattaunawa',
      aiExamplesLabel: 'Gwada waɗannan tambayoyi:',
      aiExamples: [
        'Kazana ta kamu da ciwon rashin calcium (kwanan ta masu laushi / ta kasa tashi). Me zan yi mataki-mataki?',
        'Kaji na broiler ’yan mako 3 suna kashin jini da sanyin jiki. Wane magani da adadi zan zuba a ruwa?',
        'Awakina suna gudawa mai wari da zazzaɓi a lokacin damina. Ta yaya zan ceto su?',
        'Kifi na catfish suna hawa saman ruwa suna buɗe baki. Me yake faruwa da yadda zan gyara?',
      ],
      aiSafetyNote:
        'Ka’ida: Koyaushe ka karanta % ƙarfin kwalbar magani, ka auna adadin daidai da sirinji/ma’auni, kuma ka cika lokacin jira (withdrawal period) kafin yanka ko sayar da ƙwai.',
      aiErrorFallback: 'Ba a sami amsa daga AI ba a yanzu. Da fatan a sake gwadawa.',
      aiOfflineError: 'Babu haɗin intanet — AI na buƙatar intanet don amsa sababbin tambayoyi.',
    },
    footer: {
      safetyTitle: 'Ƙa’idar Amfani da Magani:',
      safetyBody:
        'Koyaushe ka karanta takardar jikin kwalbar magani don tabbatar da ƙarfinsa (% concentration), ka auna adadin da sirinji ko ma’auni mai daidai, kuma ka kiyaye lokacin jira (withdrawal period) kafin yanka dabba ko sayar da ƙwai da madara.',
      tagline: 'Ilimin kiwon dabbobi, tsaftar gona da rigakafin cututtuka a harsuna 8.',
      farmLab: 'Gidan Gwaji',
      fishRabbit: 'Kifi & Zomo',
      principles: 'Ƙa’idoji',
      premiumAI: 'Premium & AI',
      copyright: 'Duk ajiyayyun bayananku suna zama a wayarku ko kwamfutarku.',
    },
  },
  en: {
    nav: {
      animals: 'Livestock',
      poultry: 'Poultry',
      medicines: 'Medicines',
      diseases: 'Diseases',
      tools: 'Tools',
      cta: 'Premium & AI',
    },
    theme: { dark: 'Dark Mode', light: 'Light Mode', langLabel: 'Language' },
    hero: {
      kicker: 'Farmers’ guide · Africa & Global · 8 Languages',
      title: 'Master livestock farming with precision, health, and lasting profit.',
      subtitle:
        'Complete manual for poultry, cattle, goats, sheep, rabbits, fish, and more. Includes drug dosages, interactive farm simulators, and a multilingual step-by-step AI advisor.',
      primaryBtn: 'Poultry Hub & Secrets',
      secondaryBtn: 'Medicines & Dosages',
      statAnimals: 'Livestock species covered',
      statMedicines: 'Medicines & water dosages',
      statDiseases: 'Diseases & treatments',
      statRules: 'Core husbandry rules',
    },
    spotlights: {
      labKicker: 'Farm Lab · Four Interactive Simulators',
      labTitle: 'Test a live poultry house, floorplan designer, drug checker, and 42-day growth.',
      labDesc:
        'Control temperature, curtains, and fans to watch flock behavior; design house dimensions and budgets; check medicine compatibility; and simulate broiler profit day by day.',
      labBtn: 'Open Farm Lab',
      fishBtn: 'Fish & Rabbits',
      premiumKicker: 'New Premium Plan · AI Farming Advisor',
      premiumTitle: 'Ask AI any livestock problem — get clear step-by-step solutions.',
      premiumDesc:
        'Ask things like “My hen has calcium deficiency” or “My broilers have bloody droppings” — get exact causes, dosage rates, withdrawal rules, and prevention in your chosen language.',
      premiumBtn: 'Open Premium & AI',
    },
    home: {
      chooseAnimal: 'Choose an animal guide to learn',
      chooseAnimalSub: 'From housing and feed mixes to vaccine schedules and profit planning.',
      viewAllAnimals: 'View all animals',
      medCardTitle: 'Medicines & Water Dosages',
      medCardDesc: 'Drug directory, live gram/ml water dosage calculator, and withdrawal period guide.',
      poultryCardTitle: 'Poultry Hub & Diagnostics',
      poultryCardDesc: 'Interactive bird anatomy symptoms, droppings color guide, layers log, and seasons.',
      rulesCardTitle: '7 Husbandry Rules',
      rulesCardDesc: 'Essential biosecurity and sanitation principles with an interactive self-audit.',
      emergencyTitle: 'Emergency diseases every farmer should know',
      emergencySub: 'Spotting warning signs early protects your entire flock or herd.',
      viewAllDiseases: 'View all diseases',
      viewFirstAid: 'View first aid',
    },
    premium: {
      kicker: 'Premium Plan · Africa & Global',
      title: 'Unlock a smart AI Farming Advisor that answers step by step',
      subtitle:
        'Switch between Hausa, English, Français, العربية, Kiswahili, Yorùbá, Igbo, and Português — the AI responds fluently in your exact selected language.',
      tabPlan: 'Premium Plan',
      tabAI: 'AI Farm Advisor',
      freeTitle: 'Free Plan',
      freePrice: '$0 / ₦0',
      freeDesc: 'All core farming guides, calculators, and offline tools.',
      freeFeatures: [
        '8 livestock guides with vaccine calendars',
        '25 medicines & live water dosage calculator',
        'Interactive Farm Lab & floorplan designer',
        'Farm record book & offline PWA access',
      ],
      proTitle: 'Premium Plan (AI)',
      proPriceNaira: '₦2,500',
      proPriceUsd: '$2.50',
      proCycle: '/ month',
      proDesc: 'Full access to the multilingual AI Farming Advisor across all 8 languages.',
      proFeatures: [
        'Unlimited 24/7 AI step-by-step troubleshooting',
        'Automatic response in all 8 African & global languages',
        'Nutrition, supplement, dosage & withdrawal guidance',
        'Species-specific drug safety & mixing warnings',
        'Multi-turn follow-up conversation for active cases',
      ],
      unlockBtn: 'Activate Premium Preview (Free)',
      unlockedBtn: 'Premium Active — Open AI',
      lockBtn: 'Switch Back to Free',
      previewNote:
        'Note: Premium activation here is a local preview mode — no payment or card details are collected.',
      activeStatus: 'Premium Active',
      aiLockedTitle: 'AI Farm Advisor is part of Premium',
      aiLockedDesc:
        'Activate the Premium preview to ask step-by-step questions about poultry, cattle, goats, fish, and rabbits.',
      aiHeading: 'AI Farm Advisor (Step-by-Step)',
      aiSub: 'Describe any symptom or feeding challenge in your selected language.',
      aiWelcome:
        'Welcome! Ask any livestock or poultry question — such as calcium deficiency, bloody droppings, CRD, or feed mixes — and I will respond step by step.',
      aiSpeciesLabel: 'Focus animal:',
      aiSpeciesAll: 'All animals',
      aiPlaceholder: 'Ask your question (e.g., My hen has calcium deficiency and soft eggshells...)',
      aiSend: 'Send Question',
      aiThinking: 'Analyzing your question...',
      aiCopy: 'Copy Answer',
      aiCopied: 'Copied',
      aiClear: 'Clear Chat',
      aiExamplesLabel: 'Try these questions:',
      aiExamples: [
        'My laying hen has calcium deficiency (soft shells and weak legs). What should I do step by step?',
        'My 3-week-old broilers have bloody droppings and droopiness. Which medicine and dose per liter?',
        'My goats have watery diarrhea and fever during the rainy season. How do I save them step by step?',
        'My catfish are gasping at the water surface. What is wrong and how do I fix the pond right now?',
      ],
      aiSafetyNote:
        'Rule: Always verify the % concentration on the product label, measure precisely with a syringe or scale, and strictly observe withdrawal periods before meat, egg, or milk sale.',
      aiErrorFallback: 'Could not get a response from the AI right now. Please try again.',
      aiOfflineError: 'No internet connection — AI requires internet to answer new questions.',
    },
    footer: {
      safetyTitle: 'Safe Medicine Rule:',
      safetyBody:
        'Always read the concentration (%) on the bottle label, measure doses accurately with a syringe or scale, and observe the full withdrawal period before slaughter or selling eggs and milk.',
      tagline: 'Livestock farming, biosecurity, and disease control in 8 languages.',
      farmLab: 'Farm Lab',
      fishRabbit: 'Fish & Rabbits',
      principles: 'Rules',
      premiumAI: 'Premium & AI',
      copyright: 'All saved farm records stay privately on your device.',
    },
  },
  fr: {
    nav: {
      animals: 'Élevage',
      poultry: 'Volaille',
      medicines: 'Médicaments',
      diseases: 'Maladies',
      tools: 'Outils',
      cta: 'Premium & IA',
    },
    theme: { dark: 'Mode Sombre', light: 'Mode Clair', langLabel: 'Langue' },
    hero: {
      kicker: 'Guide d’éleveur · Afrique & Monde · 8 Langues',
      title: 'Maîtrisez l’élevage avec méthode, santé et rentabilité durable.',
      subtitle:
        'Manuel complet pour volailles, bovins, chèvres, moutons, lapins et poissons. Inclut dosages, simulateurs interactifs et conseiller IA étape par étape.',
      primaryBtn: 'Centre Volaille',
      secondaryBtn: 'Médicaments & Doses',
      statAnimals: 'Espèces animales couvertes',
      statMedicines: 'Médicaments et dosages',
      statDiseases: 'Maladies et traitements',
      statRules: 'Règles d’or d’élevage',
    },
    spotlights: {
      labKicker: 'Laboratoire · Quatre Simulateurs Interactifs',
      labTitle: 'Testez un poulailler animé, un plan de bâtiment, les mélanges et la croissance.',
      labDesc:
        'Réglez chaleur, rideaux et ventilateurs en direct ; concevez les dimensions du poulailler ; vérifiez la compatibilité des médicaments ; simulez les bénéfices sur 42 jours.',
      labBtn: 'Ouvrir le Labo',
      fishBtn: 'Poissons & Lapins',
      premiumKicker: 'Nouveau Premium · Conseiller IA',
      premiumTitle: 'Posez toute question d’élevage — l’IA répond étape par étape.',
      premiumDesc:
        'Demandez par exemple : « Ma poule manque de calcium » — obtenez causes, dosages, délai d’attente et prévention en français.',
      premiumBtn: 'Ouvrir Premium & IA',
    },
    home: {
      chooseAnimal: 'Choisissez un animal à apprendre',
      chooseAnimalSub: 'Logement, alimentation, calendrier vaccinal et rentabilité.',
      viewAllAnimals: 'Voir tous les animaux',
      medCardTitle: 'Médicaments & Dosages',
      medCardDesc: 'Répertoire des produits, calculateur g/ml et délais d’attente.',
      poultryCardTitle: 'Centre Volaille & Diagnostic',
      poultryCardDesc: 'Symptômes anatomiques, couleur des fientes, ponte et saisons.',
      rulesCardTitle: '7 Règles d’Élevage',
      rulesCardDesc: 'Principes essentiels de biosécurité avec audit interactif.',
      emergencyTitle: 'Maladies d’urgence à connaître',
      emergencySub: 'Repérer les signes tôt protège tout le troupeau.',
      viewAllDiseases: 'Voir toutes les maladies',
      viewFirstAid: 'Voir les premiers soins',
    },
    premium: {
      kicker: 'Offre Premium · Afrique & Monde',
      title: 'Débloquez un conseiller IA intelligent qui répond étape par étape',
      subtitle:
        'Changez la langue parmi 8 langues africaines et mondiales — l’IA répond dans la langue choisie.',
      tabPlan: 'Offre Premium',
      tabAI: 'Conseiller IA',
      freeTitle: 'Gratuit',
      freePrice: '0 € / 0 ₦',
      freeDesc: 'Tous les guides de base, calculateurs et mode hors ligne.',
      freeFeatures: [
        '8 guides d’élevage et vaccins',
        '25 médicaments et calculateur d’eau',
        'Laboratoire interactif et plan de bâtiment',
        'Carnet d’élevage hors ligne (PWA)',
      ],
      proTitle: 'Premium (IA)',
      proPriceNaira: '₦2,500',
      proPriceUsd: '$2.50',
      proCycle: '/ mois',
      proDesc: 'Accès complet au conseiller IA multilingue.',
      proFeatures: [
        'Conseiller IA étape par étape 24h/24',
        'Réponses dans les 8 langues africaines et mondiales',
        'Dosages précis, compatibilités et délais d’attente',
        'Alertes de toxicité selon l’espèce',
        'Conversation suivie pour gérer vos cas',
      ],
      unlockBtn: 'Activer l’aperçu Premium (Gratuit)',
      unlockedBtn: 'Premium Actif — Ouvrir l’IA',
      lockBtn: 'Revenir au Gratuit',
      previewNote: 'Mode aperçu local : aucun paiement ni carte bancaire requis.',
      activeStatus: 'Premium Actif',
      aiLockedTitle: 'Le conseiller IA fait partie du Premium',
      aiLockedDesc: 'Activez l’aperçu Premium pour poser vos questions étape par étape.',
      aiHeading: 'Conseiller IA (Étape par Étape)',
      aiSub: 'Décrivez un symptôme ou un problème dans votre langue.',
      aiWelcome: 'Bienvenue ! Posez toute question sur vos animaux pour recevoir un plan clair étape par étape.',
      aiSpeciesLabel: 'Animal :',
      aiSpeciesAll: 'Tous les animaux',
      aiPlaceholder: 'Écrivez votre question (ex: Ma poule manque de calcium...)',
      aiSend: 'Envoyer',
      aiThinking: 'Analyse en cours...',
      aiCopy: 'Copier',
      aiCopied: 'Copié',
      aiClear: 'Effacer',
      aiExamplesLabel: 'Exemples rapides :',
      aiExamples: [
        'Ma poule pondeuse manque de calcium (coquilles molles). Que faire étape par étape ?',
        'Mes poulets de 3 semaines ont des fientes sanglantes. Quel traitement et dosage ?',
        'Mes chèvres ont de la diarrhée et de la fièvre en saison des pluies. Que faire ?',
        'Mes poissons-chats pipent l’air en surface. Comment corriger le bassin rapidement ?',
      ],
      aiSafetyNote: 'Vérifiez toujours la concentration (%) sur le flacon et respectez les délais d’attente.',
      aiErrorFallback: 'Impossible d’obtenir une réponse pour le moment.',
      aiOfflineError: 'Hors ligne — une connexion Internet est nécessaire pour l’IA.',
    },
    footer: {
      safetyTitle: 'Règle de sécurité :',
      safetyBody: 'Lisez toujours le % sur l’étiquette, mesurez précisément et respectez le délai d’attente avant abattage ou vente des œufs et du lait.',
      tagline: 'Élevage, biosécurité et santé animale en 8 langues.',
      farmLab: 'Laboratoire',
      fishRabbit: 'Poissons & Lapins',
      principles: 'Règles',
      premiumAI: 'Premium & IA',
      copyright: 'Toutes vos données restent privées sur votre appareil.',
    },
  },
  ar: {
    nav: {
      animals: 'المواشي',
      poultry: 'الدواجن',
      medicines: 'الأدوية',
      diseases: 'الأمراض',
      tools: 'الأدوات',
      cta: 'بريميوم و AI',
    },
    theme: { dark: 'الوضع الليلي', light: 'الوضع النهاري', langLabel: 'اللغة' },
    hero: {
      kicker: 'دليل المربي · أفريقيا والعالم · 8 لغات',
      title: 'تعلّم تربية الدواجن والمواشي بنظام وصحة وربح مستدام.',
      subtitle:
        'دليل شامل لتربية الدجاج والأبقار والماعز والأغنام والأرانب والأسماك مع حاسبة الجرعات ومختبر تفاعلي ومستشار ذكاء اصطناعي يشرح الحلول خطوة بخطوة.',
      primaryBtn: 'مركز الدواجن',
      secondaryBtn: 'الأدوية والجرعات',
      statAnimals: 'أنواع الحيوانات المغطاة',
      statMedicines: 'أدوية وجرعات المياه',
      statDiseases: 'أمراض وطرق علاج',
      statRules: 'قواعد أساسية للتربية',
    },
    spotlights: {
      labKicker: 'مختبر المزرعة · أربع محاكيات تفاعلية',
      labTitle: 'جرّب بيت الدواجن الحي ومخطط البناء وفحص خلط الأدوية والنمو.',
      labDesc: 'تحكم بالحرارة والتهوية والمراوح مباشرة، صمّم أبعاد العنبر وميزانيته، افحص توافق الأدوية، وتابع أرباح التسمين لمدة 42 يوماً.',
      labBtn: 'افتح المختبر',
      fishBtn: 'الأسماك والأرانب',
      premiumKicker: 'باقة بريميوم · مستشار الذكاء الاصطناعي',
      premiumTitle: 'اسأل الذكاء الاصطناعي أي مشكلة — واحصل على حل خطوة بخطوة.',
      premiumDesc: 'اسأل مثل: «دجاجتي تعاني من نقص الكالسيوم» لتحصل على الأسباب والعلاج والجرعة وفترة السحب بلغتك.',
      premiumBtn: 'افتح بريميوم و AI',
    },
    home: {
      chooseAnimal: 'اختر نوع الحيوان لتتعلّم تربيته',
      chooseAnimalSub: 'من الإسكان والتغذية إلى جدول التحصينات والأرباح.',
      viewAllAnimals: 'عرض كل الحيوانات',
      medCardTitle: 'الأدوية وجرعات المياه',
      medCardDesc: 'دليل الأدوية وحاسبة الجرام/مل لكل لتر وفترة السحب.',
      poultryCardTitle: 'مركز الدواجن والتشخيص',
      poultryCardDesc: 'أعراض الجسم وألوان الفضلات وإنتاج البيض والمواسم.',
      rulesCardTitle: '7 قواعد للتربية',
      rulesCardDesc: 'أساسيات النظافة والأمن الحيوي مع قائمة فحص تفاعلية.',
      emergencyTitle: 'أمراض طارئة يجب معرفتها',
      emergencySub: 'معرفة الأعراض مبكراً تنقذ القطيع بأكمله.',
      viewAllDiseases: 'عرض جميع الأمراض',
      viewFirstAid: 'عرض الإسعافات الأولية',
    },
    premium: {
      kicker: 'باقة بريميوم · أفريقيا والعالم',
      title: 'مستشار ذكاء اصطناعي يجيبك خطوة بخطوة بجميع اللغات',
      subtitle: 'بدّل اللغة بين 8 لغات أفريقية وعالمية وسيجيبك المستشار فوراً بنفس اللغة.',
      tabPlan: 'باقة بريميوم',
      tabAI: 'مستشار AI',
      freeTitle: 'الباقة المجانية',
      freePrice: '0 $ / 0 ₦',
      freeDesc: 'جميع الأدلة والحاسبات والعمل بدون إنترنت.',
      freeFeatures: [
        '8 أدلة تربية مع جداول التحصين',
        '25 دواءً مع حاسبة جرعات الماء',
        'مختبر تفاعلي ومخطط عنابر',
        'سجل المزرعة والعمل دون اتصال',
      ],
      proTitle: 'باقة بريميوم (AI)',
      proPriceNaira: '₦2,500',
      proPriceUsd: '$2.50',
      proCycle: '/ شهر',
      proDesc: 'وصول كامل لمستشار الذكاء الاصطناعي بثماني لغات.',
      proFeatures: [
        'إرشاد خطوة بخطوة على مدار الساعة',
        'يعمل تلقائياً بجميع اللغات الـ 8',
        'جرعات دقيقة وتحذيرات خلط الأدوية وفترة السحب',
        'تحذيرات السمية حسب نوع الحيوان',
        'متابعة المحادثة خطوة بخطوة',
      ],
      unlockBtn: 'تفعيل معاينة بريميوم (مجاناً)',
      unlockedBtn: 'بريميوم مفعّل — افتح AI',
      lockBtn: 'العودة للمجاني',
      previewNote: 'ملاحظة: التفعيل هنا للمعاينة المحلية ولا يتطلب بطاقة دفع.',
      activeStatus: 'بريميوم مفعّل',
      aiLockedTitle: 'مستشار الذكاء الاصطناعي ضمن باقة بريميوم',
      aiLockedDesc: 'فعّل المعاينة للبدء بطرح الأسئلة خطوة بخطوة.',
      aiHeading: 'مستشار AI للتربية (خطوة بخطوة)',
      aiSub: 'اكتب مشكلة حيواناتك وسأجيبك بالخطوات العملية.',
      aiWelcome: 'أهلاً بك! اسأل عن نقص الكالسيوم أو الإسهال الدموي أو التغذية وسأشرح لك الحل خطوة بخطوة.',
      aiSpeciesLabel: 'الحيوان:',
      aiSpeciesAll: 'كل الحيوانات',
      aiPlaceholder: 'اكتب سؤالك (مثال: دجاجتي تعاني من نقص الكالسيوم...)',
      aiSend: 'إرسال السؤال',
      aiThinking: 'جارٍ التحليل...',
      aiCopy: 'نسخ الإجابة',
      aiCopied: 'تم النسخ',
      aiClear: 'مسح المحادثة',
      aiExamplesLabel: 'أمثلة سريعة:',
      aiExamples: [
        'دجاجتي البياضة تعاني من نقص الكالسيوم وقشرة البيض رقيقة. ماذا أفعل خطوة بخطوة؟',
        'دجاج التسمين بعمر 3 أسابيع لديه براز دموي وخمول. ما الدواء والجرعة؟',
        'الماعز تعاني من إسهال وحرارة في موسم الأمطار. كيف أنقذها؟',
        'الأسماك تطفو على السطح بحثاً عن الهواء. كيف أصلح الحوض فوراً؟',
      ],
      aiSafetyNote: 'اقرأ دائماً نسبة التركيز (%) على العبوة والتزم بفترة السحب قبل الذبح أو البيع.',
      aiErrorFallback: 'تعذر الحصول على رد حالياً. يرجى المحاولة مجدداً.',
      aiOfflineError: 'لا يوجد اتصال بالإنترنت — يحتاج المستشار للإنترنت للرد.',
    },
    footer: {
      safetyTitle: 'قاعدة السلامة الدوائية:',
      safetyBody: 'اقرأ دائماً التركيز (%) على العبوة، قس الجرعة بدقة، والتزم بفترة السحب قبل الذبح أو بيع البيض والحليب.',
      tagline: 'تعليم تربية المواشي والأمن الحيوي بثماني لغات.',
      farmLab: 'المختبر',
      fishRabbit: 'الأسماك والأرانب',
      principles: 'القواعد',
      premiumAI: 'بريميوم و AI',
      copyright: 'جميع سجلات مزرعتك تُحفظ محلياً على جهازك.',
    },
  },
  sw: {
    nav: {
      animals: 'Mifugo',
      poultry: 'Kuku',
      medicines: 'Dawa',
      diseases: 'Magonjwa',
      tools: 'Zana',
      cta: 'Premium & AI',
    },
    theme: { dark: 'Hali ya Giza', light: 'Hali ya Mwanga', langLabel: 'Lugha' },
    hero: {
      kicker: 'Mwongozo wa Mfugaji · Afrika & Dunia · Lugha 8',
      title: 'Jifunze ufugaji wa kisasa kwa afya, mpangilio na faida endelevu.',
      subtitle:
        'Mwongozo kamili wa kuku, ng’ombe, mbuzi, kondoo, sungura na samaki. Una vipimo vya dawa, maabara ya maigizo, na mshauri wa AI hatua kwa hatua.',
      primaryBtn: 'Kituo cha Kuku',
      secondaryBtn: 'Dawa na Vipimo',
      statAnimals: 'Aina za mifugo',
      statMedicines: 'Dawa na vipimo vya maji',
      statDiseases: 'Magonjwa na tiba',
      statRules: 'Kanuni za ufugaji',
    },
    spotlights: {
      labKicker: 'Maabara ya Shamba · Zana Nne Hai',
      labTitle: 'Jaribu banda la kuku hai, ramani ya ujenzi, mchanganyiko wa dawa na ukuaji.',
      labDesc: 'Dhibiti joto na hewa, panga vipimo vya banda na bajeti, kagua dawa zisizochanganyika, na fuatilia faida ya siku 42.',
      labBtn: 'Fungua Maabara',
      fishBtn: 'Samaki & Sungura',
      premiumKicker: 'Mpango wa Premium · Mshauri wa AI',
      premiumTitle: 'Muulize AI tatizo lolote la mifugo — upate suluhisho hatua kwa hatua.',
      premiumDesc: 'Uliza kama: “Kuku wangu ana upungufu wa calcium” — upate sababu, dawa, kipimo na kinga kwa Kiswahili.',
      premiumBtn: 'Fungua Premium & AI',
    },
    home: {
      chooseAnimal: 'Chagua mnyama wa kujifunza',
      chooseAnimalSub: 'Kuanzia banda na chakula hadi chanjo na faida.',
      viewAllAnimals: 'Tazama mifugo yote',
      medCardTitle: 'Dawa na Vipimo',
      medCardDesc: 'Orodha ya dawa, kikokotoo cha gram/ml kwa maji, na siku za kusubiri.',
      poultryCardTitle: 'Kituo cha Kuku',
      poultryCardDesc: 'Dalili za mwili, rangi ya kinyesi, mayai na misimu.',
      rulesCardTitle: 'Kanuni 7 za Ufugaji',
      rulesCardDesc: 'Misingi ya usafi na usalama shambani.',
      emergencyTitle: 'Magonjwa ya dharura ya kujua',
      emergencySub: 'Kutambua dalili mapema huokoa kundi zima.',
      viewAllDiseases: 'Tazama magonjwa yote',
      viewFirstAid: 'Tazama huduma ya kwanza',
    },
    premium: {
      kicker: 'Mpango wa Premium · Afrika & Dunia',
      title: 'Pata mshauri wa AI anayejibu kila swali hatua kwa hatua',
      subtitle: 'Badilisha lugha kati ya lugha 8 za Afrika na dunia — AI itakujibu kwa lugha uliyochagua.',
      tabPlan: 'Mpango wa Premium',
      tabAI: 'Mshauri wa AI',
      freeTitle: 'Bure (Free)',
      freePrice: '$0 / ₦0',
      freeDesc: 'Miongozo yote ya msingi na matumizi bila mtandao.',
      freeFeatures: [
        'Miongozo 8 ya mifugo na chanjo',
        'Dawa 25 na kikokotoo cha maji',
        'Maabara hai na ramani ya banda',
        'Daftari la shamba offline (PWA)',
      ],
      proTitle: 'Premium (AI)',
      proPriceNaira: '₦2,500',
      proPriceUsd: '$2.50',
      proCycle: '/ mwezi',
      proDesc: 'Uwezo kamili wa mshauri wa AI katika lugha 8.',
      proFeatures: [
        'Msaada wa AI hatua kwa hatua masaa 24',
        'Inajibu kwa lugha zote 8 za Afrika na dunia',
        'Vipimo sahihi na muda wa kusubiri kabla ya kuuza',
        'Tahadhari za sumu kwa kila mnyama',
        'Mazungumzo ya kufuatilia kesi',
      ],
      unlockBtn: 'Washa Jaribio la Premium (Bure)',
      unlockedBtn: 'Premium Imewashwa — Fungua AI',
      lockBtn: 'Rudi kwenye Bure',
      previewNote: 'Kumbuka: Hii ni hali ya majaribio kwenye kifaa chako — hakuna malipo yanayotozwa.',
      activeStatus: 'Premium Imewashwa',
      aiLockedTitle: 'Mshauri wa AI uko kwenye Premium',
      aiLockedDesc: 'Washa jaribio la Premium ili uanze kuuliza maswali.',
      aiHeading: 'Mshauri wa AI (Hatua kwa Hatua)',
      aiSub: 'Andika tatizo la mifugo yako kwa lugha uliyochagua.',
      aiWelcome: 'Karibu! Uliza kuhusu upungufu wa calcium, kinyesi cha damu au lishe upate hatua kamili.',
      aiSpeciesLabel: 'Mnyama:',
      aiSpeciesAll: 'Wote',
      aiPlaceholder: 'Andika swali lako (mfano: Kuku wangu ana upungufu wa calcium...)',
      aiSend: 'Tuma Swali',
      aiThinking: 'Inachambua...',
      aiCopy: 'Nakili',
      aiCopied: 'Imenakiliwa',
      aiClear: 'Futa Gumzo',
      aiExamplesLabel: 'Mifano ya haraka:',
      aiExamples: [
        'Kuku wangu wa mayai ana upungufu wa calcium (ganda laini). Nifanye nini hatua kwa hatua?',
        'Broiler wangu wa wiki 3 wanatoa kinyesi cha damu. Nitumie dawa gani na kipimo?',
        'Mbuzi wangu wanaharisha na wana homa msimu wa mvua. Niwaokoe vipi?',
        'Samaki wangu wanaibuka juu kutafuta hewa. Nirekebishe bwawa vipi?',
      ],
      aiSafetyNote: 'Soma % ya nguvu ya dawa kwenye chupa na zingatia siku za kusubiri.',
      aiErrorFallback: 'Imeshindwa kupata jibu sasa. Jaribu tena.',
      aiOfflineError: 'Hakuna mtandao — AI inahitaji intaneti kujibu.',
    },
    footer: {
      safetyTitle: 'Kanuni ya Dawa:',
      safetyBody: 'Soma daima % ya chupa, pima kwa usahihi, na fuata siku za kusubiri kabla ya kuchinja au kuuza mayai na maziwa.',
      tagline: 'Elimu ya ufugaji na kinga ya magonjwa kwa lugha 8.',
      farmLab: 'Maabara',
      fishRabbit: 'Samaki & Sungura',
      principles: 'Kanuni',
      premiumAI: 'Premium & AI',
      copyright: 'Rekodi zako zote zinahifadhiwa kwenye kifaa chako.',
    },
  },
  yo: {
    nav: {
      animals: 'Ẹranko',
      poultry: 'Adìyẹ',
      medicines: 'Oògùn',
      diseases: 'Àrùn',
      tools: 'Irinsẹ́',
      cta: 'Premium & AI',
    },
    theme: { dark: 'Ìpo Òru', light: 'Ìpo Ọ̀sán', langLabel: 'Èdè' },
    hero: {
      kicker: 'Ìtọ́sọ́nà Agbẹ̀ · Áfíríkà & Àgbáyé · Èdè 8',
      title: 'Kọ́ ọ̀sìn ẹranko pẹ̀lú ètò, ìlera àti èrè tó dúró ṣinṣin.',
      subtitle:
        'Ìtọ́sọ́nà kíkún fún adìyẹ, màlúù, ewúrẹ́, àgùntàn, ehoro àti ẹja. Pẹ̀lú ìwọ̀n oògùn, ilé àdánwò àti AI tó ń dáhùn nígbésẹ̀.',
      primaryBtn: 'Ilé Adìyẹ',
      secondaryBtn: 'Oògùn & Ìwọ̀n',
      statAnimals: 'Irú ẹranko',
      statMedicines: 'Oògùn & ìwọ̀n omi',
      statDiseases: 'Àrùn & ìtọ́jú',
      statRules: 'Òfin ọ̀sìn',
    },
    spotlights: {
      labKicker: 'Ilé Àdánwò · Irinsẹ́ Mẹ́rin Tó Ń Ṣiṣẹ́',
      labTitle: 'Ṣe àdánwò ilé adìyẹ, àwòrán ilé, àdàpọ̀ oògùn àti ìdàgbàsókè ọjọ́ 42.',
      labDesc: 'Ṣàkóso ooru àti atẹ́gùn, ṣe àwòrán ilé adìyẹ, ṣàyẹ̀wò àdàpọ̀ oògùn, kí o sì wo èrè rẹ.',
      labBtn: 'Ṣí Ilé Àdánwò',
      fishBtn: 'Ẹja & Ehoro',
      premiumKicker: 'Ètò Premium · Olùrànlọ́wọ́ AI',
      premiumTitle: 'Bi AI ní ìṣòro ẹranko èyíkéyìí — yóò dáhùn ní ìgbésẹ̀.',
      premiumDesc: 'Bí àpẹẹrẹ: “Adìyẹ mi ní àìtó calcium” — yóò fún ọ ní oògùn, ìwọ̀n àti ìdènà ní Yorùbá.',
      premiumBtn: 'Ṣí Premium & AI',
    },
    home: {
      chooseAnimal: 'Yan ẹranko tí o fẹ́ kọ́',
      chooseAnimalSub: 'Láti ilé àti oúnjẹ dé àbẹ́rẹ́ àti èrè.',
      viewAllAnimals: 'Wo gbogbo ẹranko',
      medCardTitle: 'Oògùn àti Ìwọ̀n',
      medCardDesc: 'Àtòjọ oògùn, ìṣirò omi àti àkókò ìdúró.',
      poultryCardTitle: 'Ilé Adìyẹ',
      poultryCardDesc: 'Àmì àrùn ara, àwọ̀ ìgbẹ́, ẹyin àti àsìkò.',
      rulesCardTitle: 'Òfin Ọ̀sìn 7',
      rulesCardDesc: 'Àwọn òfin ìmọ́tótó àti ààbò oko.',
      emergencyTitle: 'Àwọn àrùn pàjáwìrì',
      emergencySub: 'Mímọ àmì ní kùtùkùtù máa ń gba gbogbo agbo là.',
      viewAllDiseases: 'Wo gbogbo àrùn',
      viewFirstAid: 'Wo ìtọ́jú àkọ́kọ́',
    },
    premium: {
      kicker: 'Ètò Premium · Áfíríkà & Àgbáyé',
      title: 'Olùrànlọ́wọ́ AI tó ń dáhùn nígbésẹ̀ ní èdè mẹ́jọ',
      subtitle: 'Yí èdè padà láàárín èdè 8 — AI yóò dáhùn ní èdè náà.',
      tabPlan: 'Ètò Premium',
      tabAI: 'Olùrànlọ́wọ́ AI',
      freeTitle: 'Ọ̀fẹ́ (Free)',
      freePrice: '₦0 / $0',
      freeDesc: 'Gbogbo ìtọ́sọ́nà àti àwọn irinsẹ́ offline.',
      freeFeatures: ['Ìtọ́sọ́nà ẹranko 8', 'Oògùn 25 & ìṣirò omi', 'Ilé àdánwò & àwòrán ilé', 'Ìwé oko offline'],
      proTitle: 'Premium (AI)',
      proPriceNaira: '₦2,500',
      proPriceUsd: '$2.50',
      proCycle: '/ oṣù',
      proDesc: 'Ìwọ̀lú kíkún sí AI ní gbogbo èdè 8.',
      proFeatures: ['Ìdáhùn AI nígbésẹ̀ 24/7', 'Ń ṣiṣẹ́ ní èdè 8', 'Ìwọ̀n oògùn & àkókò ìdúró', 'Ìkìlọ̀ oró fún ẹranko kọ̀ọ̀kan', 'Ìjíròrò tó ń tẹ̀síwájú'],
      unlockBtn: 'Tan Àdánwò Premium (Ọ̀fẹ́)',
      unlockedBtn: 'Premium Ń Ṣiṣẹ́ — Ṣí AI',
      lockBtn: 'Padà sí Ọ̀fẹ́',
      previewNote: 'Àdánwò lásán ni èyí lórí ẹ̀rọ rẹ — kò sí sísan owó.',
      activeStatus: 'Premium Ń Ṣiṣẹ́',
      aiLockedTitle: 'AI wà nínú Premium',
      aiLockedDesc: 'Tan àdánwò Premium láti bẹ̀rẹ̀ sí í béèrè.',
      aiHeading: 'Olùrànlọ́wọ́ AI (Ìgbésẹ̀)',
      aiSub: 'Kọ ìṣòro ẹranko rẹ ní èdè tí o yàn.',
      aiWelcome: 'Ẹ káàbọ̀! Béèrè nípa àìtó calcium, ìgbẹ́ ẹ̀jẹ̀ tàbí oúnjẹ.',
      aiSpeciesLabel: 'Ẹranko:',
      aiSpeciesAll: 'Gbogbo ẹranko',
      aiPlaceholder: 'Kọ ìbéèrè rẹ (bí àpẹẹrẹ: Adìyẹ mi ní àìtó calcium...)',
      aiSend: 'Firánṣẹ́',
      aiThinking: 'Ó ń rò...',
      aiCopy: 'Daakọ',
      aiCopied: 'Ti Daakọ',
      aiClear: 'Nu Ìjíròrò',
      aiExamplesLabel: 'Àpẹẹrẹ kíákíá:',
      aiExamples: [
        'Adìyẹ eléyin mi ní àìtó calcium (èpo rírọ̀). Kí ni kí n ṣe nígbésẹ̀?',
        'Broiler ọ̀sẹ̀ 3 mi ń ṣe ìgbẹ́ ẹ̀jẹ̀. Oògùn wo àti ìwọ̀n mélòó?',
        'Ewúrẹ́ mi ń yàgbe omi àti ibà lákòókò òjò. Báwo ni mo ṣe máa gbà wọ́n?',
        'Ẹja catfish mi ń gòkè sí ojú omi láti mí. Kí ni kí n ṣe?',
      ],
      aiSafetyNote: 'Ka % agbára oògùn lórí ìgò kí o sì pa àkókò ìdúró mọ́.',
      aiErrorFallback: 'Kò ṣe é ṣe láti gba ìdáhùn báyìí. Gbìyànjú lẹ́ẹ̀kan sí i.',
      aiOfflineError: 'Kò sí íńtánẹ́ẹ̀tì — AI nílò íńtánẹ́ẹ̀tì.',
    },
    footer: {
      safetyTitle: 'Òfin Ààbò Oògùn:',
      safetyBody: 'Ka % lórí ìgò nígbà gbogbo, wọn ìwọ̀n dáadáa, kí o sì dúró kí o tó pa tàbí ta ẹyin àti wàrà.',
      tagline: 'Ẹ̀kọ́ ọ̀sìn ẹranko àti ìlera ní èdè 8.',
      farmLab: 'Ilé Àdánwò',
      fishRabbit: 'Ẹja & Ehoro',
      principles: 'Òfin',
      premiumAI: 'Premium & AI',
      copyright: 'Gbogbo àkọsílẹ̀ rẹ wà lórí ẹ̀rọ rẹ.',
    },
  },
  ig: {
    nav: {
      animals: 'Anụmanụ',
      poultry: 'Ọkụkọ',
      medicines: 'Ọgwụ',
      diseases: 'Ọrịa',
      tools: 'Ngwa',
      cta: 'Premium & AI',
    },
    theme: { dark: 'Ọnọdụ Abalị', light: 'Ọnọdụ Ehihie', langLabel: 'Asụsụ' },
    hero: {
      kicker: 'Ndụmọdụ Ọrụ Ugbo · Afrịka & Ụwa · Asụsụ 8',
      title: 'Mụta ịzụ anụmanụ n’usoro, ahụike na uru na-adịgide adịgide.',
      subtitle:
        'Nduzi zuru oke maka ọkụkọ, ehi, ewu, atụrụ, ewi na azụ. Gụnyere ọgwụ, ụlọ nyocha na AI na-aza nzọụkwụ n’azụ nzọụkwụ.',
      primaryBtn: 'Ụlọ Ọkụkọ',
      secondaryBtn: 'Ọgwụ & Ọnụọgụgụ',
      statAnimals: 'Ụdị anụmanụ',
      statMedicines: 'Ọgwụ & mmiri',
      statDiseases: 'Ọrịa & ọgwụgwọ',
      statRules: 'Iwu ịzụ anụ',
    },
    spotlights: {
      labKicker: 'Ụlọ Nyocha · Ngwa Anọ Na-arụ Ọrụ',
      labTitle: 'Nwalee ụlọ ọkụkọ, eserese ụlọ, njikọ ọgwụ na uto ụbọchị 42.',
      labDesc: 'Jikwaa okpomọkụ na ikuku, kpaa eserese ụlọ ọkụkọ, lelee njikọ ọgwụ, hụkwa uru broiler.',
      labBtn: 'Meghee Ụlọ Nyocha',
      fishBtn: 'Azụ & Ewi',
      premiumKicker: 'Premium · Onye Ndụmọdụ AI',
      premiumTitle: 'Jụọ AI nsogbu anụmanụ ọ bụla — ọ ga-aza gị nzọụkwụ.',
      premiumDesc: 'Dịka: “Ọkụkọ m nwere ụkọ calcium” — nweta ihe kpatara ya, ọgwụ na mgbochi n’Igbo.',
      premiumBtn: 'Meghee Premium & AI',
    },
    home: {
      chooseAnimal: 'Họrọ anụmanụ ị chọrọ ịmụta',
      chooseAnimalSub: 'Site n’ụlọ na nri ruo n’ọgwụ mgbochi na uru.',
      viewAllAnimals: 'Hụ anụmanụ niile',
      medCardTitle: 'Ọgwụ & Ọnụọgụgụ',
      medCardDesc: 'Ndepụta ọgwụ, ihe mgbako mmiri na oge ichere.',
      poultryCardTitle: 'Ụlọ Ọkụkọ',
      poultryCardDesc: 'Akara ọrịa, agba nsị, àkwá na oge.',
      rulesCardTitle: 'Iwu 7 nke Ịzụ Anụ',
      rulesCardDesc: 'Ụkpụrụ ịdị ọcha na nchekwa ugbo.',
      emergencyTitle: 'Ọrịa mberede ị kwesịrị ịma',
      emergencySub: 'Ịmata akara n’oge na-echekwa ìgwè anụ niile.',
      viewAllDiseases: 'Hụ ọrịa niile',
      viewFirstAid: 'Hụ enyemaka mbụ',
    },
    premium: {
      kicker: 'Atụmatụ Premium · Afrịka & Ụwa',
      title: 'Nweta AI na-aza ajụjụ gị nzọụkwụ n’azụ nzọụkwụ',
      subtitle: 'Gbanwee n’etiti asụsụ 8 — AI ga-aza n’asụsụ ị họọrọ.',
      tabPlan: 'Atụmatụ Premium',
      tabAI: 'Onye Ndụmọdụ AI',
      freeTitle: 'Efu (Free)',
      freePrice: '₦0 / $0',
      freeDesc: 'Nduzi niile na ọrụ offline.',
      freeFeatures: ['Nduzi anụmanụ 8', 'Ọgwụ 25 & mgbako mmiri', 'Ụlọ nyocha & eserese', 'Akwụkwọ ugbo offline'],
      proTitle: 'Premium (AI)',
      proPriceNaira: '₦2,500',
      proPriceUsd: '$2.50',
      proCycle: '/ ọnwa',
      proDesc: 'Nweta AI zuru oke n’asụsụ 8 niile.',
      proFeatures: ['AI nzọụkwụ n’azụ nzọụkwụ 24/7', 'Asụsụ 8 nke Afrịka & ụwa', 'Ọnụọgụgụ ọgwụ & oge ichere', 'Ịdọ aka ná ntị nsi', 'Mkparịta ụka na-aga n’ihu'],
      unlockBtn: 'Kpọọ Nnwale Premium (Efu)',
      unlockedBtn: 'Premium Na-arụ Ọrụ — Meghee AI',
      lockBtn: 'Lagha na Efu',
      previewNote: 'Nke a bụ ọnọdụ nnwale na ngwaọrụ gị — ọ nweghị ụgwọ a ga-ana.',
      activeStatus: 'Premium Na-arụ Ọrụ',
      aiLockedTitle: 'AI dị n’ime Premium',
      aiLockedDesc: 'Kpọọ nnwale Premium ka ị malite ịjụ ajụjụ.',
      aiHeading: 'Onye Ndụmọdụ AI (Nzọụkwụ)',
      aiSub: 'Dee nsogbu anụmanụ gị n’asụsụ ị họọrọ.',
      aiWelcome: 'Nnọọ! Jụọ maka ụkọ calcium, nsị ọbara ma ọ bụ nri.',
      aiSpeciesLabel: 'Anụmanụ:',
      aiSpeciesAll: 'Niile',
      aiPlaceholder: 'Dee ajụjụ gị (dịka: Ọkụkọ m nwere ụkọ calcium...)',
      aiSend: 'Zipu',
      aiThinking: 'Na-enyocha...',
      aiCopy: 'Detuo',
      aiCopied: 'Edetuola',
      aiClear: 'Hichapụ',
      aiExamplesLabel: 'Ihe atụ ngwa ngwa:',
      aiExamples: [
        'Ọkụkọ m na-eyi àkwá nwere ụkọ calcium (àkwá dị nro). Gịnị ka m ga-eme nzọụkwụ?',
        'Broiler m nke izu 3 na-anyụ nsị ọbara. Kedu ọgwụ na ọnụọgụgụ?',
        'Ewu m na-enwe afọ ọsịsa na ahụ ọkụ n’oge mmiri. Olee otu m ga-esi zọpụta ha?',
        'Azụ catfish m na-ebili elu ikuku. Kedu ihe m ga-eme?',
      ],
      aiSafetyNote: 'Gụọ % ike ọgwụ na karama ma debe oge ichere.',
      aiErrorFallback: 'Enweghị ike inweta azịza ugbu a. Nwaa ọzọ.',
      aiOfflineError: 'Enweghị ịntanetị — AI chọrọ ịntanetị.',
    },
    footer: {
      safetyTitle: 'Iwu Nchekwa Ọgwụ:',
      safetyBody: 'Gụọ % dị na karama mgbe niile, tụọ ya nke ọma, ma debe oge ichere tupu igbu ma ọ bụ ire àkwá na mmiri ara ehi.',
      tagline: 'Ọzụzụ ịzụ anụmanụ na ahụike n’asụsụ 8.',
      farmLab: 'Ụlọ Nyocha',
      fishRabbit: 'Azụ & Ewi',
      principles: 'Iwu',
      premiumAI: 'Premium & AI',
      copyright: 'Ndekọ ugbo gị niile na-adị na ngwaọrụ gị.',
    },
  },
  pt: {
    nav: {
      animals: 'Animais',
      poultry: 'Aves',
      medicines: 'Medicamentos',
      diseases: 'Doenças',
      tools: 'Ferramentas',
      cta: 'Premium & IA',
    },
    theme: { dark: 'Modo Escuro', light: 'Modo Claro', langLabel: 'Idioma' },
    hero: {
      kicker: 'Guia do Criador · África & Mundo · 8 Idiomas',
      title: 'Domine a criação de animais com saúde, método e lucro sustentável.',
      subtitle:
        'Manual completo para aves, bovinos, cabras, ovelhas, coelhos e peixes. Inclui dosagens, simuladores interativos e consultor IA passo a passo.',
      primaryBtn: 'Centro de Aves',
      secondaryBtn: 'Medicamentos & Doses',
      statAnimals: 'Espécies cobertas',
      statMedicines: 'Medicamentos e doses',
      statDiseases: 'Doenças e tratamentos',
      statRules: 'Regras essenciais',
    },
    spotlights: {
      labKicker: 'Laboratório · Quatro Simuladores Ativos',
      labTitle: 'Teste um aviário animado, planta de galpão, compatibilidade e crescimento.',
      labDesc: 'Ajuste calor, cortinas e ventiladores; desenhe o galpão e orçamento; verifique misturas de medicamentos; simule lucros em 42 dias.',
      labBtn: 'Abrir Laboratório',
      fishBtn: 'Peixes & Coelhos',
      premiumKicker: 'Novo Premium · Consultor IA',
      premiumTitle: 'Pergunte qualquer problema animal — a IA responde passo a passo.',
      premiumDesc: 'Ex.: “Minha galinha está com falta de cálcio” — receba causas, doses, carência e prevenção em português.',
      premiumBtn: 'Abrir Premium & IA',
    },
    home: {
      chooseAnimal: 'Escolha um animal para aprender',
      chooseAnimalSub: 'Do alojamento e nutrição às vacinas e lucros.',
      viewAllAnimals: 'Ver todos os animais',
      medCardTitle: 'Medicamentos & Doses',
      medCardDesc: 'Guia de remédios, calculadora g/ml e período de carência.',
      poultryCardTitle: 'Centro de Aves',
      poultryCardDesc: 'Sintomas anatómicos, cor das fezes, postura e estações.',
      rulesCardTitle: '7 Regras de Manejo',
      rulesCardDesc: 'Biossegurança e higiene com lista interativa.',
      emergencyTitle: 'Doenças de emergência',
      emergencySub: 'Identificar cedo protege todo o plantel.',
      viewAllDiseases: 'Ver todas as doenças',
      viewFirstAid: 'Ver primeiros socorros',
    },
    premium: {
      kicker: 'Plano Premium · África & Mundo',
      title: 'Consultor IA inteligente que responde passo a passo',
      subtitle: 'Alterne entre 8 idiomas africanos e globais — a IA responde no idioma selecionado.',
      tabPlan: 'Plano Premium',
      tabAI: 'Consultor IA',
      freeTitle: 'Gratuito',
      freePrice: '$0 / ₦0',
      freeDesc: 'Todos os guias essenciais e modo offline.',
      freeFeatures: ['8 guias e vacinas', '25 medicamentos & calculadora', 'Laboratório & planta de galpão', 'Caderno offline (PWA)'],
      proTitle: 'Premium (IA)',
      proPriceNaira: '₦2,500',
      proPriceUsd: '$2.50',
      proCycle: '/ mês',
      proDesc: 'Acesso total ao consultor IA nos 8 idiomas.',
      proFeatures: ['IA passo a passo 24/7', 'Funciona em 8 idiomas', 'Doses e prazos de carência', 'Alertas de toxicidade por espécie', 'Conversa contínua'],
      unlockBtn: 'Ativar Prévia Premium (Grátis)',
      unlockedBtn: 'Premium Ativo — Abrir IA',
      lockBtn: 'Voltar ao Gratuito',
      previewNote: 'Modo de prévia local: nenhum pagamento ou cartão é solicitado.',
      activeStatus: 'Premium Ativo',
      aiLockedTitle: 'O consultor IA faz parte do Premium',
      aiLockedDesc: 'Ative a prévia Premium para fazer perguntas passo a passo.',
      aiHeading: 'Consultor IA (Passo a Passo)',
      aiSub: 'Descreva o problema dos seus animais no idioma escolhido.',
      aiWelcome: 'Bem-vindo! Pergunte sobre falta de cálcio, fezes com sangue ou ração.',
      aiSpeciesLabel: 'Animal:',
      aiSpeciesAll: 'Todos',
      aiPlaceholder: 'Escreva sua pergunta (ex.: Minha galinha tem falta de cálcio...)',
      aiSend: 'Enviar',
      aiThinking: 'Analisando...',
      aiCopy: 'Copiar',
      aiCopied: 'Copiado',
      aiClear: 'Limpar',
      aiExamplesLabel: 'Exemplos rápidos:',
      aiExamples: [
        'Minha poedeira está com falta de cálcio (casca mole). O que fazer passo a passo?',
        'Meus frangos de 3 semanas têm fezes com sangue. Qual remédio e dose?',
        'Minhas cabras estão com diarreia e febre na época das chuvas. Como tratar?',
        'Meus bagres estão na superfície buscando ar. Como corrigir o tanque?',
      ],
      aiSafetyNote: 'Leia sempre a concentração (%) do rótulo e respeite o período de carência.',
      aiErrorFallback: 'Não foi possível obter resposta agora. Tente novamente.',
      aiOfflineError: 'Sem internet — a IA precisa de ligação para responder.',
    },
    footer: {
      safetyTitle: 'Regra de segurança:',
      safetyBody: 'Leia sempre o % no rótulo, meça com precisão e respeite o período de carência antes do abate ou venda de ovos e leite.',
      tagline: 'Criação animal e biossegurança em 8 idiomas.',
      farmLab: 'Laboratório',
      fishRabbit: 'Peixes & Coelhos',
      principles: 'Regras',
      premiumAI: 'Premium & IA',
      copyright: 'Todos os seus registos ficam no seu dispositivo.',
    },
  },
};
