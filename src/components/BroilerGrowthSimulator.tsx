import {
  Pause,
  Play,
  RotateCcw,
  Syringe,
  TrendingUp,
  Wheat,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { BROILER_CURVE_42 } from '../data/farmLab';

function formatNaira(amount: number): string {
  return `₦${Math.round(amount).toLocaleString('en-NG')}`;
}

export function BroilerGrowthSimulator() {
  const [day, setDay] = useState<number>(21);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [birdCount, setBirdCount] = useState<number>(100);
  const [chickPrice, setChickPrice] = useState<number>(1100);
  const [bag25Price, setBag25Price] = useState<number>(24500);
  const [sellPerKg, setSellPerKg] = useState<number>(3600);
  const [managementQuality, setManagementQuality] = useState<'high' | 'normal' | 'heat'>('normal');

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setDay((prev) => {
        if (prev >= 42) {
          setIsPlaying(false);
          return 42;
        }
        return prev + 1;
      });
    }, 280);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const qualityFactor =
    managementQuality === 'high' ? 1.04 : managementQuality === 'heat' ? 0.84 : 0.96;

  const currentSpec = BROILER_CURVE_42[day - 1] ?? BROILER_CURVE_42[0];

  const metrics = useMemo(() => {
    const safeBirds = Math.max(10, Math.min(20000, Number.isFinite(birdCount) ? birdCount : 100));
    const adjustedWeightG = Math.round(currentSpec.weightG * qualityFactor);
    const adjustedWeightKg = adjustedWeightG / 1000;
    const cumFeedKgPerBird = currentSpec.cumFeedG / 1000;
    const fcr = Number((cumFeedKgPerBird / Math.max(0.04, adjustedWeightKg)).toFixed(2));
    const totalBags25 = (cumFeedKgPerBird * safeBirds) / 25;
    const feedCostTotal = totalBags25 * bag25Price;
    const chicksCostTotal = safeBirds * chickPrice;
    const medOtherCost = safeBirds * 450; // estimated vaccines/vitamins/litter per bird
    const totalCost = chicksCostTotal + feedCostTotal + medOtherCost;
    const survivalRate = managementQuality === 'heat' ? 0.92 : managementQuality === 'high' ? 0.97 : 0.95;
    const aliveBirds = Math.round(safeBirds * survivalRate);
    const totalRevenue = aliveBirds * adjustedWeightKg * sellPerKg;
    const netProfit = totalRevenue - totalCost;

    // SVG polyline coords (viewBox 0 0 640 240)
    const xFor = (d: number) => 48 + ((d - 1) / 41) * 572;
    const yFor = (wG: number) => 206 - (wG / 2900) * 176;

    const targetPath = BROILER_CURVE_42.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xFor(p.day).toFixed(1)} ${yFor(p.weightG).toFixed(1)}`).join(' ');
    const actualPath = BROILER_CURVE_42.slice(0, day)
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xFor(p.day).toFixed(1)} ${yFor(p.weightG * qualityFactor).toFixed(1)}`)
      .join(' ');
    const dotX = xFor(day);
    const dotY = yFor(adjustedWeightG);

    // Find break-even day
    let breakEvenDay: number | null = null;
    for (const p of BROILER_CURVE_42) {
      const wKg = (p.weightG * qualityFactor) / 1000;
      const cost = safeBirds * chickPrice + ((p.cumFeedG / 1000) * safeBirds / 25) * bag25Price + safeBirds * 450;
      const rev = aliveBirds * wKg * sellPerKg;
      if (rev >= cost) {
        breakEvenDay = p.day;
        break;
      }
    }

    return {
      safeBirds,
      aliveBirds,
      adjustedWeightG,
      adjustedWeightKg,
      cumFeedKgPerBird,
      fcr,
      totalBags25,
      totalCost,
      totalRevenue,
      netProfit,
      targetPath,
      actualPath,
      dotX,
      dotY,
      xFor,
      yFor,
      breakEvenDay,
    };
  }, [day, currentSpec, qualityFactor, birdCount, chickPrice, bag25Price, sellPerKg, managementQuality]);

  // Dynamic bird size proportional to live weight (visual wow factor!)
  const birdVisualScale = 0.36 + (metrics.adjustedWeightKg / 2.75) * 0.88;

  const handleTogglePlay = () => {
    if (day >= 42 && !isPlaying) {
      setDay(1);
    }
    setIsPlaying((prev) => !prev);
  };

  return (
    <div className="space-y-6">
      {/* Top Playback & Day Scrubber */}
      <div className="rounded-xl border border-border-subtle bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#1B5E3C] px-4 py-2 text-sm font-medium text-white hover:bg-[#14472D] cursor-pointer"
            >
              {isPlaying ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
              <span>{isPlaying ? 'Tsaya' : day >= 42 ? 'Sake Kallo' : 'Fara Girma'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setDay(1);
              }}
              aria-label="Komawa rana ta 1"
              className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-border-subtle bg-canvas px-3 text-sm font-medium text-ink-muted hover:text-ink cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
            <div>
              <p className="font-mono text-2xl font-semibold text-ink tabular-nums">
                Rana ta {day} <span className="text-sm font-normal text-ink-soft">/ 42</span>
              </p>
              <p className="text-xs text-[#1B5E3C] dark:text-[#86EFAC] font-medium">
                Mataki: {currentSpec.phase} · Zafin gida: {currentSpec.targetTempC}°C
              </p>
            </div>
          </div>

          {/* Management scenario selector */}
          <div className="flex items-center gap-1 rounded-lg bg-surface-muted p-1">
            {[
              { id: 'high' as const, label: 'Kula Mai Kyau' },
              { id: 'normal' as const, label: 'Matsakaici' },
              { id: 'heat' as const, label: 'Zafi / Damuwa' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setManagementQuality(opt.id)}
                className={`min-h-[36px] whitespace-nowrap rounded-md px-3 text-xs font-medium transition-colors cursor-pointer ${
                  managementQuality === opt.id
                    ? 'bg-surface text-ink shadow-sm'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scrubber */}
        <div className="mt-5">
          <input
            type="range"
            min={1}
            max={42}
            value={day}
            aria-label="Zaɓi ranar kiwon broiler daga 1 zuwa 42"
            onChange={(e) => {
              setIsPlaying(false);
              setDay(Number(e.target.value));
            }}
            className="w-full accent-[#1B5E3C] cursor-pointer"
          />
          <div className="mt-1 flex justify-between font-mono text-[11px] text-ink-soft tabular-nums">
            <span>Rana 1</span>
            <span>Rana 7</span>
            <span>Rana 14</span>
            <span>Rana 21</span>
            <span>Rana 28</span>
            <span>Rana 35</span>
            <span>Rana 42</span>
          </div>
        </div>

        {/* Milestone banner for active day */}
        {currentSpec.milestone && (
          <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#BBD5C5] dark:border-[#2C4C39] bg-accent-soft p-3.5 text-sm text-ink">
            {currentSpec.milestoneType === 'vaccine' ? (
              <Syringe className="mt-0.5 h-4 w-4 shrink-0 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
            ) : currentSpec.milestoneType === 'feed' ? (
              <Wheat className="mt-0.5 h-4 w-4 shrink-0 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
            ) : (
              <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
            )}
            <span>
              <strong>Abun lura a yau:</strong> {currentSpec.milestone}
            </span>
          </div>
        )}
      </div>

      {/* Main Split: Live Growth Chart + Scaling Broiler Visual */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-border-subtle bg-surface p-5 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="font-display text-lg font-semibold text-ink">
              Taswirar Girman Nauyi (Kwana 1 zuwa 42)
            </h3>
            <div className="flex items-center gap-4 text-xs text-ink-soft">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-0.5 w-4 bg-[#94A39B]" aria-hidden="true" />
                <span>Ma’aunin Duniya</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-1 w-4 rounded bg-[#1B5E3C]" aria-hidden="true" />
                <span>Gonar Ka</span>
              </span>
            </div>
          </div>

          <svg viewBox="0 0 640 240" className="block h-auto w-full" role="img" aria-label="Jadawalin nauyin kazar broiler daga rana 1 zuwa 42">
            {/* Horizontal grid lines */}
            {[0, 500, 1000, 1500, 2000, 2500].map((g) => {
              const y = metrics.yFor(g);
              return (
                <g key={g}>
                  <line x1="48" y1={y} x2="620" y2={y} stroke="#E5ECE7" strokeWidth="1" />
                  <text
                    x="42"
                    y={y + 4}
                    textAnchor="end"
                    fill="#637268"
                    fontSize="10"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {(g / 1000).toFixed(1)}kg
                  </text>
                </g>
              );
            })}

            {/* Day axis labels */}
            {[1, 7, 14, 21, 28, 35, 42].map((d) => (
              <text
                key={d}
                x={metrics.xFor(d)}
                y="228"
                textAnchor="middle"
                fill="#637268"
                fontSize="10"
                fontFamily="IBM Plex Mono, monospace"
              >
                R{d}
              </text>
            ))}

            {/* Break-even vertical marker */}
            {metrics.breakEvenDay && (
              <g>
                <line
                  x1={metrics.xFor(metrics.breakEvenDay)}
                  y1="26"
                  x2={metrics.xFor(metrics.breakEvenDay)}
                  y2="206"
                  stroke="#B45309"
                  strokeDasharray="4 4"
                  strokeWidth="1.2"
                />
                <text
                  x={metrics.xFor(metrics.breakEvenDay)}
                  y="18"
                  textAnchor="middle"
                  fill="#B45309"
                  fontSize="10"
                  fontWeight="600"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                >
                  Fara Riba (R{metrics.breakEvenDay})
                </text>
              </g>
            )}

            {/* Target Benchmark Line */}
            <path d={metrics.targetPath} fill="none" stroke="#94A39B" strokeWidth="2" strokeDasharray="5 5" />

            {/* Live Progress Line */}
            <path d={metrics.actualPath} fill="none" stroke="#1B5E3C" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />

            {/* Active Marker */}
            <circle cx={metrics.dotX} cy={metrics.dotY} r="7" fill="#1B5E3C" stroke="#FFFFFF" strokeWidth="2.5" />
          </svg>
        </div>

        {/* Live Scaling Broiler Card */}
        <div className="flex flex-col items-center justify-between rounded-xl border border-border-subtle bg-surface p-5 lg:col-span-4">
          <div className="w-full text-left">
            <p className="text-xs text-ink-soft">Siffar Girman Kaza a Rana ta {day}</p>
            <p className="mt-1 font-mono text-3xl font-semibold text-[#1B5E3C] dark:text-[#86EFAC] tabular-nums">
              {metrics.adjustedWeightKg >= 1
                ? `${metrics.adjustedWeightKg.toFixed(2)} kg`
                : `${metrics.adjustedWeightG} g`}
            </p>
          </div>

          <div className="my-3 flex h-[155px] w-full items-end justify-center">
            <svg viewBox="0 0 180 150" className="h-full w-auto" aria-hidden="true">
              <ellipse cx="90" cy="134" rx={22 + birdVisualScale * 30} ry="6" fill="#E5ECE7" />
              <g
                style={{
                  transform: `translate(90px, 128px) scale(${birdVisualScale})`,
                  transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                {/* Legs */}
                <line x1="-10" y1="-22" x2="-12" y2="0" stroke="#D97706" strokeWidth="4" strokeLinecap="round" />
                <line x1="10" y1="-22" x2="12" y2="0" stroke="#D97706" strokeWidth="4" strokeLinecap="round" />
                <line x1="-12" y1="0" x2="-4" y2="0" stroke="#D97706" strokeWidth="3.5" strokeLinecap="round" />
                <line x1="12" y1="0" x2="20" y2="0" stroke="#D97706" strokeWidth="3.5" strokeLinecap="round" />
                {/* Body */}
                <ellipse
                  cx="0"
                  cy="-46"
                  rx="38"
                  ry="28"
                  fill={day <= 10 ? '#FDE047' : '#FFFFFF'}
                  stroke={day <= 10 ? '#CA8A04' : '#637268'}
                  strokeWidth="2.5"
                />
                {/* Wing */}
                <path
                  d="M -18 -50 Q 4 -62 12 -40 Q -6 -32 -18 -50 Z"
                  fill={day <= 10 ? '#FACC15' : '#F1F5F2'}
                  stroke={day <= 10 ? '#CA8A04' : '#94A39B'}
                  strokeWidth="1.5"
                />
                {/* Tail */}
                <path
                  d="M -34 -50 L -50 -64 L -40 -42 Z"
                  fill={day <= 10 ? '#FDE047' : '#FFFFFF'}
                  stroke={day <= 10 ? '#CA8A04' : '#637268'}
                  strokeWidth="2"
                />
                {/* Head */}
                <circle
                  cx="32"
                  cy="-66"
                  r="16"
                  fill={day <= 10 ? '#FDE047' : '#FFFFFF'}
                  stroke={day <= 10 ? '#CA8A04' : '#637268'}
                  strokeWidth="2.5"
                />
                {/* Comb & Wattle for older broilers */}
                {day >= 14 && (
                  <>
                    <path d="M 24 -81 Q 30 -92 36 -83 Q 41 -90 43 -78 Z" fill="#DC2626" />
                    <ellipse cx="42" cy="-54" rx="3.5" ry="5" fill="#DC2626" />
                  </>
                )}
                {/* Eye */}
                <circle cx="37" cy="-68" r="2.6" fill="#132018" />
                {/* Beak */}
                <polygon points="46,-68 58,-63 46,-59" fill="#D97706" />
              </g>
            </svg>
          </div>

          <div className="w-full border-t border-surface-muted pt-3 flex items-center justify-between text-xs text-ink-muted tabular-nums">
            <span>Abinci / yau: <strong>{currentSpec.dailyFeedG} g</strong></span>
            <span>FCR: <strong className="font-mono text-[#1B5E3C] dark:text-[#86EFAC]">{metrics.fcr}</strong></span>
          </div>
        </div>
      </div>

      {/* Bottom: Live Profit Strip + Editable Local Market Prices */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:col-span-8">
          <div className="rounded-xl border border-border-subtle bg-surface p-4">
            <p className="text-xs text-ink-soft">Buhunan 25kg (Zuwa R{day})</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-ink tabular-nums">
              {metrics.totalBags25.toFixed(1)}
            </p>
            <p className="mt-0.5 text-[11px] text-ink-soft tabular-nums">
              {metrics.cumFeedKgPerBird.toFixed(2)} kg / kaza
            </p>
          </div>

          <div className="rounded-xl border border-border-subtle bg-surface p-4">
            <p className="text-xs text-ink-soft">Jimlar Kashewa</p>
            <p className="mt-1 font-mono text-xl font-semibold text-ink tabular-nums">
              {formatNaira(metrics.totalCost)}
            </p>
            <p className="mt-0.5 text-[11px] text-ink-soft">
              Kaji + Abinci + Magani
            </p>
          </div>

          <div className="rounded-xl border border-border-subtle bg-surface p-4">
            <p className="text-xs text-ink-soft">Kudin Siyarwa (R{day})</p>
            <p className="mt-1 font-mono text-xl font-semibold text-ink tabular-nums">
              {formatNaira(metrics.totalRevenue)}
            </p>
            <p className="mt-0.5 text-[11px] text-ink-soft tabular-nums">
              Kaji masu rai: {metrics.aliveBirds}
            </p>
          </div>

          <div
            className={`rounded-xl border p-4 ${
              metrics.netProfit >= 0
                ? 'border-[#BBD5C5] dark:border-[#2C4C39] bg-accent-soft'
                : 'border-[#FCA5A5] dark:border-[#991B1B] bg-danger-soft'
            }`}
          >
            <p className="text-xs text-ink-muted">
              {metrics.netProfit >= 0 ? 'Riba a Yau' : 'Ba A Fara Riba Ba'}
            </p>
            <p
              className={`mt-1 font-mono text-xl font-semibold tabular-nums ${
                metrics.netProfit >= 0 ? 'text-[#1B5E3C] dark:text-[#86EFAC]' : 'text-[#991B1B] dark:text-[#FCA5A5]'
              }`}
            >
              {metrics.netProfit >= 0 ? '+' : ''}{formatNaira(metrics.netProfit)}
            </p>
            <p className="mt-0.5 text-[11px] text-ink-muted">
              {metrics.breakEvenDay ? `Fara riba: Rana ${metrics.breakEvenDay}` : 'Ƙara farashi'}
            </p>
          </div>
        </div>

        {/* Editable Market Inputs */}
        <div className="rounded-xl border border-border-subtle bg-surface p-4 lg:col-span-4 grid grid-cols-2 gap-3 text-xs">
          <div>
            <label htmlFor="sim-birds" className="block font-medium text-ink-muted">Adadin Kaji</label>
            <input
              id="sim-birds"
              type="number"
              min={10}
              max={20000}
              value={birdCount}
              onChange={(e) => setBirdCount(Number(e.target.value))}
              className="mt-1 h-9 w-full rounded-md border border-border-subtle px-2.5 font-mono text-ink tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="sim-chick-p" className="block font-medium text-ink-muted">Farashin Ɗan Kaza (₦)</label>
            <input
              id="sim-chick-p"
              type="number"
              min={200}
              step={50}
              value={chickPrice}
              onChange={(e) => setChickPrice(Number(e.target.value))}
              className="mt-1 h-9 w-full rounded-md border border-border-subtle px-2.5 font-mono text-ink tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="sim-bag-p" className="block font-medium text-ink-muted">Buhun Abinci 25kg (₦)</label>
            <input
              id="sim-bag-p"
              type="number"
              min={5000}
              step={500}
              value={bag25Price}
              onChange={(e) => setBag25Price(Number(e.target.value))}
              className="mt-1 h-9 w-full rounded-md border border-border-subtle px-2.5 font-mono text-ink tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="sim-sell-p" className="block font-medium text-ink-muted">Siyarwa / kg (₦)</label>
            <input
              id="sim-sell-p"
              type="number"
              min={1000}
              step={100}
              value={sellPerKg}
              onChange={(e) => setSellPerKg(Number(e.target.value))}
              className="mt-1 h-9 w-full rounded-md border border-border-subtle px-2.5 font-mono text-ink tabular-nums"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
