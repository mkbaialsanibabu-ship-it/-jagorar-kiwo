import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Search,
  ShieldAlert,
  Stethoscope,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { ANIMAL_MAP, ANIMALS } from '../data/animals';
import { DISEASES, SEVERITY_META } from '../data/diseases';
import type { AnimalId, DiseaseSeverity } from '../types';

interface DiseaseEncyclopediaProps {
  initialDiseaseId?: string | null;
  onClearInitialDisease?: () => void;
  onOpenSymptomChecker: () => void;
}

export function DiseaseEncyclopedia({
  initialDiseaseId,
  onClearInitialDisease,
  onOpenSymptomChecker,
}: DiseaseEncyclopediaProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAnimal, setSelectedAnimal] = useState<AnimalId | 'all'>('all');
  const [selectedSeverity, setSelectedSeverity] = useState<DiseaseSeverity | 'all'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(initialDiseaseId ?? null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DISEASES.filter((d) => {
      if (selectedAnimal !== 'all' && !d.affectedAnimals.includes(selectedAnimal)) {
        return false;
      }
      if (selectedSeverity !== 'all' && d.severity !== selectedSeverity) {
        return false;
      }
      if (!q) return true;
      return (
        d.commonHausaName.toLowerCase().includes(q) ||
        d.name.toLowerCase().includes(q) ||
        d.cause.toLowerCase().includes(q) ||
        d.symptoms.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, selectedAnimal, selectedSeverity]);

  const toggleExpand = (id: string) => {
    if (onClearInitialDisease && initialDiseaseId) {
      onClearInitialDisease();
    }
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-6 border-b border-border-subtle pb-8 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-medium text-[#1B5E3C] dark:text-[#86EFAC]">
            Kundin Lafiyar Dabbobi
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Cututtukan dabbobi da hanyoyin magani
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-muted">
            Nemi cuta ta sunanta ko alamominta don ganin taimakon farko, magani
            da hanyar rigakafi.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenSymptomChecker}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-[#1B5E3C] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#14472D] cursor-pointer"
        >
          Bincika ta Alamomi
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Search Input */}
        <div className="relative w-full lg:max-w-md">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Nemi sunan cuta ko alama (misali: gudawa, tari, jiri)..."
            aria-label="Nemi cuta ko alama"
            className="h-11 w-full rounded-lg border border-border-subtle bg-surface pl-10 pr-9 text-sm text-ink placeholder:text-ink-soft focus:border-[#1B5E3C] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Goge bincike"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-ink-soft hover:text-ink cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Severity Filter Segmented Control */}
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-surface-muted p-1">
          {[
            { id: 'all', label: 'Duka' },
            { id: 'emergency', label: 'Gaggawa' },
            { id: 'urgent', label: 'Mai Tsanani' },
            { id: 'manageable', label: 'Mai Sauƙi' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSelectedSeverity(opt.id as DiseaseSeverity | 'all')}
              className={`min-h-[36px] shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                selectedSeverity === opt.id
                  ? 'bg-surface text-ink shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Animal Filter Tabs */}
      <div className="mt-4 flex items-center gap-1 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={() => setSelectedAnimal('all')}
          className={`min-h-[36px] shrink-0 whitespace-nowrap rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
            selectedAnimal === 'all'
              ? 'border-[#1B5E3C] bg-[#1B5E3C] text-white'
              : 'border-border-subtle bg-surface text-ink-muted hover:border-[#1B5E3C] hover:text-ink'
          }`}
        >
          Dukkan Dabbobi
        </button>
        {ANIMALS.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => setSelectedAnimal(a.id)}
            className={`min-h-[36px] shrink-0 whitespace-nowrap rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              selectedAnimal === a.id
                ? 'border-[#1B5E3C] bg-[#1B5E3C] text-white'
                : 'border-border-subtle bg-surface text-ink-muted hover:border-[#1B5E3C] hover:text-ink'
            }`}
          >
            {a.name}
          </button>
        ))}
      </div>

      <p className="mt-4 text-xs text-ink-soft tabular-nums">
        An samo cututtuka {filtered.length} cikin {DISEASES.length}
      </p>

      {/* Results List */}
      {filtered.length === 0 ? (
        <div className="mt-6 rounded-xl border border-border-subtle bg-surface p-10 text-center">
          <p className="font-display text-lg font-semibold text-ink">
            Ba a sami cutar da ta dace da wannan binciken ba
          </p>
          <p className="mt-2 text-sm text-ink-muted">
            Gwada goge kalmar bincike ko zaɓi &ldquo;Dukkan Dabbobi&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedAnimal('all');
              setSelectedSeverity('all');
            }}
            className="mt-4 inline-flex min-h-[40px] items-center rounded-lg border border-border-subtle bg-canvas px-4 py-2 text-sm font-medium text-ink hover:bg-surface-muted cursor-pointer"
          >
            Sake Nema
          </button>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {filtered.map((disease) => {
            const isOpen = expandedId === disease.id;
            const sev = SEVERITY_META[disease.severity];
            const affectedNames = disease.affectedAnimals
              .map((id) => ANIMAL_MAP.get(id)?.name ?? id)
              .join(', ');

            return (
              <article
                key={disease.id}
                className={`overflow-hidden rounded-xl border bg-surface transition-colors ${
                  isOpen ? 'border-[#1B5E3C]' : 'border-border-subtle'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleExpand(disease.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-start justify-between gap-4 p-5 text-left transition-colors hover:bg-canvas cursor-pointer"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium">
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
                      <span aria-hidden="true" className="text-[#94A39B]">·</span>
                      <span className="text-ink-muted">{affectedNames}</span>
                    </div>
                    <h2 className="mt-1.5 font-display text-xl font-semibold text-ink">
                      {disease.commonHausaName}
                      <span className="ml-2 font-sans text-sm font-normal text-ink-soft">
                        ({disease.name})
                      </span>
                    </h2>
                    {!isOpen && (
                      <p className="mt-2 text-sm text-ink-muted line-clamp-1">
                        Alamomi: {disease.symptoms.join(' · ')}
                      </p>
                    )}
                  </div>
                  <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ink-muted">
                    {isOpen ? (
                      <ChevronUp className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-5 w-5" aria-hidden="true" />
                    )}
                  </span>
                </button>

                {isOpen && (
                  <div className="border-t border-border-subtle bg-surface p-5 sm:p-6">
                    <div className="grid gap-6 md:grid-cols-2">
                      <div>
                        <h3 className="text-sm font-semibold text-ink">
                          Dalili da Hanyar Yaɗuwa
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                          {disease.cause}
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                          <strong className="font-medium text-ink">Yaɗuwa:</strong>{' '}
                          {disease.transmission}
                        </p>

                        <h3 className="mt-5 text-sm font-semibold text-ink">
                          Alamomin Cutar
                        </h3>
                        <ul className="mt-2 space-y-1.5 text-sm text-ink-muted">
                          {disease.symptoms.map((sym, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1B5E3C]" aria-hidden="true" />
                              <span>{sym}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="space-y-5">
                        <div>
                          <h3 className="text-sm font-semibold text-ink">
                            Taimakon Farko (A Gona)
                          </h3>
                          <ul className="mt-2 space-y-1.5 text-sm text-ink-muted">
                            {disease.firstAid.map((step, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <span className="font-mono text-xs font-semibold text-[#1B5E3C] dark:text-[#86EFAC] mt-0.5 tabular-nums">
                                  {i + 1}.
                                </span>
                                <span>{step}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <h3 className="text-sm font-semibold text-ink">
                            Magani da Tsarin Kulawa
                          </h3>
                          <ul className="mt-2 space-y-1.5 text-sm text-ink-muted">
                            {disease.treatment.map((t, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#4A584F]" aria-hidden="true" />
                                <span>{t}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <h3 className="text-sm font-semibold text-ink">
                            Hanyar Rigakafi
                          </h3>
                          <ul className="mt-2 space-y-1.5 text-sm text-ink-muted">
                            {disease.prevention.map((p, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1B5E3C]" aria-hidden="true" />
                                <span>{p}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>

                    <div
                      className={`mt-6 flex items-start gap-3 rounded-lg border p-4 text-sm ${sev.bgClass} ${sev.borderClass} ${sev.textClass}`}
                    >
                      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <p className="font-medium leading-relaxed">{disease.vetWarning}</p>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
