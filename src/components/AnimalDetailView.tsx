import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Check,
  CheckCircle2,
  ShieldAlert,
  Stethoscope,
} from 'lucide-react';
import { useState } from 'react';
import { DISEASE_MAP, SEVERITY_META } from '../data/diseases';
import type { AnimalGuide } from '../types';
import { AnimalIllustration } from './AnimalIllustration';

interface AnimalDetailViewProps {
  animal: AnimalGuide;
  isBookmarked: boolean;
  onToggleBookmark: (id: AnimalGuide['id']) => void;
  checkedTasks: Record<string, boolean>;
  onToggleTask: (taskId: string) => void;
  onBack: () => void;
  onOpenDisease: (diseaseId: string) => void;
  onOpenMedicines?: () => void;
  onOpenPoultryHub?: () => void;
  onOpenRuminantHub?: () => void;
  onOpenFishRabbitHub?: () => void;
}

type DetailTab = 'overview' | 'housing-feed' | 'vaccines' | 'daily' | 'diseases';

const TABS: { id: DetailTab; label: string }[] = [
  { id: 'overview', label: 'Bayani da Nau’ika' },
  { id: 'housing-feed', label: 'Gida da Abinci' },
  { id: 'vaccines', label: 'Jadawalin Allura' },
  { id: 'daily', label: 'Ayyukan Kullum' },
  { id: 'diseases', label: 'Cututtuka' },
];

export function AnimalDetailView({
  animal,
  isBookmarked,
  onToggleBookmark,
  checkedTasks,
  onToggleTask,
  onBack,
  onOpenDisease,
  onOpenMedicines,
  onOpenPoultryHub,
  onOpenRuminantHub,
  onOpenFishRabbitHub,
}: AnimalDetailViewProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');

  const linkedDiseases = animal.diseaseIds
    .map((id) => DISEASE_MAP.get(id))
    .filter((d): d is NonNullable<typeof d> => Boolean(d));

  const completedCount = animal.dailyChecklist.filter((t) => checkedTasks[t.id]).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap text-sm font-medium text-ink-muted transition-colors hover:text-ink cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Komawa zuwa Dabbobi</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {animal.id === 'kaji' && onOpenPoultryHub && (
            <button
              type="button"
              onClick={onOpenPoultryHub}
              className="inline-flex min-h-[40px] items-center whitespace-nowrap rounded-lg border border-[#1B5E3C] bg-[#1B5E3C] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#14472D] cursor-pointer"
            >
              Alamomin Jikin Kaza & Kalandar Zuba Kaji
            </button>
          )}
          {(animal.id === 'shanu' || animal.id === 'akuya' || animal.id === 'tumaki') && onOpenRuminantHub && (
            <button
              type="button"
              onClick={onOpenRuminantHub}
              className="inline-flex min-h-[40px] items-center whitespace-nowrap rounded-lg border border-[#1B5E3C] bg-[#1B5E3C] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#14472D] cursor-pointer"
            >
              Alamomin Jiki & Ragon Sallah
            </button>
          )}
          {(animal.id === 'kifi' || animal.id === 'zomo') && onOpenFishRabbitHub && (
            <button
              type="button"
              onClick={onOpenFishRabbitHub}
              className="inline-flex min-h-[40px] items-center whitespace-nowrap rounded-lg border border-[#1B5E3C] bg-[#1B5E3C] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#14472D] cursor-pointer"
            >
              {animal.id === 'kifi' ? 'Kwaikwayon Tafkin Kifi' : 'Kalandar Haifuwar Zomo'}
            </button>
          )}
          {onOpenMedicines && (
            <button
              type="button"
              onClick={onOpenMedicines}
              className="inline-flex min-h-[40px] items-center whitespace-nowrap rounded-lg border border-border-subtle bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface-muted cursor-pointer"
            >
              Magunguna & Adadin Sha
            </button>
          )}
          <button
            type="button"
            onClick={() => onToggleBookmark(animal.id)}
            className={`inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-lg border px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
              isBookmarked
                ? 'border-[#1B5E3C] bg-accent-soft text-[#1B5E3C] dark:text-[#86EFAC]'
                : 'border-border-subtle bg-surface text-ink hover:bg-surface-muted'
            }`}
          >
            <Bookmark
              className={`h-4 w-4 ${isBookmarked ? 'fill-[#1B5E3C]' : ''}`}
              aria-hidden="true"
            />
            <span>{isBookmarked ? 'An Ajiye Jagorar' : 'Ajiye Jagorar'}</span>
          </button>
        </div>
      </div>

      {/* Header Split */}
      <div className="grid items-stretch gap-8 pb-8 lg:grid-cols-12 border-b border-border-subtle">
        <div className="lg:col-span-5">
          <AnimalIllustration
            animal={animal}
            className="aspect-[4/3] w-full rounded-xl border border-border-subtle lg:h-full"
          />
        </div>
        <div className="flex flex-col justify-center lg:col-span-7">
          <p className="text-sm font-medium text-[#1B5E3C] dark:text-[#86EFAC]">
            {animal.categoryLabel} · {animal.purpose}
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            {animal.pluralTitle}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-muted">
            {animal.summary}
          </p>

          <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-border-subtle pt-5 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-ink-soft">Lokacin Girma / Sayarwa</dt>
              <dd className="mt-1 text-sm font-medium text-ink tabular-nums">
                {animal.maturityTime}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-ink-soft">Ciki / Zagayen Haihuwa</dt>
              <dd className="mt-1 text-sm font-medium text-ink tabular-nums">
                {animal.gestationOrCycle}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-ink-soft">Matsakaicin Nauyi</dt>
              <dd className="mt-1 font-mono text-sm font-medium text-ink tabular-nums">
                {animal.avgWeight}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-ink-soft">Buƙatar Ruwa</dt>
              <dd className="mt-1 text-sm font-medium text-ink tabular-nums">
                {animal.waterSummary}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Tabbed Controls */}
      <div
        role="tablist"
        aria-label="Sassan jagorar dabba"
        className="mt-6 flex items-center gap-1 overflow-x-auto rounded-lg bg-surface-muted p-1"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'bg-surface text-ink shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {tab.label}
              {tab.id === 'diseases' && (
                <span className="ml-1.5 font-mono text-xs text-ink-soft tabular-nums">
                  ({linkedDiseases.length})
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="mt-8">
        {activeTab === 'overview' && (
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-8">
              <section>
                <h2 className="font-display text-2xl font-semibold text-ink">
                  Nau’ikan da suka fi dacewa
                </h2>
                <div className="mt-4 divide-y divide-border-subtle border-y border-border-subtle">
                  {animal.breeds.map((breed) => (
                    <div key={breed.name} className="py-4">
                      <h3 className="text-base font-semibold text-ink">
                        {breed.name}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                        {breed.strength}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h2 className="font-display text-2xl font-semibold text-ink">
                  Haihuwa da rainon ’ya’ya
                </h2>
                <ul className="mt-4 space-y-3">
                  {animal.breedingNotes.map((note, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm leading-relaxed text-ink-muted">
                      <span className="mt-0.5 font-mono text-xs font-semibold text-[#1B5E3C] dark:text-[#86EFAC] tabular-nums">
                        0{idx + 1}.
                      </span>
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <div className="lg:col-span-5">
              <section className="rounded-xl border border-border-subtle bg-surface p-6">
                <h2 className="font-display text-xl font-semibold text-ink">
                  Shawarwari don cin riba
                </h2>
                <ul className="mt-4 space-y-3.5">
                  {animal.profitTips.map((tip, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm leading-relaxed text-ink-muted">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        )}

        {activeTab === 'housing-feed' && (
          <div className="space-y-10">
            {/* Housing Standards */}
            <section>
              <h2 className="font-display text-2xl font-semibold text-ink">
                Tsarin gida da ma’aunin fili
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {animal.housingMetrics.map((m) => (
                  <div
                    key={m.label}
                    className="rounded-xl border border-border-subtle bg-surface p-5"
                  >
                    <p className="text-xs font-medium text-ink-soft">{m.label}</p>
                    <p className="mt-2 font-mono text-lg font-semibold text-ink tabular-nums">
                      {m.value}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                      {m.detail}
                    </p>
                  </div>
                ))}
              </div>
              <ul className="mt-6 space-y-2.5">
                {animal.housingTips.map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm leading-relaxed text-ink-muted">
                    <span className="mt-0.5 font-mono text-xs font-semibold text-[#1B5E3C] dark:text-[#86EFAC] tabular-nums">
                      0{idx + 1}.
                    </span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Feeding Table */}
            <section className="border-t border-border-subtle pt-8">
              <h2 className="font-display text-2xl font-semibold text-ink">
                Jadawalin abinci da ruwa
              </h2>
              <div className="mt-4 overflow-x-auto rounded-xl border border-border-subtle bg-surface">
                <table className="w-full min-w-[600px] text-left text-sm">
                  <thead className="border-b border-border-subtle bg-canvas text-xs font-semibold text-ink-muted">
                    <tr>
                      <th className="px-4 py-3">Matakin Girma</th>
                      <th className="px-4 py-3">Abinci / Rana</th>
                      <th className="px-4 py-3">Ruwa / Rana</th>
                      <th className="px-4 py-3">Sinadarin Protein</th>
                      <th className="px-4 py-3">Bayani</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-muted">
                    {animal.feedingGuide.map((spec) => (
                      <tr key={spec.stage}>
                        <td className="px-4 py-3.5 font-medium text-ink">
                          {spec.stage}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-ink tabular-nums">
                          {spec.dailyFeedKgPerHead} kg
                        </td>
                        <td className="px-4 py-3.5 font-mono text-ink tabular-nums">
                          {spec.dailyWaterLitersPerHead > 0
                            ? `${spec.dailyWaterLitersPerHead} L`
                            : 'Tafkin ruwa'}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-[#1B5E3C] dark:text-[#86EFAC] tabular-nums">
                          {spec.proteinPct}
                        </td>
                        <td className="px-4 py-3.5 text-ink-muted">{spec.notes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Formula Ratio Visualization */}
            <section className="rounded-xl border border-border-subtle bg-surface p-6">
              <h3 className="font-display text-xl font-semibold text-ink">
                {animal.feedFormula.title}
              </h3>
              <p className="mt-1 text-sm text-ink-muted">
                Rabo na kashi ɗari (100%) don haɗa buhu ko abinci a gida.
              </p>
              <div className="mt-5 space-y-4">
                {animal.feedFormula.ingredients.map((item) => (
                  <div key={item.name}>
                    <div className="flex items-baseline justify-between gap-4 text-sm">
                      <div>
                        <span className="font-medium text-ink">{item.name}</span>
                        <span className="ml-2 text-xs text-ink-soft">· {item.role}</span>
                      </div>
                      <span className="font-mono text-sm font-semibold text-[#1B5E3C] dark:text-[#86EFAC] tabular-nums">
                        {item.percentage}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-surface-muted">
                      <div
                        className="h-full rounded-full bg-[#1B5E3C]"
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'vaccines' && (
          <section>
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-ink">
                  Jadawalin alluran riga-kafi
                </h2>
                <p className="mt-1 text-sm text-ink-muted">
                  A kiyaye ajiye alluran a sanyi (kankara/firji) kuma a yi su kafin cutar ta shigo.
                </p>
              </div>
            </div>

            <div className="mt-5 overflow-x-auto rounded-xl border border-border-subtle bg-surface">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead className="border-b border-border-subtle bg-canvas text-xs font-semibold text-ink-muted">
                  <tr>
                    <th className="px-4 py-3">Lokaci</th>
                    <th className="px-4 py-3">Sunan Allura / Magani</th>
                    <th className="px-4 py-3">Hanyar Yi</th>
                    <th className="px-4 py-3">Amfani</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-muted">
                  {animal.vaccineSchedule.map((v) => (
                    <tr key={v.id}>
                      <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#1B5E3C] dark:text-[#86EFAC] tabular-nums whitespace-nowrap">
                        {v.timingLabel}
                      </td>
                      <td className="px-4 py-3.5 font-medium text-ink">
                        {v.vaccineName}
                      </td>
                      <td className="px-4 py-3.5 text-ink-muted whitespace-nowrap">
                        {v.method}
                      </td>
                      <td className="px-4 py-3.5 text-ink-muted">{v.purpose}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeTab === 'daily' && (
          <section className="max-w-3xl">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-ink">
                  Ayyukan kulawa na kullum
                </h2>
                <p className="mt-1 text-sm text-ink-muted">
                  Latsa kowane aiki don yin alama bayan ka kammala shi yau.
                </p>
              </div>
              <p className="font-mono text-sm font-medium text-[#1B5E3C] dark:text-[#86EFAC] tabular-nums">
                {completedCount} / {animal.dailyChecklist.length} an gama
              </p>
            </div>

            <div className="mt-5 divide-y divide-border-subtle rounded-xl border border-border-subtle bg-surface">
              {animal.dailyChecklist.map((item) => {
                const isDone = Boolean(checkedTasks[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onToggleTask(item.id)}
                    className="flex min-h-[56px] w-full items-start gap-4 px-5 py-4 text-left transition-colors hover:bg-canvas cursor-pointer"
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                        isDone
                          ? 'border-[#1B5E3C] bg-[#1B5E3C] text-white'
                          : 'border-[#94A39B] bg-surface'
                      }`}
                    >
                      {isDone && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    </span>
                    <div className="flex-1">
                      <span className="text-xs font-medium text-ink-soft">
                        {item.time}
                      </span>
                      <p
                        className={`mt-0.5 text-sm leading-relaxed ${
                          isDone ? 'text-ink-soft line-through' : 'text-ink'
                        }`}
                      >
                        {item.task}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {activeTab === 'diseases' && (
          <section>
            <h2 className="font-display text-2xl font-semibold text-ink">
              Cututtukan da suka fi kama {animal.name}
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Latsa kowace cuta don ganin alamomi, taimakon farko da hanyar magani.
            </p>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {linkedDiseases.map((disease) => {
                const sev = SEVERITY_META[disease.severity];
                return (
                  <button
                    key={disease.id}
                    type="button"
                    onClick={() => onOpenDisease(disease.id)}
                    className="flex flex-col rounded-xl border border-border-subtle bg-surface p-5 text-left transition-colors hover:border-[#1B5E3C] cursor-pointer"
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold">
                      {disease.severity === 'emergency' ? (
                        <ShieldAlert className={`h-4 w-4 ${sev.textClass}`} aria-hidden="true" />
                      ) : disease.severity === 'urgent' ? (
                        <AlertTriangle className={`h-4 w-4 ${sev.textClass}`} aria-hidden="true" />
                      ) : (
                        <Stethoscope className={`h-4 w-4 ${sev.textClass}`} aria-hidden="true" />
                      )}
                      <span className={sev.textClass}>{sev.label}</span>
                      <span aria-hidden="true" className="text-[#94A39B]">·</span>
                      <span className="font-normal text-ink-soft">{sev.description}</span>
                    </div>
                    <h3 className="mt-2 font-display text-lg font-semibold text-ink">
                      {disease.commonHausaName}
                    </h3>
                    <p className="text-xs text-ink-soft">{disease.name}</p>
                    <p className="mt-2.5 text-sm leading-relaxed text-ink-muted line-clamp-2">
                      {disease.symptoms.slice(0, 3).join(' · ')}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
