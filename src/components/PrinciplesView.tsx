import { AlertTriangle, Check, RotateCcw } from 'lucide-react';
import { BIOSECURITY_CHECKLIST, HUSBANDRY_RULES } from '../data/rules';

interface PrinciplesViewProps {
  checkedBio: Record<string, boolean>;
  onToggleBio: (id: string) => void;
  onResetBio: () => void;
}

export function PrinciplesView({
  checkedBio,
  onToggleBio,
  onResetBio,
}: PrinciplesViewProps) {
  const completedCount = BIOSECURITY_CHECKLIST.filter((i) => checkedBio[i.id]).length;
  const pct = Math.round((completedCount / BIOSECURITY_CHECKLIST.length) * 100);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-border-subtle pb-8">
        <p className="text-sm font-medium text-[#1B5E3C] dark:text-[#86EFAC]">
          Shika-shikan Kiwon Dabbobi
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Ƙa’idoji 7 na kiwon dabbobi na gari
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-muted">
          Duk irin dabbar da kake kiwo — kaji, shanu, akuya, tumaki, zomo ko kifi
          — waɗannan ƙa’idoji sune ginshiƙin lafiya da samun riba.
        </p>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        {/* 7 Editorial Rules */}
        <div className="lg:col-span-7 divide-y divide-border-subtle border-b border-border-subtle">
          {HUSBANDRY_RULES.map((rule) => (
            <article key={rule.id} className="py-7 first:pt-0">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-sm font-semibold text-[#1B5E3C] dark:text-[#86EFAC] tabular-nums">
                  {rule.number}.
                </span>
                <div>
                  <h2 className="font-display text-2xl font-semibold text-ink">
                    {rule.title}
                  </h2>
                  <p className="mt-0.5 text-sm font-medium text-ink-soft">
                    {rule.subtitle}
                  </p>
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:pl-9">
                {rule.explanation}
              </p>

              <ul className="mt-4 space-y-2 sm:pl-9">
                {rule.steps.map((step, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-ink">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#FCD34D] dark:border-[#92400E] bg-warning-soft p-3.5 text-xs leading-relaxed text-[#78350F] dark:text-[#FDE68A] sm:ml-9">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309] dark:text-[#FCD34D]" aria-hidden="true" />
                <span>
                  <strong className="font-semibold">Kuskuren da za a guji:</strong>{' '}
                  {rule.mistakeToAvoid}
                </span>
              </div>
            </article>
          ))}
        </div>

        {/* Sticky Interactive Farm Audit Checklist */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-xl border border-border-subtle bg-surface p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-semibold text-ink">
                  Gwajin tsaftar gonarka
                </h2>
                <p className="mt-1 text-xs text-ink-muted">
                  Latsa waɗanda kake yi a gonarka yanzu.
                </p>
              </div>
              {completedCount > 0 && (
                <button
                  type="button"
                  onClick={onResetBio}
                  className="inline-flex items-center gap-1 text-xs font-medium text-ink-soft hover:text-ink cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Sake
                </button>
              )}
            </div>

            <div className="mt-4">
              <div className="flex items-baseline justify-between text-xs">
                <span className="font-medium text-ink-muted">Matsayin tsafta</span>
                <span className="font-mono font-semibold text-[#1B5E3C] dark:text-[#86EFAC] tabular-nums">
                  {completedCount} / {BIOSECURITY_CHECKLIST.length} ({pct}%)
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-surface-muted">
                <div
                  className="h-full rounded-full bg-[#1B5E3C] transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>

            <div className="mt-5 divide-y divide-surface-muted">
              {BIOSECURITY_CHECKLIST.map((item) => {
                const isDone = Boolean(checkedBio[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onToggleBio(item.id)}
                    className="flex w-full items-start gap-3 py-3 text-left transition-colors hover:text-[#1B5E3C] cursor-pointer"
                  >
                    <span
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                        isDone
                          ? 'border-[#1B5E3C] bg-[#1B5E3C] text-white'
                          : 'border-[#94A39B] bg-surface'
                      }`}
                    >
                      {isDone && <Check className="h-3 w-3" aria-hidden="true" />}
                    </span>
                    <span className="text-xs leading-relaxed">
                      <span className="font-medium text-ink-soft">
                        {item.category} ·{' '}
                      </span>
                      <span className={isDone ? 'text-ink-soft line-through' : 'text-ink'}>
                        {item.label}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
