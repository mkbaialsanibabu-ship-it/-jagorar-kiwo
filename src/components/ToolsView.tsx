import {
  BookOpen,
  Calculator,
  CalendarDays,
  Check,
  CheckCircle2,
  GraduationCap,
  Printer,
  RotateCcw,
  Scale,
  XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { ANIMAL_MAP, ANIMALS } from '../data/animals';
import { QUIZ_QUESTIONS } from '../data/rules';
import type { AnimalId, FarmBatch, FarmEntry } from '../types';
import { FarmRecordsView } from './FarmRecordsView';
import { FeedFormulator } from './FeedFormulator';
import { PrintableGuide } from './PrintableGuide';

type ToolTab = 'records' | 'formulator' | 'calculator' | 'vaccines' | 'print' | 'quiz';

interface ToolsViewProps {
  batches: FarmBatch[];
  entries: FarmEntry[];
  onAddBatch: (batch: FarmBatch) => void;
  onDeleteBatch: (batchId: string) => void;
  onAddEntry: (entry: FarmEntry) => void;
  onDeleteEntry: (entryId: string) => void;
  completedVaccines: Record<string, boolean>;
  onToggleVaccine: (key: string) => void;
  bestQuizScore: number | null;
  onSaveQuizScore: (score: number) => void;
}

function addDaysToIso(isoDate: string, days: number): string {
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
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function ToolsView({
  batches,
  entries,
  onAddBatch,
  onDeleteBatch,
  onAddEntry,
  onDeleteEntry,
  completedVaccines,
  onToggleVaccine,
  bestQuizScore,
  onSaveQuizScore,
}: ToolsViewProps) {
  const [activeTab, setActiveTab] = useState<ToolTab>('records');

  // Calculator state
  const [calcAnimalId, setCalcAnimalId] = useState<AnimalId>('kaji');
  const [calcStageIdx, setCalcStageIdx] = useState<number>(1);
  const [headCount, setHeadCount] = useState<number>(50);

  // Vaccine tracker state
  const [vaxAnimalId, setVaxAnimalId] = useState<AnimalId>('kaji');
  const [startDate, setStartDate] = useState<string>(getTodayIso);

  // Quiz state
  const [quizIndex, setQuizIndex] = useState<number>(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState<number>(0);
  const [quizFinished, setQuizFinished] = useState<boolean>(false);

  const calcAnimal = ANIMAL_MAP.get(calcAnimalId) ?? ANIMALS[0];
  const currentStage =
    calcAnimal.feedingGuide[calcStageIdx] ?? calcAnimal.feedingGuide[0];

  const vaxAnimal = ANIMAL_MAP.get(vaxAnimalId) ?? ANIMALS[0];

  const calcResults = useMemo(() => {
    const safeCount = Math.max(1, Math.min(100000, Number.isFinite(headCount) ? headCount : 1));
    const dailyFeedKg = safeCount * currentStage.dailyFeedKgPerHead;
    const weeklyFeedKg = dailyFeedKg * 7;
    const monthlyFeedKg = dailyFeedKg * 30;
    const monthlyBags50 = monthlyFeedKg / 50;
    const dailyWaterL = safeCount * currentStage.dailyWaterLitersPerHead;
    return {
      safeCount,
      dailyFeedKg,
      weeklyFeedKg,
      monthlyFeedKg,
      monthlyBags50,
      dailyWaterL,
    };
  }, [currentStage, headCount]);

  const handleCalcAnimalChange = (id: AnimalId) => {
    setCalcAnimalId(id);
    setCalcStageIdx(0);
  };

  const handleSelectQuizOption = (idx: number) => {
    if (selectedOpt !== null) return;
    setSelectedOpt(idx);
    if (idx === QUIZ_QUESTIONS[quizIndex].correctIndex) {
      setQuizScore((prev) => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (quizIndex + 1 >= QUIZ_QUESTIONS.length) {
      setQuizFinished(true);
      onSaveQuizScore(quizScore);
    } else {
      setQuizIndex((prev) => prev + 1);
      setSelectedOpt(null);
    }
  };

  const handleRestartQuiz = () => {
    setQuizIndex(0);
    setSelectedOpt(null);
    setQuizScore(0);
    setQuizFinished(false);
  };

  const currentQuestion = QUIZ_QUESTIONS[quizIndex];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-border-subtle pb-8">
        <p className="text-sm font-medium text-[#1B5E3C] dark:text-[#86EFAC]">
          Kayan Aikin Manomi
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Lissafin abinci, bin sawun allura da gwaji
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-muted">
          Amfani da waɗannan kayan aiki don tsara abincin dabbobinka, shirya
          ranakun allurar riga-kafi, da gwada fahimtarka.
        </p>
      </div>

      {/* Tool Tabs */}
      <div className="no-print mt-6 flex items-center gap-1 overflow-x-auto rounded-lg bg-surface-muted p-1">
        <button
          type="button"
          onClick={() => setActiveTab('records')}
          className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
            activeTab === 'records'
              ? 'bg-surface text-ink shadow-sm'
              : 'text-ink-muted hover:text-ink'
          }`}
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          <span>Littafin Gona</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('formulator')}
          className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
            activeTab === 'formulator'
              ? 'bg-surface text-ink shadow-sm'
              : 'text-ink-muted hover:text-ink'
          }`}
        >
          <Scale className="h-4 w-4" aria-hidden="true" />
          <span>Haɗin Abinci</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('calculator')}
          className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
            activeTab === 'calculator'
              ? 'bg-surface text-ink shadow-sm'
              : 'text-ink-muted hover:text-ink'
          }`}
        >
          <Calculator className="h-4 w-4" aria-hidden="true" />
          <span>Kalkuletan Abinci</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('vaccines')}
          className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
            activeTab === 'vaccines'
              ? 'bg-surface text-ink shadow-sm'
              : 'text-ink-muted hover:text-ink'
          }`}
        >
          <CalendarDays className="h-4 w-4" aria-hidden="true" />
          <span>Bin Sawun Allura</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('print')}
          className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
            activeTab === 'print'
              ? 'bg-surface text-ink shadow-sm'
              : 'text-ink-muted hover:text-ink'
          }`}
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          <span>Buga Takarda</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('quiz')}
          className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
            activeTab === 'quiz'
              ? 'bg-surface text-ink shadow-sm'
              : 'text-ink-muted hover:text-ink'
          }`}
        >
          <GraduationCap className="h-4 w-4" aria-hidden="true" />
          <span>Gwajin Fahimta</span>
        </button>
      </div>

      {/* Tool 0: Farm Record Book */}
      {activeTab === 'records' && (
        <div className="mt-8">
          <FarmRecordsView
            batches={batches}
            entries={entries}
            onAddBatch={onAddBatch}
            onDeleteBatch={onDeleteBatch}
            onAddEntry={onAddEntry}
            onDeleteEntry={onDeleteEntry}
          />
        </div>
      )}

      {/* Tool 0.5: Feed Formulator */}
      {activeTab === 'formulator' && (
        <div className="mt-8">
          <FeedFormulator />
        </div>
      )}

      {/* Tool 0.75: Printable Wall Charts */}
      {activeTab === 'print' && (
        <div className="mt-8">
          <PrintableGuide />
        </div>
      )}

      {/* Tool 1: Feed & Water Calculator */}
      {activeTab === 'calculator' && (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="rounded-xl border border-border-subtle bg-surface p-6 lg:col-span-5 space-y-5">
            <div>
              <label
                htmlFor="calc-animal"
                className="block text-sm font-medium text-ink"
              >
                Nau’in dabba
              </label>
              <select
                id="calc-animal"
                value={calcAnimalId}
                onChange={(e) => handleCalcAnimalChange(e.target.value as AnimalId)}
                className="mt-1.5 h-11 w-full rounded-lg border border-border-subtle bg-surface px-3 text-sm text-ink focus:border-[#1B5E3C] focus:outline-none"
              >
                {ANIMALS.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="calc-stage"
                className="block text-sm font-medium text-ink"
              >
                Matakin girma
              </label>
              <select
                id="calc-stage"
                value={calcStageIdx}
                onChange={(e) => setCalcStageIdx(Number(e.target.value))}
                className="mt-1.5 h-11 w-full rounded-lg border border-border-subtle bg-surface px-3 text-sm text-ink focus:border-[#1B5E3C] focus:outline-none"
              >
                {calcAnimal.feedingGuide.map((stage, i) => (
                  <option key={stage.stage} value={i}>
                    {stage.stage}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="calc-count"
                className="block text-sm font-medium text-ink"
              >
                Adadin dabbobi (guda nawa?)
              </label>
              <input
                id="calc-count"
                type="number"
                min={1}
                max={100000}
                value={headCount}
                onChange={(e) => setHeadCount(Number(e.target.value))}
                className="mt-1.5 h-11 w-full rounded-lg border border-border-subtle bg-surface px-3 font-mono text-sm text-ink tabular-nums focus:border-[#1B5E3C] focus:outline-none"
              />
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {[10, 25, 50, 100, 200].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setHeadCount(preset)}
                    className="rounded border border-border-subtle bg-canvas px-2.5 py-1 font-mono text-xs text-ink-muted tabular-nums hover:border-[#1B5E3C] hover:text-ink cursor-pointer"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-surface-muted pt-4 text-xs leading-relaxed text-ink-muted">
              <strong className="font-semibold text-ink">
                Sinadarin Protein da ake buƙata:
              </strong>{' '}
              <span className="font-mono text-[#1B5E3C] dark:text-[#86EFAC] tabular-nums">
                {currentStage.proteinPct}
              </span>{' '}
              · {currentStage.notes}
            </div>
          </div>

          <div className="space-y-6 lg:col-span-7">
            {/* Numeric Summary Cards */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-xl border border-border-subtle bg-surface p-4">
                <p className="text-xs text-ink-soft">Abinci / Rana</p>
                <p className="mt-1.5 font-mono text-xl font-semibold text-ink tabular-nums">
                  {calcResults.dailyFeedKg.toFixed(1)} kg
                </p>
              </div>
              <div className="rounded-xl border border-border-subtle bg-surface p-4">
                <p className="text-xs text-ink-soft">Abinci / Mako</p>
                <p className="mt-1.5 font-mono text-xl font-semibold text-ink tabular-nums">
                  {calcResults.weeklyFeedKg.toFixed(0)} kg
                </p>
              </div>
              <div className="rounded-xl border border-border-subtle bg-surface p-4">
                <p className="text-xs text-ink-soft">Buhunan 50kg / Wata</p>
                <p className="mt-1.5 font-mono text-xl font-semibold text-[#1B5E3C] dark:text-[#86EFAC] tabular-nums">
                  {calcResults.monthlyBags50.toFixed(1)}
                </p>
              </div>
              <div className="rounded-xl border border-border-subtle bg-surface p-4">
                <p className="text-xs text-ink-soft">Ruwa / Rana</p>
                <p className="mt-1.5 font-mono text-xl font-semibold text-ink tabular-nums">
                  {calcResults.dailyWaterL > 0
                    ? `${calcResults.dailyWaterL.toFixed(0)} L`
                    : 'Tafki'}
                </p>
              </div>
            </div>

            {/* Ingredient Breakdown for Monthly Total */}
            <div className="rounded-xl border border-border-subtle bg-surface p-6">
              <h3 className="font-display text-lg font-semibold text-ink">
                {calcAnimal.feedFormula.title} — Don wata guda (
                <span className="font-mono tabular-nums">
                  {calcResults.monthlyFeedKg.toFixed(0)} kg
                </span>
                )
              </h3>
              <p className="mt-1 text-xs text-ink-soft">
                Yawan kowane sinadari don ciyar da {calcAnimal.name}{' '}
                {calcResults.safeCount} tsawon kwana 30.
              </p>

              <div className="mt-5 space-y-3.5">
                {calcAnimal.feedFormula.ingredients.map((ing) => {
                  const kgNeeded = (calcResults.monthlyFeedKg * ing.percentage) / 100;
                  return (
                    <div key={ing.name}>
                      <div className="flex items-baseline justify-between gap-4 text-sm">
                        <span className="font-medium text-ink">
                          {ing.name}{' '}
                          <span className="font-normal text-ink-soft">
                            ({ing.percentage}%)
                          </span>
                        </span>
                        <span className="font-mono text-sm font-semibold text-[#1B5E3C] dark:text-[#86EFAC] tabular-nums">
                          {kgNeeded.toFixed(1)} kg
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-surface-muted">
                        <div
                          className="h-full rounded-full bg-[#1B5E3C]"
                          style={{ width: `${ing.percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tool 2: Vaccination Date Tracker */}
      {activeTab === 'vaccines' && (
        <div className="mt-8 space-y-6">
          <div className="grid gap-4 rounded-xl border border-border-subtle bg-surface p-6 sm:grid-cols-2 lg:max-w-2xl">
            <div>
              <label
                htmlFor="vax-animal"
                className="block text-sm font-medium text-ink"
              >
                Zaɓi dabba
              </label>
              <select
                id="vax-animal"
                value={vaxAnimalId}
                onChange={(e) => setVaxAnimalId(e.target.value as AnimalId)}
                className="mt-1.5 h-11 w-full rounded-lg border border-border-subtle bg-surface px-3 text-sm text-ink focus:border-[#1B5E3C] focus:outline-none"
              >
                {ANIMALS.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="vax-date"
                className="block text-sm font-medium text-ink"
              >
                Ranar shigowa / haihuwa
              </label>
              <input
                id="vax-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-border-subtle bg-surface px-3 font-mono text-sm text-ink focus:border-[#1B5E3C] focus:outline-none"
              />
            </div>
          </div>

          <div className="divide-y divide-border-subtle overflow-hidden rounded-xl border border-border-subtle bg-surface">
            {vaxAnimal.vaccineSchedule.map((item) => {
              const key = `${vaxAnimalId}:${startDate}:${item.id}`;
              const isDone = Boolean(completedVaccines[key]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onToggleVaccine(key)}
                  className="flex w-full flex-col gap-3 p-5 text-left transition-colors hover:bg-canvas sm:flex-row sm:items-center sm:justify-between cursor-pointer"
                >
                  <div className="flex items-start gap-3.5">
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                        isDone
                          ? 'border-[#1B5E3C] bg-[#1B5E3C] text-white'
                          : 'border-[#94A39B] bg-surface'
                      }`}
                    >
                      {isDone && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    </span>
                    <div>
                      <p
                        className={`text-sm font-semibold ${
                          isDone ? 'text-ink-soft line-through' : 'text-ink'
                        }`}
                      >
                        {item.vaccineName}
                      </p>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {item.method} · {item.purpose}
                      </p>
                    </div>
                  </div>

                  <div className="pl-8 sm:pl-0 sm:text-right">
                    <p className="font-mono text-xs font-semibold text-[#1B5E3C] dark:text-[#86EFAC] tabular-nums">
                      {addDaysToIso(startDate, item.dayOffset)}
                    </p>
                    <p className="text-xs text-ink-soft">{item.timingLabel}</p>
                  </div>
                </button>
              );
            })}
          </div>
          <p className="text-xs text-ink-soft">
            Alamar allurorin da ka kammala ana ajiye su a cikin wannan na’ura
            kai tsaye.
          </p>
        </div>
      )}

      {/* Tool 3: Hausa Learning Quiz */}
      {activeTab === 'quiz' && (
        <div className="mt-8 max-w-3xl">
          {quizFinished ? (
            <div className="rounded-xl border border-border-subtle bg-surface p-8 text-center">
              <p className="text-sm font-medium text-[#1B5E3C] dark:text-[#86EFAC]">
                Kammala Gwajin Fahimta
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-ink">
                Maki: <span className="font-mono tabular-nums">{quizScore}</span> /{' '}
                <span className="font-mono tabular-nums">{QUIZ_QUESTIONS.length}</span>
              </h2>
              <p className="mt-3 text-sm text-ink-muted">
                {quizScore >= 7
                  ? 'Madalla! Kana da kyakkyawar fahimta game da kiwon dabbobi da rigakafin cututtuka.'
                  : quizScore >= 5
                    ? 'Kokari mai kyau! Ka ci gaba da karanta jagororin don ƙara gwaninta.'
                    : 'Babu damuwa — ka sake duba sashen Ƙa’idoji da Cututtuka sannan ka gwada kuma.'}
              </p>
              {bestQuizScore !== null && (
                <p className="mt-2 font-mono text-xs text-ink-soft tabular-nums">
                  Mafi girman maki da aka taɓa samu: {Math.max(bestQuizScore, quizScore)} / {QUIZ_QUESTIONS.length}
                </p>
              )}
              <button
                type="button"
                onClick={handleRestartQuiz}
                className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1B5E3C] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#14472D] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Sake Gwaji</span>
              </button>
            </div>
          ) : (
            <div className="rounded-xl border border-border-subtle bg-surface p-6 sm:p-8">
              <div className="flex items-center justify-between gap-4 text-xs text-ink-soft">
                <span className="font-mono font-medium tabular-nums">
                  Tambaya {quizIndex + 1} cikin {QUIZ_QUESTIONS.length}
                </span>
                <span className="font-mono font-semibold text-[#1B5E3C] dark:text-[#86EFAC] tabular-nums">
                  Maki: {quizScore}
                </span>
              </div>

              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
                <div
                  className="h-full rounded-full bg-[#1B5E3C] transition-all duration-300"
                  style={{
                    width: `${((quizIndex + 1) / QUIZ_QUESTIONS.length) * 100}%`,
                  }}
                />
              </div>

              <h2 className="mt-6 font-display text-xl font-semibold leading-snug text-ink sm:text-2xl">
                {currentQuestion.question}
              </h2>

              <div className="mt-6 space-y-2.5">
                {currentQuestion.options.map((opt, idx) => {
                  const isAnswered = selectedOpt !== null;
                  const isCorrect = idx === currentQuestion.correctIndex;
                  const isPicked = idx === selectedOpt;

                  let style =
                    'border-border-subtle bg-surface text-ink hover:border-[#1B5E3C]';
                  if (isAnswered) {
                    if (isCorrect) {
                      style = 'border-[#1B5E3C] bg-accent-soft text-ink';
                    } else if (isPicked && !isCorrect) {
                      style = 'border-[#991B1B] bg-danger-soft text-[#7F1D1D] dark:text-[#FCA5A5]';
                    } else {
                      style = 'border-surface-muted bg-canvas text-ink-soft';
                    }
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelectQuizOption(idx)}
                      className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-sm font-medium transition-colors ${
                        isAnswered ? 'cursor-default' : 'cursor-pointer'
                      } ${style}`}
                    >
                      <span>{opt}</span>
                      {isAnswered && isCorrect && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
                      )}
                      {isAnswered && isPicked && !isCorrect && (
                        <XCircle className="h-4 w-4 shrink-0 text-[#991B1B] dark:text-[#FCA5A5]" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedOpt !== null && (
                <div className="mt-6 border-t border-border-subtle pt-5">
                  <p className="text-sm leading-relaxed text-ink-muted">
                    <strong className="font-semibold text-ink">
                      Bayani:
                    </strong>{' '}
                    {currentQuestion.explanation}
                  </p>
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="mt-4 inline-flex min-h-[44px] items-center rounded-lg bg-[#1B5E3C] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#14472D] cursor-pointer"
                  >
                    {quizIndex + 1 >= QUIZ_QUESTIONS.length
                      ? 'Duba Sakamako'
                      : 'Tambaya ta Gaba'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
