import { Compass, Download, Image as ImageIcon, Loader2, Ruler } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { exportHouseBlueprintPdf, type ExportFormat } from '../lib/pdfExport';

type BirdType = 'broiler' | 'layer' | 'noiler';

function formatNaira(n: number): string {
  return `₦${Math.round(n).toLocaleString('en-NG')}`;
}

export function HouseBlueprintDesigner() {
  const [birdType, setBirdType] = useState<BirdType>('broiler');
  const [birdCount, setBirdCount] = useState<number>(200);
  const [hotClimate, setHotClimate] = useState<boolean>(true);
  const [includeBuildingCost, setIncludeBuildingCost] = useState<boolean>(true);
  const [exportingFormat, setExportingFormat] = useState<ExportFormat | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const plan = useMemo(() => {
    const count = Math.max(20, Math.min(10000, Number.isFinite(birdCount) ? birdCount : 200));

    // Stocking density birds per square meter
    const density =
      birdType === 'layer'
        ? hotClimate ? 5.5 : 6.5
        : birdType === 'noiler'
          ? hotClimate ? 7.5 : 9
          : hotClimate ? 8.5 : 10;

    const areaM2 = Math.ceil(count / density);

    // Practical poultry house aspect ratio: width 5m–9m max for cross-ventilation
    let widthM = Math.max(3, Math.min(9, Math.round(Math.sqrt(areaM2 / 1.8))));
    let lengthM = Math.max(widthM, Math.ceil(areaM2 / widthM));
    if (lengthM < 4) lengthM = 4;

    const actualAreaM2 = widthM * lengthM;
    const widthFt = Math.round(widthM * 3.28084);
    const lengthFt = Math.round(lengthM * 3.28084);

    // Equipment calculations
    const feeders = Math.max(2, Math.ceil(count / (birdType === 'layer' ? 35 : 40)));
    const drinkers = Math.max(2, Math.ceil(count / (hotClimate ? 40 : 50)));
    const chickTrays = Math.max(2, Math.ceil(count / 50));
    const heatBulbs200W = Math.max(1, Math.ceil(count / 100));
    const brooderRadiusM = Number(Math.sqrt(count / 40 / Math.PI).toFixed(1));
    const litterBags = Math.max(4, Math.ceil(actualAreaM2 * 0.6)); // rough wood shavings bags for ~8cm depth

    // Practical Nigerian startup budget estimates (₦)
    const feederCost = feeders * 6500;
    const drinkerCost = drinkers * 7000;
    const trayCost = chickTrays * 2800;
    const bulbCost = heatBulbs200W * 4500;
    const brooderGuardCost = Math.ceil(count / 250) * 18000;
    const litterCost = litterBags * 1800;
    const footbathAndDisinfectant = 22000;
    const equipmentTotal =
      feederCost + drinkerCost + trayCost + bulbCost + brooderGuardCost + litterCost + footbathAndDisinfectant;

    // Rough block + wire mesh + zinc roof construction estimate per m2
    const buildingCostPerM2 = hotClimate ? 48000 : 45000;
    const buildingCost = actualAreaM2 * buildingCostPerM2;
    const grandTotal = equipmentTotal + (includeBuildingCost ? buildingCost : 0);

    // Blueprint SVG equipment dot coordinates (inside interior rect x=110..630, y=75..275)
    const innerX = 115;
    const innerY = 82;
    const innerW = 505;
    const innerH = 186;

    const placedFeeders: { x: number; y: number }[] = [];
    const placedDrinkers: { x: number; y: number }[] = [];
    const maxDrawF = Math.min(feeders, 16);
    const maxDrawD = Math.min(drinkers, 16);

    const colsF = Math.max(2, Math.ceil(maxDrawF / 2));
    for (let i = 0; i < maxDrawF; i++) {
      const row = i % 2;
      const col = Math.floor(i / 2);
      const x = innerX + 36 + ((innerW - 72) * col) / Math.max(1, colsF - 1);
      const y = row === 0 ? innerY + 42 : innerY + innerH - 42;
      placedFeeders.push({ x, y });
    }

    const colsD = Math.max(2, Math.ceil(maxDrawD / 2));
    for (let i = 0; i < maxDrawD; i++) {
      const row = i % 2;
      const col = Math.floor(i / 2);
      const x = innerX + 60 + ((innerW - 120) * col) / Math.max(1, colsD - 1);
      const y = row === 0 ? innerY + 93 : innerY + 93 + (row === 1 ? 0 : 0);
      placedDrinkers.push({ x, y: i % 2 === 0 ? innerY + 72 : innerY + innerH - 72 });
    }

    const placedBulbs: { x: number; y: number }[] = [];
    const maxDrawB = Math.min(heatBulbs200W, 6);
    for (let i = 0; i < maxDrawB; i++) {
      const x = innerX + 95 + ((innerW - 190) * i) / Math.max(1, maxDrawB - 1);
      placedBulbs.push({ x: maxDrawB === 1 ? innerX + innerW / 2 : x, y: innerY + innerH / 2 });
    }

    return {
      count,
      density,
      widthM,
      lengthM,
      widthFt,
      lengthFt,
      actualAreaM2,
      feeders,
      drinkers,
      chickTrays,
      heatBulbs200W,
      brooderRadiusM,
      litterBags,
      equipmentTotal,
      buildingCost,
      grandTotal,
      feederCost,
      drinkerCost,
      trayCost,
      bulbCost,
      brooderGuardCost,
      litterCost,
      footbathAndDisinfectant,
      placedFeeders,
      placedDrinkers,
      placedBulbs,
    };
  }, [birdType, birdCount, hotClimate, includeBuildingCost]);

  const handleExport = async (format: ExportFormat) => {
    if (!svgRef.current || exportingFormat) return;
    setPdfError(null);
    setExportingFormat(format);
    try {
      const birdLabel =
        birdType === 'broiler' ? 'Broiler' : birdType === 'layer' ? 'Layer' : 'Noiler';
      await exportHouseBlueprintPdf(svgRef.current, plan, birdLabel, includeBuildingCost, format);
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

  return (
    <div className="space-y-6">
      {/* Controls Row */}
      <div className="no-print grid gap-4 rounded-xl border border-border-subtle bg-surface p-5 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="bp-type" className="block text-sm font-medium text-ink">
            Nau’in Kaji
          </label>
          <select
            id="bp-type"
            value={birdType}
            onChange={(e) => setBirdType(e.target.value as BirdType)}
            className="mt-1.5 h-11 w-full rounded-lg border border-border-subtle bg-surface px-3 text-sm text-ink focus:border-[#1B5E3C] focus:outline-none"
          >
            <option value="broiler">Broiler (Nama)</option>
            <option value="layer">Layer (Ƙwai — Deep Litter)</option>
            <option value="noiler">Noiler / Kajin Gida</option>
          </select>
        </div>

        <div>
          <label htmlFor="bp-count" className="block text-sm font-medium text-ink">
            Adadin Kaji
          </label>
          <input
            id="bp-count"
            type="number"
            min={20}
            max={10000}
            step={10}
            value={birdCount}
            onChange={(e) => setBirdCount(Number(e.target.value))}
            className="mt-1.5 h-11 w-full rounded-lg border border-border-subtle bg-surface px-3 font-mono text-sm text-ink tabular-nums focus:border-[#1B5E3C] focus:outline-none"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {[50, 100, 200, 500, 1000].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setBirdCount(preset)}
                className="rounded border border-border-subtle bg-canvas px-2 py-0.5 font-mono text-[11px] text-ink-muted tabular-nums hover:border-[#1B5E3C] cursor-pointer"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm font-medium text-ink">Yanayin Gari</p>
          <button
            type="button"
            onClick={() => setHotClimate((v) => !v)}
            className={`mt-1.5 flex h-11 w-full items-center justify-between rounded-lg border px-3 text-xs font-medium cursor-pointer ${
              hotClimate
                ? 'border-[#B45309] bg-[#FEF3C7] text-[#78350F] dark:bg-[#3D2E10] dark:text-[#FDE68A]'
                : 'border-border-subtle bg-canvas text-ink-muted'
            }`}
          >
            <span>{hotClimate ? 'Gari Mai Zafi (Arewa)' : 'Matsakaicin Zafi'}</span>
            <span className="font-mono">{plan.density}/m²</span>
          </button>
        </div>

        <div className="flex flex-col justify-between gap-2">
          <p className="text-sm font-medium text-ink">Sauke Zanen</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={Boolean(exportingFormat)}
              onClick={() => void handleExport('png')}
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg border border-[#1B5E3C] bg-surface px-2.5 text-xs font-semibold text-[#1B5E3C] hover:bg-accent-soft disabled:opacity-60 dark:text-[#86EFAC] cursor-pointer"
            >
              {exportingFormat === 'png' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{exportingFormat === 'png' ? '...' : 'Hoto'}</span>
            </button>
            <button
              type="button"
              disabled={Boolean(exportingFormat)}
              onClick={() => void handleExport('pdf')}
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg bg-[#1B5E3C] px-2.5 text-xs font-semibold text-white hover:bg-[#14472D] disabled:opacity-60 cursor-pointer"
            >
              {exportingFormat === 'pdf' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{exportingFormat === 'pdf' ? '...' : 'PDF'}</span>
            </button>
          </div>
        </div>
      </div>

      {pdfError && (
        <div
          role="alert"
          className="rounded-lg border border-[#FCA5A5] bg-danger-soft px-4 py-3 text-xs text-[#7F1D1D] dark:border-[#991B1B] dark:text-[#FCA5A5]"
        >
          {pdfError}
        </div>
      )}

      {/* Architectural SVG Floorplan Blueprint */}
      <div className="print-sheet rounded-xl border border-border-subtle bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-surface-muted pb-4">
          <div className="flex items-center gap-2.5">
            <Ruler className="h-5 w-5 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
            <div>
              <h2 className="font-display text-xl font-semibold text-ink">
                Zanen Gidan Kaji {plan.count} ({birdType === 'broiler' ? 'Broiler' : birdType === 'layer' ? 'Layer' : 'Noiler'})
              </h2>
              <p className="font-mono text-xs text-ink-soft tabular-nums">
                Girman gida: {plan.lengthM}m × {plan.widthM}m ({plan.lengthFt}ft × {plan.widthFt}ft) · Faɗi: {plan.actualAreaM2} m²
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#1B5E3C] dark:text-[#86EFAC]">
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>Fuskantar Gabas–Yamma (Don kare rana)</span>
          </div>
        </div>

        <svg
          ref={svgRef}
          viewBox="0 0 740 345"
          role="img"
          aria-label="Zanen gidan kaji daga sama tare da tsarin kwanon abinci, ruwa da fitila"
          className="mt-4 block h-auto w-full rounded-lg border border-border-subtle bg-[#F2F6F3] dark:bg-[#0E1712]"
        >
          {/* Compass indicator top-right */}
          <g transform="translate(690, 38)">
            <circle cx="0" cy="0" r="18" fill="none" stroke="#1B5E3C" strokeWidth="1.2" opacity="0.6" />
            <text x="0" y="-22" textAnchor="middle" fill="#1B5E3C" fontSize="9" fontWeight="600">Arewa</text>
            <text x="-28" y="3" textAnchor="end" fill="#637268" fontSize="8">Yamma</text>
            <text x="28" y="3" textAnchor="start" fill="#637268" fontSize="8">Gabas</text>
            <path d="M 0 -13 L 4 0 L 0 4 L -4 0 Z" fill="#1B5E3C" />
          </g>

          {/* Outer Length Dimension Line */}
          <g>
            <line x1="115" y1="54" x2="620" y2="54" stroke="#1B5E3C" strokeWidth="1.5" />
            <line x1="115" y1="46" x2="115" y2="62" stroke="#1B5E3C" strokeWidth="1.5" />
            <line x1="620" y1="46" x2="620" y2="62" stroke="#1B5E3C" strokeWidth="1.5" />
            <rect x="305" y="42" width="126" height="22" rx="4" fill="#1B5E3C" />
            <text x="368" y="57" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
              {plan.lengthM}m ({plan.lengthFt}ft)
            </text>
          </g>

          {/* Outer Width Dimension Line */}
          <g>
            <line x1="82" y1="82" x2="82" y2="268" stroke="#1B5E3C" strokeWidth="1.5" />
            <line x1="74" y1="82" x2="90" y2="82" stroke="#1B5E3C" strokeWidth="1.5" />
            <line x1="74" y1="268" x2="90" y2="268" stroke="#1B5E3C" strokeWidth="1.5" />
            <text
              x="66"
              y="175"
              textAnchor="middle"
              fill="#1B5E3C"
              fontSize="11"
              fontWeight="600"
              fontFamily="IBM Plex Mono, monospace"
              transform="rotate(-90 66 175)"
            >
              {plan.widthM}m ({plan.widthFt}ft)
            </text>
          </g>

          {/* Building Floor & Double Walls */}
          <rect x="115" y="82" width="505" height="186" fill="#FFFFFF" stroke="#132018" strokeWidth="4" />
          {/* Wire mesh open ventilation walls (North & South long sides) */}
          <line x1="128" y1="82" x2="607" y2="82" stroke="#38BDF8" strokeWidth="4" strokeDasharray="10 6" />
          <line x1="128" y1="268" x2="607" y2="268" stroke="#38BDF8" strokeWidth="4" strokeDasharray="10 6" />

          {/* Subtle center ridge line */}
          <line x1="115" y1="175" x2="620" y2="175" stroke="#CBD5D0" strokeWidth="1" strokeDasharray="6 6" />

          {/* Entrance Door & Footbath on West/Short wall */}
          <rect x="103" y="148" width="16" height="54" fill="#1B5E3C" rx="2" />
          <rect x="122" y="152" width="24" height="46" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.5" rx="3" />
          <text x="134" y="179" textAnchor="middle" fill="#0369A1" fontSize="7" fontWeight="600" transform="rotate(-90 134 179)">
            Footbath
          </text>

          {/* Feeders (Red Circles) */}
          {plan.placedFeeders.map((pt, i) => (
            <circle key={`f-${i}`} cx={pt.x} cy={pt.y} r="9" fill="#FEE2E2" stroke="#B91C1C" strokeWidth="2" />
          ))}

          {/* Drinkers (Blue Circles) */}
          {plan.placedDrinkers.map((pt, i) => (
            <circle key={`d-${i}`} cx={pt.x} cy={pt.y} r="7.5" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" />
          ))}

          {/* Heat Bulbs (Amber Sun Stars) */}
          {plan.placedBulbs.map((pt, i) => (
            <g key={`b-${i}`}>
              <circle cx={pt.x} cy={pt.y} r="18" fill="#FEF3C7" opacity="0.55" />
              <circle cx={pt.x} cy={pt.y} r="5.5" fill="#D97706" stroke="#FFFFFF" strokeWidth="1.5" />
            </g>
          ))}

          {/* Legend */}
          <g transform="translate(115, 298)" fontSize="11" fill="#4A584F" fontFamily="Plus Jakarta Sans, sans-serif">
            <circle cx="8" cy="0" r="6" fill="#FEE2E2" stroke="#B91C1C" strokeWidth="1.8" />
            <text x="20" y="4">Kwanon Abinci ({plan.feeders})</text>

            <circle cx="176" cy="0" r="5.5" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.8" />
            <text x="188" y="4">Kwanon Ruwa ({plan.drinkers})</text>

            <circle cx="332" cy="0" r="5.5" fill="#D97706" />
            <text x="344" y="4">Fitilar Zafi ({plan.heatBulbs200W})</text>

            <line x1="470" y1="0" x2="496" y2="0" stroke="#38BDF8" strokeWidth="3.5" strokeDasharray="6 4" />
            <text x="504" y="4">Ragar Iska</text>
          </g>
        </svg>

        {/* Equipment Checklist Strip */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: 'Kwanon Abinci', val: `${plan.feeders} guda` },
            { label: 'Kwanon Ruwa', val: `${plan.drinkers} guda` },
            { label: 'Tire na Ƙanana', val: `${plan.chickTrays} guda` },
            { label: 'Fitilar Zafi 200W', val: `${plan.heatBulbs200W} guda` },
            { label: 'Buhun Burji', val: `~${plan.litterBags} buhu` },
            { label: 'Zoben Brooder', val: `r = ${plan.brooderRadiusM}m` },
          ].map((item) => (
            <div key={item.label} className="rounded-lg bg-canvas p-3 border border-surface-muted">
              <p className="text-[11px] text-ink-soft">{item.label}</p>
              <p className="mt-0.5 font-mono text-sm font-semibold text-ink tabular-nums">
                {item.val}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Startup Budget Breakdown */}
      <div className="rounded-xl border border-border-subtle bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-surface-muted pb-4">
          <div>
            <h3 className="font-display text-xl font-semibold text-ink">
              Kiyasin Kasafin Kuɗin Farawa (₦)
            </h3>
            <p className="text-xs text-ink-soft">
              Farashin kasuwa na yau — za su iya bambanta kaɗan tsakanin garuruwa.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-sm text-ink cursor-pointer">
            <input
              type="checkbox"
              checked={includeBuildingCost}
              onChange={(e) => setIncludeBuildingCost(e.target.checked)}
              className="h-4 w-4 accent-[#1B5E3C]"
            />
            <span>Haɗa da kuɗin ginin ɗaki</span>
          </label>
        </div>

        <div className="mt-5 grid gap-6 lg:grid-cols-12">
          <div className="divide-y divide-surface-muted text-sm lg:col-span-7">
            {[
              { name: `Kwanon abinci (${plan.feeders} × ₦6,500)`, cost: plan.feederCost },
              { name: `Kwanon ruwa (${plan.drinkers} × ₦7,000)`, cost: plan.drinkerCost },
              { name: `Tire na ƙananan kaji (${plan.chickTrays} × ₦2,800)`, cost: plan.trayCost },
              { name: `Fitilar zafi / brooder (${plan.heatBulbs200W}) + zobe`, cost: plan.bulbCost + plan.brooderGuardCost },
              { name: `Burjin ƙasa (${plan.litterBags} buhu) + Footbath & disinfectant`, cost: plan.litterCost + plan.footbathAndDisinfectant },
              ...(includeBuildingCost
                ? [{ name: `Kiyasin ginin ɗaki (${plan.actualAreaM2} m²: bulo, raga, zinc)`, cost: plan.buildingCost }]
                : []),
            ].map((row) => (
              <div key={row.name} className="flex items-center justify-between gap-4 py-2.5">
                <span className="text-ink-muted">{row.name}</span>
                <span className="font-mono font-medium text-ink tabular-nums">
                  {formatNaira(row.cost)}
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-col justify-center rounded-xl bg-accent-soft p-6 lg:col-span-5">
            <p className="text-xs font-medium text-[#1B5E3C] dark:text-[#86EFAC]">
              {includeBuildingCost ? 'Jimlar Gini + Kayan Aiki' : 'Jimlar Kayan Aiki Kaɗai'}
            </p>
            <p className="mt-1 font-mono text-3xl font-semibold text-ink tabular-nums">
              {formatNaira(plan.grandTotal)}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-ink-muted">
              Bai haɗa da kuɗin siyan ƙananan kaji, abinci, da allura ba —
              amfani da <strong className="text-ink">Girman Broiler</strong> a
              cikin Gidan Gwaji don lissafin abinci da riba!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
