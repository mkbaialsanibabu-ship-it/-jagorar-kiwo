export type AnimalId =
  | 'kaji'
  | 'shanu'
  | 'akuya'
  | 'tumaki'
  | 'zomo'
  | 'kifi'
  | 'agwagwa'
  | 'rakumi';

export type DiseaseSeverity = 'emergency' | 'urgent' | 'manageable';

export interface VaccineScheduleItem {
  id: string;
  dayOffset: number;
  timingLabel: string;
  vaccineName: string;
  method: string;
  purpose: string;
}

export interface FeedSpec {
  stage: string;
  dailyFeedKgPerHead: number;
  dailyWaterLitersPerHead: number;
  proteinPct: string;
  notes: string;
}

export interface FormulaIngredient {
  name: string;
  percentage: number;
  role: string;
}

export interface HousingMetric {
  label: string;
  value: string;
  detail: string;
}

export interface AnimalGuide {
  id: AnimalId;
  name: string;
  pluralTitle: string;
  categoryLabel: string;
  summary: string;
  purpose: string;
  imageUrl?: string;
  imageAlt: string;
  fallbackSymbol: 'poultry' | 'cattle' | 'goat' | 'sheep' | 'rabbit' | 'fish' | 'duck' | 'camel';
  maturityTime: string;
  gestationOrCycle: string;
  avgWeight: string;
  waterSummary: string;
  breeds: {
    name: string;
    strength: string;
  }[];
  housingMetrics: HousingMetric[];
  housingTips: string[];
  feedingGuide: FeedSpec[];
  feedFormula: {
    title: string;
    ingredients: FormulaIngredient[];
  };
  breedingNotes: string[];
  dailyChecklist: {
    id: string;
    time: string;
    task: string;
  }[];
  vaccineSchedule: VaccineScheduleItem[];
  profitTips: string[];
  diseaseIds: string[];
}

export interface DiseaseEntry {
  id: string;
  name: string;
  commonHausaName: string;
  affectedAnimals: AnimalId[];
  severity: DiseaseSeverity;
  cause: string;
  transmission: string;
  symptoms: string[];
  firstAid: string[];
  treatment: string[];
  prevention: string[];
  vetWarning: string;
}

export interface HusbandryRule {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  explanation: string;
  steps: string[];
  mistakeToAvoid: string;
}

export interface BiosecurityCheckItem {
  id: string;
  category: string;
  label: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type MedicineCategory =
  | 'antibiotics'
  | 'anticoccidial'
  | 'vitamins'
  | 'dewormer'
  | 'disinfectant';

export interface MedicineEntry {
  id: string;
  name: string;
  commonHausaName: string;
  category: MedicineCategory;
  affectedAnimals: AnimalId[];
  form: 'foda' | 'ruwa' | 'allura' | 'fesa';
  strengthNote: string;
  purpose: string;
  usedForDiseases: string[];
  /** Standard water-mix rate per liter (only for water-soluble dosing calculator) */
  waterDosePerLiter?: number;
  waterDoseUnit?: 'g' | 'ml';
  dosageLabel: string;
  durationLabel: string;
  withdrawalLabel: string;
  howToGive: string[];
  caution: string;
  doNotMixWith?: string;
}

export interface PoultryBodyPart {
  id: string;
  name: string;
  areaLabel: string;
  cx: number;
  cy: number;
  healthySign: string;
  warningSigns: {
    sign: string;
    possibleCause: string;
    urgency: DiseaseSeverity;
    action: string;
  }[];
}

export interface DroppingsEntry {
  id: string;
  colorName: string;
  swatchHex: string;
  secondaryHex: string;
  status: DiseaseSeverity | 'healthy';
  statusLabel: string;
  appearance: string;
  meaning: string;
  action: string;
}

export interface SeasonGuide {
  id: string;
  seasonName: string;
  months: string;
  tempNote: string;
  suitability: 'best' | 'careful' | 'hard';
  suitabilityLabel: string;
  commonRisks: string[];
  tips: string[];
  bestAction: string;
}

export interface ProSecret {
  id: string;
  number: string;
  title: string;
  summary: string;
  steps: string[];
  keyTakeaway: string;
}

export type FarmEntryType = 'expense' | 'income' | 'mortality';

export interface FarmBatch {
  id: string;
  name: string;
  animalId: AnimalId;
  initialCount: number;
  startDate: string;
}

export interface FarmEntry {
  id: string;
  batchId: string;
  date: string;
  type: FarmEntryType;
  category: string;
  amount: number;
  note: string;
}

export interface EggLogEntry {
  date: string;
  hensAlive: number;
  eggsCollected: number;
}

export interface RuminantBodyPart {
  id: string;
  name: string;
  areaLabel: string;
  cx: number;
  cy: number;
  healthySign: string;
  warningSigns: {
    sign: string;
    possibleCause: string;
    urgency: DiseaseSeverity;
    action: string;
  }[];
}

export type AppView =
  | 'home'
  | 'animals'
  | 'animal-detail'
  | 'poultry-hub'
  | 'ruminant-hub'
  | 'medicines'
  | 'principles'
  | 'diseases'
  | 'symptom-checker'
  | 'tools'
  | 'farm-lab'
  | 'fish-rabbit'
  | 'premium'
  | 'support'
  | 'admin';

export interface UserProfileRecord {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  role: 'user' | 'admin';
  isPremium: boolean;
  accessStatus: 'active' | 'suspended';
  preferredLanguage: 'ha' | 'en' | 'fr' | 'ar' | 'sw' | 'yo' | 'ig' | 'pt';
  createdAt?: unknown;
  updatedAt?: unknown;
  lastSeenAt?: unknown;
}

export interface AnnouncementRecord {
  id: string;
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'urgent';
  active: boolean;
  authorId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type SupportCategory = 'payment' | 'medicine' | 'question' | 'other';
export type SupportStatus = 'open' | 'replied' | 'resolved';

export interface SupportMessageRecord {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  category: SupportCategory;
  subject: string;
  paymentRef: string;
  message: string;
  status: SupportStatus;
  adminReply: string;
  repliedBy: string;
  createdAtMs?: number;
  updatedAtMs?: number;
}
