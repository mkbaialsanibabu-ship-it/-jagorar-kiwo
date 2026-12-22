import {
  AlertTriangle,
  ArrowRight,
  Check,
  RotateCcw,
  ShieldAlert,
  Stethoscope,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { ANIMALS } from '../data/animals';
import { DISEASES, SEVERITY_META } from '../data/diseases';
import type { AnimalId } from '../types';

interface SymptomCheckerProps {
  onOpenDisease: (diseaseId: string) => void;
}

export function SymptomChecker({ onOpenDisease }: SymptomCheckerProps) {
  const [selectedAnimal, setSelectedAnimal] = useState<AnimalId>('kaji');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);

  const animalDiseases = useMemo(
    () => DISEASES.filter((d) => d.affectedAnimals.includes(selectedAnimal)),
    [selectedAnimal]
  );

  const availableSymptoms = useMemo(() => {
    const set = new Set<string>();
    animalDiseases.forEach((d) => d.symptoms.forEach((s) => set.add(s)));
    return Array.from(set);
  }, [animalDiseases]);

  const handleAnimalChange = (id: AnimalId) => {
    setSelectedAnimal(id);
    setSelectedSymptoms([]);
  };

  const toggleSymptom = (sym: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(sym) ? prev.filter((item) => item !== sym) : [...prev, sym]
    );
  };

  const matches = useMemo(() => {
    if (selectedSymptoms.length === 0) return [];
    return animalDiseases
      .map((disease) => {
        const matched = disease.symptoms.filter((s) =>
          selectedSymptoms.includes(s)
        );
        return {
          disease,
          matchedCount: matched.length,
          totalCount: disease.symptoms.length,
          matchedSymptoms: matched,
        };
      })
      .filter((entry) => entry.matchedCount > 0)
      .sort((a, b) => {
        if (b.matchedCount !== a.matchedCount) {
          return b.matchedCount - a.matchedCount;
        }
        const rank = { emergency: 3, urgent: 2, manageable: 1 };
        return rank[b.disease.severity] - rank[a.disease.severity];
      });
  }, [animalDiseases, selectedSymptoms]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-border-subtle pb-8">
        <p className="text-sm font-medium text-[#1B5E3C] dark:text-[#86EFAC]">
          Kayan Bincike na Farko
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Binciken cututtuka ta alamomi
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-muted">
          Zaɓi nau’in dabbar ka, sannan ka latsa dukkan alamomin da kake gani a
          jikinta don samun cututtukan da suka fi dacewa da taimakon farko.
        </p>
      </div>

      {/* Step 1: Select Animal */}
      <div className="mt-8">
        <h2 className="text-sm font-semibold text-ink">
          01. Zaɓi nau’in dabba
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {ANIMALS.map((animal) => {
            const isSelected = selectedAnimal === animal.id;
            return (
              <button
                key={animal.id}
                type="button"
                onClick={() => handleAnimalChange(animal.id)}
                className={`min-h-[40px] whitespace-nowrap rounded-lg border px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[#1B5E3C] bg-[#1B5E3C] text-white'
                    : 'border-border-subtle bg-surface text-ink hover:bg-surface-muted'
                }`}
              >
                {animal.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Step 2: Symptoms Picker */}
        <div className="lg:col-span-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-sm font-semibold text-ink">
              02. Latsa alamomin da ka gani ({selectedSymptoms.length})
            </h2>
            {selectedSymptoms.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedSymptoms([])}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Sake Zaɓe
              </button>
            )}
          </div>

          <div className="mt-3 grid gap-2">
            {availableSymptoms.map((sym) => {
              const isChecked = selectedSymptoms.includes(sym);
              return (
                <button
                  key={sym}
                  type="button"
                  onClick={() => toggleSymptom(sym)}
                  className={`flex min-h-[44px] w-full items-center gap-3 rounded-lg border px-4 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                    isChecked
                      ? 'border-[#1B5E3C] bg-accent-soft text-ink'
                      : 'border-border-subtle bg-surface text-ink-muted hover:border-[#1B5E3C]/50 hover:text-ink'
                  }`}
                >
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                      isChecked
                        ? 'border-[#1B5E3C] bg-[#1B5E3C] text-white'
                        : 'border-[#94A39B] bg-surface'
                    }`}
                  >
                    {isChecked && <Check className="h-3 w-3" aria-hidden="true" />}
                  </span>
                  <span>{sym}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 3: Live Results */}
        <div className="lg:col-span-6">
          <h2 className="text-sm font-semibold text-ink">
            03. Sakamakon bincike mai yiwuwa
          </h2>

          {selectedSymptoms.length === 0 ? (
            <div className="mt-3 rounded-xl border border-border-subtle bg-surface p-8 text-center">
              <Stethoscope className="mx-auto h-8 w-8 text-[#94A39B]" aria-hidden="true" />
              <p className="mt-3 font-display text-lg font-semibold text-ink">
                Zaɓi alamomi a gefen hagu
              </p>
              <p className="mt-1.5 text-sm text-ink-muted">
                Da zaran ka zaɓi alama guda ko fiye, za mu nuna maka cututtukan
                da suka fi kama da ita tare da taimakon farko.
              </p>
            </div>
          ) : (
            <div className="mt-3 space-y-4">
              {matches.map(({ disease, matchedCount, totalCount, matchedSymptoms }) => {
                const sev = SEVERITY_META[disease.severity];
                return (
                  <div
                    key={disease.id}
                    className="rounded-xl border border-border-subtle bg-surface p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium">
                      <span className={`inline-flex items-center gap-1 font-semibold ${sev.textClass}`}>
                        {disease.severity === 'emergency' ? (
                          <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : disease.severity === 'urgent' ? (
                          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Stethoscope className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {sev.label}
                      </span>
                      <span className="font-mono text-[#1B5E3C] dark:text-[#86EFAC] tabular-nums">
                        Alamomi {matchedCount} / {totalCount} sun yi daidai
                      </span>
                    </div>

                    <h3 className="mt-2 font-display text-xl font-semibold text-ink">
                      {disease.commonHausaName}
                    </h3>
                    <p className="text-xs text-ink-soft">{disease.name}</p>

                    <p className="mt-3 text-xs font-medium text-ink-soft">
                      Alamomin da suka dace: {matchedSymptoms.join(' · ')}
                    </p>

                    <div className="mt-4 border-t border-surface-muted pt-3">
                      <p className="text-xs font-semibold text-ink">
                        Taimakon farko na gaggawa:
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                        {disease.firstAid[0]}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenDisease(disease.id)}
                      className="mt-4 inline-flex min-h-[38px] items-center gap-1.5 text-sm font-medium text-[#1B5E3C] dark:text-[#86EFAC] hover:underline cursor-pointer"
                    >
                      <span>Duba cikakken bayani da magani</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}

              <div className="rounded-lg border border-[#FCD34D] dark:border-[#92400E] bg-warning-soft p-4 text-xs leading-relaxed text-[#78350F] dark:text-[#FDE68A]">
                <strong>Tunatarwa:</strong> Don ƙarin tabbaci, duba launin kashi,
                zafin ɗaki da yanayin ruwan sha tare da alamomin da ka gani
                kafin ka zaɓi magani.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
