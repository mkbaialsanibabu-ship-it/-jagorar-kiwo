import {
  CalendarCheck2,
  CheckCircle2,
  Download,
  Image as ImageIcon,
  Loader2,
  Plus,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { exportAutopilotPlanPdf, type ExportFormat } from '../lib/pdfExport';
import type { AnimalId, FarmBatch } from '../types';

type AutopilotSpeciesId = 'broiler' | 'noiler' | 'layer' | 'catfish' | 'ram';

interface AutopilotMilestone {
  dayOffset: number;
  phase: string;
  action: string;
}

interface AutopilotSpeciesSpec {
  id: AutopilotSpeciesId;
  animalId: AnimalId;
  label: string;
  subtitle: string;
  durationDays: number;
  stockCostPerHead: number;
  feedKgPerHead: number;
  feedPricePerKg: number;
  bagWeightKg: number;
  vetMiscPerHead: number;
  defaultSalePrice: number;
  defaultCount: number;
  unitLabel: string;
  milestones: AutopilotMilestone[];
}

const SPECIES_SPECS: AutopilotSpeciesSpec[] = [
  {
    id: 'broiler',
    animalId: 'kaji',
    label: 'Broiler (Nama)',
    subtitle: 'Saurin girma · kwana 42 (mako 6)',
    durationDays: 42,
    stockCostPerHead: 1100,
    feedKgPerHead: 4.2,
    feedPricePerKg: 980,
    bagWeightKg: 25,
    vetMiscPerHead: 450,
    defaultSalePrice: 7800,
    defaultCount: 100,
    unitLabel: 'kaji',
    milestones: [
      { dayOffset: 0, phase: 'Zuwan Kaji', action: 'Ɗumi 32–33 °C, ruwan glucose + vitamin, ba da Broiler Starter.' },
      { dayOffset: 5, phase: 'Allura ta 1', action: 'Newcastle (Lasota) ko Hitchner B1 ta ido/ruwa mara chlorine.' },
      { dayOffset: 10, phase: 'Allura ta 2', action: 'Gumboro (IBD) ta ruwa + madarar foda 2g/L.' },
      { dayOffset: 14, phase: 'Rage Ɗumi', action: 'Rage zafin brooder zuwa 27–28 °C; faɗaɗa sararin kwanon abinci.' },
      { dayOffset: 18, phase: 'Maimaicin Gumboro', action: 'Gumboro booster ta ruwa don ƙarfafa garkuwa.' },
      { dayOffset: 21, phase: 'Canjin Abinci', action: 'Koma Broiler Finisher (ko Grower); duba nauyi (~900g).' },
      { dayOffset: 28, phase: 'Allurar Newcastle', action: 'Lasota booster ta ruwa; ci gaba da tsaftar burji.' },
      { dayOffset: 35, phase: 'Kula da Lokacin Jira', action: 'Dakatar da duk wani antibiotic don kare lafiyar nama.' },
      { dayOffset: 42, phase: 'Ranar Kasuwa', action: 'Nauyi ~2.1–2.5 kg! Fara sayarwa ko sarrafawa don mafi girman riba.' },
    ],
  },
  {
    id: 'noiler',
    animalId: 'kaji',
    label: 'Noiler / Kajin Gida',
    subtitle: 'Juriya & nama mai ɗanɗano · kwana 98',
    durationDays: 98,
    stockCostPerHead: 850,
    feedKgPerHead: 6.4,
    feedPricePerKg: 880,
    bagWeightKg: 25,
    vetMiscPerHead: 550,
    defaultSalePrice: 9500,
    defaultCount: 100,
    unitLabel: 'kaji',
    milestones: [
      { dayOffset: 0, phase: 'Brooder & Ɗumi', action: 'Ɗumi 32 °C, glucose + vitamin, ba da Starter.' },
      { dayOffset: 7, phase: 'Allura ta 1', action: 'Newcastle (Lasota) ta ido/ruwa.' },
      { dayOffset: 14, phase: 'Allura ta 2', action: 'Gumboro ta farko ta ruwa.' },
      { dayOffset: 28, phase: 'Canjin Abinci', action: 'Koma Grower Mash; fara ɗan kiwon sanyi da rana.' },
      { dayOffset: 42, phase: 'Allurar Fowl Pox', action: 'Tsira a fikafiki (wing-web) don kare ƙuraje.' },
      { dayOffset: 56, phase: 'Maganin Tsutsa', action: 'Ba da Piperazine/Dewormer da vitamin bayan kwana 1.' },
      { dayOffset: 70, phase: 'Karawa Nama', action: 'Koma Finisher ko cakuɗa abinci da ganye mai kyau.' },
      { dayOffset: 98, phase: 'Ranar Kasuwa', action: 'Nauyi ~2.0–2.4 kg — cikakken shirin sayarwa.' },
    ],
  },
  {
    id: 'layer',
    animalId: 'kaji',
    label: 'Layer (Ƙwai)',
    subtitle: 'Fara ƙwai zuwa ciniki · kwana 140',
    durationDays: 140,
    stockCostPerHead: 1450,
    feedKgPerHead: 7.8,
    feedPricePerKg: 860,
    bagWeightKg: 25,
    vetMiscPerHead: 900,
    defaultSalePrice: 12500,
    defaultCount: 100,
    unitLabel: 'kaji',
    milestones: [
      { dayOffset: 0, phase: 'Zuwan Point-of-Lay', action: 'Zafi 33 °C, Chick Starter mash, haske awa 23 a mako 1.' },
      { dayOffset: 7, phase: 'Lasota', action: 'Allurar Newcastle ta farko.' },
      { dayOffset: 14, phase: 'Gumboro', action: 'Allurar Gumboro (IBD) ta ruwa.' },
      { dayOffset: 35, phase: 'Fowl Pox', action: 'Allurar fikafiki (wing-web).' },
      { dayOffset: 56, phase: 'Grower Mash', action: 'Sauya abinci zuwa Grower Mash.' },
      { dayOffset: 84, phase: 'Maganin Tsutsa', action: 'Deworming + vitamins.' },
      { dayOffset: 112, phase: 'Pre-Layer & Haske', action: 'Fara Pre-Layer + haske awa 15–16 a rana.' },
      { dayOffset: 126, phase: 'Akwatin Ƙwai', action: 'Saka gidan yin ƙwai (nesting boxes) da Layer Mash + Calcium.' },
      { dayOffset: 140, phase: 'Fara Ƙwai', action: 'Fara girbin ƙwai & rubuta yawan ƙwai a shafin Kaji!' },
    ],
  },
  {
    id: 'catfish',
    animalId: 'kifi',
    label: 'Kifi (Catfish)',
    subtitle: 'Tafkin kifi zuwa kasuwa · kwana 150',
    durationDays: 150,
    stockCostPerHead: 180,
    feedKgPerHead: 1.25,
    feedPricePerKg: 1750,
    bagWeightKg: 15,
    vetMiscPerHead: 220,
    defaultSalePrice: 3600,
    defaultCount: 500,
    unitLabel: 'kifi',
    milestones: [
      { dayOffset: 0, phase: 'Saka Ƙanana', action: 'Duba pH 6.5–8.0; saka 2mm floating feed bayan awa 24.' },
      { dayOffset: 14, phase: 'Duba Ruwa', action: 'Canza 30% na ruwa; duba yadda suke cin abinci.' },
      { dayOffset: 30, phase: 'Raba Kifi (Sorting)', action: 'Raba manya da ƙanana don hana cin juna.' },
      { dayOffset: 45, phase: 'Canza Size 3mm', action: 'Koma 3mm pellets; auna nauyin samfurin kifi 10.' },
      { dayOffset: 75, phase: 'Raba Ta Biyu', action: 'Maimaita sorting; koma 4mm pellets.' },
      { dayOffset: 105, phase: 'Canza Size 6mm', action: 'Koma 6mm pellets; kiyaye oxygen da tsaftar tafki.' },
      { dayOffset: 150, phase: 'Ranar Kamun Kasuwa', action: 'Nauyi ~1.0–1.3 kg! Kame da safe kafin rana ta yi zafi.' },
    ],
  },
  {
    id: 'ram',
    animalId: 'tumaki',
    label: 'Ragon Sallah (Fatting)',
    subtitle: 'Kiwon ƙiba · kwana 120 (wata 4)',
    durationDays: 120,
    stockCostPerHead: 85000,
    feedKgPerHead: 145,
    feedPricePerKg: 340,
    bagWeightKg: 50,
    vetMiscPerHead: 6500,
    defaultSalePrice: 185000,
    defaultCount: 5,
    unitLabel: 'raguna',
    milestones: [
      { dayOffset: 0, phase: 'Karɓar Raguna', action: 'Ware su a inuwa; ba da ruwan tsafta, gishirin lasa da busasshiyar ciyawa.' },
      { dayOffset: 3, phase: 'Maganin Tsutsa', action: 'Dewormer (Albendazole/Ivermectin) bisa nauyi + vitamin.' },
      { dayOffset: 14, phase: 'Fara Abincin Ƙiba', action: 'Haɗa harawa, dusa, ƙuli da ganye a hankali don kauce wa kumburi.' },
      { dayOffset: 30, phase: 'Auna Nauyi', action: 'Duba ci gaban nauyi; ƙara ruwan sha da ma’adinai.' },
      { dayOffset: 60, phase: 'Tarin Ƙiba', action: 'Ci gaba da abinci mai ƙarfi sau 2 a rana + tsaftar turaka.' },
      { dayOffset: 90, phase: 'Maimaicin Tsutsa', action: 'Sake duba ƙwayoyin ciki da ƙafa (hoof trim idan ya tsaya).' },
      { dayOffset: 120, phase: 'Ranar Kasuwa', action: 'Raguna sun cika ƙiba — lokacin mafi riba don sayarwa!' },
    ],
  },
];

function formatNaira(n: number): string {
  return `₦${Math.round(n).toLocaleString('en-NG')}`;
}

function addDaysIso(startIso: string, days: number): string {
  const base = new Date(`${startIso}T12:00:00`);
  if (Number.isNaN(base.getTime())) return startIso;
  base.setDate(base.getDate() + days);
  return base.toISOString().slice(0, 10);
}

function formatShortDate(iso: string): string {
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

interface FarmAutopilotPlannerProps {
  onCreateBatch?: (batch: FarmBatch) => void;
  onOpenRecords?: () => void;
}

export function FarmAutopilotPlanner({
  onCreateBatch,
  onOpenRecords,
}: FarmAutopilotPlannerProps) {
  const [speciesId, setSpeciesId] = useState<AutopilotSpeciesId>('broiler');
  const [count, setCount] = useState<number>(100);
  const [startDate, setStartDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [salePrice, setSalePrice] = useState<number>(7800);
  const [feedShiftPct, setFeedShiftPct] = useState<number>(0);
  const [mortalityPct, setMortalityPct] = useState<number>(4);
  const [hoveredWeekIdx, setHoveredWeekIdx] = useState<number | null>(null);
  const [exportingFormat, setExportingFormat] = useState<ExportFormat | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [batchCreatedMsg, setBatchCreatedMsg] = useState<string | null>(null);

  const spec = SPECIES_SPECS.find((s) => s.id === speciesId) ?? SPECIES_SPECS[0];

  const handleSelectSpecies = (nextId: AutopilotSpeciesId) => {
    const nextSpec = SPECIES_SPECS.find((s) => s.id === nextId) ?? SPECIES_SPECS[0];
    setSpeciesId(nextId);
    setCount(nextSpec.defaultCount);
    setSalePrice(nextSpec.defaultSalePrice);
    setHoveredWeekIdx(null);
    setBatchCreatedMsg(null);
  };

  const sim = useMemo(() => {
    const safeCount = Math.max(1, Math.min(20000, Number.isFinite(count) ? Math.round(count) : spec.defaultCount));
    const safeSale = Math.max(0, Number.isFinite(salePrice) ? salePrice : spec.defaultSalePrice);
    const alive = Math.max(1, Math.round(safeCount * (1 - mortalityPct / 100)));
    const adjustedFeedPrice = spec.feedPricePerKg * (1 + feedShiftPct / 100);

    const stockTotal = safeCount * spec.stockCostPerHead;
    const avgSurvivingFactor = 1 - mortalityPct / 200;
    const totalFeedKg = safeCount * spec.feedKgPerHead * avgSurvivingFactor;
    const feedBags = Math.ceil(totalFeedKg / spec.bagWeightKg);
    const feedTotal = totalFeedKg * adjustedFeedPrice;
    const miscTotal = safeCount * spec.vetMiscPerHead;
    const totalCapital = stockTotal + feedTotal + miscTotal;

    const expectedRevenue = alive * safeSale;
    const netProfit = expectedRevenue - totalCapital;
    const roiPct = totalCapital > 0 ? (netProfit / totalCapital) * 100 : 0;
    const breakEvenPrice = alive > 0 ? totalCapital / alive : 0;
    const marketDate = addDaysIso(startDate, spec.durationDays);

    // Build 9 evenly spaced chart points from Day 0 to harvest day
    const steps = 8;
    const points = Array.from({ length: steps + 1 }, (_, i) => {
      const frac = i / steps;
      const day = Math.round(spec.durationDays * frac);
      // Spend starts at stock + initial misc, then feed curves smoothly upward
      const spend = stockTotal + miscTotal * Math.min(1, 0.35 + frac * 0.65) + feedTotal * Math.pow(frac, 1.18);
      // Value grows exponentially with weight/maturity toward harvest revenue
      const value =
        frac < 0.25
          ? stockTotal * (0.9 + frac * 0.6)
          : stockTotal + (expectedRevenue - stockTotal) * Math.pow((frac - 0.25) / 0.75, 1.25);
      return {
        label: i === 0 ? 'F' : `K${day}`,
        day,
        dateLabel: formatShortDate(addDaysIso(startDate, day)),
        spend,
        value,
      };
    });

    // Find first crossover index where value >= spend
    const crossoverIdx = points.findIndex((p, idx) => idx > 0 && p.value >= p.spend);

    const timeline = spec.milestones.map((m) => ({
      dateLabel: formatShortDate(addDaysIso(startDate, m.dayOffset)),
      dayLabel: m.dayOffset === 0 ? 'Rana 1' : `Rana ${m.dayOffset}`,
      phase: m.phase,
      action: m.action,
    }));

    return {
      safeCount,
      alive,
      stockTotal,
      feedTotal,
      miscTotal,
      totalFeedKg,
      feedBags,
      totalCapital,
      expectedRevenue,
      netProfit,
      roiPct,
      breakEvenPrice,
      marketDate,
      points,
      crossoverIdx,
      timeline,
    };
  }, [count, feedShiftPct, mortalityPct, salePrice, spec, startDate]);

  // SVG chart dimensions
  const svgW = 720;
  const svgH = 260;
  const padL = 68;
  const padR = 24;
  const padT = 24;
  const padB = 38;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const maxVal = Math.max(
    1,
    ...sim.points.map((p) => Math.max(p.spend, p.value))
  ) * 1.08;

  const xOf = (idx: number) => padL + (idx / (sim.points.length - 1)) * plotW;
  const yOf = (val: number) => padT + plotH - (val / maxVal) * plotH;

  const spendLine = sim.points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(i)} ${yOf(p.spend)}`).join(' ');
  const valueLine = sim.points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(i)} ${yOf(p.value)}`).join(' ');
  const valueArea = `${valueLine} L ${xOf(sim.points.length - 1)} ${padT + plotH} L ${padL} ${padT + plotH} Z`;
  const spendArea = `${spendLine} L ${xOf(sim.points.length - 1)} ${padT + plotH} L ${padL} ${padT + plotH} Z`;

  const activePoint =
    hoveredWeekIdx !== null ? sim.points[hoveredWeekIdx] : sim.points[sim.points.length - 1];

  const handleDownload = async (format: ExportFormat) => {
    if (exportingFormat) return;
    setPdfError(null);
    setExportingFormat(format);
    try {
      await exportAutopilotPlanPdf(
        {
          title: `Tsarin Kiwo: ${spec.label} (${sim.safeCount})`,
          speciesLabel: spec.label,
          count: sim.safeCount,
          startDate: formatShortDate(startDate),
          marketDate: formatShortDate(sim.marketDate),
          totalCapital: sim.totalCapital,
          expectedRevenue: sim.expectedRevenue,
          netProfit: sim.netProfit,
          roiPct: sim.roiPct,
          breakEvenPrice: sim.breakEvenPrice,
          feedBags: sim.feedBags,
          bagWeightKg: spec.bagWeightKg,
          mortalityPct,
          feedShiftPct,
          timeline: sim.timeline,
        },
        format
      );
    } catch (err) {
      setPdfError(
        err instanceof Error
          ? err.message
          : format === 'png'
            ? 'An kasa sauke hoto. Sake gwadawa.'
            : 'An kasa sauke PDF. Sake gwadawa.'
      );
    } finally {
      setExportingFormat(null);
    }
  };

  const handleSaveAsBatch = () => {
    if (!onCreateBatch) return;
    const newBatch: FarmBatch = {
      id: `batch-${Date.now()}`,
      name: `${spec.label} #${sim.safeCount}`.slice(0, 120),
      animalId: spec.animalId,
      initialCount: sim.safeCount,
      startDate,
    };
    onCreateBatch(newBatch);
    setBatchCreatedMsg(`An ƙirƙiri "${newBatch.name}" a Littafin Gona (Cloud)!`);
  };

  return (
    <div className="space-y-6">
      {/* Species Picker Strip */}
      <div className="rounded-xl border border-border-subtle bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B5E3C] dark:text-[#86EFAC]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tsarin Kiwo & Hasashen Riba na Kai-Tsaye</span>
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-ink">
              Zaɓi kiwonka — tsarin zai lissafa maka komai nan take
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={Boolean(exportingFormat)}
              onClick={() => void handleDownload('png')}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#1B5E3C] bg-surface px-3.5 text-xs font-semibold text-[#1B5E3C] hover:bg-accent-soft disabled:opacity-60 dark:text-[#86EFAC] cursor-pointer"
            >
              {exportingFormat === 'png' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{exportingFormat === 'png' ? 'Ana haɗa hoto...' : 'Sauke Hoto'}</span>
            </button>
            <button
              type="button"
              disabled={Boolean(exportingFormat)}
              onClick={() => void handleDownload('pdf')}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#1B5E3C] bg-surface px-3.5 text-xs font-semibold text-[#1B5E3C] hover:bg-accent-soft disabled:opacity-60 dark:text-[#86EFAC] cursor-pointer"
            >
              {exportingFormat === 'pdf' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{exportingFormat === 'pdf' ? 'Ana haɗa PDF...' : 'Sauke PDF'}</span>
            </button>
            {onCreateBatch && (
              <button
                type="button"
                onClick={handleSaveAsBatch}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#1B5E3C] px-3.5 text-xs font-semibold text-white hover:bg-[#14472D] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Saka a Littafin Gona</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {SPECIES_SPECS.map((item) => {
            const active = item.id === speciesId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectSpecies(item.id)}
                className={`rounded-lg border p-3 text-start transition-colors cursor-pointer ${
                  active
                    ? 'border-[#1B5E3C] bg-accent-soft text-ink'
                    : 'border-border-subtle bg-canvas text-ink-muted hover:border-[#1B5E3C]'
                }`}
              >
                <p className="text-sm font-semibold text-ink">{item.label}</p>
                <p className="mt-0.5 text-[11px] text-ink-soft">{item.subtitle}</p>
              </button>
            );
          })}
        </div>

        {pdfError && (
          <p role="alert" className="mt-3 text-xs font-medium text-[#991B1B] dark:text-[#FCA5A5]">
            {pdfError}
          </p>
        )}

        {batchCreatedMsg && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#BBD5C5] bg-accent-soft px-3.5 py-2.5 text-xs font-medium text-[#1B5E3C] dark:border-[#2C4235] dark:text-[#86EFAC]">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              {batchCreatedMsg}
            </span>
            {onOpenRecords && (
              <button
                type="button"
                onClick={onOpenRecords}
                className="font-semibold underline cursor-pointer"
              >
                Buɗe Littafin Gona →
              </button>
            )}
          </div>
        )}

        {/* Controls Grid */}
        <div className="mt-5 grid gap-4 border-t border-surface-muted pt-5 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label htmlFor="ap-count" className="block text-xs font-medium text-ink">
              Adadin {spec.unitLabel}
            </label>
            <input
              id="ap-count"
              type="number"
              min={1}
              max={20000}
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="mt-1 h-10 w-full rounded-lg border border-border-subtle bg-canvas px-3 font-mono text-sm text-ink tabular-nums focus:border-[#1B5E3C] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="ap-start" className="block text-xs font-medium text-ink">
              Ranar Farawa
            </label>
            <input
              id="ap-start"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-border-subtle bg-canvas px-3 font-mono text-xs text-ink focus:border-[#1B5E3C] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="ap-price" className="block text-xs font-medium text-ink">
              Farashin Sayarwa (₦ / guda)
            </label>
            <input
              id="ap-price"
              type="number"
              min={0}
              step={100}
              value={salePrice}
              onChange={(e) => setSalePrice(Number(e.target.value))}
              className="mt-1 h-10 w-full rounded-lg border border-border-subtle bg-canvas px-3 font-mono text-sm text-ink tabular-nums focus:border-[#1B5E3C] focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="ap-feed-shift" className="font-medium text-ink">
                Canjin Farashin Abinci
              </label>
              <span className="font-mono font-semibold text-ink tabular-nums">
                {feedShiftPct >= 0 ? `+${feedShiftPct}%` : `${feedShiftPct}%`}
              </span>
            </div>
            <input
              id="ap-feed-shift"
              type="range"
              min={-20}
              max={40}
              step={1}
              value={feedShiftPct}
              onChange={(e) => setFeedShiftPct(Number(e.target.value))}
              className="mt-2.5 w-full accent-[#1B5E3C] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="ap-mort" className="font-medium text-ink">
                Gwajin Mutuwa (%)
              </label>
              <span
                className={`font-mono font-semibold tabular-nums ${
                  mortalityPct > 8 ? 'text-[#991B1B] dark:text-[#FCA5A5]' : 'text-ink'
                }`}
              >
                {mortalityPct}%
              </span>
            </div>
            <input
              id="ap-mort"
              type="range"
              min={0}
              max={20}
              step={1}
              value={mortalityPct}
              onChange={(e) => setMortalityPct(Number(e.target.value))}
              className="mt-2.5 w-full accent-[#B45309] cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* KPI Results Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-border-subtle bg-surface p-4">
          <p className="text-xs text-ink-soft">Jarinsu / Jumlar Kashewa</p>
          <p className="mt-1 font-mono text-xl font-semibold text-ink tabular-nums">
            {formatNaira(sim.totalCapital)}
          </p>
          <p className="mt-1 text-[11px] text-ink-soft tabular-nums">
            Abinci: ~{sim.feedBags} buhu ({spec.bagWeightKg}kg)
          </p>
        </div>

        <div className="rounded-xl border border-border-subtle bg-surface p-4">
          <p className="text-xs text-ink-soft">Hasashen Ciniki</p>
          <p className="mt-1 font-mono text-xl font-semibold text-ink tabular-nums">
            {formatNaira(sim.expectedRevenue)}
          </p>
          <p className="mt-1 text-[11px] text-ink-soft tabular-nums">
            Masu rai: {sim.alive} / {sim.safeCount}
          </p>
        </div>

        <div className="rounded-xl border border-border-subtle bg-surface p-4">
          <div className="flex items-center justify-between text-xs text-ink-soft">
            <span>{sim.netProfit >= 0 ? 'Hasashen Riba' : 'Hasashen Asara'}</span>
            {sim.netProfit >= 0 ? (
              <TrendingUp className="h-3.5 w-3.5 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
            ) : (
              <TrendingDown className="h-3.5 w-3.5 text-[#991B1B] dark:text-[#FCA5A5]" aria-hidden="true" />
            )}
          </div>
          <p
            className={`mt-1 font-mono text-xl font-semibold tabular-nums ${
              sim.netProfit >= 0 ? 'text-[#1B5E3C] dark:text-[#86EFAC]' : 'text-[#991B1B] dark:text-[#FCA5A5]'
            }`}
          >
            {formatNaira(sim.netProfit)}
          </p>
          <p className="mt-1 text-[11px] text-ink-soft tabular-nums">
            ROI: {sim.roiPct.toFixed(1)}%
          </p>
        </div>

        <div className="rounded-xl border border-border-subtle bg-surface p-4">
          <p className="text-xs text-ink-soft">Farashin Fita (Break-Even)</p>
          <p className="mt-1 font-mono text-xl font-semibold text-ink tabular-nums">
            {formatNaira(sim.breakEvenPrice)}
          </p>
          <p className="mt-1 text-[11px] text-ink-soft">
            Kasuwa: {formatShortDate(sim.marketDate)}
          </p>
        </div>
      </div>

      {/* Live Cashflow & Break-Even Curve */}
      <div className="rounded-xl border border-border-subtle bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-surface-muted">
          <div>
            <h3 className="font-display text-xl font-semibold text-ink">
              Taswirar Kashewa vs. Ƙimar Dabbobi
            </h3>
            <p className="text-xs text-ink-soft">
              Taɓa kowane maki domin ganin kashewa da ƙimar dabbobi a wannan ranar.
            </p>
          </div>
          <div className="font-mono text-xs text-ink tabular-nums">
            <span>{activePoint.dateLabel}: </span>
            <span className="text-[#B45309] dark:text-[#FCD34D]">
              Kashewa {formatNaira(activePoint.spend)}
            </span>
            <span> · </span>
            <span className="text-[#1B5E3C] dark:text-[#86EFAC]">
              Ƙima {formatNaira(activePoint.value)}
            </span>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            role="img"
            aria-label="Hasashen kashewa da riba na kiwo"
            className="block h-auto w-full min-w-[520px]"
          >
            {/* Horizontal grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((t) => {
              const y = padT + plotH - t * plotH;
              const labelVal = maxVal * t;
              return (
                <g key={t}>
                  <line
                    x1={padL}
                    y1={y}
                    x2={svgW - padR}
                    y2={y}
                    stroke="#DCE4DD"
                    strokeDasharray={t === 0 ? undefined : '4 4'}
                    opacity="0.6"
                  />
                  <text
                    x={padL - 8}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="10"
                    fill="#637268"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {labelVal >= 1_000_000
                      ? `₦${(labelVal / 1_000_000).toFixed(1)}M`
                      : `₦${Math.round(labelVal / 1000)}k`}
                  </text>
                </g>
              );
            })}

            <path d={valueArea} fill="#1B5E3C" opacity="0.12" />
            <path d={spendArea} fill="#B45309" opacity="0.08" />

            <path d={spendLine} fill="none" stroke="#B45309" strokeWidth="2.5" />
            <path d={valueLine} fill="none" stroke="#1B5E3C" strokeWidth="3" />

            {sim.points.map((p, i) => {
              const cx = xOf(i);
              const cyVal = yOf(p.value);
              const cySp = yOf(p.spend);
              const isCrossover = i === sim.crossoverIdx;
              const isActive = i === hoveredWeekIdx;
              return (
                <g
                  key={p.day}
                  onMouseEnter={() => setHoveredWeekIdx(i)}
                  onClick={() => setHoveredWeekIdx(i)}
                  className="cursor-pointer"
                >
                  <rect x={cx - 24} y={padT} width={48} height={plotH + padB} fill="transparent" />
                  <circle
                    cx={cx}
                    cy={cySp}
                    r={isActive ? 5.5 : 3.5}
                    fill="#B45309"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx={cx}
                    cy={cyVal}
                    r={isCrossover ? 7 : isActive ? 6 : 4}
                    fill={isCrossover ? '#10B981' : '#1B5E3C'}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <text
                    x={cx}
                    y={svgH - 12}
                    textAnchor="middle"
                    fontSize="10"
                    fill="#637268"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {p.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-5 text-xs text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#1B5E3C]" aria-hidden="true" />
            Ƙimar Dabbobi (Revenue)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#B45309]" aria-hidden="true" />
            Jumlar Kashewa (Spend)
          </span>
          {sim.crossoverIdx > 0 && (
            <span className="inline-flex items-center gap-1.5 font-medium text-[#1B5E3C] dark:text-[#86EFAC]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" aria-hidden="true" />
              Ranar Fita daga Bashi: {sim.points[sim.crossoverIdx].dateLabel}
            </span>
          )}
        </div>
      </div>

      {/* Real-Calendar Action Timeline */}
      <div className="rounded-xl border border-border-subtle bg-surface p-5 sm:p-6">
        <div className="flex items-center gap-2 border-b border-surface-muted pb-4">
          <CalendarCheck2 className="h-5 w-5 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
          <div>
            <h3 className="font-display text-xl font-semibold text-ink">
              Jadawalin Ayyuka da Ainihin Kwanakin Kalanda
            </h3>
            <p className="text-xs text-ink-soft">
              An ƙirƙira daga {formatShortDate(startDate)} har zuwa ranar kasuwa {formatShortDate(sim.marketDate)}.
            </p>
          </div>
        </div>

        <div className="mt-4 divide-y divide-surface-muted">
          {sim.timeline.map((step, idx) => (
            <div key={`${step.dayLabel}-${idx}`} className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-start sm:gap-5">
              <div className="flex shrink-0 items-center gap-2.5 sm:w-44">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#1B5E3C] dark:bg-[#86EFAC]" aria-hidden="true" />
                <div>
                  <p className="font-mono text-xs font-semibold text-ink tabular-nums">
                    {step.dateLabel}
                  </p>
                  <p className="text-[11px] text-ink-soft">{step.dayLabel}</p>
                </div>
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-ink">{step.phase}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">{step.action}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
