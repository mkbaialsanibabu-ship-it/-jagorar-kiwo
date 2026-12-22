import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ShieldAlert,
  Stethoscope,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { SEVERITY_META } from '../data/diseases';
import type { RuminantBodyPart } from '../types';

interface RuminantHubProps {
  onBack: () => void;
  onOpenMedicines: () => void;
}

const RUMINANT_PARTS: RuminantBodyPart[] = [
  {
    id: 'mouth',
    name: 'Baki, Harshe da Lebe',
    areaLabel: 'Fuska',
    cx: 194,
    cy: 64,
    healthySign: 'Baki a bushe ba zubar yawu ba, harshe ja mai santsi ba rauni.',
    warningSigns: [
      {
        sign: 'Zubar yawu mai yawa da ƙuraje a harshe',
        possibleCause: 'Ciwon Boro (FMD) ko Murin Akuya (PPR).',
        urgency: 'emergency',
        action: 'Keɓe dabbar nan take! Wanke baki da ruwan gishiri mai laushi, ba da ciyawa mai taushi.',
      },
      {
        sign: 'Rauni ko tsagewar lebe',
        possibleCause: 'PPR (Kata) ko Orf (ƙurajen baki).',
        urgency: 'urgent',
        action: 'Tsaftace da ruwan ɗumi da iodine mai laushi, ware masu cutar daga masu lafiya.',
      },
    ],
  },
  {
    id: 'eyes-nose',
    name: 'Idanu da Hanci',
    areaLabel: 'Kai',
    cx: 180,
    cy: 50,
    healthySign: 'Cikin fatar ido ja mai haske (pink); hanci mai sanyi ba majina mai kauri.',
    warningSigns: [
      {
        sign: 'Cikin ido fari ƙal (Pale eyelids)',
        possibleCause: 'Ƙarancin jini saboda tsutsotsin ciki (Haemonchus) ko ciwon Sammore (Trypanosomiasis).',
        urgency: 'urgent',
        action: 'Yi maganin tsutsa (Albendazole / Levamisole) daidai da nauyi kuma a ba da abinci mai ƙarfi.',
      },
      {
        sign: 'Zubar ruwa mai kauri daga hanci da ido',
        possibleCause: 'PPR (Muri), ciwon huhu (CBPP) ko sanyi.',
        urgency: 'emergency',
        action: 'Ware dabbar, goge hanci da tsumma mai ɗumi, ba da Oxytetracycline LA da electrolytes.',
      },
    ],
  },
  {
    id: 'jaw',
    name: 'Gindin Muƙamuƙi (Bottle Jaw)',
    areaLabel: 'Ƙarƙashin wuya',
    cx: 162,
    cy: 78,
    healthySign: 'Fata ta haɗu da ƙashi ba kumburi mai ruwa ba.',
    warningSigns: [
      {
        sign: 'Kumburi mai laushi kamar jakar ruwa',
        possibleCause: 'Tsutsotsin ciki da hanta (Liver fluke / Worms) masu tsanani.',
        urgency: 'urgent',
        action: 'Auna nauyin dabbar, ba da Albendazole ko Levamisole (kada a ba mai ciki Albendazole a watannin farko).',
      },
    ],
  },
  {
    id: 'rumen',
    name: 'Gefen Hagu na Ciki (Rumen)',
    areaLabel: 'Ciki',
    cx: 108,
    cy: 94,
    healthySign: 'Ciki mai cika kaɗan bayan kiwo; dabba tana tauna tuma (chewing cud).',
    warningSigns: [
      {
        sign: 'Kumburi mai tauri kamar ganga a gefen hagu',
        possibleCause: 'Kumburin ciki (Bloat) saboda ɗanyen ciyawa mai raɓa ko canza abinci farat ɗaya.',
        urgency: 'emergency',
        action: 'Dakatar da abinci nan take! Tashi dabbar ta yi tafiya, ɗaga ƙafafun gaba sama, ba da man kuli/gyada (50ml akuya, 250ml saniya).',
      },
    ],
  },
  {
    id: 'udder',
    name: 'Mama (Udder)',
    areaLabel: 'Ƙarƙashin ciki',
    cx: 96,
    cy: 132,
    healthySign: 'Taushi mai daidaito, madara fari mai tsabta ba guda-guda ko jini ba.',
    warningSigns: [
      {
        sign: 'Kumburi, zafi, tauri ko madara mai jini',
        possibleCause: 'Ciwon Mama (Mastitis).',
        urgency: 'urgent',
        action: 'Wanke mama da ruwan ɗumi da sabulu, tatsa madarar mara kyau a zubar nesa, yi amfani da maganin mastitis.',
      },
    ],
  },
  {
    id: 'hooves',
    name: 'Ƙafafu da Kofato (Hooves)',
    areaLabel: 'Ƙasa',
    cx: 66,
    cy: 170,
    healthySign: 'Kofato busasshe mai daidaito, tafiya ba ɗingishi ko gwiwoyi ba.',
    warningSigns: [
      {
        sign: 'Ɗingishi, kumburi da wari tsakanin kofato',
        possibleCause: 'Ruɓewar ƙafafu (Foot Rot) ko Ciwon Boro (FMD).',
        urgency: 'manageable',
        action: 'Wanke ƙafa da ruwan ɗumi da sabulu, gyara farce, fesa Oxytetracycline Blue Spray, ajiye a busasshiyar ƙasa.',
      },
    ],
  },
  {
    id: 'coat',
    name: 'Gashi da Fata (Coat & Skin)',
    areaLabel: 'Baya',
    cx: 92,
    cy: 72,
    healthySign: 'Gashi mai sheƙi da santsi, babu ƙuraje ko kaska.',
    warningSigns: [
      {
        sign: 'Gashi mai tsauri da ramewa duk da cin abinci',
        possibleCause: 'Tsutsotsin ciki ko ciwon Sammore (Trypanosomiasis).',
        urgency: 'urgent',
        action: 'Yi maganin tsutsa da ƙarin dusa; duba ƙudaje masu cizo ko kaska a kunne da ciki.',
      },
      {
        sign: 'Kaska ko ƙaiƙayin fata da zubewar gashi',
        possibleCause: 'Kaska (ticks), kwarkwata ko mange mites.',
        urgency: 'manageable',
        action: 'Yi wankan maganin kaska (acaricide) ko allurar Ivermectin 1% SC daidai da nauyi.',
      },
    ],
  },
];

function formatDateFromOffset(iso: string, offsetDays: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + offsetDays);
  return date.toLocaleDateString('ha-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function getDefaultSallahDate(): string {
  const now = new Date();
  now.setDate(now.getDate() + 120);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function RuminantHub({ onBack, onOpenMedicines }: RuminantHubProps) {
  const [tab, setTab] = useState<'body' | 'ram-planner'>('body');
  const [selectedPartId, setSelectedPartId] = useState<string>('rumen');

  // Ram Fattening Planner state
  const [sellDate, setSellDate] = useState<string>(getDefaultSallahDate);
  const [ramCount, setRamCount] = useState<number>(10);
  const [days, setDays] = useState<number>(120);
  const [buyPrice, setBuyPrice] = useState<number>(95000);
  const [dailyFeedCost, setDailyFeedCost] = useState<number>(650);
  const [sellPrice, setSellPrice] = useState<number>(240000);

  const selectedPart =
    RUMINANT_PARTS.find((p) => p.id === selectedPartId) ?? RUMINANT_PARTS[0];

  const plan = useMemo(() => {
    const safeCount = Math.max(1, Math.min(2000, Number(ramCount) || 1));
    const safeDays = Math.max(30, Math.min(240, Number(days) || 120));
    const totalBuy = safeCount * Math.max(0, buyPrice);
    const totalFeed = safeCount * safeDays * Math.max(0, dailyFeedCost);
    const healthCost = safeCount * 4500; // PPR + dewormer + mineral lick
    const totalCost = totalBuy + totalFeed + healthCost;
    const totalRevenue = safeCount * Math.max(0, sellPrice);
    const netProfit = totalRevenue - totalCost;
    const concentrateKg = safeCount * safeDays * 1.1; // ~1.1kg concentrate/day
    const roughageKg = safeCount * safeDays * 1.7; // ~1.7kg harawa/day

    return {
      safeCount,
      safeDays,
      totalBuy,
      totalFeed,
      healthCost,
      totalCost,
      totalRevenue,
      netProfit,
      profitPerRam: netProfit / safeCount,
      concentrateKg,
      roughageKg,
      buyDateLabel: formatDateFromOffset(sellDate, -safeDays),
      dewormDateLabel: formatDateFromOffset(sellDate, -(safeDays - 3)),
      pprDateLabel: formatDateFromOffset(sellDate, -(safeDays - 14)),
      peakFeedDateLabel: formatDateFromOffset(sellDate, -45),
    };
  }, [sellDate, ramCount, days, buyPrice, dailyFeedCost, sellPrice]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-ink-muted hover:text-ink cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Komawa zuwa Dabbobi</span>
        </button>

        <button
          type="button"
          onClick={onOpenMedicines}
          className="inline-flex min-h-[40px] items-center rounded-lg border border-border-subtle bg-surface px-4 py-2 text-sm font-medium text-ink hover:bg-surface-muted cursor-pointer"
        >
          Magunguna & Adadin Sha
        </button>
      </div>

      <div className="border-b border-border-subtle pb-8">
        <p className="text-sm font-medium text-[#1B5E3C] dark:text-[#86EFAC]">
          Cibiyar Shanu, Akuya da Raguna
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Alamomin ciwo a jikin dabba & Tsarin kiwon ragon Sallah
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-muted">
          Duba alamomin cututtuka a jikin akuya, tunkiya, rago ko saniya, kuma
          ka tsara ranar fara turken ragunan Layya da ribar da ake sa ran samu.
        </p>

        <div className="mt-6 inline-flex items-center gap-1 rounded-lg bg-surface-muted p-1">
          <button
            type="button"
            onClick={() => setTab('body')}
            className={`inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
              tab === 'body'
                ? 'bg-surface text-ink shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Stethoscope className="h-4 w-4" aria-hidden="true" />
            <span>Alamomin Ciwo a Jiki</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('ram-planner')}
            className={`inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
              tab === 'ram-planner'
                ? 'bg-surface text-ink shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Calendar className="h-4 w-4" aria-hidden="true" />
            <span>Tsarin Ragon Sallah</span>
          </button>
        </div>
      </div>

      {tab === 'body' && (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="rounded-xl border border-border-subtle bg-surface p-6">
              <p className="text-xs font-medium text-ink-soft">
                Latsa lamba a jikin rago / akuya don ganin alamomin lafiya da ciwo
              </p>

              <div className="mt-4 flex items-center justify-center rounded-lg border border-surface-muted bg-canvas p-4">
                <svg
                  viewBox="0 0 230 195"
                  className="h-auto w-full max-w-[400px]"
                  role="img"
                  aria-label="Zanen jikin rago ko akuya mai wuraren binciken lafiya"
                >
                  <line x1="18" y1="180" x2="212" y2="180" stroke="#DCE4DD" strokeWidth="2" />
                  {/* Legs */}
                  <path d="M68 124 L64 176 M124 128 L128 176 M142 124 L148 176 M54 120 L52 174" stroke="#4A584F" strokeWidth="6" strokeLinecap="round" />
                  {/* Body silhouette */}
                  <path
                    d="M44 96 C44 68, 72 64, 118 68 C142 68, 152 48, 168 42 C186 38, 200 50, 198 64 C196 76, 178 80, 164 82 C156 104, 152 128, 128 132 C94 138, 60 132, 44 114 Z"
                    fill="#EFEAE1"
                    stroke="#3C4A40"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  {/* Curved horn */}
                  <path d="M168 44 C156 26, 134 32, 138 48" fill="none" stroke="#8C6D46" strokeWidth="4" strokeLinecap="round" />
                  {/* Ear */}
                  <ellipse cx="164" cy="52" rx="8" ry="4" transform="rotate(-24 164 52)" fill="#D9CFBF" stroke="#4A584F" strokeWidth="1.2" />
                  {/* Tail */}
                  <path d="M44 94 L28 112" stroke="#4A584F" strokeWidth="4" strokeLinecap="round" />

                  {RUMINANT_PARTS.map((part, idx) => {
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
                          r={isSelected ? 11.5 : 9}
                          fill={isSelected ? '#1B5E3C' : '#FFFFFF'}
                          stroke={isSelected ? '#132018' : '#1B5E3C'}
                          strokeWidth="2"
                        />
                        <text
                          x={part.cx}
                          y={part.cy + 3.5}
                          textAnchor="middle"
                          fontSize="9.5"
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

              <div className="mt-4 flex flex-wrap gap-1.5">
                {RUMINANT_PARTS.map((part, idx) => (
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

              <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#A7CBB6] bg-accent-soft/60 p-4 text-sm text-ink">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#1B5E3C] dark:text-[#86EFAC]">Alamar lafiya:</p>
                  <p className="mt-0.5">{selectedPart.healthySign}</p>
                </div>
              </div>

              <div className="mt-5 space-y-3">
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
                      <p className="mt-1.5 text-sm font-semibold text-ink">{w.sign}</p>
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

      {tab === 'ram-planner' && (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="grid gap-4 rounded-xl border border-border-subtle bg-surface p-6 sm:grid-cols-2 lg:col-span-6">
            <div>
              <label htmlFor="sallah-date" className="block text-xs font-medium text-ink">
                Ranar Babbar Sallah / Sayarwa
              </label>
              <input
                id="sallah-date"
                type="date"
                value={sellDate}
                onChange={(e) => setSellDate(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-border-subtle px-3 font-mono text-sm focus:border-[#1B5E3C] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="ram-days" className="block text-xs font-medium text-ink">
                Tsawon turke (Kwanaki)
              </label>
              <select
                id="ram-days"
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
                className="mt-1.5 h-11 w-full rounded-lg border border-border-subtle bg-surface px-3 text-sm focus:border-[#1B5E3C] focus:outline-none"
              >
                <option value={90}>Kwana 90 (Wata 3)</option>
                <option value={120}>Kwana 120 (Wata 4 — Mafi kyau)</option>
                <option value={150}>Kwana 150 (Wata 5)</option>
              </select>
            </div>
            <div>
              <label htmlFor="ram-count" className="block text-xs font-medium text-ink">
                Adadin raguna
              </label>
              <input
                id="ram-count"
                type="number"
                min={1}
                value={ramCount}
                onChange={(e) => setRamCount(Number(e.target.value))}
                className="mt-1.5 h-11 w-full rounded-lg border border-border-subtle px-3 font-mono text-sm tabular-nums focus:border-[#1B5E3C] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="ram-buy" className="block text-xs font-medium text-ink">
                Farashin sayen rago ɗaya (₦)
              </label>
              <input
                id="ram-buy"
                type="number"
                min={0}
                value={buyPrice}
                onChange={(e) => setBuyPrice(Number(e.target.value))}
                className="mt-1.5 h-11 w-full rounded-lg border border-border-subtle px-3 font-mono text-sm tabular-nums focus:border-[#1B5E3C] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="ram-feed" className="block text-xs font-medium text-ink">
                Kuɗin abincin rago / rana (₦)
              </label>
              <input
                id="ram-feed"
                type="number"
                min={0}
                value={dailyFeedCost}
                onChange={(e) => setDailyFeedCost(Number(e.target.value))}
                className="mt-1.5 h-11 w-full rounded-lg border border-border-subtle px-3 font-mono text-sm tabular-nums focus:border-[#1B5E3C] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="ram-sell" className="block text-xs font-medium text-ink">
                Farashin sayar da rago (₦)
              </label>
              <input
                id="ram-sell"
                type="number"
                min={0}
                value={sellPrice}
                onChange={(e) => setSellPrice(Number(e.target.value))}
                className="mt-1.5 h-11 w-full rounded-lg border border-border-subtle px-3 font-mono text-sm tabular-nums focus:border-[#1B5E3C] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-5 rounded-xl border border-border-subtle bg-surface p-6 lg:col-span-6">
            <h2 className="font-display text-xl font-semibold text-ink">
              Jadawalin Turke & Hasashen Riba
            </h2>

            <ol className="space-y-2 text-xs">
              <li className="flex justify-between border-b border-surface-muted pb-2">
                <span className="font-semibold text-[#1B5E3C] dark:text-[#86EFAC]">Ranar Sayen Raguna</span>
                <span className="font-mono font-semibold text-[#1B5E3C] dark:text-[#86EFAC] tabular-nums">{plan.buyDateLabel}</span>
              </li>
              <li className="flex justify-between border-b border-surface-muted pb-2">
                <span className="text-ink-muted">Maganin Tsutsotsi (Albendazole)</span>
                <span className="font-mono font-medium text-ink tabular-nums">{plan.dewormDateLabel}</span>
              </li>
              <li className="flex justify-between border-b border-surface-muted pb-2">
                <span className="text-ink-muted">Allurar PPR (Muri) & Wankan Kaska</span>
                <span className="font-mono font-medium text-ink tabular-nums">{plan.pprDateLabel}</span>
              </li>
              <li className="flex justify-between">
                <span className="text-ink-muted">Ƙara dusa mai ƙarfi (Finishing)</span>
                <span className="font-mono font-medium text-ink tabular-nums">{plan.peakFeedDateLabel}</span>
              </li>
            </ol>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="rounded-lg border border-surface-muted bg-canvas p-3.5">
                <p className="text-[11px] text-ink-soft">Jumlar kashewa</p>
                <p className="mt-1 font-mono text-lg font-semibold text-ink tabular-nums">
                  ₦{plan.totalCost.toLocaleString()}
                </p>
                <p className="text-[11px] text-ink-soft tabular-nums">
                  Dusa ~{Math.round(plan.concentrateKg)}kg · Harawa ~{Math.round(plan.roughageKg)}kg
                </p>
              </div>
              <div className="rounded-lg border border-surface-muted bg-canvas p-3.5">
                <p className="text-[11px] text-ink-soft">Ribar da ake sa ran</p>
                <p
                  className={`mt-1 font-mono text-lg font-semibold tabular-nums ${
                    plan.netProfit >= 0 ? 'text-[#1B5E3C] dark:text-[#86EFAC]' : 'text-[#991B1B] dark:text-[#FCA5A5]'
                  }`}
                >
                  ₦{plan.netProfit.toLocaleString()}
                </p>
                <p className="text-[11px] text-ink-soft tabular-nums">
                  ₦{Math.round(plan.profitPerRam).toLocaleString()} / rago guda
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
