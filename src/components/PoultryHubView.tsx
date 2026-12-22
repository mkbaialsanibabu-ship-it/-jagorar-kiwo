import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Egg,
  Lightbulb,
  ShieldAlert,
  Stethoscope,
  Thermometer,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { SEVERITY_META } from '../data/diseases';
import {
  DROPPINGS_GUIDE,
  MARKET_EVENTS,
  POULTRY_BODY_PARTS,
  PRO_SECRETS,
  SEASON_GUIDES,
} from '../data/poultryGuide';
import type { AppView, EggLogEntry } from '../types';

interface PoultryHubViewProps {
  onNavigate: (view: AppView) => void;
  eggLogs: EggLogEntry[];
  onAddEggLog: (entry: EggLogEntry) => void;
}

type PoultryTab = 'body-check' | 'droppings' | 'layers' | 'calendar' | 'secrets';
type HeatState = 'cold' | 'hot' | 'draft' | 'ideal';

function formatDateFromOffset(targetIso: string, offsetDays: number): string {
  const [y, m, d] = targetIso.split('-').map(Number);
  if (!y || !m || !d) return targetIso;
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + offsetDays);
  return date.toLocaleDateString('ha-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function getDefaultTargetDate(): string {
  const now = new Date();
  now.setDate(now.getDate() + 56);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function PoultryHubView({ onNavigate, eggLogs, onAddEggLog }: PoultryHubViewProps) {
  const [activeTab, setActiveTab] = useState<PoultryTab>('body-check');
  const [selectedPartId, setSelectedPartId] = useState<string>('comb');
  const [heatState, setHeatState] = useState<HeatState>('ideal');

  // Layers (Kajin Ƙwai) state
  const [hensAlive, setHensAlive] = useState<number>(200);
  const [eggsToday, setEggsToday] = useState<number>(165);
  const [cratePrice, setCratePrice] = useState<number>(4800);

  // Broiler Batch & Profit Planner state
  const [targetSellDate, setTargetSellDate] = useState<string>(getDefaultTargetDate);
  const [cycleWeeks, setCycleWeeks] = useState<number>(7);
  const [batchCount, setBatchCount] = useState<number>(100);
  const [chickPrice, setChickPrice] = useState<number>(900);
  const [bagPrice, setBagPrice] = useState<number>(21000);
  const [sellPrice, setSellPrice] = useState<number>(7500);

  const selectedPart =
    POULTRY_BODY_PARTS.find((p) => p.id === selectedPartId) ?? POULTRY_BODY_PARTS[0];

  const batchPlan = useMemo(() => {
    const safeBirds = Math.max(10, Math.min(50000, Number.isFinite(batchCount) ? batchCount : 100));
    const totalDays = cycleWeeks * 7;
    // Avg 4.5kg (6wk), 5.3kg (7wk), 6.2kg (8wk) total feed per broiler
    const feedKgPerBird = cycleWeeks === 6 ? 4.5 : cycleWeeks === 7 ? 5.3 : 6.2;
    const totalFeedKg = safeBirds * feedKgPerBird;
    const bags25kg = Math.ceil(totalFeedKg / 25);
    const estSurvivors = Math.round(safeBirds * 0.95); // realistic 5% mortality margin

    const chickCost = safeBirds * Math.max(0, chickPrice);
    const feedCost = bags25kg * Math.max(0, bagPrice);
    const vetAndHeatCost = safeBirds * 450; // estimated vaccines, meds, bedding, brooding heat
    const totalCost = chickCost + feedCost + vetAndHeatCost;
    const grossRevenue = estSurvivors * Math.max(0, sellPrice);
    const netProfit = grossRevenue - totalCost;

    return {
      safeBirds,
      totalDays,
      totalFeedKg,
      bags25kg,
      estSurvivors,
      chickCost,
      feedCost,
      vetAndHeatCost,
      totalCost,
      grossRevenue,
      netProfit,
      prepDate: formatDateFromOffset(targetSellDate, -(totalDays + 7)),
      arrivalDate: formatDateFromOffset(targetSellDate, -totalDays),
      growerDate: formatDateFromOffset(targetSellDate, -(totalDays - 21)),
      stopAbxDate: formatDateFromOffset(targetSellDate, -7),
    };
  }, [targetSellDate, cycleWeeks, batchCount, chickPrice, bagPrice, sellPrice]);

  const chickDots = useMemo(() => {
    if (heatState === 'cold') {
      // Clustered tight under center heat bulb
      return [
        [100, 96], [92, 102], [108, 102], [96, 110], [104, 110],
        [86, 108], [114, 108], [100, 116], [90, 95], [110, 95],
        [98, 88], [105, 92], [84, 100], [116, 100], [100, 104],
      ];
    }
    if (heatState === 'hot') {
      // Scattered far at perimeter walls
      return [
        [34, 88], [46, 52], [74, 34], [126, 34], [156, 52],
        [168, 86], [164, 124], [142, 154], [100, 168], [58, 154],
        [36, 126], [30, 106], [170, 106], [100, 30], [60, 40],
      ];
    }
    if (heatState === 'draft') {
      // Huddled on right side away from cold wind on left
      return [
        [138, 70], [148, 82], [152, 98], [146, 114], [136, 128],
        [156, 74], [162, 94], [158, 116], [144, 96], [132, 86],
        [130, 108], [150, 130], [128, 98], [142, 140], [160, 104],
      ];
    }
    // Ideal: evenly distributed calmly
    return [
      [62, 62], [100, 52], [138, 64], [54, 100], [82, 86],
      [118, 86], [146, 100], [64, 138], [100, 148], [136, 136],
      [84, 122], [118, 122], [100, 102], [74, 74], [126, 74],
    ];
  }, [heatState]);

  const heatMeta: Record<HeatState, { title: string; desc: string; status: string }> = {
    cold: {
      title: 'Sanyi Ya Yi Yawa',
      desc: 'Kaji sun taru a ƙarƙashin kwan wuta suna kuka. Ƙara zafin ɗaki nan take ko duba tagogi.',
      status: 'Matsala · Ƙara ɗumi',
    },
    hot: {
      title: 'Zafi Ya Yi Yawa',
      desc: 'Kaji sun gudu bango suna buɗe baki da haki. Ɗaga kwan wuta sama kuma a buɗe iska.',
      status: 'Matsala · Rage zafi',
    },
    draft: {
      title: 'Iska Tana Shiga Daga Gefe',
      desc: 'Kaji sun koma gefe ɗaya saboda iskar sanyi daga taga. Rufe gefen da iskar ke shigowa.',
      status: 'Matsala · Rufe iska',
    },
    ideal: {
      title: 'Zafin Ɗaki Ya Yi Daidai',
      desc: 'Kaji sun bazu ko’ina cikin nutsuwa suna cin abinci da shan ruwa. Ci gaba da haka!',
      status: 'Lafiya · Daidai',
    },
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-6 border-b border-border-subtle pb-8 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-medium text-[#1B5E3C] dark:text-[#86EFAC]">
            Cibiyar Kula da Kaji
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Alamomin ciwo a jiki, kashi, lokacin zuba kaji da sirrikan riba
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-muted">
            Duk abin da kwararrun manoman kaji ke dubawa kowace rana don hana
            mutuwa, gano cuta kafin ta yaɗu, da zabar mafi kyawun lokacin zuba
            Broiler ko Layer.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('medicines')}
          className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#1B5E3C] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#14472D] cursor-pointer"
        >
          <span>Duba Magunguna</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Hub Tabs */}
      <div className="mt-6 flex items-center gap-1 overflow-x-auto rounded-lg bg-surface-muted p-1">
        {[
          { id: 'body-check', label: 'Alamomin Ciwo a Jiki', icon: Stethoscope },
          { id: 'droppings', label: 'Launin Kashin Kaji', icon: AlertTriangle },
          { id: 'layers', label: 'Kajin Ƙwai (Layers)', icon: Egg },
          { id: 'calendar', label: 'Lokacin Zuba Kaji & Riba', icon: Calendar },
          { id: 'secrets', label: 'Sirrikan Masu Kiwo', icon: Lightbulb },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as PoultryTab)}
              className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'bg-surface text-ink shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Interactive Chicken Body Health Inspector */}
      {activeTab === 'body-check' && (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="rounded-xl border border-border-subtle bg-surface p-6">
              <p className="text-xs font-medium text-ink-soft">
                Latsa kowace lamba a jikin kaza don ganin alamomin lafiya da ciwo
              </p>

              <div className="mt-4 flex items-center justify-center rounded-lg bg-canvas p-4 border border-surface-muted">
                <svg
                  viewBox="0 0 220 200"
                  className="h-auto w-full max-w-[380px]"
                  role="img"
                  aria-label="Zanen jikin kaza mai wuraren binciken lafiya"
                >
                  {/* Ground line */}
                  <line x1="20" y1="184" x2="200" y2="184" stroke="#DCE4DD" strokeWidth="2" strokeLinecap="round" />

                  {/* Legs */}
                  <path d="M98 142 L95 178 M87 180 L103 180" stroke="#B45309" strokeWidth="3.5" strokeLinecap="round" />
                  <path d="M118 142 L120 178 M112 180 L128 180" stroke="#B45309" strokeWidth="3.5" strokeLinecap="round" />

                  {/* Tail feathers */}
                  <path d="M62 104 Q32 76 38 56 Q56 68 68 88 Z" fill="#C7D2C9" stroke="#4A584F" strokeWidth="1.8" strokeLinejoin="round" />

                  {/* Body silhouette */}
                  <path
                    d="M54 112 C50 86, 78 78, 114 82 C132 82, 140 52, 152 46 C168 40, 178 52, 174 68 C170 84, 158 96, 152 114 C146 138, 128 150, 104 148 C78 146, 58 134, 54 112 Z"
                    fill="#EFEAE1"
                    stroke="#3C4A40"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />

                  {/* Wing */}
                  <path
                    d="M78 102 C94 94, 118 98, 124 116 C112 128, 86 126, 74 116 Z"
                    fill="#DFD8CA"
                    stroke="#4A584F"
                    strokeWidth="1.6"
                  />

                  {/* Comb */}
                  <path
                    d="M150 46 Q152 30 158 36 Q164 28 168 38 Q174 34 172 48 Z"
                    fill="#B91C1C"
                    stroke="#7F1D1D"
                    strokeWidth="1.2"
                  />

                  {/* Beak */}
                  <path d="M174 58 L192 63 L174 68 Z" fill="#D97706" stroke="#92400E" strokeWidth="1.2" strokeLinejoin="round" />

                  {/* Wattle */}
                  <path d="M170 68 Q174 79 166 79 Q162 76 165 68 Z" fill="#B91C1C" />

                  {/* Eye */}
                  <circle cx="164" cy="57" r="2.8" fill="#132018" />

                  {/* Interactive hotspots */}
                  {POULTRY_BODY_PARTS.map((part, idx) => {
                    const isSelected = part.id === selectedPartId;
                    return (
                      <g
                        key={part.id}
                        onClick={() => setSelectedPartId(part.id)}
                        className="cursor-pointer"
                        role="button"
                        tabIndex={0}
                        aria-label={part.name}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedPartId(part.id);
                          }
                        }}
                      >
                        <circle
                          cx={part.cx}
                          cy={part.cy}
                          r={isSelected ? 12 : 9.5}
                          fill={isSelected ? '#1B5E3C' : '#FFFFFF'}
                          stroke={isSelected ? '#132018' : '#1B5E3C'}
                          strokeWidth="2"
                        />
                        <text
                          x={part.cx}
                          y={part.cy + 4}
                          textAnchor="middle"
                          fontSize="10"
                          fontWeight="700"
                          fill={isSelected ? '#FFFFFF' : '#132018'}
                          className="select-none"
                        >
                          {idx + 1}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Part selector chips */}
              <div className="mt-4 flex flex-wrap gap-1.5">
                {POULTRY_BODY_PARTS.map((part, idx) => (
                  <button
                    key={part.id}
                    type="button"
                    onClick={() => setSelectedPartId(part.id)}
                    className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      part.id === selectedPartId
                        ? 'border-[#1B5E3C] bg-[#1B5E3C] text-white'
                        : 'border-border-subtle bg-surface text-ink-muted hover:border-[#1B5E3C]'
                    }`}
                  >
                    {idx + 1}. {part.name.split('(')[0].trim()}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-xl border border-border-subtle bg-surface p-6">
              <p className="text-xs font-medium text-[#1B5E3C] dark:text-[#86EFAC]">
                {selectedPart.areaLabel}
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-ink">
                {selectedPart.name}
              </h2>

              <div className="mt-4 rounded-lg border border-[#A7CBB6] bg-accent-soft/60 p-4">
                <div className="flex items-start gap-2.5 text-sm text-ink">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#1B5E3C] dark:text-[#86EFAC]">Alamar lafiya:</p>
                    <p className="mt-0.5 text-ink">{selectedPart.healthySign}</p>
                  </div>
                </div>
              </div>

              <h3 className="mt-6 text-sm font-semibold text-ink">
                Alamomin gargaɗi da ciwo:
              </h3>
              <div className="mt-3 space-y-3">
                {selectedPart.warningSigns.map((w) => {
                  const sev = SEVERITY_META[w.urgency];
                  return (
                    <div
                      key={w.sign}
                      className="rounded-lg border border-border-subtle bg-surface p-4"
                    >
                      <div className="flex items-center gap-1.5 text-xs font-semibold">
                        <ShieldAlert className={`h-3.5 w-3.5 ${sev.textClass}`} aria-hidden="true" />
                        <span className={sev.textClass}>{sev.label}</span>
                      </div>
                      <p className="mt-1.5 text-sm font-semibold text-ink">
                        {w.sign}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                        <strong className="text-ink">Dalili:</strong> {w.possibleCause}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#1B5E3C] dark:text-[#86EFAC]">
                        <strong>Abin da za a yi:</strong> {w.action}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Droppings Color Guide */}
      {activeTab === 'droppings' && (
        <div className="mt-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-semibold text-ink">
              Kundin launin kashin kaji (Diagnose from Droppings)
            </h2>
            <p className="mt-1.5 text-sm text-ink-muted">
              Likitocin dabbobi suna fara duba launin kashi ne kafin komai.
              Lura da kashi kowace safe lokacin da kake shiga gidan kaji.
            </p>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {DROPPINGS_GUIDE.map((entry) => {
              const meta =
                entry.status === 'healthy'
                  ? { textClass: 'text-[#1B5E3C] dark:text-[#86EFAC]', bgClass: 'bg-accent-soft', borderClass: 'border-[#A7CBB6]' }
                  : SEVERITY_META[entry.status];

              return (
                <article
                  key={entry.id}
                  className="flex flex-col rounded-xl border border-border-subtle bg-surface p-5"
                >
                  <div className="flex items-center gap-3">
                    {/* Color swatch illustration */}
                    <svg viewBox="0 0 48 48" className="h-12 w-12 shrink-0" aria-hidden="true">
                      <rect width="48" height="48" rx="10" fill="#F7F9F7" stroke="#DCE4DD" />
                      <path
                        d="M12 28c2-8 10-12 18-10 6 1 9 8 6 13-3 5-12 7-18 5-4-1-7-4-6-8Z"
                        fill={entry.swatchHex}
                      />
                      <circle cx="24" cy="21" r="5" fill={entry.secondaryHex} opacity="0.88" />
                    </svg>
                    <div>
                      <p className={`text-xs font-semibold ${meta.textClass}`}>
                        {entry.statusLabel}
                      </p>
                      <h3 className="mt-0.5 font-display text-base font-semibold text-ink">
                        {entry.colorName}
                      </h3>
                    </div>
                  </div>

                  <p className="mt-4 text-xs leading-relaxed text-ink-muted">
                    <strong className="text-ink">Siffa:</strong> {entry.appearance}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                    <strong className="text-ink">Ma’ana:</strong> {entry.meaning}
                  </p>
                  <div className="mt-4 border-t border-surface-muted pt-3 text-xs font-medium text-[#1B5E3C] dark:text-[#86EFAC] leading-relaxed">
                    Abin da za a yi: {entry.action}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 2.5: Layers (Kajin Ƙwai) Hub */}
      {activeTab === 'layers' && (
        <div className="mt-8 space-y-8">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Hen-Day Calculator */}
            <div className="rounded-xl border border-border-subtle bg-surface p-6 lg:col-span-6 space-y-5">
              <div>
                <h2 className="font-display text-2xl font-semibold text-ink">
                  Lissafin Ƙwai (Hen-Day Production %)
                </h2>
                <p className="mt-1 text-sm text-ink-muted">
                  Auna lafiyar kajin ƙwai: manufa mai kyau ita ce 80% zuwa 92% a
                  lokacin kololuwar yin ƙwai.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="hens-alive" className="block text-xs font-medium text-ink">
                    Kaji masu rai
                  </label>
                  <input
                    id="hens-alive"
                    type="number"
                    min={1}
                    value={hensAlive}
                    onChange={(e) => setHensAlive(Number(e.target.value))}
                    className="mt-1.5 h-11 w-full rounded-lg border border-border-subtle px-3 font-mono text-sm tabular-nums focus:border-[#1B5E3C] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="eggs-today" className="block text-xs font-medium text-ink">
                    Ƙwan yau
                  </label>
                  <input
                    id="eggs-today"
                    type="number"
                    min={0}
                    value={eggsToday}
                    onChange={(e) => setEggsToday(Number(e.target.value))}
                    className="mt-1.5 h-11 w-full rounded-lg border border-border-subtle px-3 font-mono text-sm tabular-nums focus:border-[#1B5E3C] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="crate-price" className="block text-xs font-medium text-ink">
                    Farashin crate (₦)
                  </label>
                  <input
                    id="crate-price"
                    type="number"
                    min={0}
                    value={cratePrice}
                    onChange={(e) => setCratePrice(Number(e.target.value))}
                    className="mt-1.5 h-11 w-full rounded-lg border border-border-subtle px-3 font-mono text-sm tabular-nums focus:border-[#1B5E3C] focus:outline-none"
                  />
                </div>
              </div>

              {(() => {
                const safeHens = Math.max(1, hensAlive);
                const pct = (eggsToday / safeHens) * 100;
                const crates = eggsToday / 30;
                const dailyRev = crates * cratePrice;
                const monthlyRev = dailyRev * 30;
                const statusColor =
                  pct >= 80
                    ? 'text-[#1B5E3C] dark:text-[#86EFAC]'
                    : pct >= 65
                      ? 'text-[#B45309] dark:text-[#FCD34D]'
                      : 'text-[#991B1B] dark:text-[#FCA5A5]';
                const statusText =
                  pct >= 80
                    ? 'Madalla — Ƙwai yana tafiya daidai'
                    : pct >= 65
                      ? 'Matsakaici — Duba abinci da haske'
                      : 'Kasa da manufa — Duba cuta, ruwa ko stress';
                return (
                  <div className="space-y-3 rounded-lg border border-surface-muted bg-canvas p-4">
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="font-mono text-3xl font-semibold tabular-nums text-ink">
                        {pct.toFixed(1)}%
                      </span>
                      <span className={`text-xs font-semibold ${statusColor}`}>
                        {statusText}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#DCE4DD]">
                      <div
                        className="h-full rounded-full bg-[#1B5E3C]"
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
                      <div>
                        <p className="text-ink-soft">Crate yau / Rana</p>
                        <p className="font-mono font-semibold text-ink tabular-nums">
                          {crates.toFixed(1)} crates (₦{Math.round(dailyRev).toLocaleString()})
                        </p>
                      </div>
                      <div>
                        <p className="text-ink-soft">Hasashen wata (kwana 30)</p>
                        <p className="font-mono font-semibold text-[#1B5E3C] dark:text-[#86EFAC] tabular-nums">
                          ₦{Math.round(monthlyRev).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })()}

              <button
                type="button"
                onClick={() => {
                  const now = new Date();
                  const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
                  onAddEggLog({ date, hensAlive: Math.max(1, hensAlive), eggsCollected: Math.max(0, eggsToday) });
                }}
                className="h-11 w-full rounded-lg bg-[#1B5E3C] text-sm font-medium text-white hover:bg-[#14472D] cursor-pointer"
              >
                Ajiye Adadin Ƙwan Yau
              </button>
            </div>

            {/* 7-Day Log + Lighting Program */}
            <div className="space-y-6 lg:col-span-6">
              {eggLogs.length > 0 && (
                <div className="rounded-xl border border-border-subtle bg-surface p-6">
                  <h3 className="font-display text-lg font-semibold text-ink">
                    Tarihin ɗaukar ƙwai ({eggLogs.slice(0, 7).length} kwanaki)
                  </h3>
                  <div className="mt-4 space-y-2.5">
                    {eggLogs.slice(0, 7).map((log) => {
                      const pct = Math.min(100, (log.eggsCollected / Math.max(1, log.hensAlive)) * 100);
                      return (
                        <div key={log.date}>
                          <div className="flex justify-between text-xs">
                            <span className="font-mono text-ink-soft tabular-nums">{log.date}</span>
                            <span className="font-mono font-medium text-ink tabular-nums">
                              {log.eggsCollected} ƙwai ({pct.toFixed(0)}%)
                            </span>
                          </div>
                          <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-surface-muted">
                            <div className="h-full rounded-full bg-[#1B5E3C]" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="rounded-xl border border-border-subtle bg-surface p-6">
                <h3 className="font-display text-lg font-semibold text-ink">
                  Jadawalin Hasken Fitila (Lighting Schedule)
                </h3>
                <p className="mt-1 text-xs text-ink-muted">
                  Dokar Zinari: KADA a rage awannin haske yayin da kaji suka fara yin ƙwai!
                </p>
                <table className="mt-4 w-full text-left text-xs">
                  <thead className="border-b border-border-subtle text-ink-soft">
                    <tr>
                      <th className="py-2">Shekaru</th>
                      <th className="py-2">Awannin Haske</th>
                      <th className="py-2">Manufa</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-muted">
                    <tr><td className="py-2 font-mono">Mako 1</td><td className="py-2 font-mono font-semibold text-[#1B5E3C] dark:text-[#86EFAC]">23–24 awa</td><td className="py-2 text-ink-muted">Su ga abinci da ruwa</td></tr>
                    <tr><td className="py-2 font-mono">Mako 2–3</td><td className="py-2 font-mono font-semibold">16–18 awa</td><td className="py-2 text-ink-muted">Haɓaka girma</td></tr>
                    <tr><td className="py-2 font-mono">Mako 4–17</td><td className="py-2 font-mono font-semibold">12 awa (hasken rana)</td><td className="py-2 text-ink-muted">Kariyar yin ƙwai da wuri</td></tr>
                    <tr><td className="py-2 font-mono">Mako 18–22</td><td className="py-2 font-mono font-semibold text-[#1B5E3C] dark:text-[#86EFAC]">Ƙara minti 30 / mako</td><td className="py-2 text-ink-muted">Tada sha’awar ƙwai</td></tr>
                    <tr><td className="py-2 font-mono">Mako 23–72+</td><td className="py-2 font-mono font-semibold text-[#1B5E3C] dark:text-[#86EFAC]">16 awa kullum</td><td className="py-2 text-ink-muted">Ƙwai mai ɗorewa</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Egg Shell Diagnostics */}
          <div className="overflow-x-auto rounded-xl border border-border-subtle bg-surface">
            <div className="border-b border-surface-muted px-6 py-4">
              <h3 className="font-display text-lg font-semibold text-ink">
                Gane matsalar kaji ta siffar bawon ƙwai
              </h3>
            </div>
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="border-b border-border-subtle bg-canvas text-xs font-semibold text-ink-muted">
                <tr>
                  <th className="px-5 py-3">Siffar Ƙwai</th>
                  <th className="px-5 py-3">Dalili</th>
                  <th className="px-5 py-3">Magani / Gyara</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-muted text-xs">
                <tr>
                  <td className="px-5 py-3 font-semibold text-ink">Bawo mai laushi ko marar bawo</td>
                  <td className="px-5 py-3 text-ink-muted">Ƙarancin Calcium, Vitamin D3 ko zafin bazara</td>
                  <td className="px-5 py-3 text-[#1B5E3C] dark:text-[#86EFAC]">Ƙara Calcium + D3 (liquid) kwana 3–5 da garin bawon kawa</td>
                </tr>
                <tr>
                  <td className="px-5 py-3 font-semibold text-ink">Farin bawo / raunannan launi</td>
                  <td className="px-5 py-3 text-ink-muted">Damuwa (stress), zafi, Newcastle / IB ko tsutsotsi</td>
                  <td className="px-5 py-3 text-[#1B5E3C] dark:text-[#86EFAC]">Ba da Vitamin C/Electrolytes, binciki jadawalin Lasota & tsutsa</td>
                </tr>
                <tr>
                  <td className="px-5 py-3 font-semibold text-ink">Faduwar yawan ƙwai farat ɗaya</td>
                  <td className="px-5 py-3 text-ink-muted">Rashin ruwa, canjin abinci, hasken fitila ya ragu ko cuta</td>
                  <td className="px-5 py-3 text-[#1B5E3C] dark:text-[#86EFAC]">Duba bututun ruwa, kiyaye awa 16 na haske, duba launin kashi</td>
                </tr>
                <tr>
                  <td className="px-5 py-3 font-semibold text-ink">Ƙananan ɗigon jini a cikin ƙwai</td>
                  <td className="px-5 py-3 text-ink-muted">Tsoro / hayaniya ko ƙarancin Vitamin K / A</td>
                  <td className="px-5 py-3 text-[#1B5E3C] dark:text-[#86EFAC]">Kiyaye shuru a gidan kaji, ba da multivitamin mai Vitamin K</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Best Time to Stock Chickens & Broiler Profit Planner */}
      {activeTab === 'calendar' && (
        <div className="mt-8 space-y-10">
          {/* Interactive Broiler Batch & Profit Planner */}
          <section className="rounded-xl border border-border-subtle bg-surface p-6">
            <h2 className="font-display text-2xl font-semibold text-ink">
              Mai Tsara Ranar Zuba Broiler da Riba
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Saka ranar da kake son sayarwa (misali: Babbar Sallah ko Kirsimeti)
              domin sanin ainihin ranar da za ka zuba ƙananan kaji da ribar da ake sa ran samu.
            </p>

            <div className="mt-6 grid gap-6 lg:grid-cols-12">
              <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
                <div>
                  <label htmlFor="sell-date" className="block text-xs font-medium text-ink">
                    Ranar da kake son sayarwa
                  </label>
                  <input
                    id="sell-date"
                    type="date"
                    value={targetSellDate}
                    onChange={(e) => setTargetSellDate(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-border-subtle bg-surface px-3 font-mono text-sm text-ink focus:border-[#1B5E3C] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="cycle-wks" className="block text-xs font-medium text-ink">
                    Tsawon kiwo (Makonni)
                  </label>
                  <select
                    id="cycle-wks"
                    value={cycleWeeks}
                    onChange={(e) => setCycleWeeks(Number(e.target.value))}
                    className="mt-1.5 h-11 w-full rounded-lg border border-border-subtle bg-surface px-3 text-sm text-ink focus:border-[#1B5E3C] focus:outline-none"
                  >
                    <option value={6}>Mako 6 (kwana 42 — nama mai laushi)</option>
                    <option value={7}>Mako 7 (kwana 49 — ya fi dacewa)</option>
                    <option value={8}>Mako 8 (kwana 56 — manya sosai)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="batch-count" className="block text-xs font-medium text-ink">
                    Adadin ƙananan kaji
                  </label>
                  <input
                    id="batch-count"
                    type="number"
                    min={10}
                    max={50000}
                    value={batchCount}
                    onChange={(e) => setBatchCount(Number(e.target.value))}
                    className="mt-1.5 h-11 w-full rounded-lg border border-border-subtle bg-surface px-3 font-mono text-sm text-ink tabular-nums focus:border-[#1B5E3C] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="chick-price" className="block text-xs font-medium text-ink">
                    Farashin kaza ɗaya (₦)
                  </label>
                  <input
                    id="chick-price"
                    type="number"
                    min={0}
                    value={chickPrice}
                    onChange={(e) => setChickPrice(Number(e.target.value))}
                    className="mt-1.5 h-11 w-full rounded-lg border border-border-subtle bg-surface px-3 font-mono text-sm text-ink tabular-nums focus:border-[#1B5E3C] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="bag-price" className="block text-xs font-medium text-ink">
                    Farashin buhun abinci 25kg (₦)
                  </label>
                  <input
                    id="bag-price"
                    type="number"
                    min={0}
                    value={bagPrice}
                    onChange={(e) => setBagPrice(Number(e.target.value))}
                    className="mt-1.5 h-11 w-full rounded-lg border border-border-subtle bg-surface px-3 font-mono text-sm text-ink tabular-nums focus:border-[#1B5E3C] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="sell-price" className="block text-xs font-medium text-ink">
                    Farashin sayarwa / kaza (₦)
                  </label>
                  <input
                    id="sell-price"
                    type="number"
                    min={0}
                    value={sellPrice}
                    onChange={(e) => setSellPrice(Number(e.target.value))}
                    className="mt-1.5 h-11 w-full rounded-lg border border-border-subtle bg-surface px-3 font-mono text-sm text-ink tabular-nums focus:border-[#1B5E3C] focus:outline-none"
                  />
                </div>
              </div>

              {/* Timeline & Profit Output */}
              <div className="space-y-4 rounded-xl bg-canvas border border-surface-muted p-5 lg:col-span-6">
                <h3 className="text-sm font-semibold text-ink">
                  Muhimman Ranakun Tsari
                </h3>
                <ol className="space-y-2 text-xs">
                  <li className="flex justify-between gap-2 border-b border-border-subtle pb-1.5">
                    <span className="text-ink-muted">Wanke ɗaki & Disinfection</span>
                    <span className="font-mono font-semibold text-ink tabular-nums">{batchPlan.prepDate}</span>
                  </li>
                  <li className="flex justify-between gap-2 border-b border-border-subtle pb-1.5">
                    <span className="font-semibold text-[#1B5E3C] dark:text-[#86EFAC]">Ranar Zuba Ƙananan Kaji</span>
                    <span className="font-mono font-semibold text-[#1B5E3C] dark:text-[#86EFAC] tabular-nums">{batchPlan.arrivalDate}</span>
                  </li>
                  <li className="flex justify-between gap-2 border-b border-border-subtle pb-1.5">
                    <span className="text-ink-muted">Canza abinci zuwa Finisher</span>
                    <span className="font-mono font-semibold text-ink tabular-nums">{batchPlan.growerDate}</span>
                  </li>
                  <li className="flex justify-between gap-2">
                    <span className="text-[#991B1B] dark:text-[#FCA5A5]">Dakatar da Antibiotics (Withdrawal)</span>
                    <span className="font-mono font-semibold text-[#991B1B] dark:text-[#FCA5A5] tabular-nums">{batchPlan.stopAbxDate}</span>
                  </li>
                </ol>

                <div className="mt-4 grid grid-cols-2 gap-3 pt-2">
                  <div className="rounded-lg bg-surface border border-border-subtle p-3">
                    <p className="text-[11px] text-ink-soft">Jumlar kuɗin kashewa</p>
                    <p className="mt-1 font-mono text-base font-semibold text-ink tabular-nums">
                      ₦{batchPlan.totalCost.toLocaleString()}
                    </p>
                    <p className="text-[11px] text-ink-soft tabular-nums">
                      Buhu {batchPlan.bags25kg} (25kg) · magani/ɗumi
                    </p>
                  </div>
                  <div className="rounded-lg bg-surface border border-border-subtle p-3">
                    <p className="text-[11px] text-ink-soft">Ribar da ake sa ran (95% raye)</p>
                    <p
                      className={`mt-1 font-mono text-base font-semibold tabular-nums ${
                        batchPlan.netProfit >= 0 ? 'text-[#1B5E3C] dark:text-[#86EFAC]' : 'text-[#991B1B] dark:text-[#FCA5A5]'
                      }`}
                    >
                      ₦{batchPlan.netProfit.toLocaleString()}
                    </p>
                    <p className="text-[11px] text-ink-soft tabular-nums">
                      Ciniki: ₦{batchPlan.grossRevenue.toLocaleString()} ({batchPlan.estSurvivors} kaji)
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 3 Seasonal Guides */}
          <section>
            <h2 className="font-display text-2xl font-semibold text-ink">
              Yanayin shekara guda da lokacin zuba kaji
            </h2>
            <div className="mt-5 grid gap-5 lg:grid-cols-3">
              {SEASON_GUIDES.map((season) => {
                const statusClass =
                  season.suitability === 'best'
                    ? 'text-[#1B5E3C] dark:text-[#86EFAC]'
                    : season.suitability === 'careful'
                      ? 'text-[#B45309] dark:text-[#FCD34D]'
                      : 'text-[#991B1B] dark:text-[#FCA5A5]';
                return (
                  <article
                    key={season.id}
                    className="flex flex-col rounded-xl border border-border-subtle bg-surface p-5"
                  >
                    <p className={`text-xs font-semibold ${statusClass}`}>
                      {season.suitabilityLabel}
                    </p>
                    <h3 className="mt-1.5 font-display text-xl font-semibold text-ink">
                      {season.seasonName}
                    </h3>
                    <p className="font-mono text-xs text-ink-soft">
                      {season.months} · {season.tempNote}
                    </p>

                    <h4 className="mt-4 text-xs font-semibold text-ink">
                      Haɗarin da ya fi yawa:
                    </h4>
                    <ul className="mt-1.5 space-y-1 text-xs text-ink-muted">
                      {season.commonRisks.map((r, i) => (
                        <li key={i}>· {r}</li>
                      ))}
                    </ul>

                    <h4 className="mt-4 text-xs font-semibold text-ink">
                      Yadda za ka kula:
                    </h4>
                    <ul className="mt-1.5 space-y-1 text-xs text-ink-muted">
                      {season.tips.map((t, i) => (
                        <li key={i}>· {t}</li>
                      ))}
                    </ul>

                    <p className="mt-auto border-t border-surface-muted pt-3 text-xs font-medium text-[#1B5E3C] dark:text-[#86EFAC]">
                      {season.bestAction}
                    </p>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Peak Market Table */}
          <section className="rounded-xl border border-border-subtle bg-surface overflow-hidden">
            <div className="border-b border-surface-muted px-6 py-4">
              <h3 className="font-display text-lg font-semibold text-ink">
                Mafi kyawun kasuwannin sayar da kaji
              </h3>
            </div>
            <div className="divide-y divide-surface-muted">
              {MARKET_EVENTS.map((ev) => (
                <div key={ev.event} className="flex flex-col gap-1 px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                  <p className="text-sm font-semibold text-ink shrink-0">
                    {ev.event}
                  </p>
                  <p className="text-sm text-ink-muted sm:text-right">{ev.note}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Tab 4: Pro Secrets & Interactive Brooding Ring Visualizer */}
      {activeTab === 'secrets' && (
        <div className="mt-8 space-y-10">
          {/* Interactive Chick Behavior Ring */}
          <section className="grid gap-8 rounded-xl border border-border-subtle bg-surface p-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="flex items-center gap-2 text-xs font-medium text-[#1B5E3C] dark:text-[#86EFAC]">
                <Thermometer className="h-4 w-4" aria-hidden="true" />
                <span>Gwajin Zafin Ɗaki Ba Tare Da Thermometer Ba</span>
              </div>
              <h2 className="mt-2 font-display text-2xl font-semibold text-ink">
                Karanta halin ƙananan kaji
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                Latsa yanayin da kaji suka nuna don ganin yadda kake iya sanin
                ko ɗakin ɗumi ya yi zafi, sanyi ko iska.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-2">
                {([
                  { id: 'ideal', label: 'Daidai (Ideal)' },
                  { id: 'cold', label: 'Sanyi Ya Yi Yawa' },
                  { id: 'hot', label: 'Zafi Ya Yi Yawa' },
                  { id: 'draft', label: 'Iska Daga Gefe' },
                ] as const).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setHeatState(opt.id)}
                    className={`min-h-[42px] rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                      heatState === opt.id
                        ? 'border-[#1B5E3C] bg-[#1B5E3C] text-white'
                        : 'border-border-subtle bg-canvas text-ink hover:border-[#1B5E3C]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="mt-5 rounded-lg border border-border-subtle bg-canvas p-4">
                <p className="text-xs font-semibold text-[#1B5E3C] dark:text-[#86EFAC]">
                  {heatMeta[heatState].status}
                </p>
                <p className="mt-1 text-sm font-semibold text-ink">
                  {heatMeta[heatState].title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  {heatMeta[heatState].desc}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-center lg:col-span-7">
              <div className="w-full max-w-[300px] rounded-xl bg-canvas p-4 border border-surface-muted">
                <svg viewBox="0 0 200 200" className="w-full" role="img" aria-label="Zanen yadda ƙananan kaji ke bazuwa a ɗakin ɗumi">
                  {/* Brooding guard circle */}
                  <circle cx="100" cy="100" r="82" fill="#FFFFFF" stroke="#94A39B" strokeWidth="2.5" strokeDasharray="5 3" />
                  {/* Heat bulb glow */}
                  <circle cx="100" cy="100" r="22" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1.5" />
                  <text x="100" y="103" textAnchor="middle" fontSize="8" fontWeight="600" fill="#92400E">
                    WUTA
                  </text>
                  {/* Draft wind arrow */}
                  {heatState === 'draft' && (
                    <g stroke="#0284C7" strokeWidth="2.5" fill="none">
                      <path d="M8 82 H48 M8 100 H52 M8 118 H48" strokeLinecap="round" />
                      <path d="M42 76 L50 82 L42 88 M46 94 L54 100 L46 106 M42 112 L50 118 L42 124" strokeLinejoin="round" />
                    </g>
                  )}
                  {/* Chicks */}
                  {chickDots.map(([cx, cy], i) => (
                    <circle
                      key={i}
                      cx={cx}
                      cy={cy}
                      r="5.2"
                      fill="#1B5E3C"
                      className="transition-all duration-300"
                    />
                  ))}
                </svg>
                <p className="mt-2 text-center text-xs text-ink-soft">
                  Kowane ɗigo yana wakiltar ƙaramin kaza a cikin da’irar brooding
                </p>
              </div>
            </div>
          </section>

          {/* 5 Pro Secrets */}
          <div className="divide-y divide-border-subtle rounded-xl border border-border-subtle bg-surface">
            {PRO_SECRETS.map((secret) => (
              <article key={secret.id} className="p-6">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-semibold text-[#1B5E3C] dark:text-[#86EFAC] tabular-nums">
                    {secret.number}.
                  </span>
                  <h3 className="font-display text-xl font-semibold text-ink">
                    {secret.title}
                  </h3>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted sm:pl-9">
                  {secret.summary}
                </p>
                <ul className="mt-3 space-y-1.5 text-sm text-ink sm:pl-9">
                  {secret.steps.map((step, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
                      <span className="leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs font-semibold text-[#1B5E3C] dark:text-[#86EFAC] sm:pl-9">
                  Babban darasi: {secret.keyTakeaway}
                </p>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
