export type CompatStatus = 'safe' | 'caution' | 'danger';

export interface CompatItem {
  id: string;
  label: string;
  group: string;
  shortNote: string;
}

export interface CompatRule {
  a: string;
  b: string;
  status: CompatStatus;
  headline: string;
  reason: string;
  spacing: string;
}

export interface SpeciesTrap {
  id: string;
  substance: string;
  dangerousSpecies: string;
  severity: 'danger' | 'caution';
  effect: string;
  alternative: string;
}

export interface WithdrawalItem {
  id: string;
  name: string;
  speciesNote: string;
  meatDays: number;
  eggDays: number | null; // null = safe / no egg use or not for layers
  eggNote?: string;
  milkDays: number | null;
  note: string;
}

export interface BroilerDaySpec {
  day: number;
  weightG: number;
  dailyFeedG: number;
  cumFeedG: number;
  targetTempC: number;
  phase: 'Starter' | 'Grower' | 'Finisher';
  milestone?: string;
  milestoneType?: 'vaccine' | 'feed' | 'care' | 'market';
}

export const COMPAT_ITEMS: CompatItem[] = [
  { id: 'live-vaccine', label: 'Allurar Riga-Kafi Mai Rai (Lasota / Gumboro)', group: 'Vaccine', shortNote: 'Live attenuated virus' },
  { id: 'chlorine', label: 'Chlorine / Bleach / Ruwan Famfo Mai Wari', group: 'Disinfectant', shortNote: 'Water sanitizer' },
  { id: 'oxytet', label: 'Oxytetracycline / Doxycycline', group: 'Antibiotic', shortNote: 'Tetracycline class' },
  { id: 'tylosin', label: 'Tylosin Tartrate', group: 'Antibiotic', shortNote: 'Macrolide class' },
  { id: 'enro', label: 'Enrofloxacin 10%', group: 'Antibiotic', shortNote: 'Fluoroquinolone' },
  { id: 'amprolium', label: 'Amprolium 20%', group: 'Anticoccidial', shortNote: 'Synthetic chemical' },
  { id: 'sulfa', label: 'Sulphadimidine / Sulfaclozine', group: 'Anticoccidial', shortNote: 'Sulfonamide' },
  { id: 'calcium', label: 'Calcium / Shell Grit / Limestone', group: 'Mineral', shortNote: 'High-mineral supplement' },
  { id: 'vitamins', label: 'Multivitamins / Electrolytes / Vit C', group: 'Supportive', shortNote: 'Stress recovery' },
  { id: 'probiotics', label: 'Probiotics (Lactobacillus / Bacillus)', group: 'Gut Health', shortNote: 'Good bacteria' },
  { id: 'organic-acid', label: 'Organic Acids / ACV (Tsamin Ruwa)', group: 'Acidifier', shortNote: 'Lowers water pH' },
  { id: 'ionophore', label: 'Ionophores (Salinomycin / Monensin)', group: 'Anticoccidial', shortNote: 'In-feed coccidiostat' },
];

export const COMPAT_RULES: CompatRule[] = [
  {
    a: 'live-vaccine',
    b: 'chlorine',
    status: 'danger',
    headline: 'Chlorine yana kashe allurar riga-kafi nan take!',
    reason: 'Ko da ɗan kaɗan na chlorine ko ragowar sabulu a bututun ruwa yana lalata ƙwayar live vaccine (Lasota, Hitchner B1, Gumboro) cikin daƙiƙa kaɗan.',
    spacing: 'Tsayar da chlorine ko acidifier awa 48 kafin ranar allura. Yi amfani da ruwa mai sanyi da non-fat milk (2g/L) don kare allurar.',
  },
  {
    a: 'live-vaccine',
    b: 'oxytet',
    status: 'danger',
    headline: 'Kada a haɗa antibiotic da live vaccine lokaci guda',
    reason: 'Maganin antibiotic da damuwa (stress) na iya raunana amsar garkuwar jiki ko gurbata ruwan allura, musamman idan an bayar a rana guda.',
    spacing: 'Bayar da tazarar aƙalla kwana 2–3 kafin ko bayan allurar riga-kafi.',
  },
  {
    a: 'live-vaccine',
    b: 'tylosin',
    status: 'danger',
    headline: 'Kada a ba da Tylosin a ranar live vaccine',
    reason: 'Amfani da Tylosin lokacin shan allurar Newcastle ko Gumboro yana rage tasirin allurar da ƙarfin kariyar garkuwa.',
    spacing: 'Tsayar da Tylosin awa 48 kafin allura da kwana 2 bayanta.',
  },
  {
    a: 'live-vaccine',
    b: 'enro',
    status: 'danger',
    headline: 'Kada a haɗa Enrofloxacin da live vaccine',
    reason: 'Fluoroquinolones suna rage yawan ƙwayoyin kariya idan aka bayar a lokacin da kaza ke gina garkuwa bayan allura.',
    spacing: 'Tazarar aƙalla kwana 3 tsakanin Enrofloxacin da live vaccine.',
  },
  {
    a: 'live-vaccine',
    b: 'organic-acid',
    status: 'danger',
    headline: 'Tsamin acidifier yana kashe live vaccine!',
    reason: 'Organic acids (kamar ACV ko citric acid) suna saukar da pH na ruwa ƙasa sosai, abin da ke lalata kwayar virus ɗin allura kafin kaza ta sha.',
    spacing: 'Cire acidifier daga ruwan sha awa 24–48 kafin da kuma bayan ranar allura.',
  },
  {
    a: 'live-vaccine',
    b: 'vitamins',
    status: 'caution',
    headline: 'A ba da bitamin bayan allura, ba a cikin kwanon allura ba',
    reason: 'Kada a haɗa multivitamin kai tsaye a cikin ruwan allura domin canjin sinadarai na iya shafar allurar. Amma shan bitamin/electrolytes bayan an gama allura yana da matuƙar kyau.',
    spacing: 'Fara ba da bitamin awa 4–6 bayan kaji sun shanye ruwan allura, ko washegari.',
  },
  {
    a: 'oxytet',
    b: 'calcium',
    status: 'danger',
    headline: 'Calcium yana ɗaure Oxytetracycline — ya zama banza!',
    reason: 'Ma’adinan calcium (da magnesium/iron) suna haɗewa da Tetracycline (chelation) a cikin hanji, ta yadda jikin kaza ba zai iya tsotsar maganin ba.',
    spacing: 'Rage ko cire ƙarin calcium na ruwa lokacin shan Oxytetracycline/Doxycycline. Ba da tazarar awa 6.',
  },
  {
    a: 'enro',
    b: 'calcium',
    status: 'caution',
    headline: 'Calcium da ma’adinai suna rage ƙarfin Enrofloxacin',
    reason: 'Ma’adinan calcium, magnesium da zinc suna rage tsotsar Enrofloxacin a cikin hanjin kaza.',
    spacing: 'Kada a zuba su a kwanon ruwa guda; a ba da Enrofloxacin da safe, ma’adinai da yamma.',
  },
  {
    a: 'probiotics',
    b: 'oxytet',
    status: 'danger',
    headline: 'Oxytetracycline yana kashe ƙwayoyin Probiotics!',
    reason: 'Antibiotics ba sa raba tsakanin muguwar bacteria da mai amfani (Lactobacillus/Bacillus). Idan ka haɗa su, kuɗinka sun tafi a banza.',
    spacing: 'Yi amfani da probiotics bayan an kammala shan antibiotic da awa 24–48 don gyara hanji.',
  },
  {
    a: 'probiotics',
    b: 'tylosin',
    status: 'danger',
    headline: 'Tylosin yana kashe Probiotics kai tsaye',
    reason: 'Macrolides suna kashe ƙwayoyin bacteria masu amfani a hanji da ma a cikin kwanon ruwa.',
    spacing: 'Jira awa 48 bayan kammala Tylosin kafin ka fara probiotics.',
  },
  {
    a: 'probiotics',
    b: 'enro',
    status: 'danger',
    headline: 'Enrofloxacin yana lalata Probiotics',
    reason: 'Fluoroquinolone antibiotic mai ƙarfi ne da ke share dukkan bacteria — masu cuta da masu amfani.',
    spacing: 'Ka bayar da probiotics ne kawai bayan ka gama kwana 3–5 na Enrofloxacin.',
  },
  {
    a: 'probiotics',
    b: 'chlorine',
    status: 'danger',
    headline: 'Chlorine yana kashe Probiotics a cikin ruwa',
    reason: 'Ruwan famfo mai chlorine ko bleach zai kashe ƙwayoyin Lactobacillus masu rai kafin su kai hanjin kaza.',
    spacing: 'Daina chlorine awa 24 kafin bayar da probiotics, ko yi amfani da ruwan rijiya/borehole mai tsafta.',
  },
  {
    a: 'oxytet',
    b: 'tylosin',
    status: 'caution',
    headline: 'Kada a haɗa su a kwanon ruwa guda ba tare da dalili ba',
    reason: 'Dukansu suna hana gina protein a bacteria (bacteriostatic). Haɗa su ba tare da tsari ba na iya ƙara tsadar magani ko rage amfanin ɗaya.',
    spacing: 'Yi amfani da Tylosin kaɗai don mura (CRD), ko Oxytetracycline don ciwon hanji — banda gauraya.',
  },
  {
    a: 'oxytet',
    b: 'enro',
    status: 'danger',
    headline: 'Raguwar ƙarfi (Antagonism)!',
    reason: 'Oxytetracycline (bacteriostatic) yana tsayar da girman bacteria, yayin da Enrofloxacin (bactericidal) ke buƙatar bacteria mai motsi don kashe ta. Haɗa su yana rage tasirin Enrofloxacin.',
    spacing: 'Zaɓi magani guda kawai da ya dace da cutar. Kada a haɗa su a ruwa guda.',
  },
  {
    a: 'amprolium',
    b: 'vitamins',
    status: 'caution',
    headline: 'Vitamin B1 (Thiamine) mai yawa yana rage aikin Amprolium!',
    reason: 'Amprolium yana kashe Coccidiosis ne ta hanyar hana ƙwayar cutar samun Vitamin B1. Idan ka zuba multivitamin mai yawan B1 lokaci guda, ka ba cutar abincinta kenan!',
    spacing: 'Bayar da Amprolium kaɗai kwana 5–7. Bayan an gama, sai ka ba da Vitamin A, D, E, K3 da B-Complex don farfaɗowa.',
  },
  {
    a: 'sulfa',
    b: 'calcium',
    status: 'caution',
    headline: 'A duba pH na ruwa da yawan ruwan sha',
    reason: 'Haɗin Sulphadimidine da abubuwan da ke ƙara acid ko yawan ma’adinai na iya sa maganin ya tattara a koda (renal crystals) idan kaji ba su sha ruwa sosai ba.',
    spacing: 'A tabbatar kaji suna samun ruwa mai yawa kullum. Bayar da bitamin bayan kammala kwanakin sha.',
  },
  {
    a: 'sulfa',
    b: 'organic-acid',
    status: 'danger',
    headline: 'Haɗarin toshewar kodar kaji (Sulfonamide precipitation)',
    reason: 'Acids mai ƙarfi suna sa sinadarin sulfonamide ya yi ƙarfi ya tattara a cikin kodar kaza, musamman idan yanayi yana da zafi sosai.',
    spacing: 'Daina zuba acidifiers / ACV duk lokacin da kake ba da Sulphadimidine ko Sulfaclozine.',
  },
  {
    a: 'ionophore',
    b: 'sulfa',
    status: 'danger',
    headline: 'Haɗarin guba mai tsanani a tsoka da koda!',
    reason: 'Haɗa Ionophores (Salinomycin, Monensin) tare da wasu magunguna kamar sulfonamides ko tiamulin yana jawo guba, raguwar sha, har da mutuwa.',
    spacing: 'Idan abincinka yana ɗauke da ionophore, karanta alamar kwalba sosai kafin ƙara kowane maganin ruwa.',
  },
  {
    a: 'probiotics',
    b: 'organic-acid',
    status: 'safe',
    headline: 'Suna aiki tare sosai (Synergy)!',
    reason: 'Organic acids suna saukar da pH na hanji, wanda ke hana mugayen ƙwayoyin cuta (E. coli, Salmonella) girma, yayin da probiotics (Lactobacillus) ke bunƙasa a wannan yanayin.',
    spacing: 'Abin ƙarfafawa ga kiwon broiler marar antibiotics — amma a bi adadin label.',
  },
  {
    a: 'vitamins',
    b: 'probiotics',
    status: 'safe',
    headline: 'Haɗi mai matuƙar kyau bayan damuwa ko magani',
    reason: 'Bitamin da electrolytes suna ba kaza ƙarfi nan take, probiotics kuma suna gyara hanji da inganta narkewar abinci.',
    spacing: 'Ana iya bayarwa a rana guda, musamman rana 1–5 na ƙananan kaji ko bayan kammala antibiotic.',
  },
  {
    a: 'oxytet',
    b: 'vitamins',
    status: 'safe',
    headline: 'Yana dacewa (ban da calcium mai yawa)',
    reason: 'Multivitamins da electrolytes (musamman Vitamin C) suna taimaka wa kaza jure damuwa lokacin jinya. Ka duba kada bitamin ɗin ya cika da calcium/magnesium.',
    spacing: 'Zai fi kyau a ba da Oxytetracycline da safe (awa 8), bitamin da yamma.',
  },
  {
    a: 'tylosin',
    b: 'vitamins',
    status: 'safe',
    headline: 'Haɗi mai kyau lokacin jinyar mura (CRD)',
    reason: 'Vitamin C da electrolytes suna taimaka wa kaza shaƙar iska da kyau da ƙara sha’awar ruwa yayin da Tylosin ke yaƙar bacteria.',
    spacing: 'Ana iya ba da Tylosin da safe, bitamin da yamma ko a rana guda.',
  },
  {
    a: 'enro',
    b: 'vitamins',
    status: 'safe',
    headline: 'Yana dacewa da Vitamin C & Electrolytes',
    reason: 'Ana amfani da electrolytes tare da Enrofloxacin don hana bushewar jiki lokacin gudawa mai tsanani.',
    spacing: 'Ka kula kada bitamin ɗin ya ƙunshi iron ko zinc mai yawa a ruwa guda.',
  },
  {
    a: 'chlorine',
    b: 'organic-acid',
    status: 'danger',
    headline: 'Gargaɗin haɗari: Yana fitar da hayaƙin guba!',
    reason: 'Haɗa chlorine/bleach kai tsaye da acid mai ƙarfi yana fitar da iskar chlorine gas mai matuƙar haɗari ga huhun mutum da kaji.',
    spacing: 'KADA a haɗa su a cikin guga ko tanki guda. Yi amfani da ɗaya kawai a lokaci guda.',
  },
  {
    a: 'vitamins',
    b: 'organic-acid',
    status: 'caution',
    headline: 'Zai fi kyau a raba lokaci',
    reason: 'Ruwan acid mai tsami sosai na iya rage kwanciyar hankalin wasu bitamin masu saurin lalacewa.',
    spacing: 'Ba da acidifier kwana 2–3 a mako daban, bitamin kuma a ranakun da babu acid.',
  },
];

export const SPECIES_TOXICITY_TRAPS: SpeciesTrap[] = [
  {
    id: 'trap-ionophore',
    substance: 'Ionophores (Monensin, Salinomycin, Narasin)',
    dangerousSpecies: 'Jaki, Doki, Talotalo (Manyan Turkeys)',
    severity: 'danger',
    effect: 'Guba mai kisa ga zuciya da tsoka — ko kaɗan cikin abincin broiler na iya kashe jaki ko doki!',
    alternative: 'Ka ajiye abincin kaji nesa da jakuna, dawaki, da talotalo. Ga talotalo, yi amfani da Amprolium.',
  },
  {
    id: 'trap-amox-rabbit',
    substance: 'Amoxicillin / Penicillin na baki (Oral)',
    dangerousSpecies: 'Zomo (Rabbits)',
    severity: 'danger',
    effect: 'Yana kashe ƙwayoyin bacteria masu amfani a cikin hanjin zomo, ya jawo gudawa mai kisa (enterotoxemia).',
    alternative: 'Ga zomo, a yi amfani da Enrofloxacin ko Sulphadimidine don ciwon bacteria, ba Penicillin na baki ba.',
  },
  {
    id: 'trap-albendazole',
    substance: 'Albendazole (Maganin Tsutsa)',
    dangerousSpecies: 'Akuya, Tunkiya da Saniya Masu Ciki (Watannin Farko)',
    severity: 'danger',
    effect: 'Zai iya zubar da ciki ko haifar da ɗan dabba mai naƙasa idan an bayar a kwanaki 30–45 na farkon ciki.',
    alternative: 'Jira har dabbar ta tsallake rabin lokacin ciki ko ta haihu, ko yi amfani da Fenbendazole/Levamisole bayan duba kwalba.',
  },
  {
    id: 'trap-ivermectin-rabbit',
    substance: 'Ivermectin (Wuce Adadi)',
    dangerousSpecies: 'Zomo da Ƙananan Dabbobi',
    severity: 'caution',
    effect: 'Ƙaramin kuskuren auna sirinji ga zomo (sama da 0.04 ml/kg na 1%) yana jawo rawar jiki da guba a ƙwaƙwalwa.',
    alternative: 'Auna nauyin zomo daidai kuma yi amfani da sirinji mai ƙaramin layi (1 ml insulin syringe).',
  },
  {
    id: 'trap-sulfa-layer',
    substance: 'Sulphadimidine / Nicarbazin',
    dangerousSpecies: 'Kajin Ƙwai (Layers) Masu Yin Ƙwai',
    severity: 'caution',
    effect: 'Yana rage yawan ƙwai sosai (egg drop), yana lalata launi da ƙarfin bawon ƙwai, kuma yana barin burbushi a ƙwai.',
    alternative: 'Ga kaji masu ƙwai, a fi amfani da Amprolium ko Toltrazuril bayan duba lokacin jira.',
  },
  {
    id: 'trap-copper-sheep',
    substance: 'Ma’adinin Copper (Jan Ƙarfe) Mai Yawa',
    dangerousSpecies: 'Tumaki da Rago (Sheep)',
    severity: 'danger',
    effect: 'Tumaki ba sa jure yawan copper kamar shanu; yana taruwa a hanta ya jawo guba mai kisa (yellow eyes, fitsarin jini).',
    alternative: 'Kada a ba tumaki gishirin ma’adinai (mineral lick) na shanu mai yawan copper. Ba su na tumaki kaɗai.',
  },
];

export const WITHDRAWAL_CATALOG: WithdrawalItem[] = [
  { id: 'w-oxytet-oral', name: 'Oxytetracycline 20% (Ruwan Sha)', speciesNote: 'Kaji & Agwagwa', meatDays: 7, eggDays: 5, milkDays: null, note: 'Kada a ci naman ko sayar da ƙwai har sai kwanakin nan sun cika.' },
  { id: 'w-oxytet-la', name: 'Oxytetracycline LA 20% (Allura)', speciesNote: 'Shanu, Akuya, Tumaki', meatDays: 28, eggDays: null, milkDays: 7, note: 'Allura mai tsawon aiki — tana jima a cikin nama.' },
  { id: 'w-tylosin', name: 'Tylosin Tartrate (Foda)', speciesNote: 'Kaji', meatDays: 5, eggDays: 0, eggNote: 'Wasu nau’ika na da 0 days, duba kwalba.', milkDays: null, note: 'Daidaita lokaci da takardar kamfanin da ka saya.' },
  { id: 'w-enro', name: 'Enrofloxacin 10% (Ruwa)', speciesNote: 'Kaji & Zomo', meatDays: 10, eggDays: null, eggNote: 'Ba a so ga layers masu yin ƙwai don siyarwa.', milkDays: null, note: 'Daina maganin kwana 10 kafin ranar kasuwa.' },
  { id: 'w-amprolium', name: 'Amprolium 20% (Ruwa)', speciesNote: 'Kaji', meatDays: 3, eggDays: 0, eggNote: 'Yawanci kwana 0–3 a kwalaye da yawa.', milkDays: null, note: 'Mafi aminci ga layers lokacin kashin jini.' },
  { id: 'w-sulfa', name: 'Sulphadimidine (Ruwa)', speciesNote: 'Kaji & Zomo', meatDays: 14, eggDays: 10, milkDays: 5, note: 'Lokacin jira mai tsayi — tsaya tun da wuri kafin kasuwa.' },
  { id: 'w-toltrazuril', name: 'Toltrazuril 2.5% (Baycox)', speciesNote: 'Kaji', meatDays: 16, eggDays: null, eggNote: 'Kada a ba kaji masu ƙwai.', milkDays: null, note: 'Mai ƙarfi sosai — kwana 2 kawai ya isa.' },
  { id: 'w-levamisole', name: 'Levamisole (Tsutsotsi)', speciesNote: 'Kaji, Akuya, Shanu', meatDays: 7, eggDays: 7, milkDays: 3, note: 'Tsayar da siyar da ƙwai/madara na ɗan lokaci.' },
  { id: 'w-albendazole', name: 'Albendazole (Tsutsotsi)', speciesNote: 'Shanu, Akuya, Tumaki', meatDays: 14, eggDays: null, milkDays: 4, note: 'Kada a ba masu ciki a watannin farko.' },
  { id: 'w-ivermectin', name: 'Ivermectin 1% (Allura)', speciesNote: 'Shanu, Akuya, Tumaki, Zomo', meatDays: 35, eggDays: null, milkDays: 28, note: 'Yana jima sosai a cikin kitsen jiki.' },
  { id: 'w-probiotics', name: 'Probiotics / Bitamin / Electrolytes', speciesNote: 'Dukkan Dabbobi', meatDays: 0, eggDays: 0, milkDays: 0, note: 'Babu lokacin jira — lafiyayye ne koda ranar yanka!' },
];

// Practical Ross/Cobb 42-day Broiler benchmark curve (interpolated daily)
const WEEKLY_ANCHORS = [
  { day: 1, weightG: 42, dailyFeedG: 13, targetTempC: 33 },
  { day: 7, weightG: 185, dailyFeedG: 34, targetTempC: 31 },
  { day: 14, weightG: 480, dailyFeedG: 66, targetTempC: 28 },
  { day: 21, weightG: 920, dailyFeedG: 102, targetTempC: 26 },
  { day: 28, weightG: 1460, dailyFeedG: 138, targetTempC: 24 },
  { day: 35, weightG: 2050, dailyFeedG: 168, targetTempC: 22 },
  { day: 42, weightG: 2680, dailyFeedG: 188, targetTempC: 21 },
];

const MILESTONES: Record<number, { text: string; type: 'vaccine' | 'feed' | 'care' | 'market' }> = {
  1: { text: 'Rana 1: Glucose + Electrolytes na awa 4 farko, zafin gida 33°C, sannan fara Broiler Starter.', type: 'care' },
  3: { text: 'Rana 3: Duba kashin farko da lafiyar cibiya; cire dukkan ɗan kaza marar ƙarfi.', type: 'care' },
  7: { text: 'Rana 7: Allurar Newcastle (Hitchner B1 ko Lasota — ɗigon ido ko ruwa mara chlorine).', type: 'vaccine' },
  10: { text: 'Rana 10: Allurar Gumboro ta farko (IBD) da safe cikin ruwa mai sanyi.', type: 'vaccine' },
  14: { text: 'Rana 14: Maimaita abincin Starter mai ƙarfi; fara buɗe labulen iska kaɗan idan zafi ya fara.', type: 'feed' },
  18: { text: 'Rana 18: Allurar Gumboro ta biyu (Booster). Ba da bitamin bayan allura washegari.', type: 'vaccine' },
  21: { text: 'Rana 21: Allurar Lasota ta biyu + canja abinci a hankali daga Starter zuwa Grower/Finisher.', type: 'vaccine' },
  24: { text: 'Rana 24: Kula da kashin jini (Coccidiosis) — kiyaye busasshen burjin ƙasa (litter).', type: 'care' },
  28: { text: 'Rana 28: Komawa cikakken Broiler Finisher; cire fitilar zafi idan dare baya sanyi sosai.', type: 'feed' },
  32: { text: 'Rana 32: Lokacin ƙarshe na amfani da antibiotic mai kwana 7–10 na withdrawal kafin kasuwa.', type: 'care' },
  35: { text: 'Rana 35: Duba nauyin kaji (~2.0 kg); masu siyan ƙananan kaji na iya farawa.', type: 'market' },
  42: { text: 'Rana 42: Cikakken lokacin kasuwa (~2.6–2.7 kg)! Siyarwa da sauri yana hana asarar kuɗin abinci.', type: 'market' },
};

export const BROILER_CURVE_42: BroilerDaySpec[] = (() => {
  const days: BroilerDaySpec[] = [];
  let cumFeedG = 0;

  for (let d = 1; d <= 42; d++) {
    let lower = WEEKLY_ANCHORS[0];
    let upper = WEEKLY_ANCHORS[WEEKLY_ANCHORS.length - 1];
    for (let i = 0; i < WEEKLY_ANCHORS.length - 1; i++) {
      if (d >= WEEKLY_ANCHORS[i].day && d <= WEEKLY_ANCHORS[i + 1].day) {
        lower = WEEKLY_ANCHORS[i];
        upper = WEEKLY_ANCHORS[i + 1];
        break;
      }
    }
    const span = upper.day - lower.day || 1;
    const t = (d - lower.day) / span;
    const weightG = Math.round(lower.weightG + (upper.weightG - lower.weightG) * t);
    const dailyFeedG = Math.round(lower.dailyFeedG + (upper.dailyFeedG - lower.dailyFeedG) * t);
    const targetTempC = Math.round(lower.targetTempC + (upper.targetTempC - lower.targetTempC) * t);
    cumFeedG += dailyFeedG;

    const phase: 'Starter' | 'Grower' | 'Finisher' =
      d <= 14 ? 'Starter' : d <= 27 ? 'Grower' : 'Finisher';

    const m = MILESTONES[d];
    days.push({
      day: d,
      weightG,
      dailyFeedG,
      cumFeedG,
      targetTempC,
      phase,
      milestone: m?.text,
      milestoneType: m?.type,
    });
  }
  return days;
})();
