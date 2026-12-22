import {
  AlertTriangle,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Droplets,
  FlaskConical,
  Globe,
  Pill,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { ANIMAL_MAP, ANIMALS } from '../data/animals';
import {
  GLOBAL_POULTRY_PHARMACY_CLASSES,
  MEDICINE_CATEGORIES,
  MEDICINES,
} from '../data/medicines';
import type { AnimalId, MedicineCategory } from '../types';

const FORM_LABEL = {
  foda: 'Foda (Ruwan Sha)',
  ruwa: 'Ruwa (Oral)',
  allura: 'Allura (Injection)',
  fesa: 'Fesa (Spray)',
} as const;

interface MedicinesViewProps {
  onOpenFarmLab?: () => void;
}

export function MedicinesView({ onOpenFarmLab }: MedicinesViewProps) {
  const [sectionTab, setSectionTab] = useState<'drugs' | 'global-classes'>('drugs');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<MedicineCategory | 'all'>('all');
  const [animalFilter, setAnimalFilter] = useState<AnimalId | 'all'>('all');
  const [expandedId, setExpandedId] = useState<string | null>('amprolium-20');

  // Interactive water dosage calculator state
  const waterSolubleMeds = useMemo(
    () => MEDICINES.filter((m) => m.waterDosePerLiter && m.waterDoseUnit),
    []
  );
  const [calcMedId, setCalcMedId] = useState<string>(waterSolubleMeds[0]?.id ?? 'oxytet-20-powder');
  const [calcMode, setCalcMode] = useState<'liters' | 'birds'>('liters');
  const [waterLiters, setWaterLiters] = useState<number>(10);
  const [birdCount, setBirdCount] = useState<number>(100);
  const [birdAgeWeeks, setBirdAgeWeeks] = useState<number>(4);
  const [courseDays, setCourseDays] = useState<number>(4);

  const calcMed =
    waterSolubleMeds.find((m) => m.id === calcMedId) ?? waterSolubleMeds[0];

  const effectiveLiters = useMemo(() => {
    if (calcMode === 'liters') {
      return Math.max(0.5, Math.min(5000, Number.isFinite(waterLiters) ? waterLiters : 1));
    }
    const safeBirds = Math.max(1, Math.min(50000, Number.isFinite(birdCount) ? birdCount : 1));
    // Practical poultry daily water consumption curve (liters per bird per day)
    const perBird =
      birdAgeWeeks <= 1
        ? 0.05
        : birdAgeWeeks <= 2
          ? 0.09
          : birdAgeWeeks <= 3
            ? 0.14
            : birdAgeWeeks <= 4
              ? 0.19
              : birdAgeWeeks <= 6
                ? 0.25
                : 0.28;
    return Number((safeBirds * perBird).toFixed(1));
  }, [calcMode, waterLiters, birdCount, birdAgeWeeks]);

  const dailyDose = effectiveLiters * (calcMed.waterDosePerLiter ?? 0);
  const totalCourseDose = dailyDose * Math.max(1, Math.min(14, courseDays));
  const approxTeaspoons = dailyDose / 5;

  const filteredMeds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MEDICINES.filter((m) => {
      if (categoryFilter !== 'all' && m.category !== categoryFilter) return false;
      if (animalFilter !== 'all' && !m.affectedAnimals.includes(animalFilter)) return false;
      if (!q) return true;
      return (
        m.commonHausaName.toLowerCase().includes(q) ||
        m.name.toLowerCase().includes(q) ||
        m.purpose.toLowerCase().includes(q) ||
        m.usedForDiseases.some((d) => d.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, categoryFilter, animalFilter]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="border-b border-border-subtle pb-8">
        <p className="text-sm font-medium text-[#1B5E3C] dark:text-[#86EFAC]">
          Kundin Magungunan Dabbobi da Kaji na Duniya
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Magungunan da za a nema, fannonin duniya da adadin sha
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-muted">
          Sunayen magungunan dabbobi {MEDICINES.length}, fannonin maganin kaji guda{' '}
          {GLOBAL_POULTRY_PHARMACY_CLASSES.length} da ake amfani da su a duniya,
          kalkuletan auna magani a ruwan sha, da lokacin jira kafin yanka (withdrawal).
        </p>

        {/* Top View Switcher */}
        <div className="mt-6 flex w-fit max-w-full items-center gap-1 overflow-x-auto rounded-lg bg-surface-muted p-1">
          <button
            type="button"
            onClick={() => setSectionTab('drugs')}
            className={`inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
              sectionTab === 'drugs'
                ? 'bg-surface text-ink shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Pill className="h-4 w-4" aria-hidden="true" />
            <span>Magunguna & Adadin Sha ({MEDICINES.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSectionTab('global-classes')}
            className={`inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
              sectionTab === 'global-classes'
                ? 'bg-surface text-ink shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Globe className="h-4 w-4" aria-hidden="true" />
            <span>Fannonin Maganin Duniya ({GLOBAL_POULTRY_PHARMACY_CLASSES.length})</span>
          </button>
          {onOpenFarmLab && (
            <button
              type="button"
              onClick={onOpenFarmLab}
              className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium text-[#1B5E3C] dark:text-[#86EFAC] hover:bg-white cursor-pointer"
            >
              <FlaskConical className="h-4 w-4" aria-hidden="true" />
              <span>Gwajin Haɗin Magani</span>
            </button>
          )}
        </div>
      </div>

      {sectionTab === 'global-classes' && (
        <section className="mt-8 space-y-6">
          <div className="max-w-3xl">
            <h2 className="font-display text-2xl font-semibold text-ink">
              Fannoni 9 na maganin kaji a faɗin duniya (WHO / WOAH / FAO)
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Manyan gonakin kiwon kaji na duniya suna raba magunguna da sinadaran
              lafiya zuwa fannoni 9 domin hana cututtuka, inganta girma ba tare
              da ɓarnar antibiotics ba, da hana ƙwayoyin cuta su saba da magani.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {GLOBAL_POULTRY_PHARMACY_CLASSES.map((cls) => (
              <article
                key={cls.id}
                className="flex flex-col rounded-xl border border-border-subtle bg-surface p-6"
              >
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="font-mono font-semibold text-[#1B5E3C] dark:text-[#86EFAC] tabular-nums">
                    Fanni {cls.number}
                  </span>
                  <span className="text-ink-soft">{cls.englishName}</span>
                </div>

                <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-ink">
                  {cls.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {cls.summary}
                </p>

                <div className="mt-4 border-t border-surface-muted pt-3">
                  <p className="text-xs font-semibold text-ink">
                    Nau’ikan da ke cikinsa:
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs text-ink-muted">
                    {cls.subclasses.map((sub, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
                        <span>{sub}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-auto pt-4 space-y-2 border-t border-surface-muted text-xs leading-relaxed">
                  <p className="text-ink-muted">
                    <strong className="text-ink">Yadda yake aiki:</strong>{' '}
                    {cls.howItWorks}
                  </p>
                  <p className="text-[#1B5E3C] dark:text-[#86EFAC] font-medium">
                    Tsarin duniya: {cls.globalBestPractice}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {sectionTab === 'drugs' && (
        <>
      {/* Interactive Water Dosage Calculator */}
      <section className="mt-8 rounded-xl border border-border-subtle bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-surface-muted pb-4">
          <div className="flex items-center gap-2.5">
            <Calculator className="h-5 w-5 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
            <div>
              <h2 className="font-display text-xl font-semibold text-ink">
                Kalkuletan Adadin Sha a Ruwa
              </h2>
              <p className="text-xs text-ink-soft">
                Lissafa ainihin gram ko ml da za ka zuba a cikin ruwan dabbobinka.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-surface-muted p-1">
            <button
              type="button"
              onClick={() => setCalcMode('liters')}
              className={`min-h-[34px] whitespace-nowrap rounded-md px-3 text-xs font-medium transition-colors cursor-pointer ${
                calcMode === 'liters'
                  ? 'bg-surface text-ink shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Ta Litar Ruwa
            </button>
            <button
              type="button"
              onClick={() => setCalcMode('birds')}
              className={`min-h-[34px] whitespace-nowrap rounded-md px-3 text-xs font-medium transition-colors cursor-pointer ${
                calcMode === 'birds'
                  ? 'bg-surface text-ink shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Ta Adadin Kaji
            </button>
          </div>
        </div>

        <div className="mt-5 grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <div>
              <label htmlFor="dose-med" className="block text-sm font-medium text-ink">
                Zaɓi maganin ruwan sha
              </label>
              <select
                id="dose-med"
                value={calcMedId}
                onChange={(e) => setCalcMedId(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-border-subtle bg-surface px-3 text-sm text-ink focus:border-[#1B5E3C] focus:outline-none"
              >
                {waterSolubleMeds.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.commonHausaName} ({m.waterDosePerLiter} {m.waterDoseUnit} / L)
                  </option>
                ))}
              </select>
            </div>

            {calcMode === 'liters' ? (
              <div>
                <label htmlFor="dose-liters" className="block text-sm font-medium text-ink">
                  Yawan ruwa a kwanon sha (Lita)
                </label>
                <input
                  id="dose-liters"
                  type="number"
                  min={0.5}
                  max={5000}
                  step={0.5}
                  value={waterLiters}
                  onChange={(e) => setWaterLiters(Number(e.target.value))}
                  className="mt-1.5 h-11 w-full rounded-lg border border-border-subtle bg-surface px-3 font-mono text-sm text-ink tabular-nums focus:border-[#1B5E3C] focus:outline-none"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {[2, 4, 10, 20, 50, 100].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setWaterLiters(preset)}
                      className="rounded border border-border-subtle bg-canvas px-2.5 py-1 font-mono text-xs text-ink-muted tabular-nums hover:border-[#1B5E3C] hover:text-ink cursor-pointer"
                    >
                      {preset} L
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="dose-birds" className="block text-sm font-medium text-ink">
                    Adadin kaji
                  </label>
                  <input
                    id="dose-birds"
                    type="number"
                    min={1}
                    max={50000}
                    value={birdCount}
                    onChange={(e) => setBirdCount(Number(e.target.value))}
                    className="mt-1.5 h-11 w-full rounded-lg border border-border-subtle bg-surface px-3 font-mono text-sm text-ink tabular-nums focus:border-[#1B5E3C] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="dose-age" className="block text-sm font-medium text-ink">
                    Shekarun kaji (Makonni)
                  </label>
                  <select
                    id="dose-age"
                    value={birdAgeWeeks}
                    onChange={(e) => setBirdAgeWeeks(Number(e.target.value))}
                    className="mt-1.5 h-11 w-full rounded-lg border border-border-subtle bg-surface px-3 text-sm text-ink focus:border-[#1B5E3C] focus:outline-none"
                  >
                    <option value={1}>Mako 1 (Ƙanana)</option>
                    <option value={2}>Mako 2</option>
                    <option value={3}>Mako 3</option>
                    <option value={4}>Mako 4</option>
                    <option value={6}>Mako 5–6</option>
                    <option value={8}>Mako 7+ / Layer</option>
                  </select>
                </div>
              </div>
            )}

            <div>
              <label htmlFor="dose-days" className="block text-sm font-medium text-ink">
                Adadin kwanakin sha (Kwanaki: <span className="font-mono tabular-nums">{courseDays}</span>)
              </label>
              <input
                id="dose-days"
                type="range"
                min={1}
                max={7}
                value={courseDays}
                onChange={(e) => setCourseDays(Number(e.target.value))}
                className="mt-2 w-full accent-[#1B5E3C] cursor-pointer"
              />
              <div className="mt-1 flex justify-between font-mono text-[11px] text-ink-soft tabular-nums">
                <span>1 rana</span>
                <span>3</span>
                <span>5</span>
                <span>7 kwanaki</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-xl bg-canvas p-5 border border-surface-muted lg:col-span-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#1B5E3C] dark:text-[#86EFAC]">
                <Droplets className="h-4 w-4" aria-hidden="true" />
                <span>Sakamakon lissafi (kimanin adadin label)</span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4">
                <div className="rounded-lg bg-surface p-4 border border-border-subtle">
                  <p className="text-xs text-ink-soft">Adadin magani / rana</p>
                  <p className="mt-1 font-mono text-2xl font-semibold text-[#1B5E3C] dark:text-[#86EFAC] tabular-nums">
                    {dailyDose.toFixed(1)} {calcMed.waterDoseUnit}
                  </p>
                  <p className="mt-1 text-xs text-ink-muted tabular-nums">
                    ≈ {approxTeaspoons < 0.25 ? '¼' : approxTeaspoons.toFixed(1)} ƙaramin cokali (5ml)
                  </p>
                </div>

                <div className="rounded-lg bg-surface p-4 border border-border-subtle">
                  <p className="text-xs text-ink-soft">Ruwan sha / rana</p>
                  <p className="mt-1 font-mono text-2xl font-semibold text-ink tabular-nums">
                    {effectiveLiters} L
                  </p>
                  <p className="mt-1 text-xs text-ink-muted tabular-nums">
                    Jumla ({courseDays} kwana):{' '}
                    <strong className="font-mono text-ink">
                      {totalCourseDose.toFixed(1)} {calcMed.waterDoseUnit}
                    </strong>
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-1.5 text-xs leading-relaxed text-ink-muted">
                <p>
                  <strong className="text-ink">Ƙarfin magani:</strong>{' '}
                  {calcMed.strengthNote}
                </p>
                <p>
                  <strong className="text-ink">Lokacin jira (Withdrawal):</strong>{' '}
                  {calcMed.withdrawalLabel}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-lg border border-[#FCD34D] dark:border-[#92400E] bg-warning-soft p-3 text-xs leading-relaxed text-[#78350F] dark:text-[#FDE68A]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309] dark:text-[#FCD34D]" aria-hidden="true" />
              <span>
                <strong>Gargadi:</strong> Karanta takardar jikin kwalbar maganin
                da ka saya koyaushe, domin ƙarfin magani (kamar 20% ko 100%) na
                iya bambanta tsakanin kamfanoni. Yi amfani da sirinji ko ma’auni
                mai daidai.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Search & Filter Toolbar */}
      <div className="mt-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-md">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Nemi magani (misali: Tylosin, Amprolium, mura, tsutsa)..."
            aria-label="Nemi magani"
            className="h-11 w-full rounded-lg border border-border-subtle bg-surface pl-10 pr-9 text-sm text-ink placeholder:text-ink-soft focus:border-[#1B5E3C] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Goge bincike"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-ink-soft hover:text-ink cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setAnimalFilter('all')}
            className={`min-h-[36px] shrink-0 whitespace-nowrap rounded-md border px-3 text-xs font-medium transition-colors cursor-pointer ${
              animalFilter === 'all'
                ? 'border-[#1B5E3C] bg-[#1B5E3C] text-white'
                : 'border-border-subtle bg-surface text-ink-muted hover:border-[#1B5E3C]'
            }`}
          >
            Dukkan Dabbobi
          </button>
          {ANIMALS.slice(0, 6).map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => setAnimalFilter(a.id)}
              className={`min-h-[36px] shrink-0 whitespace-nowrap rounded-md border px-3 text-xs font-medium transition-colors cursor-pointer ${
                animalFilter === a.id
                  ? 'border-[#1B5E3C] bg-[#1B5E3C] text-white'
                  : 'border-border-subtle bg-surface text-ink-muted hover:border-[#1B5E3C]'
              }`}
            >
              {a.name}
            </button>
          ))}
        </div>
      </div>

      {/* Category Tabs */}
      <div className="mt-4 flex items-center gap-1 overflow-x-auto rounded-lg bg-surface-muted p-1">
        {MEDICINE_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategoryFilter(cat.id)}
            className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              categoryFilter === cat.id
                ? 'bg-surface text-ink shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <p className="mt-4 text-xs text-ink-soft tabular-nums">
        An samo magunguna {filteredMeds.length} cikin {MEDICINES.length}
      </p>

      {/* Medicine Directory List */}
      <div className="mt-4 space-y-3">
        {filteredMeds.map((med) => {
          const isOpen = expandedId === med.id;
          const animalsText = med.affectedAnimals
            .map((id) => ANIMAL_MAP.get(id)?.name ?? id)
            .join(', ');

          return (
            <article
              key={med.id}
              className={`overflow-hidden rounded-xl border bg-surface transition-colors ${
                isOpen ? 'border-[#1B5E3C]' : 'border-border-subtle'
              }`}
            >
              <button
                type="button"
                onClick={() => setExpandedId((prev) => (prev === med.id ? null : med.id))}
                aria-expanded={isOpen}
                className="flex w-full items-start justify-between gap-4 p-5 text-left transition-colors hover:bg-canvas cursor-pointer"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-soft">
                    <span className="font-semibold text-[#1B5E3C] dark:text-[#86EFAC]">
                      {FORM_LABEL[med.form]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{animalsText}</span>
                  </div>
                  <h3 className="mt-1.5 font-display text-xl font-semibold text-ink">
                    {med.commonHausaName}
                    <span className="ml-2 font-sans text-xs font-normal text-ink-soft">
                      ({med.name})
                    </span>
                  </h3>
                  <p className="mt-1.5 text-sm font-mono font-medium text-ink tabular-nums">
                    Adadin sha: {med.dosageLabel}
                  </p>
                </div>
                <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center text-ink-muted">
                  {isOpen ? (
                    <ChevronUp className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-5 w-5" aria-hidden="true" />
                  )}
                </span>
              </button>

              {isOpen && (
                <div className="border-t border-border-subtle bg-surface p-5 sm:p-6">
                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-4">
                      <div>
                        <h4 className="text-sm font-semibold text-ink">
                          Amfaninsa da Cututtukan da Yake Yi
                        </h4>
                        <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                          {med.purpose}
                        </p>
                        <p className="mt-2 text-xs text-ink-soft">
                          Cututtuka: {med.usedForDiseases.join(' · ')}
                        </p>
                      </div>

                      <dl className="grid grid-cols-1 gap-3 border-t border-surface-muted pt-4 text-sm sm:grid-cols-2">
                        <div>
                          <dt className="text-xs font-medium text-ink-soft">
                            Tsawon Lokacin Sha
                          </dt>
                          <dd className="mt-0.5 font-medium text-ink">
                            {med.durationLabel}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs font-medium text-ink-soft">
                            Lokacin Jira (Withdrawal)
                          </dt>
                          <dd className="mt-0.5 font-medium text-[#991B1B] dark:text-[#FCA5A5]">
                            {med.withdrawalLabel}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <h4 className="text-sm font-semibold text-ink">
                          Yadda Ake Ba Da Shi
                        </h4>
                        <ul className="mt-2 space-y-1.5 text-sm text-ink-muted">
                          {med.howToGive.map((step, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="mt-0.5 font-mono text-xs font-semibold text-[#1B5E3C] dark:text-[#86EFAC] tabular-nums">
                                {i + 1}.
                              </span>
                              <span>{step}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {med.doNotMixWith && (
                        <p className="text-xs font-medium text-[#991B1B] dark:text-[#FCA5A5]">
                          <strong>Kada a haɗa shi da:</strong> {med.doNotMixWith}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-[#FCD34D] dark:border-[#92400E] bg-warning-soft p-3.5 text-xs leading-relaxed text-[#78350F] dark:text-[#FDE68A]">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309] dark:text-[#FCD34D]" aria-hidden="true" />
                    <span>
                      <strong>Muhimmin Gargadi:</strong> {med.caution}
                    </span>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
        </>
      )}
    </div>
  );
}
