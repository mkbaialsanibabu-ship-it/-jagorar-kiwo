import type { AnimalGuide } from '../types';

export const HERO_IMAGE_URL = '/src/assets/images/hero_livestock_farm_1797867149272.jpg';

export const ANIMALS: AnimalGuide[] = [
  {
    id: 'kaji',
    name: 'Kaji',
    pluralTitle: 'Kiwon Kaji (Broiler, Layer da Hausa)',
    categoryLabel: 'Tsuntsayen Gida',
    summary:
      'Kiwon kaji yana daga cikin hanyoyin samun riba da sauri. Za a iya kiwon su don nama (Broiler), ƙwai (Layer), ko kiwon gida na gargajiya da haɗaɗɗen jini (Noiler).',
    purpose: 'Nama, Ƙwai da Taki',
    imageUrl: '/src/assets/images/animal_poultry_chickens_1797867151393.jpg',
    imageAlt: 'Kaji masu lafiya a cikin keji mai tsafta da busasshen ƙasa',
    fallbackSymbol: 'poultry',
    maturityTime: 'Mako 6–8 (Broiler) · Mako 18–20 (Layer)',
    gestationOrCycle: 'Ƙwai na yin kwana 21 kafin ƙyanƙyashewa',
    avgWeight: '2.0–3.2 kg (Broiler)',
    waterSummary: 'Lita 20–30 ga kaji 100 a rana',
    breeds: [
      {
        name: 'Broiler (Kajin Nama)',
        strength: 'Yana girma da sauri sosai; ana sayar da shi tsakanin mako 6 zuwa 8.',
      },
      {
        name: 'Layer (Kajin Ƙwai)',
        strength: 'Yana yin ƙwai 270–310 a shekara idan ya sami abinci mai kyau da haske.',
      },
      {
        name: 'Kajin Hausa / Noiler',
        strength: 'Yana jure zafi da cututtuka, kuma yana cin abinci mai sauƙin samu.',
      },
    ],
    housingMetrics: [
      { label: 'Fili (Broiler)', value: '1 m² / kaji 8–10', detail: 'Kada a cunkusa su don guje wa zafi da cuta' },
      { label: 'Fili (Layer)', value: '1 m² / kaji 5–6', detail: 'A bar fili isasshe don motsawa da yin ƙwai' },
      { label: 'Ƙasar keji', value: 'Santi 5–8', detail: 'Fara da busasshen burji ko garin katako' },
      { label: 'Zafin ɗakin ƙanana', value: '32–35 °C', detail: 'A mako na farko; a rage 2–3 °C duk mako' },
    ],
    housingTips: [
      'A gina gidan kaji daga Gabas zuwa Yamma domin rage shigar rana kai tsaye da zafi.',
      'A sa raga a tagogi da sama da kasa domin iska ta rika zagayawa ba tare da iskar sanyi ta buge ƙananan kaji ba.',
      'A sanya kwano mai maganin tsafta (footbath) a ƙofar shiga gidan kaji; kowa ya tsoma takalmi kafin shiga.',
      'A tabbatar ƙasar keji tana bushe koyaushe; jika ko ɗanɗano yana haifar da ciwon coccidiosis da ƙanshin ammonia.',
    ],
    feedingGuide: [
      {
        stage: 'Starter (Mako 1–3)',
        dailyFeedKgPerHead: 0.04,
        dailyWaterLitersPerHead: 0.12,
        proteinPct: '21–23%',
        notes: 'Abinci mai laushi mai yawan sinadarin gina jiki don haɓaka ƙashi da tsoka.',
      },
      {
        stage: 'Grower / Finisher (Mako 4–8)',
        dailyFeedKgPerHead: 0.12,
        dailyWaterLitersPerHead: 0.25,
        proteinPct: '18–20%',
        notes: 'Yana taimaka wa Broiler ya yi nauyi da nama da sauri.',
      },
      {
        stage: 'Layer (Masu Ƙwai)',
        dailyFeedKgPerHead: 0.115,
        dailyWaterLitersPerHead: 0.28,
        proteinPct: '16.5–17.5%',
        notes: 'Ya kamata ya ƙunshi sinadarin calcium don ƙarfin bawon ƙwai.',
      },
    ],
    feedFormula: {
      title: 'Haɗin Abincin Kaji na Gida (Broiler Finisher)',
      ingredients: [
        { name: 'Masara mai kyau', percentage: 55, role: 'Ƙarfi da kuzari' },
        { name: 'Waken Soya / Dreg na gyaɗa', percentage: 26, role: 'Gina jiki (Protein)' },
        { name: 'Dusan alkama / Dawa', percentage: 12, role: 'Zaren abinci' },
        { name: 'Garin ƙashi / Bawon kawa', percentage: 5, role: 'Calcium da ƙashi' },
        { name: 'Gishiri da Premix', percentage: 2, role: 'Bitamin da ma’adinai' },
      ],
    },
    breedingNotes: [
      'A sayi ƙananan kaji daga kamfani ko gida mai inganci wanda aka san iyayensu suna da lafiya.',
      'A shirya ɗakin ɗumi (brooding room) kwana biyu kafin isowar ƙananan kaji, sannan a ba su ruwa mai ɗan sukari da bitamin da zaran sun iso.',
      'Don ƙyanƙyashewa a gida, kaza ɗaya tana iya ɗora ƙwai 10–14 a wuri mai natsuwa da inuwa.',
    ],
    dailyChecklist: [
      { id: 'kaji-1', time: 'Safe', task: 'Wanke kwanon ruwa da sabulu sannan a zuba ruwa mai tsafta.' },
      { id: 'kaji-2', time: 'Safe', task: 'Duba lafiyar kaji: motsin su, idanu, fukafukai da kashin su.' },
      { id: 'kaji-3', time: 'Rana', task: 'Cire jika ko datti daga burjin ƙasa sannan a ƙara abinci.' },
      { id: 'kaji-4', time: 'Yamma', task: 'Tattara ƙwai (ga Layer) sau biyu zuwa uku a rana don kada su fashe.' },
      { id: 'kaji-5', time: 'Dare', task: 'Tabbatar haske yana kunne yadda ya dace kuma an rufe dukkan ƙofofin masu cin nama.' },
    ],
    vaccineSchedule: [
      { id: 'kaji-v1', dayOffset: 1, timingLabel: 'Rana ta 1', vaccineName: 'Marek (a wurin ƙyanƙyashewa)', method: 'Allura', purpose: 'Kariya daga gurguwa da shanyewa.' },
      { id: 'kaji-v2', dayOffset: 5, timingLabel: 'Rana ta 5–7', vaccineName: 'Newcastle (Hitchner B1 / Lasota)', method: 'Ɗigon ido ko ruwa', purpose: 'Kariya daga ciwon jiri (Newcastle).' },
      { id: 'kaji-v3', dayOffset: 10, timingLabel: 'Rana ta 10–12', vaccineName: 'Gumboro (IBD) na farko', method: 'Ruwan sha', purpose: 'Kariya daga raunin garkuwar jiki.' },
      { id: 'kaji-v4', dayOffset: 18, timingLabel: 'Rana ta 18–21', vaccineName: 'Gumboro (IBD) na biyu', method: 'Ruwan sha', purpose: 'Ƙarfafa kariyar Gumboro.' },
      { id: 'kaji-v5', dayOffset: 24, timingLabel: 'Rana ta 24–28', vaccineName: 'Newcastle (Lasota) na biyu', method: 'Ruwan sha', purpose: 'Kariya mai ɗorewa daga jiri.' },
      { id: 'kaji-v6', dayOffset: 42, timingLabel: 'Mako na 6 (Layer)', vaccineName: 'Fowl Pox', method: 'Soka a fukafuki', purpose: 'Kariya daga ƙurajen kankara/tsage.' },
    ],
    profitTips: [
      'Kada a sayar da Broiler baki ɗaya a rana ɗaya idan farashi ya faɗi; sai a tsara sayarwa daidai da bukukuwa ko kasuwannin abinci.',
      'A rubuta kowane kuɗin da aka kashe (sayen kaji, abinci, magani, wuta) domin sanin ainihin riba.',
      'Takin kaji yana da tsada kuma ana sayar da shi ga manoman gona don ƙarin kuɗin shiga.',
    ],
    diseaseIds: ['newcastle', 'gumboro', 'coccidiosis-kaji', 'fowl-pox', 'crd-kaji'],
  },
  {
    id: 'shanu',
    name: 'Shanu',
    pluralTitle: 'Kiwon Shanu (Nama da Madara)',
    categoryLabel: 'Manya Masu Tuma',
    summary:
      'Shanu sune tushen nama, madara, fata da taki mai inganci a gonaki. Ana iya kiwon su a makiyaya ko kiwon turke (zero-grazing / fattening) don samun riba mai yawa.',
    purpose: 'Nama, Madara, Noma da Taki',
    imageUrl: '/src/assets/images/animal_cattle_fulani_1797867150048.jpg',
    imageAlt: 'Shanu irin na White Fulani masu lafiya suna kiwo a kore ciyawa',
    fallbackSymbol: 'cattle',
    maturityTime: 'Wata 18–30 (haɗuwa) · Wata 3–4 (kiwon turke)',
    gestationOrCycle: 'Cikin saniya yana ɗaukar kimanin kwana 280 (wata 9)',
    avgWeight: '280–450 kg (Bunaji)',
    waterSummary: 'Lita 30–50 ga kowace saniya a rana',
    breeds: [
      {
        name: 'White Fulani (Bunaji)',
        strength: 'Yana jure zafi da cututtukan gida, kuma yana ba da nama da madara sosai.',
      },
      {
        name: 'Rahaji (Red Bororo)',
        strength: 'Babba ne mai tsayi da ƙarfi; ya dace da kiwon nama da tafiya mai nisa.',
      },
      {
        name: 'Sokoto Gudali / Friesian Cross',
        strength: 'Sokoto Gudali ya yi kyau don kiwon turke; Friesian Cross ya fi yawan madara.',
      },
    ],
    housingMetrics: [
      { label: 'Fili a turke', value: '4–6 m² / saniya', detail: 'Mai rufi don kariya daga rana da ruwan sama' },
      { label: 'Tsayin rufi', value: '3.0–3.5 m', detail: 'Don iska ta rika wucewa sosai' },
      { label: 'Kwanon abinci', value: '0.7–0.8 m / saniya', detail: 'A gina shi sama da ƙasa don kada su taka abinci' },
      { label: 'Ƙasar turke', value: 'Mai gangare 2–3%', detail: 'Domin fitsari da ruwa su fita da sauri' },
    ],
    housingTips: [
      'A tsaftace kashin shanu da fitsari kullum don guje wa ƙudaje, wari da cutar ƙafafu.',
      'A tabbatar akwai inuwa mai kyau ga shanu masu kiwo a fili; zafi yana rage madara da ci.',
      'A keɓe wuri don sa marasa lafiya ko sababbin shanu da aka saya (quarantine) tsawon mako 2–3.',
    ],
    feedingGuide: [
      {
        stage: 'Maraƙi (Ƙasa da wata 3)',
        dailyFeedKgPerHead: 1.5,
        dailyWaterLitersPerHead: 8,
        proteinPct: '18%',
        notes: 'Ya fara da madarar farko (colostrum) cikin awa 6 na farko bayan haihuwa.',
      },
      {
        stage: 'Saniya Mai Kiwon Turke (Fattening)',
        dailyFeedKgPerHead: 8.5,
        dailyWaterLitersPerHead: 40,
        proteinPct: '13–15%',
        notes: 'Haɗin ciyawa busasshiya, harawa, dusa da tukunyar gishirin ma’adinai.',
      },
      {
        stage: 'Saniya Mai Madara (Dairy)',
        dailyFeedKgPerHead: 11.0,
        dailyWaterLitersPerHead: 55,
        proteinPct: '15–17%',
        notes: 'Ƙarin abinci mai kuzari da ruwa mai yawa yana ninka madarar da ake tatsa.',
      },
    ],
    feedFormula: {
      title: 'Haɗin Abincin Turke na Shanu (Concentrate)',
      ingredients: [
        { name: 'Dusan shinkafa / Alkama', percentage: 40, role: 'Kuzari da nauyi' },
        { name: 'Keken auduga / Gyaɗa (Cottonseed cake)', percentage: 30, role: 'Gina jiki (Protein)' },
        { name: 'Masara / Dawa da aka niƙa', percentage: 22, role: 'Narkewa da ƙarfi' },
        { name: 'Gishiri da garin ƙashi', percentage: 5, role: 'Ma’adinai' },
        { name: 'Molasses (Ruwan sukari)', percentage: 3, role: 'Ɗanɗano da ƙarfafa ci' },
      ],
    },
    breedingNotes: [
      'A kula da alamun buƙatar sa (heat): hawa kan sauran shanu, kuka da ɓulluwar ruwa mai tsabta daga gaba.',
      'A haɗa saniya da bijimi mai lafiya bayan awa 12 daga fara alamun, ko a yi amfani da allurar ɗaurin ciki (AI).',
      'A bai wa saniya mai ciki abinci mai ƙarfi a wata biyu na ƙarshe don girman maraƙi da lafiyar mama.',
    ],
    dailyChecklist: [
      { id: 'shanu-1', time: 'Safe', task: 'Share turke da cire sauran abincin jiya da kashi.' },
      { id: 'shanu-2', time: 'Safe', task: 'Duba idanu, hanci, ƙafafu da kashin kowace saniya.' },
      { id: 'shanu-3', time: 'Rana', task: 'Zuba sabon abinci da tsabtaccen ruwan sha mai yawa.' },
      { id: 'shanu-4', time: 'Yamma', task: 'Duba kaska a kunne, wuya, ciki da mama.' },
    ],
    vaccineSchedule: [
      { id: 'shanu-v1', dayOffset: 0, timingLabel: 'Duk shekara (Kafin damina)', vaccineName: 'CBPP (Ciwon Huhu)', method: 'Allura', purpose: 'Kariya daga mummunan ciwon huhu na shanu.' },
      { id: 'shanu-v2', dayOffset: 15, timingLabel: 'Duk shekara', vaccineName: 'Anthrax Spore', method: 'Allura', purpose: 'Kariya daga cutar sammu/mutuwar fuju’a.' },
      { id: 'shanu-v3', dayOffset: 30, timingLabel: 'Sau 2 a shekara', vaccineName: 'FMD (Boro)', method: 'Allura', purpose: 'Kariya daga ciwon baki da ƙafafu.' },
      { id: 'shanu-v4', dayOffset: 90, timingLabel: 'Duk wata 3–4', vaccineName: 'Maganin Tsutsotsi (Dewormer)', method: 'Allura ko sha', purpose: 'Kawar da tsutsotsin ciki da hanta.' },
      { id: 'shanu-v5', dayOffset: 180, timingLabel: 'Duk wata 6', vaccineName: 'Lumpy Skin Disease (LSD)', method: 'Allura', purpose: 'Kariya daga ƙurajen fata masu tsanani.' },
    ],
    profitTips: [
      'Ajiye harawar wake da gyaɗa a lokacin girbi yana rage kuɗin sayen abinci a lokacin rani.',
      'Kiwon turke na kwana 90–120 kafin Babbar Sallah ko Azumi yana kawo babbar riba.',
      'Kada a sayar da madara ba tare da tsaftace kayan tatsa da sanyaya ta ba.',
    ],
    diseaseIds: ['fmd', 'cbpp', 'anthrax', 'mastitis', 'babesiosis', 'trypanosomiasis'],
  },
  {
    id: 'akuya',
    name: 'Akuya',
    pluralTitle: 'Kiwon Akuya (Red Sokoto da Sahel)',
    categoryLabel: 'Ƙananan Dabbobi',
    summary:
      'Akuya dabba ce mai sauƙin kiwo, mai saurin haihuwa (sau biyu a shekara kuma tana iya haihuwar tagwaye), kuma ta dace da ƙananan masu zuba jari da manyan gonaki.',
    purpose: 'Nama, Madara da Fata',
    imageUrl: '/src/assets/images/animal_goats_sokoto_1797867151332.jpg',
    imageAlt: 'Awakin Red Sokoto masu lafiya suna cin korayen ganye daga kan teburin abinci',
    fallbackSymbol: 'goat',
    maturityTime: 'Wata 8–12 (fara haɗuwa)',
    gestationOrCycle: 'Cikin akuya yana ɗaukar kwana 145–150 (wata 5)',
    avgWeight: '22–38 kg',
    waterSummary: 'Lita 3–5 ga kowace akuya a rana',
    breeds: [
      {
        name: 'Red Sokoto (Maradi)',
        strength: 'Fatarta tana da daraja sosai a duniya; tana yawan haihuwar tagwaye.',
      },
      {
        name: 'Sahel Goat',
        strength: 'Tana jure rani da nisan tafiya; tana da dogayen ƙafafu da nama mai kyau.',
      },
      {
        name: 'West African Dwarf',
        strength: 'Ƙarama ce amma tana jure cututtukan yankin kudanci da ƙaramin fili.',
      },
    ],
    housingMetrics: [
      { label: 'Fili ga akuya', value: '1.2–1.5 m² / akuya', detail: 'Mai ɗaga ƙasa ko busasshiyar ƙasa' },
      { label: 'Tsayin gida', value: '2.2–2.5 m', detail: 'Rufi mai hana ruwan sama shiga' },
      { label: 'Ramin abinci', value: 'Teburi mai tsayi', detail: 'Akuya ba ta son cin abincin da ya faɗi ƙasa' },
    ],
    housingTips: [
      'Akuya ta fi tsanar ruwan sama da jika fiye da sauran dabbobi; gina mata gida busasshe mai ɗaga ƙasa zai kare ta daga mura da ruɓewar ƙafafu.',
      'A kiyaye shinge mai ƙarfi domin akuya tana son haurawa da yawo.',
      'Kada a sa abincin ganye kai tsaye a ƙasa domin hakan yana yaɗa tsutsotsin ciki.',
    ],
    feedingGuide: [
      {
        stage: 'Ɗan Akuya (Wata 1–3)',
        dailyFeedKgPerHead: 0.4,
        dailyWaterLitersPerHead: 1.0,
        proteinPct: '18%',
        notes: 'Madarar uwa da ganye masu taushi; a yaye su a wata na 3–4.',
      },
      {
        stage: 'Akuya Babba (Tana Kiwo)',
        dailyFeedKgPerHead: 1.5,
        dailyWaterLitersPerHead: 4.0,
        proteinPct: '12–14%',
        notes: 'Ganyen itace (zogale, bagaruwa, tsamiya), harawa da dusa.',
      },
      {
        stage: 'Mai Ciki / Mai Shayarwa',
        dailyFeedKgPerHead: 2.0,
        dailyWaterLitersPerHead: 5.5,
        proteinPct: '15–16%',
        notes: 'Ƙarin dusa da keken gyaɗa don madara mai yawa da ƙoshin ’ya’ya.',
      },
    ],
    feedFormula: {
      title: 'Ƙarin Abincin Akuya (Dusa da Harawa)',
      ingredients: [
        { name: 'Harawar wake / Gyaɗa', percentage: 45, role: 'Babban tushen ciyawa' },
        { name: 'Dusan masara ko dawa', percentage: 30, role: 'Kuzari' },
        { name: 'Keken gyaɗa / Waken soya', percentage: 20, role: 'Gina jiki' },
        { name: 'Gishirin ma’adinai', percentage: 5, role: 'Laƙwasa da lafiyar ƙashi' },
      ],
    },
    breedingNotes: [
      'A haɗa bunsuru ɗaya da awaki 20–25 don samun haifaffe masu inganci.',
      'A kula da cewa akuya tana iya haihuwar tagwaye ko uku; a shirya wurin ɗumi da busasshe ga jariran.',
      'A shafa maganin tsafta (iodine) a cibiyar ɗan akuya da zaran an haife shi.',
    ],
    dailyChecklist: [
      { id: 'akuya-1', time: 'Safe', task: 'Share kashi da sauran abinci daga turke.' },
      { id: 'akuya-2', time: 'Safe', task: 'Duba hanci, idanu da ƙafafu don alamun mura ko ɗingishi.' },
      { id: 'akuya-3', time: 'Rana', task: 'Sanya ganye a kan teburi da ruwa mai tsafta.' },
      { id: 'akuya-4', time: 'Yamma', task: 'Rufe gidan da kyau don kare su daga iskar sanyi da ɓarawo.' },
    ],
    vaccineSchedule: [
      { id: 'akuya-v1', dayOffset: 90, timingLabel: 'Wata 3 (sa’an nan duk shekara)', vaccineName: 'PPR (Murin Akuya)', method: 'Allura', purpose: 'Mafi mahimmancin allura ga akuya da tumaki.' },
      { id: 'akuya-v2', dayOffset: 120, timingLabel: 'Kafin damina', vaccineName: 'CCPP / Pasteurella', method: 'Allura', purpose: 'Kariya daga ciwon huhu da mura.' },
      { id: 'akuya-v3', dayOffset: 150, timingLabel: 'Duk wata 3', vaccineName: 'Maganin Tsutsotsi', method: 'Sha ko allura', purpose: 'Kawar da tsutsotsin ciki.' },
      { id: 'akuya-v4', dayOffset: 180, timingLabel: 'Idan an gani', vaccineName: 'Wankan Kaska / Ƙuraje', method: 'Wanka ko fesa', purpose: 'Cire kwarkwata, kaska da kuraje.' },
    ],
    profitTips: [
      'A zaɓi bunsuru mai ƙarfi da girma daga gida daban don kada haihuwar ta yi rauni (inbreeding).',
      'Kula da tsafta da yin allurar PPR sau ɗaya a shekara yana hana asarar dukkan garke.',
      'A yanke farce masu tsayi don guje wa ruɓewar ƙafafu a lokacin damina.',
    ],
    diseaseIds: ['ppr', 'foot-rot', 'bloat', 'worms'],
  },
  {
    id: 'tumaki',
    name: 'Tumaki da Rago',
    pluralTitle: 'Kiwon Tumaki da Raguna (Yankasa, Uda, Balami)',
    categoryLabel: 'Ƙananan Dabbobi',
    summary:
      'Kiwon tumaki da kiwon ragunan Layya yana da babbar riba a ƙasashen Hausa. Yankasa, Uda da Balami suna da daraja sosai a kasuwa da lokutan bukukuwa.',
    purpose: 'Nama, Bukukuwan Sallah da Taki',
    imageUrl: '/src/assets/images/animal_sheep_ram_1797867150181.jpg',
    imageAlt: 'Tumaki da rago irin na Yankasa masu ƙarfi a cikin filin kiwo',
    fallbackSymbol: 'sheep',
    maturityTime: 'Wata 9–14 (haɗuwa) · Wata 3–5 (kiwon layya)',
    gestationOrCycle: 'Cikin tunkiya yana ɗaukar kwana 145–152 (wata 5)',
    avgWeight: '30–65 kg (ya danganta da nau’i)',
    waterSummary: 'Lita 4–6 ga kowace tunkiya a rana',
    breeds: [
      {
        name: 'Yankasa',
        strength: 'Fari ne mai baƙi a ido da kunne; ya fi sauƙin kiwo da jure zafi.',
      },
      {
        name: 'Uda',
        strength: 'Baki a gaba fari a baya; ya girma sosai kuma ana sonsa a Sallah.',
      },
      {
        name: 'Balami',
        strength: 'Babba ne fari mai dogayen kunnuwa da ƙaho; ya fi girma da tsada.',
      },
    ],
    housingMetrics: [
      { label: 'Fili ga tunkiya/rago', value: '1.5–2.0 m²', detail: 'Ƙarin fili ga ragon kiwon layya' },
      { label: 'Tsayin rufi', value: '2.5 m', detail: 'Don rage zafi a lokacin rani' },
      { label: 'Tazarar kwanon abinci', value: '0.4 m / dabba', detail: 'Don kada su yi faɗa wurin ci' },
    ],
    housingTips: [
      'A gina gida mai tsabta da ƙasa mai rairayi ko busasshiyar siminti mai gangare.',
      'A raba raguna masu ƙarfi da tumaki masu ciki don kada su yi ta karo.',
      'A sanya dutsen gishirin ma’adinai (salt lick) a cikin turke kullum.',
    ],
    feedingGuide: [
      {
        stage: 'Ɗan Tunkiya (Wata 1–3)',
        dailyFeedKgPerHead: 0.5,
        dailyWaterLitersPerHead: 1.2,
        proteinPct: '18%',
        notes: 'Madarar uwa mai ɗumi da ɗan ganyen wake mai taushi.',
      },
      {
        stage: 'Tunkiya / Rago na Kiwo',
        dailyFeedKgPerHead: 1.8,
        dailyWaterLitersPerHead: 4.5,
        proteinPct: '12–14%',
        notes: 'Ciyawa, harawa da ɗan dusa da safe da yamma.',
      },
      {
        stage: 'Ragon Kiwon Layya (Ram Fattening)',
        dailyFeedKgPerHead: 2.8,
        dailyWaterLitersPerHead: 6.5,
        proteinPct: '15–16%',
        notes: 'A raba abincin sau 3 a rana don narkewa mai kyau da guje wa kumburin ciki.',
      },
    ],
    feedFormula: {
      title: 'Haɗin Abincin Kiwon Rago (Ram Fattening)',
      ingredients: [
        { name: 'Harawar gyaɗa / Wake', percentage: 40, role: 'Tushen ciyawa' },
        { name: 'Dusan alkama / Masara', percentage: 35, role: 'Nauyi da kuzari' },
        { name: 'Keken auduga / Gyaɗa', percentage: 20, role: 'Nama da ƙarfi' },
        { name: 'Gishiri da garin ƙashi', percentage: 5, role: 'Ƙashi da lafiya' },
      ],
    },
    breedingNotes: [
      'A bai wa tunkiya abinci mai kyau mako 2–3 kafin haɗuwa (flushing) don ƙara yawan haihuwar tagwaye.',
      'Kada a canja wa rago abinci farat ɗaya; a haɗa sabon da tsoho a hankali cikin kwana 7.',
    ],
    dailyChecklist: [
      { id: 'tumaki-1', time: 'Safe', task: 'Bada busasshiyar ciyawa kafin a fita da su kiwo (hana kumburin ciki).' },
      { id: 'tumaki-2', time: 'Rana', task: 'Duba idanu da gashi; farin idanu na nuna ƙarancin jini ko tsutsa.' },
      { id: 'tumaki-3', time: 'Yamma', task: 'Cika kwanon ruwa mai tsafta sannan a duba ƙafafu.' },
    ],
    vaccineSchedule: [
      { id: 'tumaki-v1', dayOffset: 90, timingLabel: 'Duk shekara', vaccineName: 'PPR (Muri)', method: 'Allura', purpose: 'Kariya daga cutar PPR mai kisa.' },
      { id: 'tumaki-v2', dayOffset: 120, timingLabel: 'Duk shekara', vaccineName: 'Clostridial / Anthrax', method: 'Allura', purpose: 'Kariya daga mutuwar fuju’a.' },
      { id: 'tumaki-v3', dayOffset: 90, timingLabel: 'Duk wata 3', vaccineName: 'Maganin Tsutsotsi', method: 'Sha ko allura', purpose: 'Cire tsutsotsin ciki.' },
    ],
    profitTips: [
      'Fara kiwon ragunan Sallah wata 4–5 kafin Babbar Sallah lokacin da farashin su ke da sauƙi.',
      'Tsaftace gashin rago da yanke farce yana ƙara masa kyau da daraja a kasuwa.',
    ],
    diseaseIds: ['ppr', 'bloat', 'foot-rot', 'worms'],
  },
  {
    id: 'zomo',
    name: 'Zomo',
    pluralTitle: 'Kiwon Zomo (Rabbit Farming)',
    categoryLabel: 'Ƙananan Dabbobi',
    summary:
      'Kiwon zomo baya buƙatar babban fili ko hayaniya. Naman zomo yana da lafiya sosai (ƙarancin kitse), kuma zomo yana haihuwa da sauri sosai.',
    purpose: 'Nama Mai Lafiya da Taki',
    imageUrl: '/src/assets/images/animal_rabbits_hutch_1797867150837.jpg',
    imageAlt: 'Zomo masu lafiya a cikin akwati mai iska suna cin korayen ganye',
    fallbackSymbol: 'rabbit',
    maturityTime: 'Wata 5–6',
    gestationOrCycle: 'Cikin zomo kwana 30–32 ne kawai!',
    avgWeight: '2.5–4.5 kg',
    waterSummary: 'Lita 0.3–0.6 ga kowane zomo a rana',
    breeds: [
      {
        name: 'New Zealand White',
        strength: 'Babba ne mai saurin girma; ya fi shahara don samar da nama.',
      },
      {
        name: 'Chinchilla',
        strength: 'Mai kyau, lafiyayye, kuma yana jure yanayin gida.',
      },
      {
        name: 'Dutch',
        strength: 'Ƙarami ne amma mai haƙuri da kula da ’ya’yansa sosai.',
      },
    ],
    housingMetrics: [
      { label: 'Girman akwati', value: '75 × 60 × 45 cm', detail: 'Ga kowane zomo babba guda ɗaya' },
      { label: 'Tazarar ƙasa', value: '80–100 cm', detail: 'A ɗaga akwati sama don kashi ya faɗi ƙasa' },
      { label: 'Yanayin zafi', value: '18–26 °C', detail: 'A ajiye a inuwa; zafi mai yawa yana kashe zomo' },
    ],
    housingTips: [
      'A gina akwati da raga mai ƙarfi a ƙasa domin fitsari da kashi su zuba ba tare da zomo ya zauna a kai ba.',
      'A kiyaye shuru da kariya daga ƙule (beraye), karnuka da kuliyoyi.',
      'A bar inuwa mai iska a lokacin zafi, a iya sa kwalbar ruwa mai sanyi a akwati idan rana ta yi tsanani.',
    ],
    feedingGuide: [
      {
        stage: 'Zomo Mai Girma / Babba',
        dailyFeedKgPerHead: 0.12,
        dailyWaterLitersPerHead: 0.35,
        proteinPct: '16%',
        notes: 'Busasshen ganye (hay), ganyen kabeji/carot da pellet na zomo.',
      },
      {
        stage: 'Mai Shayarwa',
        dailyFeedKgPerHead: 0.25,
        dailyWaterLitersPerHead: 0.65,
        proteinPct: '18%',
        notes: 'Ƙarin ruwa da abinci mai kyau don yaran su girma lafiya.',
      },
    ],
    feedFormula: {
      title: 'Tsarin Abincin Zomo',
      ingredients: [
        { name: 'Busasshiyar ciyawa / Harawa (Hay)', percentage: 50, role: 'Narkewa da hana gudawa' },
        { name: 'Dusan alkama / Masara', percentage: 25, role: 'Kuzari' },
        { name: 'Waken soya / Ganyen zogale', percentage: 20, role: 'Gina jiki' },
        { name: 'Gishiri da ma’adinai', percentage: 5, role: 'Lafiyar ƙashi da haƙora' },
      ],
    },
    breedingNotes: [
      'A kai mace zuwa akwatin namiji (ba namiji zuwa na mace ba) domin mace tana tsare gidanta.',
      'A sa akwatin haihuwa (nest box) da busasshen ciyawa kwana 4 kafin ta haihu.',
      'Ana yaye ’ya’yan zomo bayan mako 5–6 daga haihuwa.',
    ],
    dailyChecklist: [
      { id: 'zomo-1', time: 'Safe', task: 'Zuba sabon ruwa mai tsafta da busasshen ciyawa.' },
      { id: 'zomo-2', time: 'Rana', task: 'Duba idanu, hanci da cikin kunnuwa (ƙurajen kunne).' },
      { id: 'zomo-3', time: 'Yamma', task: 'Tattara fitsari (ana amfani da shi a matsayin maganin kwari da taki mai tsada).' },
    ],
    vaccineSchedule: [
      { id: 'zomo-v1', dayOffset: 60, timingLabel: 'Duk wata 2–3', vaccineName: 'Maganin Coccidiosis (a ruwa)', method: 'Ruwan sha', purpose: 'Kariya daga gudawa da kumburin ciki.' },
      { id: 'zomo-v2', dayOffset: 90, timingLabel: 'Duk wata 3', vaccineName: 'Ivermectin (idan akwai ƙuraje)', method: 'Allura (SC)', purpose: 'Kawar da ƙurajen kunne da fata.' },
    ],
    profitTips: [
      'Fitsarin zomo (rabbit urine) ana sayar da shi ga manoman kayan lambu a matsayin takin ruwa.',
      'Kada a bai wa zomo ganye masu ruwa da yawa ko danyen ciyawa mai raɓa don kada su yi gudawa.',
    ],
    diseaseIds: ['rabbit-cocci', 'ear-mange', 'snuffles'],
  },
  {
    id: 'kifi',
    name: 'Kifi (Tarwaɗa)',
    pluralTitle: 'Kiwon Kifi (Catfish da Tilapia)',
    categoryLabel: 'Kiwon Ruwa',
    summary:
      'Kiwon kifi irin na tarwaɗa (catfish) a tafkin siminti, roba ko ƙasa yana kawo babbar riba cikin wata 4–6. Zai iya zama a bayan gida ko babbar gona.',
    purpose: 'Nama Mai Yawan Protein',
    imageAlt: 'Zane mai alamar kiwon kifin tarwaɗa a tafkin ruwa',
    fallbackSymbol: 'fish',
    maturityTime: 'Wata 4–6 (Catfish)',
    gestationOrCycle: 'Abinci sau 2–3 a rana har zuwa nauyin 1 kg',
    avgWeight: '0.8–1.5 kg (lokacin girbi)',
    waterSummary: 'Canza ruwa kowane kwana 2–4 (pH 6.5–8.0)',
    breeds: [
      {
        name: 'Tarwaɗa (Clarias gariepinus)',
        strength: 'Yana jure ƙarancin iskar oxygen a ruwa kuma yana girma da sauri sosai.',
      },
      {
        name: 'Karfasa (Tilapia)',
        strength: 'Yana son ruwa mai tsabta sosai da ciyawar ruwa; yana haihuwa da yawa.',
      },
    ],
    housingMetrics: [
      { label: 'Cunkuson kifi', value: 'Kifi 100 / m³ (roba/tarpaulin)', detail: 'A tafkin ƙasa: kifi 10–15 / m²' },
      { label: 'Zurfin ruwa', value: '1.0–1.2 m', detail: 'Domi zafin ruwa ya tsaya daidai' },
      { label: 'Zafin ruwa', value: '25–30 °C', detail: 'Kifi ya fi cin abinci da sauri a wannan zafi' },
      { label: 'Matsayin pH', value: '6.5–8.0', detail: 'Kada ruwa ya zama mai tsami ko mai ɗaci' },
    ],
    housingTips: [
      'A yi amfani da ruwan rijiya ko burtsatse; ruwan fanfo mai chlorine yana kashe kifi (sai an bar shi kwana 2 a rana).',
      'A rufe tafki da raga (net) don kare kifin daga tsuntsaye da tsalle.',
      'A raba kifi girma daban-daban (sorting) a mako na 4–6 domin manyan kada su cinye ƙanana.',
    ],
    feedingGuide: [
      {
        stage: 'Fingerlings / Juveniles (Mako 1–6)',
        dailyFeedKgPerHead: 0.005,
        dailyWaterLitersPerHead: 0,
        proteinPct: '42–45%',
        notes: 'Ƙananan pellet masu yawo a saman ruwa (floating feed 2mm–3mm).',
      },
      {
        stage: 'Masu Girma (Mako 7–20)',
        dailyFeedKgPerHead: 0.025,
        dailyWaterLitersPerHead: 0,
        proteinPct: '35–40%',
        notes: 'Pellet na 4mm–6mm; a ba su daidai yadda za su cinye cikin minti 15.',
      },
    ],
    feedFormula: {
      title: 'Abincin Kifi Mai Dacewa (Sinking / Homemade)',
      ingredients: [
        { name: 'Garin kifi (Fishmeal)', percentage: 30, role: 'Gina jiki da ƙanshi' },
        { name: 'Waken soya da aka gasa', percentage: 30, role: 'Protein na tsiro' },
        { name: 'Masara / Biscuit waste', percentage: 25, role: 'Kuzari' },
        { name: 'Dusan alkama / Starch', percentage: 13, role: 'Haɗa abincin' },
        { name: 'Vitamin Premix da gishiri', percentage: 2, role: 'Lafiya da garkuwa' },
      ],
    },
    breedingNotes: [
      'A sayi ’ya’yan kifi (juveniles) masu girman 8–10 cm don rage yawan mutuwa.',
      'A daina bai wa kifi abinci awa 24 kafin a kwashe su zuwa kasuwa ko a yi musu rarraba (sorting).',
    ],
    dailyChecklist: [
      { id: 'kifi-1', time: 'Safe', task: 'Duba launin ruwa da ƙanshi; canza ruwa idan ya fara wari.' },
      { id: 'kifi-2', time: 'Safe', task: 'Ba su abinci a wuri ɗaya a hankali har su daina tashi sama.' },
      { id: 'kifi-3', time: 'Yamma', task: 'Duba idan wani kifi yana yawo a sama don neman iska ko yana da rauni.' },
    ],
    vaccineSchedule: [
      { id: 'kifi-v1', dayOffset: 0, timingLabel: 'Kafin zuba kifi', vaccineName: 'Tsaftace tafki da gishiri/lime', method: 'Wankewa', purpose: 'Kashe ƙwayoyin cuta a sabon tafki.' },
      { id: 'kifi-v2', dayOffset: 30, timingLabel: 'Duk mako 4', vaccineName: 'Raba kifi (Sorting) da wankan gishiri', method: 'Ruwan gishiri mai sauƙi', purpose: 'Hana manya cin ƙanana da kare fata.' },
    ],
    profitTips: [
      'A iya haɗa kiwon kifi da noman kayan lambu; ruwan kifin yana da takin halitta mai kyau.',
      'Kada a zuba abinci fiye da kima domin sauran abinci yana lalata ruwa ya kashe kifi.',
    ],
    diseaseIds: ['fish-fin-rot'],
  },
  {
    id: 'agwagwa',
    name: 'Talo-talo da Agwagwa',
    pluralTitle: 'Kiwon Talo-talo da Agwagwa',
    categoryLabel: 'Tsuntsayen Gida',
    summary:
      'Talo-talo da agwagwa tsuntsaye ne masu ƙarfi da tsada a kasuwa. Agwagwa tana jure cututtuka sosai, talo-talo kuma ya fi yawan nama da farashi a lokutan bukukuwa.',
    purpose: 'Nama da Ƙwai',
    imageAlt: 'Zane mai alamar talo-talo da agwagwa',
    fallbackSymbol: 'duck',
    maturityTime: 'Mako 16–24 (Talo-talo) · Mako 10–14 (Agwagwa)',
    gestationOrCycle: 'Ƙwan talo-talo da agwagwa yana yin kwana 28',
    avgWeight: '7–14 kg (Talo-talo) · 2.5–4 kg (Agwagwa)',
    waterSummary: 'Agwagwa na buƙatar ruwa mai zurfi don wanke baki',
    breeds: [
      {
        name: 'Talo-talo na Gida / Foreign',
        strength: 'Yana da girma sosai da farashi mai tsada a lokacin Kirsimeti da Sabuwar Shekara.',
      },
      {
        name: 'Agwagwa (Muscovy Duck)',
        strength: 'Tana cin kowane irin abinci, tana jure cuta, kuma tana yin ƙwai da yawa.',
      },
    ],
    housingMetrics: [
      { label: 'Fili ga talo-talo', value: '1 m² / tsuntsu 2–3', detail: 'Talo-talo yana buƙatar fili fiye da kaza' },
      { label: 'Fili ga agwagwa', value: '1 m² / tsuntsu 4', detail: 'A ware wurin ruwa don kada burji ya jika' },
    ],
    housingTips: [
      'Kada a haɗa talo-talo da kaji a wuri ɗaya domin kaji suna ɗauke da cutar blackhead wadda ke kashe talo-talo.',
      'Ga agwagwa, a sanya kwanon ruwa mai zurfi inda za su iya tsoma kawunansu da idanunsu.',
    ],
    feedingGuide: [
      {
        stage: 'Talo-talo Ƙarami (Mako 1–6)',
        dailyFeedKgPerHead: 0.08,
        dailyWaterLitersPerHead: 0.25,
        proteinPct: '26–28%',
        notes: 'Talo-talo na buƙatar protein mai yawa sosai a farkon rayuwa.',
      },
      {
        stage: 'Agwagwa Babba',
        dailyFeedKgPerHead: 0.16,
        dailyWaterLitersPerHead: 0.5,
        proteinPct: '16–18%',
        notes: 'Dusa, ganye da sauran abinci mai tsafta tare da ruwa kullum.',
      },
    ],
    feedFormula: {
      title: 'Abincin Talo-talo Mai Ƙarfi',
      ingredients: [
        { name: 'Masara / Dawa', percentage: 45, role: 'Kuzari' },
        { name: 'Waken soya / Garin kifi', percentage: 38, role: 'Gina jiki mai yawa' },
        { name: 'Dusan alkama', percentage: 10, role: 'Zare' },
        { name: 'Garin ƙashi da Premix', percentage: 7, role: 'Ƙashi da bitamin' },
      ],
    },
    breedingNotes: [
      'A ba ƙananan talo-talo haske da ɗumi na musamman a wata na farko domin suna jin sanyi da sauri.',
      'Agwagwa uwa tana da hazaƙar ƙyanƙyashe ƙwai 12–16 a lokaci ɗaya.',
    ],
    dailyChecklist: [
      { id: 'agw-1', time: 'Safe', task: 'Wanke kwanon ruwa kuma a tabbatar akwai isasshen ruwan sha.' },
      { id: 'agw-2', time: 'Yamma', task: 'Duba cewa babu wata danshi a wurin kwanciyar su.' },
    ],
    vaccineSchedule: [
      { id: 'agw-v1', dayOffset: 7, timingLabel: 'Rana ta 7', vaccineName: 'Newcastle (Lasota)', method: 'Ruwan sha ko ɗigo', purpose: 'Kariya daga jiri.' },
      { id: 'agw-v2', dayOffset: 42, timingLabel: 'Mako na 6', vaccineName: 'Fowl Pox', method: 'Soka fukafuki', purpose: 'Kariya daga ƙuraje.' },
    ],
    profitTips: [
      'Talo-talo yana kawo riba sosai idan an fara kiwonsa wata 5–6 kafin lokacin bukukuwan ƙarshen shekara.',
      'Ana haɗa agwagwa da lambu don tana cin kwari da tsutsotsi marasa amfani.',
    ],
    diseaseIds: ['newcastle', 'fowl-pox', 'coccidiosis-kaji'],
  },
  {
    id: 'rakumi',
    name: 'Raƙumi da Jaki',
    pluralTitle: 'Kiwon Raƙumi da Jaki (Yankin Rani)',
    categoryLabel: 'Dabbobin Aiki da Madara',
    summary:
      'Raƙumi da jaki suna da matuƙar muhimmanci a yankunan busassun ƙasashen Hausa don madara mai lafiya, nama, sufuri da aikin gona.',
    purpose: 'Madara, Nama, Sufuri da Aiki',
    imageAlt: 'Zane mai alamar raƙumi a yankin rani',
    fallbackSymbol: 'camel',
    maturityTime: 'Shekara 3–4 (Raƙumi) · Shekara 2.5–3 (Jaki)',
    gestationOrCycle: 'Cikin raƙuma wata 12–13 · Cikin jaka wata 12',
    avgWeight: '400–600 kg (Raƙumi) · 130–200 kg (Jaki)',
    waterSummary: 'Jure ƙishirwa; amma sha lita 50–100 a lokaci ɗaya (Raƙumi)',
    breeds: [
      {
        name: 'Raƙumin Dromedary (Mai tozo ɗaya)',
        strength: 'Yana jure zafin rana da ƙarancin ruwa; madararsa tana da amfani ga lafiya.',
      },
      {
        name: 'Jakin Hausa',
        strength: 'Dabba mai haƙuri da ƙarfin ɗaukar kaya da noma.',
      },
    ],
    housingMetrics: [
      { label: 'Fili ga raƙumi', value: '10–15 m² / raƙumi', detail: 'Ƙasa mai yashi da inuwa' },
      { label: 'Fili ga jaki', value: '4–5 m² / jaki', detail: 'Rufi don kariya daga ruwa da rana' },
    ],
    housingTips: [
      'A kiyaye ƙasa mai yashi da busasshiyar inuwa; raƙumi da jaki ba sa son laka.',
      'A duba sirdi da kayan ɗaukar kaya akai-akai domin kada su yi wa jaki ko raƙumi ciwon baya.',
    ],
    feedingGuide: [
      {
        stage: 'Raƙumi Babba',
        dailyFeedKgPerHead: 10,
        dailyWaterLitersPerHead: 25,
        proteinPct: '11–13%',
        notes: 'Ƙayayuwan ganye (acacia/bagaruwa), busasshiyar ciyawa da gishirin ma’adinai.',
      },
      {
        stage: 'Jaki Mai Aiki',
        dailyFeedKgPerHead: 4.5,
        dailyWaterLitersPerHead: 15,
        proteinPct: '10–12%',
        notes: 'Harawa, dusan gero ko dawa da ruwa mai tsafta bayan aiki.',
      },
    ],
    feedFormula: {
      title: 'Abincin Ƙarfafa Jaki da Raƙumi',
      ingredients: [
        { name: 'Ciyawa da ganyen itatuwa', percentage: 65, role: 'Abincin yau da kullum' },
        { name: 'Dusan dawa / Masara', percentage: 25, role: 'Ƙarfin aiki' },
        { name: 'Harawar gyaɗa / Gishiri', percentage: 10, role: 'Ma’adinai da kuzari' },
      ],
    },
    breedingNotes: [
      'A duba cewa ɗan raƙumi ya sha madarar farko (colostrum) sosai bayan haihuwa.',
      'A ba jaki hutu a lokacin rana mai tsanani kuma kada a ɗora masa kaya fiye da nauyinsa.',
    ],
    dailyChecklist: [
      { id: 'rak-1', time: 'Safe', task: 'Duba jiki da ƙafafu don raunin kaya ko kaska.' },
      { id: 'rak-2', time: 'Yamma', task: 'Ba su ruwa mai tsafta da gishiri.' },
    ],
    vaccineSchedule: [
      { id: 'rak-v1', dayOffset: 0, timingLabel: 'Duk wata 6', vaccineName: 'Binciken Trypanosomiasis (Sammore)', method: 'Gwaji da magani', purpose: 'Kariya daga cutar ƙudan tsando.' },
      { id: 'rak-v2', dayOffset: 90, timingLabel: 'Duk wata 4–6', vaccineName: 'Maganin Tsutsotsi', method: 'Allura / sha', purpose: 'Kiyaye lafiyar ciki.' },
    ],
    profitTips: [
      'Madarar raƙuma tana da babbar daraja a birane saboda amfaninta ga lafiya.',
      'Kula da jaki da kyau yana tsawaita shekarun aikinsa a gona.',
    ],
    diseaseIds: ['trypanosomiasis', 'worms', 'babesiosis'],
  },
];

export const ANIMAL_MAP = new Map(ANIMALS.map((a) => [a.id, a]));
