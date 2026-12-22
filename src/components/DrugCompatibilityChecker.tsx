import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  FlaskConical,
  ShieldAlert,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  COMPAT_ITEMS,
  COMPAT_RULES,
  SPECIES_TOXICITY_TRAPS,
  WITHDRAWAL_CATALOG,
} from '../data/farmLab';

function addDays(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + days);
  return date.toLocaleDateString('ha-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function getTodayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function DrugCompatibilityChecker() {
  const [itemA, setItemA] = useState<string>('live-vaccine');
  const [itemB, setItemB] = useState<string>('chlorine');

  // Withdrawal calculator state
  const [withdrawMedId, setWithdrawMedId] = useState<string>('w-enro');
  const [lastDoseDate, setLastDoseDate] = useState<string>(getTodayIso);

  const verdict = useMemo(() => {
    if (itemA === itemB) {
      return {
        status: 'caution' as const,
        headline: 'Ka zaɓi abu guda iri ɗaya',
        reason: 'Don duba ko magunguna biyu za su yi aiki tare ko za su lalata juna, zaɓi abubuwa biyu daban-daban.',
        spacing: 'Zaɓi sinadari na biyu daban a akwatin da ke gefe.',
      };
    }

    const match = COMPAT_RULES.find(
      (r) => (r.a === itemA && r.b === itemB) || (r.a === itemB && r.b === itemA)
    );

    if (match) return match;

    // Smart fallback by pharmacological group when no specific danger rule exists
    const objA = COMPAT_ITEMS.find((i) => i.id === itemA);
    const objB = COMPAT_ITEMS.find((i) => i.id === itemB);
    const isBothAntibiotics =
      objA?.group === 'Antibiotic' && objB?.group === 'Antibiotic';
    const hasIonophore = itemA === 'ionophore' || itemB === 'ionophore';

    if (isBothAntibiotics) {
      return {
        status: 'caution' as const,
        headline: 'Ba a ba da shawarar haɗa antibiotics guda biyu a ruwa guda ba',
        reason: 'Haɗa antibiotics daban-daban ba tare da dalili ba yana ƙara tsadar magani, haɗarin lalata hanta/koda, da sabawar ƙwayoyin cuta (resistance).',
        spacing: 'Yi amfani da antibiotic guda ɗaya da ya dace da cutar, kuma ka cika kwanakin sha (3–5).',
      };
    }

    if (hasIonophore) {
      return {
        status: 'caution' as const,
        headline: 'Duba takardar kwalbar ionophore kafin haɗawa',
        reason: 'Ionophores (Salinomycin, Monensin) suna cikin abinci. Wasu magungunan ruwa kamar tiamulin ko sulfonamides suna yin guba tare da su.',
        spacing: 'Karanta sashen "Contraindications / Incompatible" a jikin kwalbar maganin.',
      };
    }

    return {
      status: 'caution' as const,
      headline: 'A fi kyau a raba lokacin shansu (Ba tabbacin haɗawa ba)',
      reason: 'Ba kowane magani ake gaurayawa a kwanon ruwa guda ba. Gauraya magunguna na iya canza ɗanɗano, rage shan ruwa, ko jawo ɓarkewar gishiri/foda a ƙasan kwano.',
      spacing: 'Idan duka biyun suna da muhimmanci, a ba da ɗaya da safe (awa 6–8), ɗayan kuma da yamma ko washegari.',
    };
  }, [itemA, itemB]);

  const withdrawItem =
    WITHDRAWAL_CATALOG.find((w) => w.id === withdrawMedId) ?? WITHDRAWAL_CATALOG[0];

  const verdictStyle =
    verdict.status === 'safe'
      ? {
          box: 'border-[#BBD5C5] dark:border-[#2C4C39] bg-accent-soft',
          text: 'text-[#1B5E3C] dark:text-[#86EFAC]',
          label: 'Yana Dacewa',
          icon: CheckCircle2,
        }
      : verdict.status === 'danger'
        ? {
            box: 'border-[#FCA5A5] dark:border-[#991B1B] bg-danger-soft',
            text: 'text-[#991B1B] dark:text-[#FCA5A5]',
            label: 'Kada a Haɗa! (Haɗari)',
            icon: ShieldAlert,
          }
        : {
            box: 'border-[#FCD34D] dark:border-[#92400E] bg-warning-soft',
            text: 'text-[#B45309] dark:text-[#FCD34D]',
            label: 'A Raba Lokaci (Gargadi)',
            icon: AlertTriangle,
          };

  const VerdictIcon = verdictStyle.icon;

  return (
    <div className="space-y-8">
      {/* Part 1: Live Drug Compatibility Checker */}
      <section className="rounded-xl border border-border-subtle bg-surface p-6">
        <div className="flex items-start gap-3 border-b border-surface-muted pb-4">
          <FlaskConical className="mt-0.5 h-5 w-5 shrink-0 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
          <div>
            <h2 className="font-display text-xl font-semibold text-ink">
              Gwajin Haɗin Magunguna a Ruwan Sha
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Zaɓi magani ko sinadari guda biyu kafin ka zuba su a kwanon ruwa
              guda — ka ga ko suna dacewa, ko ɗaya zai kashe ɗaya!
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="compat-a" className="block text-sm font-medium text-ink">
              Sinadari / Magani na Farko
            </label>
            <select
              id="compat-a"
              value={itemA}
              onChange={(e) => setItemA(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-lg border border-border-subtle bg-surface px-3 text-sm text-ink focus:border-[#1B5E3C] focus:outline-none"
            >
              {COMPAT_ITEMS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="compat-b" className="block text-sm font-medium text-ink">
              Sinadari / Magani na Biyu
            </label>
            <select
              id="compat-b"
              value={itemB}
              onChange={(e) => setItemB(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-lg border border-border-subtle bg-surface px-3 text-sm text-ink focus:border-[#1B5E3C] focus:outline-none"
            >
              {COMPAT_ITEMS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick Dangerous Pair Buttons */}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-ink-soft">Gwada misalai masu yawa:</span>
          {[
            { a: 'live-vaccine', b: 'chlorine', label: 'Vaccine + Chlorine' },
            { a: 'oxytet', b: 'calcium', label: 'Oxytet + Calcium' },
            { a: 'probiotics', b: 'oxytet', label: 'Probiotics + Oxytet' },
            { a: 'amprolium', b: 'vitamins', label: 'Amprolium + Bitamin' },
            { a: 'probiotics', b: 'organic-acid', label: 'Probiotics + Acid' },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setItemA(preset.a);
                setItemB(preset.b);
              }}
              className="min-h-[32px] rounded-md border border-border-subtle bg-canvas px-2.5 text-xs font-medium text-ink-muted hover:border-[#1B5E3C] hover:text-ink cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Instant Verdict Box */}
        <div className={`mt-6 rounded-xl border p-5 ${verdictStyle.box}`}>
          <div className={`flex items-center gap-2 text-xs font-semibold ${verdictStyle.text}`}>
            <VerdictIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{verdictStyle.label}</span>
          </div>
          <h3 className="mt-2 font-display text-xl font-semibold text-ink">
            {verdict.headline}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-ink/90">
            {verdict.reason}
          </p>
          <p className="mt-3 border-t border-black/10 pt-3 text-sm font-medium text-ink">
            Yadda za a yi daidai: <span className="font-normal">{verdict.spacing}</span>
          </p>
        </div>
      </section>

      {/* Part 2: Withdrawal Countdown Calendar */}
      <section className="rounded-xl border border-border-subtle bg-surface p-6">
        <div className="flex items-start gap-3 border-b border-surface-muted pb-4">
          <CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
          <div>
            <h2 className="font-display text-xl font-semibold text-ink">
              Kalandar Lokacin Jira Kafin Yanka ko Sayar da Ƙwai
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Shigar da ranar ƙarshe da dabba ta sha magani don ganin ainihin
              ranar da nama, ƙwai, ko madara za su kasance lafiya ga cin mutum.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div>
              <label htmlFor="wd-med" className="block text-sm font-medium text-ink">
                Maganin da aka bayar
              </label>
              <select
                id="wd-med"
                value={withdrawMedId}
                onChange={(e) => setWithdrawMedId(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-border-subtle bg-surface px-3 text-sm text-ink focus:border-[#1B5E3C] focus:outline-none"
              >
                {WITHDRAWAL_CATALOG.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-ink-soft">{withdrawItem.speciesNote}</p>
            </div>

            <div>
              <label htmlFor="wd-date" className="block text-sm font-medium text-ink">
                Ranar ƙarshe ta shan magani
              </label>
              <input
                id="wd-date"
                type="date"
                value={lastDoseDate}
                onChange={(e) => setLastDoseDate(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-border-subtle bg-surface px-3 font-mono text-sm text-ink focus:border-[#1B5E3C] focus:outline-none"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg bg-canvas p-4 border border-surface-muted">
                <p className="text-xs text-ink-soft">Ranar Yanka (Nama)</p>
                <p className="mt-1 font-mono text-lg font-semibold text-ink tabular-nums">
                  {withdrawItem.meatDays === 0 ? 'Yau (0 kwana)' : addDays(lastDoseDate, withdrawItem.meatDays)}
                </p>
                <p className="mt-0.5 text-xs text-[#1B5E3C] dark:text-[#86EFAC] tabular-nums">
                  Kwana {withdrawItem.meatDays} na jira
                </p>
              </div>

              <div className="rounded-lg bg-canvas p-4 border border-surface-muted">
                <p className="text-xs text-ink-soft">Ranar Sayar da Ƙwai</p>
                <p className="mt-1 font-mono text-lg font-semibold text-ink tabular-nums">
                  {withdrawItem.eggDays === null
                    ? 'Ba na Layers ba'
                    : withdrawItem.eggDays === 0
                      ? 'Yau (0 kwana)'
                      : addDays(lastDoseDate, withdrawItem.eggDays)}
                </p>
                <p className="mt-0.5 text-xs text-ink-muted tabular-nums">
                  {withdrawItem.eggDays === null
                    ? withdrawItem.eggNote ?? 'Duba kwalba'
                    : `Kwana ${withdrawItem.eggDays} na jira`}
                </p>
              </div>

              <div className="rounded-lg bg-canvas p-4 border border-surface-muted">
                <p className="text-xs text-ink-soft">Ranar Madara</p>
                <p className="mt-1 font-mono text-lg font-semibold text-ink tabular-nums">
                  {withdrawItem.milkDays === null
                    ? '—'
                    : withdrawItem.milkDays === 0
                      ? 'Yau (0 kwana)'
                      : addDays(lastDoseDate, withdrawItem.milkDays)}
                </p>
                <p className="mt-0.5 text-xs text-ink-muted tabular-nums">
                  {withdrawItem.milkDays === null
                    ? 'Ba na shanu/akuya ba'
                    : `Kwana ${withdrawItem.milkDays} na jira`}
                </p>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-ink-muted">
              <strong className="text-ink">Bayanin aminci:</strong> {withdrawItem.note}{' '}
              Koyaushe ka tabbatar da lambar kwalbar maganin da ka yi amfani da ita.
            </p>
          </div>
        </div>
      </section>

      {/* Part 3: Species Toxicity Traps */}
      <section>
        <div className="mb-4">
          <h2 className="font-display text-2xl font-semibold text-ink">
            Gargadin Guba: Magungunan da Suke Kashe Wasu Dabbobi
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Magani mai kyau ga kaza yana iya zama guba mai kisa ga jaki, zomo ko tunkiya.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {SPECIES_TOXICITY_TRAPS.map((trap) => {
            const isDanger = trap.severity === 'danger';
            return (
              <article
                key={trap.id}
                className="flex flex-col rounded-xl border border-border-subtle bg-surface p-5"
              >
                <div
                  className={`flex items-center gap-1.5 text-xs font-semibold ${
                    isDanger ? 'text-[#991B1B] dark:text-[#FCA5A5]' : 'text-[#B45309] dark:text-[#FCD34D]'
                  }`}
                >
                  {isDanger ? (
                    <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span>{isDanger ? 'Haɗarin Kisa' : 'A Yi Taka-tsantsan'}</span>
                </div>

                <h3 className="mt-2 font-display text-lg font-semibold text-ink">
                  {trap.substance}
                </h3>
                <p className="mt-1 text-xs font-medium text-[#991B1B] dark:text-[#FCA5A5]">
                  Dabbar da yake cutarwa: {trap.dangerousSpecies}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {trap.effect}
                </p>
                <p className="mt-auto pt-3 text-xs font-medium text-[#1B5E3C] dark:text-[#86EFAC] border-t border-surface-muted">
                  Madadi mai kyau: <span className="font-normal text-ink-muted">{trap.alternative}</span>
                </p>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
