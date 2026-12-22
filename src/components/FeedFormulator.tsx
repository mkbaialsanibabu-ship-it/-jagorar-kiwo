import { RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';

interface Ingredient {
  id: string;
  name: string;
  crudeProteinPct: number;
  defaultPricePerKg: number;
  role: string;
}

interface Recipe {
  id: string;
  label: string;
  targetProtein: string;
  commercialBag25Price: number;
  items: { ingredientId: string; pct: number }[];
}

const INGREDIENTS: Ingredient[] = [
  { id: 'maize', name: 'Masara (Maize)', crudeProteinPct: 8.5, defaultPricePerKg: 750, role: 'Kuzari' },
  { id: 'soy', name: 'Waken Soya da aka Gasa (Soya Meal)', crudeProteinPct: 44, defaultPricePerKg: 1150, role: 'Gina jiki' },
  { id: 'gnc', name: 'Keken Gyaɗa (GNC)', crudeProteinPct: 42, defaultPricePerKg: 980, role: 'Gina jiki (arha)' },
  { id: 'wheat', name: 'Dusan Alkama (Wheat Offal)', crudeProteinPct: 15, defaultPricePerKg: 480, role: 'Zare da ciki' },
  { id: 'fishmeal', name: 'Garin Kifi (Fishmeal)', crudeProteinPct: 60, defaultPricePerKg: 2600, role: 'Gina jiki mai ƙarfi' },
  { id: 'bonemeal', name: 'Garin Ƙashi / Bawon Kawa (Calcium)', crudeProteinPct: 0, defaultPricePerKg: 350, role: 'Ƙashi & bawon ƙwai' },
  { id: 'salt', name: 'Gishiri (Salt)', crudeProteinPct: 0, defaultPricePerKg: 250, role: 'Ma’adinai' },
  { id: 'premix', name: 'Premix + Toxin Binder + Amino', crudeProteinPct: 0, defaultPricePerKg: 3800, role: 'Bitamin & kariya' },
];

const ING_MAP = new Map(INGREDIENTS.map((i) => [i.id, i]));

const RECIPES: Recipe[] = [
  {
    id: 'broiler-starter',
    label: 'Broiler Starter (Mako 1–3)',
    targetProtein: '21–23% CP',
    commercialBag25Price: 22500,
    items: [
      { ingredientId: 'maize', pct: 50 },
      { ingredientId: 'soy', pct: 26 },
      { ingredientId: 'gnc', pct: 10 },
      { ingredientId: 'wheat', pct: 5 },
      { ingredientId: 'fishmeal', pct: 4 },
      { ingredientId: 'bonemeal', pct: 3.5 },
      { ingredientId: 'salt', pct: 0.3 },
      { ingredientId: 'premix', pct: 1.2 },
    ],
  },
  {
    id: 'broiler-finisher',
    label: 'Broiler Finisher (Mako 4–8)',
    targetProtein: '18–20% CP',
    commercialBag25Price: 21000,
    items: [
      { ingredientId: 'maize', pct: 54 },
      { ingredientId: 'soy', pct: 16 },
      { ingredientId: 'gnc', pct: 14 },
      { ingredientId: 'wheat', pct: 10 },
      { ingredientId: 'fishmeal', pct: 1.5 },
      { ingredientId: 'bonemeal', pct: 3.2 },
      { ingredientId: 'salt', pct: 0.3 },
      { ingredientId: 'premix', pct: 1.0 },
    ],
  },
  {
    id: 'layer-mash',
    label: 'Layer Mash (Masu Ƙwai)',
    targetProtein: '16.5–17.5% CP',
    commercialBag25Price: 20000,
    items: [
      { ingredientId: 'maize', pct: 48 },
      { ingredientId: 'soy', pct: 14 },
      { ingredientId: 'gnc', pct: 10 },
      { ingredientId: 'wheat', pct: 17 },
      { ingredientId: 'bonemeal', pct: 9.5 },
      { ingredientId: 'salt', pct: 0.4 },
      { ingredientId: 'premix', pct: 1.1 },
    ],
  },
  {
    id: 'ram-cattle',
    label: 'Turken Rago da Shanu',
    targetProtein: '14–16% CP',
    commercialBag25Price: 17500,
    items: [
      { ingredientId: 'maize', pct: 25 },
      { ingredientId: 'gnc', pct: 22 },
      { ingredientId: 'wheat', pct: 48 },
      { ingredientId: 'bonemeal', pct: 3.5 },
      { ingredientId: 'salt', pct: 1.5 },
    ],
  },
  {
    id: 'catfish',
    label: 'Abincin Kifin Tarwaɗa (Catfish)',
    targetProtein: '36–40% CP',
    commercialBag25Price: 36000,
    items: [
      { ingredientId: 'maize', pct: 22 },
      { ingredientId: 'soy', pct: 30 },
      { ingredientId: 'gnc', pct: 12 },
      { ingredientId: 'wheat', pct: 10 },
      { ingredientId: 'fishmeal', pct: 24 },
      { ingredientId: 'bonemeal', pct: 0.8 },
      { ingredientId: 'salt', pct: 0.2 },
      { ingredientId: 'premix', pct: 1.0 },
    ],
  },
];

const DEFAULT_PRICES: Record<string, number> = Object.fromEntries(
  INGREDIENTS.map((i) => [i.id, i.defaultPricePerKg])
);

export function FeedFormulator() {
  const [recipeId, setRecipeId] = useState<string>('broiler-finisher');
  const [batchKg, setBatchKg] = useState<number>(100);
  const [prices, setPrices] = useState<Record<string, number>>(DEFAULT_PRICES);
  const [marketBagPrice, setMarketBagPrice] = useState<number>(21000);

  const recipe = RECIPES.find((r) => r.id === recipeId) ?? RECIPES[0];

  const handleRecipeChange = (id: string) => {
    setRecipeId(id);
    const next = RECIPES.find((r) => r.id === id);
    if (next) setMarketBagPrice(next.commercialBag25Price);
  };

  const calculation = useMemo(() => {
    const safeKg = Math.max(10, Math.min(10000, Number.isFinite(batchKg) ? batchKg : 100));
    let totalCost = 0;
    let totalProtein = 0;

    const lines = recipe.items.map((item) => {
      const ing = ING_MAP.get(item.ingredientId)!;
      const kg = (safeKg * item.pct) / 100;
      const unitPrice = Math.max(0, prices[ing.id] ?? ing.defaultPricePerKg);
      const lineCost = kg * unitPrice;
      totalCost += lineCost;
      totalProtein += (ing.crudeProteinPct * item.pct) / 100;

      return {
        ing,
        pct: item.pct,
        kg,
        unitPrice,
        lineCost,
      };
    });

    const costPerKg = totalCost / safeKg;
    const costPer25 = costPerKg * 25;
    const costPer50 = costPerKg * 50;
    const savingsPer25 = marketBagPrice - costPer25;

    return { safeKg, lines, totalCost, totalProtein, costPerKg, costPer25, costPer50, savingsPer25 };
  }, [recipe, batchKg, prices, marketBagPrice]);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-border-subtle bg-surface p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-surface-muted pb-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-ink">
              Kalkuletan Haɗin Abincin Gida (Feed Formulation)
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Saka farashin kayan haɗi na kasuwarka (₦ / kg) domin sanin adadin
              kg da za ka auna, yawan protein (CP%), da kuɗin da za ka tanada idan
              ka haɗa da kanka.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPrices(DEFAULT_PRICES)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-border-subtle px-3 text-xs font-medium text-ink-muted hover:text-ink cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sake Farashi</span>
          </button>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="form-recipe" className="block text-xs font-medium text-ink">
              Nau’in abinci
            </label>
            <select
              id="form-recipe"
              value={recipeId}
              onChange={(e) => handleRecipeChange(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-lg border border-border-subtle bg-surface px-3 text-sm focus:border-[#1B5E3C] focus:outline-none"
            >
              {RECIPES.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="form-kg" className="block text-xs font-medium text-ink">
              Yawan abincin da za a haɗa (kg)
            </label>
            <input
              id="form-kg"
              type="number"
              min={10}
              max={10000}
              value={batchKg}
              onChange={(e) => setBatchKg(Number(e.target.value))}
              className="mt-1.5 h-11 w-full rounded-lg border border-border-subtle px-3 font-mono text-sm tabular-nums focus:border-[#1B5E3C] focus:outline-none"
            />
            <div className="mt-1.5 flex flex-wrap gap-1">
              {[25, 50, 100, 250, 500, 1000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setBatchKg(preset)}
                  className="rounded border border-border-subtle bg-canvas px-2 py-0.5 font-mono text-[11px] text-ink-muted tabular-nums hover:border-[#1B5E3C] cursor-pointer"
                >
                  {preset}kg
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="form-market" className="block text-xs font-medium text-ink">
              Farashin buhun 25kg a kasuwa (₦)
            </label>
            <input
              id="form-market"
              type="number"
              min={0}
              value={marketBagPrice}
              onChange={(e) => setMarketBagPrice(Number(e.target.value))}
              className="mt-1.5 h-11 w-full rounded-lg border border-border-subtle px-3 font-mono text-sm tabular-nums focus:border-[#1B5E3C] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Live Output Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-border-subtle bg-surface p-4">
          <p className="text-xs text-ink-soft">Sinadarin Protein (Est.)</p>
          <p className="mt-1.5 font-mono text-xl font-semibold text-[#1B5E3C] dark:text-[#86EFAC] tabular-nums">
            {calculation.totalProtein.toFixed(1)}% CP
          </p>
          <p className="mt-0.5 text-[11px] text-ink-soft">Manufa: {recipe.targetProtein}</p>
        </div>
        <div className="rounded-xl border border-border-subtle bg-surface p-4">
          <p className="text-xs text-ink-soft">Kuɗin Buhun 25kg (Gida)</p>
          <p className="mt-1.5 font-mono text-xl font-semibold text-ink tabular-nums">
            ₦{Math.round(calculation.costPer25).toLocaleString()}
          </p>
          <p className="mt-0.5 text-[11px] text-ink-soft tabular-nums">
            Buhun 50kg: ₦{Math.round(calculation.costPer50).toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border border-border-subtle bg-surface p-4">
          <p className="text-xs text-ink-soft">Jumlar Kuɗin Haɗi ({calculation.safeKg}kg)</p>
          <p className="mt-1.5 font-mono text-xl font-semibold text-ink tabular-nums">
            ₦{Math.round(calculation.totalCost).toLocaleString()}
          </p>
          <p className="mt-0.5 text-[11px] text-ink-soft tabular-nums">
            ₦{Math.round(calculation.costPerKg).toLocaleString()} / kg
          </p>
        </div>
        <div className="rounded-xl border border-border-subtle bg-surface p-4">
          <p className="text-xs text-ink-soft">
            {calculation.savingsPer25 >= 0 ? 'Tattali / Buhun 25kg' : 'Ƙari akan Kasuwa'}
          </p>
          <p
            className={`mt-1.5 font-mono text-xl font-semibold tabular-nums ${
              calculation.savingsPer25 >= 0 ? 'text-[#1B5E3C] dark:text-[#86EFAC]' : 'text-[#991B1B] dark:text-[#FCA5A5]'
            }`}
          >
            {calculation.savingsPer25 >= 0 ? '+' : ''}₦
            {Math.round(calculation.savingsPer25).toLocaleString()}
          </p>
          <p className="mt-0.5 text-[11px] text-ink-soft">idan aka gwada da kasuwa</p>
        </div>
      </div>

      {/* Interactive Ingredient Table */}
      <div className="overflow-x-auto rounded-xl border border-border-subtle bg-surface">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-border-subtle bg-canvas text-xs font-semibold text-ink-muted">
            <tr>
              <th className="px-4 py-3">Sinadari</th>
              <th className="px-4 py-3 text-right">Rabo (%)</th>
              <th className="px-4 py-3 text-right">Nauyi (kg)</th>
              <th className="px-4 py-3 text-right">Farashi (₦/kg)</th>
              <th className="px-4 py-3 text-right">Jumla (₦)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-muted">
            {calculation.lines.map(({ ing, pct, kg, unitPrice, lineCost }) => (
              <tr key={ing.id}>
                <td className="px-4 py-3">
                  <p className="font-medium text-ink">{ing.name}</p>
                  <p className="text-xs text-ink-soft">
                    {ing.role} · {ing.crudeProteinPct}% CP
                  </p>
                </td>
                <td className="px-4 py-3 text-right font-mono text-ink-muted tabular-nums">
                  {pct}%
                </td>
                <td className="px-4 py-3 text-right font-mono font-semibold text-[#1B5E3C] dark:text-[#86EFAC] tabular-nums">
                  {kg.toFixed(1)} kg
                </td>
                <td className="px-4 py-3 text-right">
                  <input
                    type="number"
                    min={0}
                    aria-label={`Farashin ${ing.name}`}
                    value={unitPrice}
                    onChange={(e) =>
                      setPrices((prev) => ({
                        ...prev,
                        [ing.id]: Number(e.target.value),
                      }))
                    }
                    className="h-9 w-24 rounded-md border border-border-subtle bg-canvas px-2 text-right font-mono text-xs tabular-nums focus:border-[#1B5E3C] focus:bg-white focus:outline-none"
                  />
                </td>
                <td className="px-4 py-3 text-right font-mono font-medium text-ink tabular-nums">
                  ₦{Math.round(lineCost).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
