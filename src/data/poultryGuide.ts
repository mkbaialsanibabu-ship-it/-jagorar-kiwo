import type { DroppingsEntry, PoultryBodyPart, ProSecret, SeasonGuide } from '../types';

export const POULTRY_BODY_PARTS: PoultryBodyPart[] = [
  {
    id: 'comb',
    name: 'Tseko da Lebe (Comb & Wattles)',
    areaLabel: 'Saman kai',
    cx: 158,
    cy: 42,
    healthySign: 'Ja mai haske, mai ɗumi da ɗan laushi (ga kaji masu ƙwai ja sosai).',
    warningSigns: [
      {
        sign: 'Shunayya ko baƙin tseko (Purple / Dark)',
        possibleCause: 'Ƙarancin iskar oxygen, ciwon numfashi mai tsanani, ko zafi/sanyi mai yawa.',
        urgency: 'emergency',
        action: 'Bude tagogi don iska ta shiga, rage zafi, a ba da electrolytes da ruwa mai sanyi nan take.',
      },
      {
        sign: 'Fari ko rashin ja (Pale)',
        possibleCause: 'Ƙarancin jini saboda tsutsotsin ciki, Coccidiosis ko kwarkwata/kwarin jini.',
        urgency: 'urgent',
        action: 'Duba kashi (ko akwai jini), binciki fukafukai don kwari, a yi maganin tsutsa.',
      },
      {
        sign: 'Ƙuraje masu ƙarfi ko baƙaƙe',
        possibleCause: 'Ciwon Kankara (Fowl Pox) daga sauro.',
        urgency: 'manageable',
        action: 'Ware kaza mai ƙurajen, a shafa iodine mai laushi, a kawar da sauro.',
      },
    ],
  },
  {
    id: 'eyes',
    name: 'Idanu (Eyes)',
    areaLabel: 'Fuska',
    cx: 165,
    cy: 56,
    healthySign: 'A buɗe, masu kyalli da haske, ba kumburi ko hawaye.',
    warningSigns: [
      {
        sign: 'Kumburin ido, kumfa ko ruwan hawaye',
        possibleCause: 'Murar kaji (CRD), Coryza ko ƙanshin ammonia daga dattin ƙasa.',
        urgency: 'urgent',
        action: 'Cire burjin ƙasa mai jika, buɗe tagogi, a yi amfani da Tylosin ko Doxy-Tyl daidai da adadin kwalba.',
      },
      {
        sign: 'Rufe idanu da bacci a tsaye',
        possibleCause: 'Zazzaɓi, Gumboro, Coccidiosis ko rashin abinci.',
        urgency: 'urgent',
        action: 'Ware kazar nan take, duba launin kashinta da zafin jikinta.',
      },
    ],
  },
  {
    id: 'beak',
    name: 'Baki da Hanci (Beak & Nostrils)',
    areaLabel: 'Gaba',
    cx: 184,
    cy: 62,
    healthySign: 'Busasshe, tsabta, baki a rufe (sai lokacin tsananin zafi).',
    warningSigns: [
      {
        sign: 'Fitar majina da atishawa',
        possibleCause: 'Mura (CRD), Coryza ko Newcastle.',
        urgency: 'urgent',
        action: 'Ware kazar, ba ta ruwa mai ɗumi, bitamin da Tylosin ko Doxy-Tyl idan tana tari.',
      },
      {
        sign: 'Buɗe baki da haki (Panting)',
        possibleCause: 'Tsananin zafi (Heat Stress) ko wahalar numfashi.',
        urgency: 'urgent',
        action: 'Zuba ruwa mai sanyi da electrolytes/anti-stress, rage cunkuso.',
      },
    ],
  },
  {
    id: 'neck',
    name: 'Wuya da Kai (Neck & Posture)',
    areaLabel: 'Wuya',
    cx: 146,
    cy: 86,
    healthySign: 'Wuya tsaye da ƙarfi, motsi mai daidaito.',
    warningSigns: [
      {
        sign: 'Karkatar wuya ko jiri (Torticollis)',
        possibleCause: 'Ciwon Jiri (Newcastle) ko ƙarancin Bitamin E.',
        urgency: 'emergency',
        action: 'Ware kazar nan take! Tsaftace gida da Virkon, a ba sauran kaji electrolytes da bitamin.',
      },
    ],
  },
  {
    id: 'crop',
    name: 'Ƙirji da Ciki (Crop & Keel)',
    areaLabel: 'Gaban jiki',
    cx: 132,
    cy: 118,
    healthySign: 'Ciki mai cika da yamma ya ragu da safe; ƙirji mai nama.',
    warningSigns: [
      {
        sign: 'Ƙashin ƙirji ya fito sosai (Ramewa)',
        possibleCause: 'Tsutsotsin ciki, Coccidiosis na tsawon lokaci ko yunwa.',
        urgency: 'urgent',
        action: 'Duba abinci da ruwa, yi maganin tsutsa (Piperazine) ko duba kashi.',
      },
      {
        sign: 'Ciki mai kumburi da wari daga baki',
        possibleCause: 'Sour Crop / toshewar maƙogwaro.',
        urgency: 'manageable',
        action: 'Dakatar da abinci awa 12, ba da ruwa mai tsafta, a shafa cikin a hankali.',
      },
    ],
  },
  {
    id: 'wings',
    name: 'Fukafukai da Gashi (Wings & Feathers)',
    areaLabel: 'Gefen jiki',
    cx: 96,
    cy: 108,
    healthySign: 'Gashi mai santsi da mannewa a jiki; fukafukai a ɗage.',
    warningSigns: [
      {
        sign: 'Fukafukai sun sauko ƙasa (Drooping)',
        possibleCause: 'Alamar tsananin rashin lafiya (Gumboro, Newcastle, Coccidiosis) ko zafi.',
        urgency: 'urgent',
        action: 'Ware kazar nan take, ba ta electrolytes da bitamin, sannan a duba kashinta don tantance cutar.',
      },
      {
        sign: 'Sosa jiki da zubewar gashi',
        possibleCause: 'Kwarkwata, ƙudaje ko kwarin gashi (Lice & Mites).',
        urgency: 'manageable',
        action: 'Wanke gida, a sa toka da yashi mai bushe a kwano don kaji su yi wankan ƙasa (dust bath).',
      },
    ],
  },
  {
    id: 'vent',
    name: 'Dubura (Vent)',
    areaLabel: 'Baya',
    cx: 54,
    cy: 112,
    healthySign: 'Tsafta, ɗan ɗumi da laushi ba tare da mannewar kashi ba.',
    warningSigns: [
      {
        sign: 'Mannewar farin kashi (Pasty vent)',
        possibleCause: 'Pullorum (Salmonella), sanyi mai yawa a ƙananan kaji ko Gumboro.',
        urgency: 'urgent',
        action: 'Wanke duburar da ruwa mai ɗumi, ƙara ɗumin ɗaki, ba da anti-stress.',
      },
      {
        sign: 'Jini ko cizon dubura',
        possibleCause: 'Cunkuso, haske mai ƙarfi ko Gumboro.',
        urgency: 'urgent',
        action: 'Ware kaza mai raunin, fesa Blue Spray don sauran su daina cizon ta.',
      },
    ],
  },
  {
    id: 'legs',
    name: 'Ƙafafu da Yatsu (Legs & Feet)',
    areaLabel: 'Ƙasa',
    cx: 108,
    cy: 168,
    healthySign: 'Santsi, madaidaici, tafiya mai ƙarfi ba ɗingishi ba.',
    warningSigns: [
      {
        sign: 'Gurguwa ko miƙe ƙafa ɗaya baya',
        possibleCause: 'Ciwon Marek, ƙarancin Calcium/Vitamin D ko rauni.',
        urgency: 'emergency',
        action: 'Ware kazar. Idan ƙanana ne, ƙara Calcium D3; a duba ko akwai rauni ko cutar Marek.',
      },
      {
        sign: 'Kumburi da sikelin ƙafa masu tsauri',
        possibleCause: 'Scaly leg mites (kwari) ko Bumblefoot (datti a ƙasa).',
        urgency: 'manageable',
        action: 'Wanke ƙafar da ruwan ɗumi, shafa vaseline ko man zaitun don kashe kwari.',
      },
    ],
  },
];

export const DROPPINGS_GUIDE: DroppingsEntry[] = [
  {
    id: 'normal',
    colorName: 'Ruwan kasa mai ɗan fari a kai',
    swatchHex: '#7A5433',
    secondaryHex: '#F3F4F6',
    status: 'healthy',
    statusLabel: 'Lafiya (Al’ada)',
    appearance: 'Tauri matsakaici, launin kasa da ɗan farin gari a sama (fitsarin kaji).',
    meaning: 'Narkewar abinci da kodar kaji suna aiki lafiya.',
    action: 'Ci gaba da kula da tsafta da abinci mai kyau.',
  },
  {
    id: 'bloody',
    colorName: 'Jini ko ruwan kawa mai duhu',
    swatchHex: '#7F1D1D',
    secondaryHex: '#B91C1C',
    status: 'emergency',
    statusLabel: 'Gaggawa — Coccidiosis',
    appearance: 'Ruwa-ruwa mai launin jan jini ko kawa mai duhu.',
    meaning: 'Alama mafi bayyana ta ciwon kashin jini (Coccidiosis) da ke lalata hanjin kaji.',
    action: 'Cire burjin ƙasa mai jika nan take. Fara Amprolium ko Toltrazuril da Bitamin K daidai da adadi.',
  },
  {
    id: 'green',
    colorName: 'Kore mai ruwa-ruwa',
    swatchHex: '#1F6A3B',
    secondaryHex: '#D1FAE5',
    status: 'emergency',
    statusLabel: 'Gaggawa — Newcastle / Yunwa',
    appearance: 'Ruwan kore mai haske ko kore mai duhu.',
    meaning: 'Yana nuna ciwon Jiri (Newcastle), Fowl Cholera, ko yunwar kaza (ba ta cin abinci).',
    action: 'Ware kazar nan take, duba idan akwai karkatar kai ko mutuwa. Tsaftace gida da disinfectant.',
  },
  {
    id: 'white',
    colorName: 'Fari mai ruwa kamar nono',
    swatchHex: '#E5E7EB',
    secondaryHex: '#FFFFFF',
    status: 'urgent',
    statusLabel: 'Mai Tsanani — Gumboro / Koda',
    appearance: 'Ruwan fari kamar madara ko fenti mai kumfa.',
    meaning: 'Alamar Gumboro (IBD), Pullorum (a ƙananan kaji), ko matsalar koda saboda magani mai ƙarfi.',
    action: 'Ba su glucose da electrolytes, tsaftace ɗaki, sannan a keɓe masu cutar daga masu lafiya.',
  },
  {
    id: 'yellow',
    colorName: 'Rawaya mai kumfa',
    swatchHex: '#CA8A04',
    secondaryHex: '#FEF08A',
    status: 'urgent',
    statusLabel: 'Mai Tsanani — Kwayar cuta / Tsutsa',
    appearance: 'Kumfa mai launin rawaya ko ruwan dorawa.',
    meaning: 'Yana iya nuna ciwon Fowl Typhoid, tsutsotsin ciki ko Blackhead (musamman a talo-talo).',
    action: 'Binciki tsutsotsi (Piperazine / Levamisole) ko fara antibiotic idan suna zazzaɓi da kasala.',
  },
  {
    id: 'black',
    colorName: 'Baƙi mai tsauri ko kauri',
    swatchHex: '#27272A',
    secondaryHex: '#52525B',
    status: 'manageable',
    statusLabel: 'Kula — Abinci ko Jinin ciki',
    appearance: 'Launin baƙi mai kauri.',
    meaning: 'Wani lokaci saboda cin ganye masu duhu ko garin gawayi; idan da wari sosai yana nuna jini a saman hanji.',
    action: 'Duba abin da kaji suka ci. Idan suna kasala, a ware su a ba su probiotics da ruwa mai tsafta.',
  },
];

export const SEASON_GUIDES: SeasonGuide[] = [
  {
    id: 'harmattan',
    seasonName: 'Lokacin Sanyi / Hunturu',
    months: 'Nuwamba – Fabrairu',
    tempNote: 'Sanyi mai iska da ƙura (musamman da safe)',
    suitability: 'careful',
    suitabilityLabel: 'Mai Riba — Amma Kana Bukatar Ɗumi',
    commonRisks: [
      'Newcastle (Ciwon Jiri) ya fi tashi a lokacin iskar hunturu',
      'Mura da tari (CRD) saboda ƙura da sanyin safe',
      'Ƙananan kaji suna mutuwa da sanyi idan babu brooding mai kyau',
    ],
    tips: [
      'A rufe tagogi da leda/labule daga dare zuwa ƙarfe 9 na safe (a bar ɗan ramuka a sama don iska).',
      'A ƙara kwanakin brooding (ba da ɗumi) daga mako 2 zuwa mako 3.',
      'Kada a sake allurar Newcastle (Lasota) — sanyi yana ta da ita!',
    ],
    bestAction: 'Lokaci mai kyau na sayar da kaji don Kirsimeti da Sabuwar Shekara!',
  },
  {
    id: 'hot-dry',
    seasonName: 'Lokacin Zafi / Bazara',
    months: 'Maris – Mayu',
    tempNote: 'Zafi mai tsanani (36–43 °C)',
    suitability: 'hard',
    suitabilityLabel: 'Mai Wuya — Yana Bukatar Ruwa da Inuwa',
    commonRisks: [
      'Mutuwar zafi (Heat Stress) a manyan Broilers',
      'Faduwar yawan ƙwai da laushin bawon ƙwai a Layers',
      'Kaji su rage cin abinci da rana',
    ],
    tips: [
      'Zuba ruwa mai sanyi da Anti-Stress (Vitamin C / Electrolytes) daga ƙarfe 11 na safe zuwa 4 na yamma.',
      'A ciyar da kaji da safe da yamma lokacin sanyi; a rage abinci da rana zafi.',
      'A rage cunkuso (kaji 7–8 / m² maimakon 10) kuma a fenti rufin kwano da fari idan zai yiwu.',
    ],
    bestAction: 'Kyakkyawan lokaci idan kana shirin Azumi (Ramadan) ko Ƙaramar Sallah.',
  },
  {
    id: 'rainy',
    seasonName: 'Lokacin Damina',
    months: 'Yuni – Oktoba',
    tempNote: 'Sanyi mai laima da ruwan sama',
    suitability: 'best',
    suitabilityLabel: 'Mafi Sauƙin Kiwo (Idan Gida Ya Bushe)',
    commonRisks: [
      'Coccidiosis (Kashin jini) saboda burjin ƙasa mai jika',
      'Gumboro da ciwon ƙafafu',
      'Abinci ya yi fungi (aflatoxin) idan ruwa ya shiga dakin ajiya',
    ],
    tips: [
      'A gyara rufi da magudanar ruwa kafin ruwan sama ya yi yawa.',
      'A rika juya burjin ƙasa kullum kuma a canza wuraren da suka jika nan take.',
      'A ajiye buhunan abinci a kan katako (pallets) kada su taɓa ƙasa mai danshi.',
    ],
    bestAction: 'Lokaci mafi kyau don kiwon Broiler masu nauyi — kaji suna cin abinci sosai!',
  },
];

export const MARKET_EVENTS = [
  {
    event: 'Azumi (Ramadan)',
    note: 'Zuba kaji kwana 45–49 kafin fara Azumi domin farashin nama yana tashi sosai.',
  },
  {
    event: 'Ƙaramar Sallah (Eid al-Fitr)',
    note: 'Zuba Broiler mako 6–7 kafin ranar Sallah; ka sayar daga kwana 4 kafin Sallah.',
  },
  {
    event: 'Babbar Sallah (Eid al-Adha)',
    note: 'Gida da gidajen abinci suna buƙatar kaji sosai; zuba mako 7–8 kafin biki.',
  },
  {
    event: 'Kirsimeti da Sabuwar Shekara',
    note: 'Mafi girman kasuwar kaji a shekara! Zuba a farkon Nuwamba (mako 7–8 kafin 25 ga Disamba).',
  },
  {
    event: 'Lokacin Aure da Bukukuwa',
    note: 'Tuntuɓi masu dafa abinci (caterers) da gidajen abinci kafin ka zuba don samun kwangila.',
  },
];

export const PRO_SECRETS: ProSecret[] = [
  {
    id: 'secret-1',
    number: '01',
    title: 'Awa 24 na farko: Ruwa kafin abinci!',
    summary:
      'Mafi yawan mutane suna zuba wa sababbin ƙananan kaji abinci nan take — hakan kuskure ne mai girma!',
    steps: [
      'A shirya ɗakin ɗumi (32–35 °C) kwana 1–2 kafin isowar kaji.',
      'Da zaran sun iso, a ba su ruwa mai ɗumi tare da Glucose da Multivitamin tsawon awa 2 na farko KAFIN a ba su abinci.',
      'Wannan yana dawo da ƙarfin su bayan tafiya kuma yana taimaka musu narke ragowar gwanon ƙwai (yolk sac) da ke cikinsu.',
    ],
    keyTakeaway: 'Kajin da suka sha ruwa kafin abinci suna da ƙarancin mutuwa a mako na farko.',
  },
  {
    id: 'secret-2',
    number: '02',
    title: 'Dokar Allura 5 (Sirrin Nasarar Riga-Kafi)',
    summary:
      'Me ya sa wasu kaji ke yin allura amma duk da haka su kamu da Newcastle ko Gumboro? Saboda kuskure wurin haɗa allura!',
    steps: [
      '1. Kula da sanyi: Karɓi allura a cikin flask mai kankara; zafi yana kashe ta cikin mintuna.',
      '2. Ruwa mara chlorine: Kada a yi allura da ruwan fanfo mai chlorine — yi amfani da ruwan rijiya ko sachet water.',
      '3. Madarar gari (Skimmed milk): A zuba ɗan garin madara (2g ga kowace lita) a ruwa minti 15 kafin allura don kare virus ɗin.',
      '4. Janye ruwa: A cire ruwa daga kaji awa 2 kafin allura domin dukkan su su sha cikin gaggawa.',
      '5. Kammala cikin awa 2: Allurar ruwan sha tana lalacewa bayan awa 2 — a zubar da ragowar.',
    ],
    keyTakeaway: 'KADA a ba kaji Antibiotic ko Disinfectant kwana 1 kafin allura da kwana 2 bayan allura!',
  },
  {
    id: 'secret-3',
    number: '03',
    title: 'Karanta ƙarancin abinci da zafi ta halin kaji',
    summary:
      'Ba sai kana da thermometer ba don sanin ko ɗakin ɗumi ya yi zafi ko sanyi. Kaji suna faɗa maka da kansu:',
    steps: [
      'Idan sun taru a ƙarƙashin kwan wuta suna kuka → Sanyi ya yi yawa (ƙara ɗumi).',
      'Idan sun gudu zuwa bango suna haki → Zafi ya yi yawa (rage ɗumi / buɗe iska).',
      'Idan sun taru a gefe guda kawai → Iska (draft) tana bugo su daga ɗayan gefen.',
      'Idan sun bazu ko’ina cikin nutsuwa suna ci → Zafin ɗaki ya yi daidai!',
    ],
    keyTakeaway: 'Duba halin ƙananan kaji sau 4 a rana a mako na farko.',
  },
  {
    id: 'secret-4',
    number: '04',
    title: 'Tsaftar ƙasa: Asirin toka da lemun tsami',
    summary:
      'Kajin gida da na turke suna jin daɗin "wankan ƙasa" (dust bath) don kawar da kwarkwata da kwarin fata.',
    steps: [
      'A sa tsohon baho cike da busasshen yashi mai tsafta da ɗan tokar itace (wood ash) ga kajin gida.',
      'Idan burjin ƙasa ya ɗan yi wari, a cire mai jika, a watsa ɗan busasshen garin katako (kada a watsa toka a cikin ɗakin ƙanana don ƙura).',
      'Kada a manta da tafarnuwa ko citta (garlic/ginger) a matsayin ƙarin lafiya na gida — amma BA SU maye gurbin allura ko madaidaicin magani idan cuta ta tashi ba!',
    ],
    keyTakeaway: 'Gargajiya tana taimaka wa garkuwa; allura da madaidaicin magani suna ceton rai.',
  },
  {
    id: 'secret-5',
    number: '05',
    title: 'Sirrin adadin ruwa da lokacin jira (Withdrawal)',
    summary:
      'Kuskuren da manoma ke yi shine sayar da kaji ko ƙwai washegari bayan ba su antibiotic.',
    steps: [
      'Daga ranar 40 na Broiler, a daina ba da antibiotics don barin jikin kaza ya wanke magani.',
      'A riƙe adadin jira (withdrawal period) daga kwana 5 zuwa 14 (duba shafin Magunguna) kafin yanka ko sayar da nama ga jama’a.',
      'Wannan yana kare lafiyar masu saye kuma yana sa ka zama manomi mai daraja da aminci.',
    ],
    keyTakeaway: 'Lafiyar mai saye tana dawo maka da kwastomomi na dindindin.',
  },
];
