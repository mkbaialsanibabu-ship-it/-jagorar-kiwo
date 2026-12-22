import {
  AlertTriangle,
  CheckCircle2,
  Droplets,
  Fan,
  Flame,
  ShieldAlert,
  Sparkles,
  Thermometer,
  Wind,
} from 'lucide-react';
import { useMemo, useState } from 'react';

const AGE_TARGETS = [
  { week: 1, label: 'Mako 1 (Kwanaki 1–7)', target: 32, minOk: 30, maxOk: 34 },
  { week: 2, label: 'Mako 2 (Kwanaki 8–14)', target: 29, minOk: 27, maxOk: 31 },
  { week: 3, label: 'Mako 3 (Kwanaki 15–21)', target: 26, minOk: 24, maxOk: 29 },
  { week: 4, label: 'Mako 4 (Kwanaki 22–28)', target: 24, minOk: 21, maxOk: 27 },
  { week: 5, label: 'Mako 5 (Kwanaki 29–35)', target: 22, minOk: 19, maxOk: 25 },
  { week: 6, label: 'Mako 6 (Kwanaki 36–42)', target: 21, minOk: 18, maxOk: 24 },
];

type FlockState = 'cold' | 'optimal' | 'warm' | 'danger-heat';

interface BirdPose {
  x: number;
  y: number;
  flip: boolean;
  scale: number;
}

const OPTIMAL_BIRDS: BirdPose[] = [
  { x: 145, y: 278, flip: false, scale: 1 },
  { x: 205, y: 282, flip: true, scale: 0.96 },
  { x: 265, y: 277, flip: false, scale: 1.02 },
  { x: 325, y: 283, flip: false, scale: 0.95 },
  { x: 382, y: 278, flip: true, scale: 1 },
  { x: 438, y: 282, flip: false, scale: 0.98 },
  { x: 495, y: 277, flip: true, scale: 1.01 },
  { x: 552, y: 282, flip: false, scale: 0.96 },
  { x: 610, y: 279, flip: true, scale: 1 },
  { x: 235, y: 264, flip: false, scale: 0.86 },
  { x: 410, y: 263, flip: true, scale: 0.86 },
  { x: 525, y: 265, flip: false, scale: 0.84 },
];

const COLD_BIRDS: BirdPose[] = [
  { x: 325, y: 280, flip: false, scale: 0.98 },
  { x: 345, y: 273, flip: true, scale: 0.9 },
  { x: 362, y: 282, flip: false, scale: 1.0 },
  { x: 378, y: 274, flip: false, scale: 0.88 },
  { x: 392, y: 281, flip: true, scale: 0.98 },
  { x: 408, y: 275, flip: false, scale: 0.92 },
  { x: 424, y: 283, flip: true, scale: 1.0 },
  { x: 438, y: 274, flip: true, scale: 0.89 },
  { x: 454, y: 281, flip: false, scale: 0.96 },
  { x: 356, y: 265, flip: false, scale: 0.82 },
  { x: 398, y: 264, flip: true, scale: 0.83 },
  { x: 430, y: 266, flip: false, scale: 0.82 },
];

const HEAT_BIRDS: BirdPose[] = [
  { x: 112, y: 282, flip: false, scale: 1.02 },
  { x: 158, y: 284, flip: true, scale: 0.96 },
  { x: 205, y: 281, flip: false, scale: 0.98 },
  { x: 256, y: 284, flip: true, scale: 0.94 },
  { x: 530, y: 283, flip: false, scale: 0.98 },
  { x: 575, y: 281, flip: true, scale: 1.01 },
  { x: 622, y: 284, flip: false, scale: 0.96 },
  { x: 660, y: 282, flip: true, scale: 0.99 },
  { x: 185, y: 266, flip: false, scale: 0.84 },
  { x: 238, y: 268, flip: true, scale: 0.85 },
  { x: 552, y: 266, flip: false, scale: 0.84 },
  { x: 604, y: 268, flip: true, scale: 0.85 },
];

export function FarmHouseSimulator() {
  const [outsideTemp, setOutsideTemp] = useState<number>(36);
  const [humidity, setHumidity] = useState<number>(52);
  const [curtainOpenPct, setCurtainOpenPct] = useState<number>(45);
  const [weekIdx, setWeekIdx] = useState<number>(3); // Week 4
  const [heaterOn, setHeaterOn] = useState<boolean>(false);
  const [fanOn, setFanOn] = useState<boolean>(false);
  const [misterOn, setMisterOn] = useState<boolean>(false);
  const [wetLitter, setWetLitter] = useState<boolean>(false);

  const age = AGE_TARGETS[weekIdx] ?? AGE_TARGETS[3];

  const sim = useMemo(() => {
    // Indoor temperature physics model (educational approximation)
    const ventFactor = curtainOpenPct / 100;
    const heaterBoost = heaterOn ? 6.5 - ventFactor * 3.0 : 0;
    const fanCool = fanOn ? 2.6 + ventFactor * 1.4 : 0;
    const misterCool = misterOn ? Math.max(0.8, 3.8 * (1 - humidity / 115)) : 0;
    const roofHeatGain = outsideTemp > 28 ? (outsideTemp - 28) * 0.25 * (1 - ventFactor * 0.7) : 0;
    const enclosedHeat = (1 - ventFactor) * (1.8 + weekIdx * 0.45);

    const indoorTempRaw = outsideTemp + roofHeatGain + enclosedHeat + heaterBoost - fanCool - misterCool;
    const indoorTemp = Math.max(12, Math.min(48, Number(indoorTempRaw.toFixed(1))));

    const indoorHumidityRaw =
      humidity +
      (misterOn ? 14 : 0) +
      (wetLitter ? 16 : 0) +
      (1 - ventFactor) * 14 -
      (fanOn ? 8 : 0);
    const indoorHumidity = Math.max(20, Math.min(98, Math.round(indoorHumidityRaw)));

    // Standard poultry Temperature-Humidity Index (THI)
    const thi = Number(
      (0.8 * indoorTemp + (indoorHumidity / 100) * (indoorTemp - 14.4) + 46.4).toFixed(1)
    );

    const tempDiff = indoorTemp - age.target;

    // Ammonia risk index
    const ammoniaScore =
      (wetLitter ? 45 : 10) +
      (1 - ventFactor) * 35 +
      (indoorHumidity > 70 ? 20 : 0) -
      (fanOn ? 22 : 0);
    const ammoniaLevel: 'low' | 'medium' | 'high' =
      ammoniaScore >= 52 ? 'high' : ammoniaScore >= 28 ? 'medium' : 'low';

    // Water multiplier
    const waterMult =
      indoorTemp <= 24 ? 1.0 : Number((1 + (indoorTemp - 24) * 0.065).toFixed(2));

    let state: FlockState = 'optimal';
    if (indoorTemp < age.minOk - 0.5) {
      state = 'cold';
    } else if (indoorTemp >= age.maxOk + 4.5 || (weekIdx >= 2 && thi >= 81)) {
      state = 'danger-heat';
    } else if (indoorTemp > age.maxOk || (weekIdx >= 2 && thi >= 76)) {
      state = 'warm';
    }

    // Dynamic Hausa recommendations
    const fixes: string[] = [];
    if (state === 'cold') {
      if (!heaterOn) fixes.push('Kunna fitilar zafi (brooding lamp / gawayi) don ɗaga zafin ɗaki.');
      if (curtainOpenPct > 25) fixes.push('Rage buɗewar labule zuwa 15–25% don tsayar da iskar sanyi.');
      if (fanOn) fixes.push('Kashe fanka — tana ƙara sanya wa ƙananan kaji rawar jiki.');
    }
    if (state === 'warm' || state === 'danger-heat') {
      if (curtainOpenPct < 90) fixes.push('Buɗe labulen gidan kaji gaba ɗaya (100%) don iska ta ratsa.');
      if (!fanOn) fixes.push('Kunna fanka don korar zafi daga kan kaji.');
      if (!misterOn && humidity < 78) fixes.push('Kunna feshi mai sanyi (misting) ko zuba Vitamin C + Electrolytes a ruwan sha.');
      if (heaterOn) fixes.push('Kashe fitilar zafi nan take!');
    }
    if (ammoniaLevel === 'high') {
      fixes.push('Iskar ammonia tana da yawa! Canza burjin ƙasa mai jika, ƙara ventilation don hana murar kaji (CRD).');
    } else if (ammoniaLevel === 'medium') {
      fixes.push('Juya ko ƙara busasshen burjin ƙasa (wood shavings) kuma ƙara buɗe labule.');
    }
    if (fixes.length === 0) {
      fixes.push('Gidan kaji yana cikin kyakkyawan yanayi! Kaji za su ci abinci da kyau, su yi girma cikin sauri.');
    }

    // Bird scale grows with age week 1 -> 6
    const ageScale = 0.62 + weekIdx * 0.09;

    // Atmosphere tints
    const skyFill =
      outsideTemp <= 22 ? '#DDEBF2' : outsideTemp >= 37 ? '#F8E7D2' : '#E3ECE6';
    const roomFill =
      state === 'danger-heat'
        ? '#FDE4CF'
        : state === 'warm'
          ? '#FEF1DF'
          : state === 'cold'
            ? '#E6EEF5'
            : '#F5FAF6';
    const litterFill = wetLitter ? '#785A3D' : '#C89F68';
    const litterEdge = wetLitter ? '#523B26' : '#A67C46';

    return {
      indoorTemp,
      indoorHumidity,
      thi,
      tempDiff,
      ammoniaLevel,
      waterMult,
      state,
      fixes,
      ageScale,
      skyFill,
      roomFill,
      litterFill,
      litterEdge,
    };
  }, [outsideTemp, humidity, curtainOpenPct, weekIdx, heaterOn, fanOn, misterOn, wetLitter, age]);

  const applySeason = (temp: number, rh: number) => {
    setOutsideTemp(temp);
    setHumidity(rh);
  };

  const handleAutoOptimize = () => {
    if (outsideTemp < age.target - 2) {
      setHeaterOn(true);
      setFanOn(false);
      setMisterOn(false);
      setCurtainOpenPct(age.week <= 2 ? 15 : 30);
    } else if (outsideTemp > age.maxOk) {
      setHeaterOn(false);
      setCurtainOpenPct(100);
      setFanOn(true);
      setMisterOn(humidity < 78);
    } else {
      setHeaterOn(false);
      setFanOn(false);
      setMisterOn(false);
      setCurtainOpenPct(65);
    }
    setWetLitter(false);
  };

  const activeBirds =
    sim.state === 'cold'
      ? COLD_BIRDS
      : sim.state === 'danger-heat' || sim.state === 'warm'
        ? HEAT_BIRDS
        : OPTIMAL_BIRDS;

  const statusMeta =
    sim.state === 'optimal'
      ? {
          label: 'Yanayi Mai Kyau (Optimal)',
          textClass: 'text-[#1B5E3C] dark:text-[#86EFAC]',
          boxClass: 'border-[#BBD5C5] dark:border-[#2C4C39] bg-accent-soft',
          icon: CheckCircle2,
        }
      : sim.state === 'cold'
        ? {
            label: 'Sanyi Ya Yi Yawa (Cold Stress)',
            textClass: 'text-[#1D4ED8]',
            boxClass: 'border-[#BFDBFE] bg-[#EFF6FF]',
            icon: AlertTriangle,
          }
        : sim.state === 'warm'
          ? {
              label: 'Gargadin Zafi (Heat Alert)',
              textClass: 'text-[#B45309] dark:text-[#FCD34D]',
              boxClass: 'border-[#FCD34D] dark:border-[#92400E] bg-warning-soft',
              icon: AlertTriangle,
            }
          : {
              label: 'Haɗarin Zafi Sosai (Danger)',
              textClass: 'text-[#991B1B] dark:text-[#FCA5A5]',
              boxClass: 'border-[#FCA5A5] dark:border-[#991B1B] bg-danger-soft',
              icon: ShieldAlert,
            };

  const StatusIcon = statusMeta.icon;
  const curtainHeight = Math.round(((100 - curtainOpenPct) / 100) * 102);

  return (
    <div className="space-y-6">
      {/* Header + Season Presets + Auto Optimize */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-ink-soft">Gwada yanayi:</span>
          <button
            type="button"
            onClick={() => applySeason(18, 30)}
            className="min-h-[36px] rounded-md border border-border-subtle bg-surface px-3 text-xs font-medium text-ink hover:border-[#1B5E3C] cursor-pointer"
          >
            Hunturu (18°C)
          </button>
          <button
            type="button"
            onClick={() => applySeason(29, 80)}
            className="min-h-[36px] rounded-md border border-border-subtle bg-surface px-3 text-xs font-medium text-ink hover:border-[#1B5E3C] cursor-pointer"
          >
            Damina (29°C · 80%)
          </button>
          <button
            type="button"
            onClick={() => applySeason(42, 42)}
            className="min-h-[36px] rounded-md border border-border-subtle bg-surface px-3 text-xs font-medium text-ink hover:border-[#1B5E3C] cursor-pointer"
          >
            Bazara (42°C)
          </button>
        </div>

        <button
          type="button"
          onClick={handleAutoOptimize}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#1B5E3C] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#14472D] cursor-pointer"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>Gyara Kai Tsaye</span>
        </button>
      </div>

      {/* Main Layout: Live Animated House + Controls */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Live SVG Cross-Section */}
        <div className="lg:col-span-8 space-y-4">
          <div className="overflow-hidden rounded-xl border border-border-subtle bg-surface">
            {/* Live status bar */}
            <div
              className={`flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3 ${statusMeta.boxClass}`}
            >
              <div className={`flex items-center gap-2 text-sm font-semibold ${statusMeta.textClass}`}>
                <StatusIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{statusMeta.label}</span>
              </div>
              <div className="flex items-center gap-3 font-mono text-xs text-ink tabular-nums">
                <span>Cikin gida: <strong>{sim.indoorTemp}°C</strong></span>
                <span aria-hidden="true">·</span>
                <span>Manufa: <strong>{age.target}°C</strong></span>
                <span aria-hidden="true">·</span>
                <span>THI: <strong>{sim.thi}</strong></span>
              </div>
            </div>

            <svg
              viewBox="0 0 760 360"
              role="img"
              aria-label="Kwaikwayon gidan kaji mai motsi da yanayin iska, zafi da kaji"
              className="block h-auto w-full"
            >
              <defs>
                <linearGradient id="heatLampGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.52" />
                  <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.02" />
                </linearGradient>
                <linearGradient id="roofMetal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4A5A50" />
                  <stop offset="100%" stopColor="#2F3D34" />
                </linearGradient>
                <linearGradient id="mistCone" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Outside Sky */}
              <rect x="0" y="0" width="760" height="360" fill={sim.skyFill} />

              {/* Ground outside */}
              <rect x="0" y="300" width="760" height="60" fill="#CFD8D0" />
              <line x1="0" y1="300" x2="760" y2="300" stroke="#9AA89D" strokeWidth="1.5" />

              {/* Outside Sun / Weather Cue */}
              <g transform="translate(690, 56)">
                <circle
                  cx="0"
                  cy="0"
                  r={outsideTemp >= 35 ? 24 : 18}
                  fill={outsideTemp >= 35 ? '#D97706' : outsideTemp <= 22 ? '#60A5FA' : '#EAB308'}
                  opacity={0.9}
                />
                <text
                  x="0"
                  y="42"
                  textAnchor="middle"
                  fill="#132018"
                  fontSize="12"
                  fontWeight="600"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {outsideTemp}°C
                </text>
              </g>

              {/* Poultry House Interior Wall */}
              <rect x="85" y="135" width="590" height="165" fill={sim.roomFill} stroke="#6E7F74" strokeWidth="2" />

              {/* Roof overhang + Ridge Vent */}
              <polygon points="50,145 380,48 710,145" fill="url(#roofMetal)" />
              <polygon points="335,62 380,40 425,62" fill="#3D4E43" />
              <rect x="348" y="61" width="64" height="12" fill={sim.skyFill} />
              {/* Ridge cap */}
              <polygon points="325,57 380,30 435,57 428,63 380,38 332,63" fill="#232E27" />

              {/* Ceiling truss lines */}
              <line x1="85" y1="145" x2="675" y2="145" stroke="#8C9C91" strokeWidth="3" />
              <line x1="230" y1="145" x2="380" y2="75" stroke="#8C9C91" strokeWidth="2" />
              <line x1="530" y1="145" x2="380" y2="75" stroke="#8C9C91" strokeWidth="2" />

              {/* Mister nozzles spray cones */}
              {misterOn && (
                <g>
                  <polygon points="180,148 135,255 225,255" fill="url(#mistCone)" />
                  <polygon points="580,148 535,255 625,255" fill="url(#mistCone)" />
                  <circle cx="180" cy="148" r="3" fill="#0284C7" />
                  <circle cx="580" cy="148" r="3" fill="#0284C7" />
                </g>
              )}

              {/* Brooder Heat Lamp */}
              <line x1="380" y1="145" x2="380" y2="178" stroke="#374151" strokeWidth="2.5" />
              <path d="M 358 192 L 402 192 L 392 176 L 368 176 Z" fill="#4B5563" />
              {heaterOn && (
                <g>
                  <polygon points="360,192 260,295 500,295 400,192" fill="url(#heatLampGlow)" />
                  <circle cx="380" cy="192" r="8" fill="#F59E0B" />
                </g>
              )}
              {!heaterOn && <circle cx="380" cy="192" r="6" fill="#D1D5DB" stroke="#6B7280" strokeWidth="1" />}

              {/* Left & Right Window Mesh */}
              <rect x="78" y="158" width="16" height="104" fill="#E5EFE9" stroke="#5A6C60" strokeWidth="1.5" />
              <rect x="666" y="158" width="16" height="104" fill="#E5EFE9" stroke="#5A6C60" strokeWidth="1.5" />

              {/* Left Adjustable Curtain */}
              <rect
                x="76"
                y={262 - curtainHeight}
                width="20"
                height={curtainHeight}
                fill="#1B5E3C"
                opacity="0.88"
                rx="2"
              />
              {/* Right Adjustable Curtain */}
              <rect
                x="664"
                y={262 - curtainHeight}
                width="20"
                height={curtainHeight}
                fill="#1B5E3C"
                opacity="0.88"
                rx="2"
              />

              {/* Brick dwarf walls at bottom corners */}
              <rect x="78" y="262" width="16" height="38" fill="#8D9E93" stroke="#5A6C60" strokeWidth="1.5" />
              <rect x="666" y="262" width="16" height="38" fill="#8D9E93" stroke="#5A6C60" strokeWidth="1.5" />

              {/* Wall Exhaust Fan (Right side inside) */}
              <g transform="translate(646, 178)">
                <rect x="-18" y="-18" width="36" height="36" rx="4" fill="#2D3A32" stroke="#1A241E" strokeWidth="1.5" />
                <circle cx="0" cy="0" r="14" fill="#132018" />
                <g className={fanOn ? 'jk-fan-blades' : undefined}>
                  <path d="M 0 0 Q 6 -12 2 -12 Q -3 -10 0 0 Z" fill={fanOn ? '#6EE7B7' : '#9CA3AF'} />
                  <path d="M 0 0 Q 12 6 12 2 Q 10 -3 0 0 Z" fill={fanOn ? '#6EE7B7' : '#9CA3AF'} />
                  <path d="M 0 0 Q -6 12 -2 12 Q 3 10 0 0 Z" fill={fanOn ? '#6EE7B7' : '#9CA3AF'} />
                  <path d="M 0 0 Q -12 -6 -12 -2 Q -10 3 0 0 Z" fill={fanOn ? '#6EE7B7' : '#9CA3AF'} />
                </g>
                <circle cx="0" cy="0" r="3" fill="#E5E7EB" />
              </g>

              {/* Animated Airflow Ribbons */}
              {(curtainOpenPct > 10 || fanOn) && (
                <g
                  fill="none"
                  stroke={outsideTemp >= 35 ? '#D97706' : '#0284C7'}
                  strokeWidth={fanOn ? 2.5 : 1.8}
                  strokeLinecap="round"
                  opacity={Math.min(0.9, 0.25 + curtainOpenPct / 130 + (fanOn ? 0.25 : 0))}
                >
                  <path
                    className={fanOn ? 'jk-airflow-fast' : 'jk-airflow-line'}
                    d="M 28 190 Q 180 175 310 198 T 620 182"
                  />
                  <path
                    className={fanOn ? 'jk-airflow-fast' : 'jk-airflow-line'}
                    d="M 38 225 Q 200 212 370 228 T 640 215"
                  />
                  <path
                    className={fanOn ? 'jk-airflow-fast' : 'jk-airflow-line'}
                    d="M 320 155 Q 350 112 380 56"
                  />
                </g>
              )}

              {/* Concrete Slab & Litter Floor */}
              <rect x="85" y="294" width="590" height="8" fill="#64746B" />
              <rect x="86" y="276" width="588" height="19" fill={sim.litterFill} />
              <line x1="86" y1="276" x2="674" y2="276" stroke={sim.litterEdge} strokeWidth="1.5" />

              {/* Rising Ammonia Vapor Wisps */}
              {sim.ammoniaLevel !== 'low' && (
                <g
                  fill="none"
                  stroke={sim.ammoniaLevel === 'high' ? '#92400E' : '#A16207'}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                >
                  <path className="jk-vapor-rise" d="M 160 272 Q 154 256 164 242" style={{ animationDelay: '0s' }} />
                  <path className="jk-vapor-rise" d="M 300 272 Q 308 254 298 238" style={{ animationDelay: '0.9s' }} />
                  <path className="jk-vapor-rise" d="M 465 272 Q 458 255 468 240" style={{ animationDelay: '1.7s' }} />
                  {sim.ammoniaLevel === 'high' && (
                    <>
                      <path className="jk-vapor-rise" d="M 225 272 Q 218 250 229 234" style={{ animationDelay: '0.4s' }} />
                      <path className="jk-vapor-rise" d="M 550 272 Q 558 252 548 236" style={{ animationDelay: '1.3s' }} />
                    </>
                  )}
                </g>
              )}

              {/* Hanging Feeders & Drinkers */}
              <g>
                {/* Feeder Left */}
                <line x1="210" y1="145" x2="210" y2="246" stroke="#6B7280" strokeWidth="1.5" />
                <path d="M 192 268 L 228 268 L 220 246 L 200 246 Z" fill="#B91C1C" />
                <rect x="187" y="268" width="46" height="8" rx="2" fill="#991B1B" />
                {/* Drinker Right */}
                <line x1="540" y1="145" x2="540" y2="248" stroke="#6B7280" strokeWidth="1.5" />
                <path d="M 526 268 L 554 268 L 548 248 L 532 248 Z" fill="#0284C7" />
                <rect x="521" y="268" width="38" height="7" rx="2" fill="#0369A1" />
                {/* Drinker Left */}
                <line x1="130" y1="145" x2="130" y2="248" stroke="#6B7280" strokeWidth="1.5" />
                <path d="M 116 268 L 144 268 L 138 248 L 122 248 Z" fill="#0284C7" />
                <rect x="111" y="268" width="38" height="7" rx="2" fill="#0369A1" />
              </g>

              {/* Live Animated Birds */}
              {activeBirds.map((bird, idx) => {
                const s = bird.scale * sim.ageScale;
                const isCold = sim.state === 'cold';
                const isHot = sim.state === 'danger-heat' || sim.state === 'warm';
                const birdClass = isCold ? 'jk-bird-shiver' : isHot ? 'jk-bird-pant' : '';
                const bodyColor = sim.ageScale < 0.78 ? '#FDE047' : '#FFFFFF';
                const strokeColor = sim.ageScale < 0.78 ? '#CA8A04' : '#6B7280';

                return (
                  <g
                    key={idx}
                    style={{
                      transform: `translate(${bird.x}px, ${bird.y}px)`,
                      transition: 'transform 650ms cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  >
                    <g
                      className={birdClass}
                      style={{
                        transform: `scale(${bird.flip ? -s : s}, ${s})`,
                      }}
                    >
                      {/* Legs */}
                      <line x1="-3" y1="8" x2="-3" y2="14" stroke="#D97706" strokeWidth="1.6" />
                      <line x1="3" y1="8" x2="3" y2="14" stroke="#D97706" strokeWidth="1.6" />
                      {/* Body */}
                      <ellipse cx="0" cy="0" rx="12" ry="9" fill={bodyColor} stroke={strokeColor} strokeWidth="1.2" />
                      {/* Raised wing when hot */}
                      {isHot && (
                        <ellipse cx="-2" cy="-3" rx="7" ry="4" fill={bodyColor} stroke={strokeColor} strokeWidth="1" transform="rotate(-18 -2 -3)" />
                      )}
                      {/* Head */}
                      <circle cx="10" cy="-6" r="5.5" fill={bodyColor} stroke={strokeColor} strokeWidth="1.2" />
                      {/* Comb (for older birds) */}
                      {sim.ageScale >= 0.8 && (
                        <path d="M 8 -11 Q 10 -15 12 -11" fill="#DC2626" />
                      )}
                      {/* Eye */}
                      <circle cx="11.8" cy="-7" r="1" fill="#132018" />
                      {/* Beak (open when panting!) */}
                      {isHot ? (
                        <path d="M 15 -7 L 20 -8 L 15 -5.5 L 20 -3.5 L 15 -4 Z" fill="#D97706" />
                      ) : (
                        <polygon points="15,-7 19,-5.5 15,-4" fill="#D97706" />
                      )}
                    </g>
                  </g>
                );
              })}

              {/* Floor caption labels */}
              <text x="20" y="330" fill="#4A584F" fontSize="11" fontFamily="Plus Jakarta Sans, sans-serif">
                Labule: {curtainOpenPct}% buɗe
              </text>
              <text x="380" y="330" textAnchor="middle" fill="#4A584F" fontSize="11" fontFamily="Plus Jakarta Sans, sans-serif">
                {sim.state === 'cold'
                  ? 'Kaji suna tattaruwa wuri guda don neman ɗumi'
                  : sim.state === 'danger-heat' || sim.state === 'warm'
                    ? 'Kaji suna buɗe baki (panting) da fukafuki don zafi!'
                    : 'Kaji sun bazu ko’ina cikin nutsuwa da lafiya'}
              </text>
              <text x="740" y="330" textAnchor="end" fill="#4A584F" fontSize="11" fontFamily="Plus Jakarta Sans, sans-serif">
                {wetLitter ? 'Burji: Jika!' : 'Burji: Bushe'}
              </text>
            </svg>
          </div>

          {/* 4 Live Readout Gauges */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-border-subtle bg-surface p-4">
              <p className="text-xs text-ink-soft">Zafin Cikin Gida</p>
              <p className={`mt-1 font-mono text-2xl font-semibold tabular-nums ${statusMeta.textClass}`}>
                {sim.indoorTemp}°C
              </p>
              <p className="mt-0.5 text-[11px] text-ink-soft tabular-nums">
                Manufa: {age.target}°C ({sim.tempDiff >= 0 ? '+' : ''}{sim.tempDiff.toFixed(1)})
              </p>
            </div>
            <div className="rounded-xl border border-border-subtle bg-surface p-4">
              <p className="text-xs text-ink-soft">Danshin Cikin Gida</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-ink tabular-nums">
                {sim.indoorHumidity}%
              </p>
              <p className="mt-0.5 text-[11px] text-ink-soft">
                {sim.indoorHumidity > 75 ? 'Ya yi yawa' : sim.indoorHumidity < 40 ? 'Bushe sosai' : 'Daidai'}
              </p>
            </div>
            <div className="rounded-xl border border-border-subtle bg-surface p-4">
              <p className="text-xs text-ink-soft">Haɗarin Ammonia</p>
              <p
                className={`mt-1 text-lg font-semibold ${
                  sim.ammoniaLevel === 'high'
                    ? 'text-[#991B1B] dark:text-[#FCA5A5]'
                    : sim.ammoniaLevel === 'medium'
                      ? 'text-[#B45309] dark:text-[#FCD34D]'
                      : 'text-[#1B5E3C] dark:text-[#86EFAC]'
                }`}
              >
                {sim.ammoniaLevel === 'high' ? 'Babba!' : sim.ammoniaLevel === 'medium' ? 'Matsakaici' : 'Ƙasa'}
              </p>
              <p className="mt-0.5 text-[11px] text-ink-soft">
                {sim.ammoniaLevel === 'high' ? 'Haɗarin mura (CRD)' : 'Iska tana kyau'}
              </p>
            </div>
            <div className="rounded-xl border border-border-subtle bg-surface p-4">
              <p className="text-xs text-ink-soft">Ruwan Sha da Ake Buƙata</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-ink tabular-nums">
                {sim.waterMult}x
              </p>
              <p className="mt-0.5 text-[11px] text-ink-soft">
                {sim.waterMult >= 1.5 ? 'Ƙara kwanon ruwa!' : 'Yawan yau da kullum'}
              </p>
            </div>
          </div>

          {/* Live Action Advice */}
          <div className="rounded-xl border border-border-subtle bg-surface p-5">
            <h3 className="font-display text-lg font-semibold text-ink">
              Shawarar gyara nan take
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
              {sim.fixes.map((fix, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="mt-0.5 font-mono text-xs font-semibold text-[#1B5E3C] dark:text-[#86EFAC] tabular-nums">
                    {i + 1}.
                  </span>
                  <span>{fix}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Control Panel */}
        <div className="lg:col-span-4">
          <div className="rounded-xl border border-border-subtle bg-surface p-5 space-y-5">
            <h3 className="font-display text-lg font-semibold text-ink">
              Sarrafa Yanayin Gida
            </h3>

            {/* Bird Age */}
            <div>
              <label htmlFor="sim-age" className="block text-sm font-medium text-ink">
                Shekarun Kaji
              </label>
              <select
                id="sim-age"
                value={weekIdx}
                onChange={(e) => setWeekIdx(Number(e.target.value))}
                className="mt-1.5 h-11 w-full rounded-lg border border-border-subtle bg-surface px-3 text-sm text-ink focus:border-[#1B5E3C] focus:outline-none"
              >
                {AGE_TARGETS.map((a, idx) => (
                  <option key={a.week} value={idx}>
                    {a.label} · Manufa {a.target}°C
                  </option>
                ))}
              </select>
            </div>

            {/* Outside Temperature */}
            <div>
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="sim-temp" className="inline-flex items-center gap-1.5 font-medium text-ink">
                  <Thermometer className="h-4 w-4 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
                  Zafin Waje
                </label>
                <span className="font-mono font-semibold text-ink tabular-nums">{outsideTemp}°C</span>
              </div>
              <input
                id="sim-temp"
                type="range"
                min={14}
                max={45}
                value={outsideTemp}
                onChange={(e) => setOutsideTemp(Number(e.target.value))}
                className="mt-2 w-full accent-[#1B5E3C] cursor-pointer"
              />
              <div className="mt-1 flex justify-between font-mono text-[11px] text-ink-soft tabular-nums">
                <span>14°C Sanyi</span>
                <span>30°C</span>
                <span>45°C Zafi</span>
              </div>
            </div>

            {/* Humidity */}
            <div>
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="sim-rh" className="inline-flex items-center gap-1.5 font-medium text-ink">
                  <Droplets className="h-4 w-4 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
                  Danshin Iska (Humidity)
                </label>
                <span className="font-mono font-semibold text-ink tabular-nums">{humidity}%</span>
              </div>
              <input
                id="sim-rh"
                type="range"
                min={20}
                max={92}
                value={humidity}
                onChange={(e) => setHumidity(Number(e.target.value))}
                className="mt-2 w-full accent-[#1B5E3C] cursor-pointer"
              />
            </div>

            {/* Curtains */}
            <div>
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="sim-curtain" className="inline-flex items-center gap-1.5 font-medium text-ink">
                  <Wind className="h-4 w-4 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
                  Buɗe Labule (Ventilation)
                </label>
                <span className="font-mono font-semibold text-ink tabular-nums">{curtainOpenPct}%</span>
              </div>
              <input
                id="sim-curtain"
                type="range"
                min={0}
                max={100}
                step={5}
                value={curtainOpenPct}
                onChange={(e) => setCurtainOpenPct(Number(e.target.value))}
                className="mt-2 w-full accent-[#1B5E3C] cursor-pointer"
              />
            </div>

            {/* Equipment Toggles */}
            <div className="border-t border-surface-muted pt-4 space-y-2.5">
              <p className="text-xs font-semibold text-ink-soft">Kayan Aikin Cikin Gida</p>
              <button
                type="button"
                onClick={() => setHeaterOn((v) => !v)}
                className={`flex min-h-[44px] w-full items-center justify-between rounded-lg border px-3.5 text-sm font-medium transition-colors cursor-pointer ${
                  heaterOn
                    ? 'border-[#B45309] bg-warning-soft text-[#78350F] dark:text-[#FDE68A]'
                    : 'border-border-subtle bg-canvas text-ink-muted'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Flame className="h-4 w-4" aria-hidden="true" />
                  Fitilar Zafi (Heater)
                </span>
                <span className="font-mono text-xs">{heaterOn ? 'A KUNNE' : 'A KASHE'}</span>
              </button>

              <button
                type="button"
                onClick={() => setFanOn((v) => !v)}
                className={`flex min-h-[44px] w-full items-center justify-between rounded-lg border px-3.5 text-sm font-medium transition-colors cursor-pointer ${
                  fanOn
                    ? 'border-[#1B5E3C] bg-accent-soft text-ink'
                    : 'border-border-subtle bg-canvas text-ink-muted'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Fan className="h-4 w-4" aria-hidden="true" />
                  Fanka (Exhaust Fan)
                </span>
                <span className="font-mono text-xs">{fanOn ? 'A KUNNE' : 'A KASHE'}</span>
              </button>

              <button
                type="button"
                onClick={() => setMisterOn((v) => !v)}
                className={`flex min-h-[44px] w-full items-center justify-between rounded-lg border px-3.5 text-sm font-medium transition-colors cursor-pointer ${
                  misterOn
                    ? 'border-[#0284C7] bg-[#E0F2FE] text-[#0C4A6E]'
                    : 'border-border-subtle bg-canvas text-ink-muted'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Droplets className="h-4 w-4" aria-hidden="true" />
                  Feshin Sanyi (Mister)
                </span>
                <span className="font-mono text-xs">{misterOn ? 'A KUNNE' : 'A KASHE'}</span>
              </button>

              <button
                type="button"
                onClick={() => setWetLitter((v) => !v)}
                className={`flex min-h-[44px] w-full items-center justify-between rounded-lg border px-3.5 text-sm font-medium transition-colors cursor-pointer ${
                  wetLitter
                    ? 'border-[#991B1B] bg-danger-soft text-[#7F1D1D] dark:text-[#FCA5A5]'
                    : 'border-border-subtle bg-canvas text-ink-muted'
                }`}
              >
                <span>Burjin Ƙasa Mai Jika</span>
                <span className="font-mono text-xs">{wetLitter ? 'JIKA' : 'BUSHE'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
