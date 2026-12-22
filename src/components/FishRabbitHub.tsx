import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Droplets,
  Fish,
  Rabbit,
  ShieldAlert,
} from 'lucide-react';
import { useMemo, useState } from 'react';

function addDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return dt.toLocaleDateString('ha-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function getTodayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function formatNaira(n: number): string {
  return `₦${Math.round(n).toLocaleString('en-NG')}`;
}

export function FishRabbitHub() {
  const [tab, setTab] = useState<'fish' | 'rabbit'>('fish');

  // Fish pond simulator state
  const [pondLengthFt, setPondLengthFt] = useState<number>(10);
  const [pondWidthFt, setPondWidthFt] = useState<number>(10);
  const [fishCount, setFishCount] = useState<number>(500);
  const [fishAvgG, setFishAvgG] = useState<number>(180);
  const [waterPH, setWaterPH] = useState<number>(7.2);
  const [waterTemp, setWaterTemp] = useState<number>(28);
  const [dissolvedO2, setDissolvedO2] = useState<number>(5.8);
  const [daysNoChange, setDaysNoChange] = useState<number>(3);
  const [sellPerKg, setSellPerKg] = useState<number>(2800);

  // Rabbit breeding calendar state
  const [matingDate, setMatingDate] = useState<string>(getTodayIso);
  const [doesCount, setDoesCount] = useState<number>(5);

  const pond = useMemo(() => {
    const safeL = Math.max(4, Math.min(100, Number.isFinite(pondLengthFt) ? pondLengthFt : 10));
    const safeW = Math.max(4, Math.min(100, Number.isFinite(pondWidthFt) ? pondWidthFt : 10));
    const areaM2 = safeL * 0.3048 * (safeW * 0.3048);
    const volumeL = Math.round(areaM2 * 1.0 * 1000); // ~1m depth
    const recommendedFish = Math.round(areaM2 * 55); // practical concrete/tarpaulin pond stocking

    // Water quality checks
    const phBad = waterPH < 6.4 || waterPH > 8.6;
    const tempBad = waterTemp < 23 || waterTemp > 33;
    const o2Low = dissolvedO2 < 3.5;
    const ammoniaHigh = daysNoChange >= 6 || fishCount > recommendedFish * 1.5;

    let status: 'optimal' | 'warning' | 'danger' = 'optimal';
    if (o2Low || phBad || waterTemp > 35 || daysNoChange >= 9) {
      status = 'danger';
    } else if (tempBad || ammoniaHigh || waterPH < 6.8 || waterPH > 8.2 || dissolvedO2 < 4.5) {
      status = 'warning';
    }

    // Pellet size & daily feed % by average body weight
    const pelletSize =
      fishAvgG < 20 ? '1.5–2 mm' : fishAvgG < 100 ? '2–3 mm' : fishAvgG < 300 ? '4–4.5 mm' : '6 mm';
    const feedPct =
      fishAvgG < 20 ? 0.08 : fishAvgG < 100 ? 0.05 : fishAvgG < 300 ? 0.032 : 0.022;
    const totalBiomassKg = (fishCount * fishAvgG) / 1000;
    const dailyFeedKg = Number((totalBiomassKg * feedPct).toFixed(2));
    const harvestWeightKg = (fishCount * 0.92) * 1.0; // 92% survival at 1kg avg
    const harvestRevenue = harvestWeightKg * sellPerKg;

    const tips: string[] = [];
    if (o2Low) tips.push('Iskar oxygen tayi ƙasa! Kifi za su riƙa hawa sama suna buɗe baki — canza 50% na ruwa ko kunna aerator nan take.');
    if (phBad) tips.push(`pH (${waterPH}) ya wuce iyaka (6.5–8.5)! Idan ya yi ƙasa (acid) a yi amfani da ɗan lemun ƙasa (lime), idan ya yi yawa a canza ruwa.`);
    if (ammoniaHigh) tips.push('Ruwa ya fara tsami da ammonia saboda datti — a canza 30–50% na ruwan tafkin tare da tsaftace abincin da ya rage.');
    if (tempBad) tips.push(`Zafin ruwa (${waterTemp}°C) baya cikin daidai (26–30°C) — a sanya inuwa ko a rage yawan abinci lokacin sanyi.`);
    if (tips.length === 0) tips.push('Ruwan tafkin yana cikin kyakkyawan yanayi! Kifi za su ci abinci da kyau su girma cikin wata 4–5.');

    // Water color visually reflects ammonia/health
    const waterColor =
      status === 'danger'
        ? '#6B724A'
        : daysNoChange >= 5
          ? '#4D8B74'
          : '#2B8FA3';

    return {
      areaM2: Number(areaM2.toFixed(1)),
      volumeL,
      recommendedFish,
      status,
      o2Low,
      pelletSize,
      totalBiomassKg: Number(totalBiomassKg.toFixed(1)),
      dailyFeedKg,
      harvestRevenue,
      tips,
      waterColor,
    };
  }, [pondLengthFt, pondWidthFt, fishCount, fishAvgG, waterPH, waterTemp, dissolvedO2, daysNoChange, sellPerKg]);

  const statusMeta =
    pond.status === 'optimal'
      ? { label: 'Ruwa Mai Kyau', cls: 'text-[#1B5E3C] dark:text-[#86EFAC]', bg: 'bg-accent-soft border-[#BBD5C5]', icon: CheckCircle2 }
      : pond.status === 'warning'
        ? { label: 'Gargadin Ruwa', cls: 'text-[#B45309] dark:text-[#FDE68A]', bg: 'bg-[#FEF3C7] border-[#FCD34D] dark:bg-[#3D2E10] dark:border-[#92400E]', icon: AlertTriangle }
        : { label: 'Haɗari Ga Kifi!', cls: 'text-[#991B1B] dark:text-[#FCA5A5]', bg: 'bg-[#FEE2E2] border-[#FCA5A5] dark:bg-[#3D1518] dark:border-[#991B1B]', icon: ShieldAlert };

  const StatusIcon = statusMeta.icon;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-border-subtle pb-8">
        <p className="text-sm font-medium text-[#1B5E3C] dark:text-[#86EFAC]">
          Cibiyar Kifi da Zomo
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Kwaikwayon tafkin kifi da kalandar haifuwar zomo
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-muted">
          Daidaita lafiyar ruwan kifi (pH, zafi, oxygen da girman abinci), ko
          tsara ranakun haifuwa da yaye ’ya’yan zomo cikin sauƙi.
        </p>

        <div className="mt-6 flex w-fit max-w-full items-center gap-1 overflow-x-auto rounded-lg bg-surface-muted p-1">
          <button
            type="button"
            onClick={() => setTab('fish')}
            className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
              tab === 'fish'
                ? 'bg-surface text-ink shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Fish className="h-4 w-4" aria-hidden="true" />
            <span>Tafkin Kifi (Catfish / Tilapia)</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('rabbit')}
            className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
              tab === 'rabbit'
                ? 'bg-surface text-ink shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Rabbit className="h-4 w-4" aria-hidden="true" />
            <span>Kalandar Haifuwar Zomo</span>
          </button>
        </div>
      </div>

      {tab === 'fish' && (
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          {/* Live Pond SVG Visual */}
          <div className="space-y-4 lg:col-span-7">
            <div className="overflow-hidden rounded-xl border border-border-subtle bg-surface">
              <div className={`flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3 ${statusMeta.bg}`}>
                <div className={`flex items-center gap-2 text-sm font-semibold ${statusMeta.cls}`}>
                  <StatusIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{statusMeta.label}</span>
                </div>
                <span className="font-mono text-xs text-ink tabular-nums">
                  pH {waterPH} · {waterTemp}°C · O₂ {dissolvedO2} mg/L
                </span>
              </div>

              <svg viewBox="0 0 640 280" className="block h-auto w-full" role="img" aria-label="Kwaikwayon tafkin kifi mai nuna lafiyar ruwa">
                {/* Sky */}
                <rect x="0" y="0" width="640" height="75" fill="#DCE9E5" />
                {/* Pond concrete walls */}
                <rect x="40" y="55" width="560" height="200" fill="#64746B" rx="4" />
                {/* Water body */}
                <rect x="56" y="75" width="528" height="164" fill={pond.waterColor} opacity="0.88" />
                {/* Water surface shimmer */}
                <path d="M 56 75 Q 150 67 260 75 T 470 75 T 584 75" fill="none" stroke="#E0F2FE" strokeWidth="3" opacity="0.7" />

                {/* Swimming Fish */}
                {[
                  { x: 140, y: pond.o2Low ? 92 : 135, flip: false },
                  { x: 240, y: pond.o2Low ? 96 : 168, flip: true },
                  { x: 340, y: pond.o2Low ? 90 : 122, flip: false },
                  { x: 430, y: pond.o2Low ? 98 : 185, flip: true },
                  { x: 510, y: pond.o2Low ? 92 : 148, flip: false },
                  { x: 295, y: pond.o2Low ? 105 : 204, flip: false },
                ].map((f, idx) => (
                  <g
                    key={idx}
                    style={{
                      transform: `translate(${f.x}px, ${f.y}px) scale(${f.flip ? -1 : 1}, 1)`,
                      transition: 'transform 600ms cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  >
                    <ellipse cx="0" cy="0" rx="22" ry="8" fill="#1F2937" opacity="0.9" />
                    <polygon points="-20,0 -34,-9 -34,9" fill="#1F2937" opacity="0.85" />
                    {/* Catfish barbels */}
                    <path d="M 20 1 L 28 7 M 20 -1 L 27 -5" stroke="#374151" strokeWidth="1.5" />
                    <circle cx="13" cy="-2" r="1.5" fill="#FDE047" />
                    {/* Gasping bubbles if low oxygen */}
                    {pond.o2Low && (
                      <circle cx="24" cy="-12" r="3" fill="none" stroke="#FFFFFF" strokeWidth="1.2" />
                    )}
                  </g>
                ))}

                {/* Pond caption */}
                <text x="320" y="268" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontFamily="Plus Jakarta Sans, sans-serif">
                  {pond.o2Low
                    ? 'Kifi suna hawa sama don neman iskar oxygen — a canza ruwa!'
                    : `Tafkin ${pondLengthFt}ft × ${pondWidthFt}ft (${pond.volumeL.toLocaleString()} Lita)`}
                </text>
              </svg>
            </div>

            {/* Key Fish Metrics */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-border-subtle bg-surface p-4">
                <p className="text-xs text-ink-soft">Adadin Kifi Mai Kyau</p>
                <p className="mt-1 font-mono text-xl font-semibold text-ink tabular-nums">
                  {pond.recommendedFish}
                </p>
                <p className="text-[11px] text-ink-soft tabular-nums">{pond.areaM2} m²</p>
              </div>
              <div className="rounded-xl border border-border-subtle bg-surface p-4">
                <p className="text-xs text-ink-soft">Girman Abinci</p>
                <p className="mt-1 font-mono text-xl font-semibold text-[#1B5E3C] dark:text-[#86EFAC]">
                  {pond.pelletSize}
                </p>
                <p className="text-[11px] text-ink-soft">Floating feed</p>
              </div>
              <div className="rounded-xl border border-border-subtle bg-surface p-4">
                <p className="text-xs text-ink-soft">Abinci / Rana</p>
                <p className="mt-1 font-mono text-xl font-semibold text-ink tabular-nums">
                  {pond.dailyFeedKg} kg
                </p>
                <p className="text-[11px] text-ink-soft tabular-nums">Nauyi: {pond.totalBiomassKg} kg</p>
              </div>
              <div className="rounded-xl border border-border-subtle bg-surface p-4">
                <p className="text-xs text-ink-soft">Kiyasin Siyarwa</p>
                <p className="mt-1 font-mono text-lg font-semibold text-ink tabular-nums">
                  {formatNaira(pond.harvestRevenue)}
                </p>
                <p className="text-[11px] text-ink-soft">A ~1kg/kifi</p>
              </div>
            </div>

            {/* Instant Tips */}
            <div className="rounded-xl border border-border-subtle bg-surface p-5">
              <h3 className="font-display text-lg font-semibold text-ink">
                Shawarar kula da ruwa nan take
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-ink-muted">
                {pond.tips.map((t, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <Droplets className="mt-0.5 h-4 w-4 shrink-0 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Pond Sliders */}
          <div className="rounded-xl border border-border-subtle bg-surface p-5 space-y-4 lg:col-span-5">
            <h3 className="font-display text-lg font-semibold text-ink">
              Daidaita Tafki da Ruwa
            </h3>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label htmlFor="p-len" className="block font-medium text-ink-muted">Tsawo (feet)</label>
                <input
                  id="p-len"
                  type="number"
                  min={4}
                  max={100}
                  value={pondLengthFt}
                  onChange={(e) => setPondLengthFt(Number(e.target.value))}
                  className="mt-1 h-10 w-full rounded-lg border border-border-subtle bg-surface px-3 font-mono text-ink tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="p-wid" className="block font-medium text-ink-muted">Faɗi (feet)</label>
                <input
                  id="p-wid"
                  type="number"
                  min={4}
                  max={100}
                  value={pondWidthFt}
                  onChange={(e) => setPondWidthFt(Number(e.target.value))}
                  className="mt-1 h-10 w-full rounded-lg border border-border-subtle bg-surface px-3 font-mono text-ink tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="p-cnt" className="block font-medium text-ink-muted">Adadin Kifi</label>
                <input
                  id="p-cnt"
                  type="number"
                  min={50}
                  max={20000}
                  value={fishCount}
                  onChange={(e) => setFishCount(Number(e.target.value))}
                  className="mt-1 h-10 w-full rounded-lg border border-border-subtle bg-surface px-3 font-mono text-ink tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="p-wt" className="block font-medium text-ink-muted">Nauyin Kifi (g)</label>
                <input
                  id="p-wt"
                  type="number"
                  min={5}
                  max={2000}
                  value={fishAvgG}
                  onChange={(e) => setFishAvgG(Number(e.target.value))}
                  className="mt-1 h-10 w-full rounded-lg border border-border-subtle bg-surface px-3 font-mono text-ink tabular-nums"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-ink">
                <span>pH na Ruwa</span>
                <span className="font-mono tabular-nums">{waterPH}</span>
              </div>
              <input
                type="range"
                min={5.5}
                max={9.5}
                step={0.1}
                value={waterPH}
                onChange={(e) => setWaterPH(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#1B5E3C] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-ink">
                <span>Zafin Ruwa (°C)</span>
                <span className="font-mono tabular-nums">{waterTemp}°C</span>
              </div>
              <input
                type="range"
                min={18}
                max={38}
                step={1}
                value={waterTemp}
                onChange={(e) => setWaterTemp(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#1B5E3C] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-ink">
                <span>Iskar Oxygen (mg/L)</span>
                <span className="font-mono tabular-nums">{dissolvedO2} mg/L</span>
              </div>
              <input
                type="range"
                min={1.0}
                max={9.0}
                step={0.2}
                value={dissolvedO2}
                onChange={(e) => setDissolvedO2(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#1B5E3C] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-ink">
                <span>Kwanaki Tun Canjin Ruwa</span>
                <span className="font-mono tabular-nums">{daysNoChange} kwana</span>
              </div>
              <input
                type="range"
                min={0}
                max={12}
                step={1}
                value={daysNoChange}
                onChange={(e) => setDaysNoChange(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#1B5E3C] cursor-pointer"
              />
            </div>

            <div className="border-t border-surface-muted pt-3">
              <label htmlFor="p-price" className="block text-xs font-medium text-ink-muted">
                Farashin Siyarwa / kg (₦)
              </label>
              <input
                id="p-price"
                type="number"
                min={1000}
                step={100}
                value={sellPerKg}
                onChange={(e) => setSellPerKg(Number(e.target.value))}
                className="mt-1 h-10 w-full rounded-lg border border-border-subtle bg-surface px-3 font-mono text-sm text-ink tabular-nums"
              />
            </div>
          </div>
        </div>
      )}

      {tab === 'rabbit' && (
        <div className="mt-8 space-y-6">
          <div className="grid gap-4 rounded-xl border border-border-subtle bg-surface p-6 sm:grid-cols-2 lg:max-w-2xl">
            <div>
              <label htmlFor="rab-date" className="block text-sm font-medium text-ink">
                Ranar Turawa (Mating Date)
              </label>
              <input
                id="rab-date"
                type="date"
                value={matingDate}
                onChange={(e) => setMatingDate(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-border-subtle bg-surface px-3 font-mono text-sm text-ink focus:border-[#1B5E3C] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="rab-does" className="block text-sm font-medium text-ink">
                Adadin Zomaye Mata (Does)
              </label>
              <input
                id="rab-does"
                type="number"
                min={1}
                max={200}
                value={doesCount}
                onChange={(e) => setDoesCount(Number(e.target.value))}
                className="mt-1.5 h-11 w-full rounded-lg border border-border-subtle bg-surface px-3 font-mono text-sm text-ink tabular-nums focus:border-[#1B5E3C] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[
              { day: 'Rana ta 14', date: addDaysIso(matingDate, 14), title: 'Gwajin Ciki (Palpation)', desc: 'A laluba cikin mace a hankali don tabbatar da ƙwayoyin ciki kamar gyaɗa.' },
              { day: 'Rana ta 27', date: addDaysIso(matingDate, 27), title: 'Saka Akwatin Haihuwa', desc: 'A zuba busasshen ciyawa (hay/shavings) mai tsafta a cikin akwatin haihuwa.' },
              { day: 'Rana ta 30–32', date: addDaysIso(matingDate, 31), title: 'Haihuwa (Kindling)', desc: `Zomaye ${doesCount} na iya haifar ’ya’ya ~${doesCount * 6} zuwa ${doesCount * 8} (lafiya).` },
              { day: 'Bayan Kwana 35–42', date: addDaysIso(matingDate, 69), title: 'Yaye ’Ya’ya (Weaning)', desc: 'A raba ’ya’yan da uwar zuwa keji na dabam masu tsafta.' },
              { day: 'Bayan Kwana 45–50', date: addDaysIso(matingDate, 78), title: 'Komawa Turawa', desc: 'Uwar zomo za ta huta, sannan a iya sake mayar da ita wajen namiji (buck).' },
              { day: 'Wata 3.5–4', date: addDaysIso(matingDate, 136), title: 'Lokacin Kasuwa', desc: '’Ya’yan zomo za su kai ~2.0–2.5 kg don yanka ko sayarwa.' },
            ].map((step) => (
              <div key={step.title} className="rounded-xl border border-border-subtle bg-surface p-5">
                <div className="flex items-center gap-2 text-xs font-medium text-[#1B5E3C] dark:text-[#86EFAC]">
                  <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{step.day}</span>
                </div>
                <p className="mt-2 font-mono text-lg font-semibold text-ink tabular-nums">
                  {step.date}
                </p>
                <h3 className="mt-1 font-display text-lg font-semibold text-ink">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-[#FCA5A5] bg-[#FEE2E2] p-4 text-sm text-[#7F1D1D] dark:border-[#991B1B] dark:bg-[#3D1518] dark:text-[#FCA5A5]">
            <strong>Muhimmin Gargaɗi Ga Zomo:</strong> Kada a ba zomo{' '}
            <strong>Amoxicillin ko Penicillin na baki (oral)</strong> domin yana
            kashe ƙwayoyin hanjinsa ya jawo gudawa mai kisa. Yi amfani da
            Enrofloxacin ko Sulphadimidine idan an samu cutar bacteria.
          </div>
        </div>
      )}
    </div>
  );
}
