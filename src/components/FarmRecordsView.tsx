import { Download, FileDown, Image as ImageIcon, Loader2, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ANIMAL_MAP, ANIMALS } from '../data/animals';
import { exportFarmReportPdf, type ExportFormat } from '../lib/pdfExport';
import type { AnimalId, FarmBatch, FarmEntry, FarmEntryType } from '../types';

interface FarmRecordsViewProps {
  batches: FarmBatch[];
  entries: FarmEntry[];
  onAddBatch: (batch: FarmBatch) => void;
  onDeleteBatch: (batchId: string) => void;
  onAddEntry: (entry: FarmEntry) => void;
  onDeleteEntry: (entryId: string) => void;
}

const EXPENSE_CATEGORIES = [
  'Sayen Dabbobi',
  'Abinci',
  'Magani da Allura',
  'Wuta / Ruwa / Burji',
  'Ma’aikata / Sufuri',
  'Sauran Kashewa',
];

const INCOME_CATEGORIES = [
  'Sayar da Nama / Kaji',
  'Sayar da Ƙwai',
  'Sayar da Madara',
  'Sayar da Taki',
  'Sauran Kuɗin Shiga',
];

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function FarmRecordsView({
  batches,
  entries,
  onAddBatch,
  onDeleteBatch,
  onAddEntry,
  onDeleteEntry,
}: FarmRecordsViewProps) {
  const [activeBatchId, setActiveBatchId] = useState<string>(batches[0]?.id ?? '');
  const [showNewBatch, setShowNewBatch] = useState(false);
  const [exportingFormat, setExportingFormat] = useState<ExportFormat | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);

  // New batch form state
  const [batchName, setBatchName] = useState('');
  const [batchAnimal, setBatchAnimal] = useState<AnimalId>('kaji');
  const [batchCount, setBatchCount] = useState<number>(100);
  const [batchDate, setBatchDate] = useState<string>(getTodayIso);

  // New entry form state
  const [entryType, setEntryType] = useState<FarmEntryType>('expense');
  const [entryDate, setEntryDate] = useState<string>(getTodayIso);
  const [entryCategory, setEntryCategory] = useState<string>(EXPENSE_CATEGORIES[1]);
  const [entryAmount, setEntryAmount] = useState<string>('');
  const [entryNote, setEntryNote] = useState<string>('');

  const currentBatch =
    batches.find((b) => b.id === activeBatchId) ?? batches[0] ?? null;

  const batchEntries = useMemo(() => {
    if (!currentBatch) return [];
    return entries
      .filter((e) => e.batchId === currentBatch.id)
      .sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [entries, currentBatch]);

  const summary = useMemo(() => {
    const totalExpense = batchEntries
      .filter((e) => e.type === 'expense')
      .reduce((acc, e) => acc + e.amount, 0);
    const totalIncome = batchEntries
      .filter((e) => e.type === 'income')
      .reduce((acc, e) => acc + e.amount, 0);
    const totalMortality = batchEntries
      .filter((e) => e.type === 'mortality')
      .reduce((acc, e) => acc + e.amount, 0);
    const initial = currentBatch?.initialCount ?? 0;
    const alive = Math.max(0, initial - totalMortality);
    const mortalityPct = initial > 0 ? (totalMortality / initial) * 100 : 0;
    const profit = totalIncome - totalExpense;
    const costPerBird = alive > 0 ? totalExpense / alive : 0;

    const expenseByCat = new Map<string, number>();
    batchEntries
      .filter((e) => e.type === 'expense')
      .forEach((e) => {
        expenseByCat.set(e.category, (expenseByCat.get(e.category) ?? 0) + e.amount);
      });

    return {
      totalExpense,
      totalIncome,
      totalMortality,
      alive,
      mortalityPct,
      profit,
      costPerBird,
      expenseBreakdown: Array.from(expenseByCat.entries()).sort((a, b) => b[1] - a[1]),
    };
  }, [batchEntries, currentBatch]);

  const handleCreateBatch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = batchName.trim();
    if (!trimmed) return;
    const newBatch: FarmBatch = {
      id: `batch-${Date.now()}`,
      name: trimmed,
      animalId: batchAnimal,
      initialCount: Math.max(1, Number(batchCount) || 1),
      startDate: batchDate,
    };
    onAddBatch(newBatch);
    setActiveBatchId(newBatch.id);
    setBatchName('');
    setShowNewBatch(false);
  };

  const handleTypeChange = (type: FarmEntryType) => {
    setEntryType(type);
    if (type === 'expense') setEntryCategory(EXPENSE_CATEGORIES[1]);
    else if (type === 'income') setEntryCategory(INCOME_CATEGORIES[0]);
    else setEntryCategory('Mutuwa / Asara');
  };

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentBatch) return;
    const amt = Number(entryAmount);
    if (!Number.isFinite(amt) || amt <= 0) return;
    const record: FarmEntry = {
      id: `entry-${Date.now()}`,
      batchId: currentBatch.id,
      date: entryDate,
      type: entryType,
      category: entryType === 'mortality' ? 'Mutuwa / Asara' : entryCategory,
      amount: amt,
      note: entryNote.trim(),
    };
    onAddEntry(record);
    setEntryAmount('');
    setEntryNote('');
  };

  const handleExportCsv = () => {
    if (!currentBatch) return;
    const rows = [
      ['Kwanan Wata', 'Nau’i', 'Rukuni', 'Adadi (₦ ko Kai)', 'Bayani'],
      ...batchEntries.map((e) => [
        e.date,
        e.type === 'expense' ? 'Kashewa' : e.type === 'income' ? 'Ciniki' : 'Mutuwa',
        e.category,
        String(e.amount),
        e.note.replaceAll(',', ' '),
      ]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${currentBatch.name.replace(/\s+/g, '_')}_lissafi.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleExportReport = async (format: ExportFormat) => {
    if (!currentBatch || exportingFormat) return;
    setPdfError(null);
    setExportingFormat(format);
    try {
      const animalName = ANIMAL_MAP.get(currentBatch.animalId)?.name ?? currentBatch.animalId;
      await exportFarmReportPdf(currentBatch, animalName, summary, batchEntries, format);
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
      {/* Batch Selector Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border-subtle bg-surface p-5">
        <div className="flex flex-wrap items-center gap-2">
          {batches.map((b) => {
            const isSelected = currentBatch?.id === b.id;
            const animalName = ANIMAL_MAP.get(b.animalId)?.name ?? b.animalId;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => setActiveBatchId(b.id)}
                className={`min-h-[40px] rounded-lg border px-3.5 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[#1B5E3C] bg-[#1B5E3C] text-white'
                    : 'border-border-subtle bg-canvas text-ink hover:border-[#1B5E3C]'
                }`}
              >
                <span>{b.name}</span>
                <span className={`ml-1.5 ${isSelected ? 'text-white/80' : 'text-ink-soft'}`}>
                  · {animalName}
                </span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setShowNewBatch((prev) => !prev)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-dashed border-[#1B5E3C] bg-surface px-3.5 py-2 text-xs font-medium text-[#1B5E3C] dark:text-[#86EFAC] hover:bg-accent-soft cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sabon Batch</span>
          </button>
        </div>

        {currentBatch && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:bg-surface-muted cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sauke CSV</span>
            </button>
            <button
              type="button"
              disabled={Boolean(exportingFormat)}
              onClick={() => void handleExportReport('png')}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#1B5E3C] bg-surface px-3 py-1.5 text-xs font-medium text-[#1B5E3C] hover:bg-accent-soft disabled:opacity-60 dark:text-[#86EFAC] cursor-pointer"
            >
              {exportingFormat === 'png' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{exportingFormat === 'png' ? 'Ana haɗa...' : 'Sauke Hoto'}</span>
            </button>
            <button
              type="button"
              disabled={Boolean(exportingFormat)}
              onClick={() => void handleExportReport('pdf')}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#1B5E3C] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#14472D] disabled:opacity-60 cursor-pointer"
            >
              {exportingFormat === 'pdf' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{exportingFormat === 'pdf' ? 'Ana haɗa...' : 'Sauke PDF'}</span>
            </button>
          </div>
        )}
      </div>

      {pdfError && (
        <div
          role="alert"
          className="rounded-lg border border-[#FCA5A5] bg-danger-soft px-4 py-3 text-xs text-[#7F1D1D] dark:border-[#991B1B] dark:text-[#FCA5A5]"
        >
          {pdfError}
        </div>
      )}

      {/* Create New Batch Form */}
      {showNewBatch && (
        <form
          onSubmit={handleCreateBatch}
          className="no-print grid gap-4 rounded-xl border border-[#1B5E3C] bg-surface p-5 sm:grid-cols-2 lg:grid-cols-5 lg:items-end"
        >
          <div className="lg:col-span-2">
            <label htmlFor="new-batch-name" className="block text-xs font-medium text-ink">
              Sunan batch (misali: Broiler Sallah 2026)
            </label>
            <input
              id="new-batch-name"
              type="text"
              required
              value={batchName}
              onChange={(e) => setBatchName(e.target.value)}
              placeholder="Sunan rukunin dabbobi..."
              className="mt-1 h-10 w-full rounded-lg border border-border-subtle px-3 text-sm focus:border-[#1B5E3C] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="new-batch-animal" className="block text-xs font-medium text-ink">
              Nau’in dabba
            </label>
            <select
              id="new-batch-animal"
              value={batchAnimal}
              onChange={(e) => setBatchAnimal(e.target.value as AnimalId)}
              className="mt-1 h-10 w-full rounded-lg border border-border-subtle bg-surface px-3 text-sm focus:border-[#1B5E3C] focus:outline-none"
            >
              {ANIMALS.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="new-batch-count" className="block text-xs font-medium text-ink">
              Adadin farko
            </label>
            <input
              id="new-batch-count"
              type="number"
              min={1}
              value={batchCount}
              onChange={(e) => setBatchCount(Number(e.target.value))}
              className="mt-1 h-10 w-full rounded-lg border border-border-subtle px-3 font-mono text-sm tabular-nums focus:border-[#1B5E3C] focus:outline-none"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="h-10 flex-1 rounded-lg bg-[#1B5E3C] px-4 text-sm font-medium text-white hover:bg-[#14472D] cursor-pointer"
            >
              Ƙirƙira
            </button>
          </div>
        </form>
      )}

      {!currentBatch ? (
        <div className="rounded-xl border border-border-subtle bg-surface p-10 text-center">
          <p className="font-display text-xl font-semibold text-ink">
            Babu batch a cikin littafin lissafi tukuna
          </p>
          <p className="mt-2 text-sm text-ink-muted">
            Latsa &ldquo;Sabon Batch&rdquo; don fara rubuta kuɗin abinci, magani,
            mutuwa da ciniki.
          </p>
        </div>
      ) : (
        <div className="print-sheet space-y-6">
          {/* Batch Print Heading */}
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl font-semibold text-ink">
                {currentBatch.name}
              </h2>
              <p className="text-xs text-ink-soft">
                {ANIMAL_MAP.get(currentBatch.animalId)?.name} · Ranar farawa:{' '}
                <span className="font-mono tabular-nums">{currentBatch.startDate}</span> · Adadin
                farko: <span className="font-mono tabular-nums">{currentBatch.initialCount}</span>
              </p>
            </div>
            {batches.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  onDeleteBatch(currentBatch.id);
                  const next = batches.find((b) => b.id !== currentBatch.id);
                  if (next) setActiveBatchId(next.id);
                }}
                className="no-print inline-flex items-center gap-1 text-xs font-medium text-[#991B1B] dark:text-[#FCA5A5] hover:underline cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Goge wannan batch
              </button>
            )}
          </div>

          {/* Live Summary Cards */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-xl border border-border-subtle bg-surface p-4">
              <p className="text-xs text-ink-soft">Jumlar Kuɗin Kashewa</p>
              <p className="mt-1.5 font-mono text-xl font-semibold text-ink tabular-nums">
                ₦{summary.totalExpense.toLocaleString()}
              </p>
              <p className="mt-1 text-[11px] text-ink-soft tabular-nums">
                ₦{Math.round(summary.costPerBird).toLocaleString()} / dabba mai rai
              </p>
            </div>
            <div className="rounded-xl border border-border-subtle bg-surface p-4">
              <p className="text-xs text-ink-soft">Jumlar Ciniki (Shiga)</p>
              <p className="mt-1.5 font-mono text-xl font-semibold text-ink tabular-nums">
                ₦{summary.totalIncome.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-border-subtle bg-surface p-4">
              <p className="text-xs text-ink-soft">
                {summary.profit >= 0 ? 'Ribar da Aka Samu' : 'Asarar da Aka Samu'}
              </p>
              <p
                className={`mt-1.5 font-mono text-xl font-semibold tabular-nums ${
                  summary.profit >= 0 ? 'text-[#1B5E3C] dark:text-[#86EFAC]' : 'text-[#991B1B] dark:text-[#FCA5A5]'
                }`}
              >
                ₦{summary.profit.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-border-subtle bg-surface p-4">
              <p className="text-xs text-ink-soft">Dabbobi Masu Rai</p>
              <p className="mt-1.5 font-mono text-xl font-semibold text-ink tabular-nums">
                {summary.alive} / {currentBatch.initialCount}
              </p>
              <p
                className={`mt-1 text-[11px] font-medium tabular-nums ${
                  summary.mortalityPct > 7 ? 'text-[#991B1B] dark:text-[#FCA5A5]' : 'text-ink-soft'
                }`}
              >
                Mutuwa: {summary.totalMortality} ({summary.mortalityPct.toFixed(1)}%)
              </p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Entry Form */}
            <form
              onSubmit={handleAddEntry}
              className="no-print space-y-4 rounded-xl border border-border-subtle bg-surface p-5 lg:col-span-5"
            >
              <h3 className="font-display text-lg font-semibold text-ink">
                Shigar da sabon bayani
              </h3>

              <div className="grid grid-cols-3 gap-1 rounded-lg bg-surface-muted p-1">
                {([
                  { id: 'expense', label: 'Kashewa (₦)' },
                  { id: 'income', label: 'Ciniki (₦)' },
                  { id: 'mortality', label: 'Mutuwa' },
                ] as const).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleTypeChange(t.id)}
                    className={`min-h-[36px] rounded-md text-xs font-medium transition-colors cursor-pointer ${
                      entryType === t.id
                        ? 'bg-surface text-ink shadow-sm'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="entry-date" className="block text-xs font-medium text-ink">
                    Kwanan wata
                  </label>
                  <input
                    id="entry-date"
                    type="date"
                    value={entryDate}
                    onChange={(e) => setEntryDate(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-border-subtle bg-surface px-3 font-mono text-xs focus:border-[#1B5E3C] focus:outline-none"
                  />
                </div>

                {entryType !== 'mortality' && (
                  <div>
                    <label htmlFor="entry-cat" className="block text-xs font-medium text-ink">
                      Rukuni
                    </label>
                    <select
                      id="entry-cat"
                      value={entryCategory}
                      onChange={(e) => setEntryCategory(e.target.value)}
                      className="mt-1 h-10 w-full rounded-lg border border-border-subtle bg-surface px-2.5 text-xs focus:border-[#1B5E3C] focus:outline-none"
                    >
                      {(entryType === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES).map(
                        (cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="entry-amount" className="block text-xs font-medium text-ink">
                  {entryType === 'mortality' ? 'Adadin dabbobin da suka mutu' : 'Kuɗi (₦)'}
                </label>
                <input
                  id="entry-amount"
                  type="number"
                  min={1}
                  required
                  value={entryAmount}
                  onChange={(e) => setEntryAmount(e.target.value)}
                  placeholder={entryType === 'mortality' ? 'Misali: 2' : 'Misali: 21000'}
                  className="mt-1 h-10 w-full rounded-lg border border-border-subtle px-3 font-mono text-sm tabular-nums focus:border-[#1B5E3C] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="entry-note" className="block text-xs font-medium text-ink">
                  Ƙarin bayani (ba dole ba)
                </label>
                <input
                  id="entry-note"
                  type="text"
                  value={entryNote}
                  onChange={(e) => setEntryNote(e.target.value)}
                  placeholder="Misali: Buhun Broiler Starter guda 2"
                  className="mt-1 h-10 w-full rounded-lg border border-border-subtle px-3 text-sm focus:border-[#1B5E3C] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="h-11 w-full rounded-lg bg-[#1B5E3C] text-sm font-medium text-white hover:bg-[#14472D] cursor-pointer"
              >
                Ajiye a Littafin Gona
              </button>
            </form>

            {/* Ledger Table & Breakdown */}
            <div className="space-y-5 lg:col-span-7">
              {summary.expenseBreakdown.length > 0 && (
                <div className="rounded-xl border border-border-subtle bg-surface p-5">
                  <h3 className="text-sm font-semibold text-ink">
                    Inda kuɗin kashewa suka tafi
                  </h3>
                  <div className="mt-3 space-y-2.5">
                    {summary.expenseBreakdown.map(([cat, amt]) => {
                      const pct =
                        summary.totalExpense > 0
                          ? (amt / summary.totalExpense) * 100
                          : 0;
                      return (
                        <div key={cat}>
                          <div className="flex justify-between text-xs">
                            <span className="text-ink">{cat}</span>
                            <span className="font-mono font-medium text-ink-muted tabular-nums">
                              ₦{amt.toLocaleString()} ({pct.toFixed(0)}%)
                            </span>
                          </div>
                          <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-surface-muted">
                            <div
                              className="h-full rounded-full bg-[#1B5E3C]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="overflow-x-auto rounded-xl border border-border-subtle bg-surface">
                <table className="w-full min-w-[480px] text-left text-sm">
                  <thead className="border-b border-border-subtle bg-canvas text-xs font-semibold text-ink-muted">
                    <tr>
                      <th className="px-4 py-3">Kwanan Wata</th>
                      <th className="px-4 py-3">Rukuni / Bayani</th>
                      <th className="px-4 py-3 text-right">Adadi</th>
                      <th className="no-print px-3 py-3" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-muted">
                    {batchEntries.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-4 py-8 text-center text-sm text-ink-soft">
                          Babu rubutu a wannan batch tukuna.
                        </td>
                      </tr>
                    ) : (
                      batchEntries.map((entry) => (
                        <tr key={entry.id}>
                          <td className="px-4 py-3 font-mono text-xs text-ink-soft tabular-nums whitespace-nowrap">
                            {entry.date}
                          </td>
                          <td className="px-4 py-3">
                            <p className="text-xs font-semibold text-ink">
                              {entry.category}
                            </p>
                            {entry.note && (
                              <p className="text-xs text-ink-muted">{entry.note}</p>
                            )}
                          </td>
                          <td
                            className={`px-4 py-3 text-right font-mono text-xs font-semibold tabular-nums whitespace-nowrap ${
                              entry.type === 'income'
                                ? 'text-[#1B5E3C] dark:text-[#86EFAC]'
                                : entry.type === 'mortality'
                                  ? 'text-[#991B1B] dark:text-[#FCA5A5]'
                                  : 'text-ink'
                            }`}
                          >
                            {entry.type === 'income'
                              ? `+₦${entry.amount.toLocaleString()}`
                              : entry.type === 'mortality'
                                ? `-${entry.amount} kai`
                                : `-₦${entry.amount.toLocaleString()}`}
                          </td>
                          <td className="no-print px-3 py-3 text-right">
                            <button
                              type="button"
                              aria-label="Goge rubutu"
                              onClick={() => onDeleteEntry(entry.id)}
                              className="rounded p-1 text-[#94A39B] hover:text-[#991B1B] dark:text-[#FCA5A5] cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
