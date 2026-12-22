import { Download, Image as ImageIcon, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { ANIMAL_MAP } from '../data/animals';
import { MEDICINES } from '../data/medicines';
import { DROPPINGS_GUIDE } from '../data/poultryGuide';
import { exportPrintableGuidePdf, type ExportFormat } from '../lib/pdfExport';

type SheetId = 'vaccines' | 'medicines' | 'droppings';

export function PrintableGuide() {
  const [sheet, setSheet] = useState<SheetId>('vaccines');
  const [exportingFormat, setExportingFormat] = useState<ExportFormat | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const poultry = ANIMAL_MAP.get('kaji');

  const handleDownload = async (format: ExportFormat) => {
    if (exportingFormat) return;
    setPdfError(null);
    setExportingFormat(format);
    try {
      await exportPrintableGuidePdf(
        sheet,
        poultry?.vaccineSchedule ?? [],
        MEDICINES,
        DROPPINGS_GUIDE,
        format
      );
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
      <div className="no-print flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border-subtle bg-surface p-5">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-surface-muted p-1">
          {[
            { id: 'vaccines', label: 'Jadawalin Allurar Kaji' },
            { id: 'medicines', label: 'Teburin Magunguna & Adadi' },
            { id: 'droppings', label: 'Alamomin Kashi & Ceto' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSheet(opt.id as SheetId)}
              className={`min-h-[38px] whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                sheet === opt.id
                  ? 'bg-surface text-ink shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={Boolean(exportingFormat)}
            onClick={() => void handleDownload('png')}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#1B5E3C] bg-surface px-4 py-2 text-sm font-medium text-[#1B5E3C] hover:bg-accent-soft disabled:opacity-60 dark:text-[#86EFAC] cursor-pointer"
          >
            {exportingFormat === 'png' ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <ImageIcon className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{exportingFormat === 'png' ? 'Ana haɗa hoto...' : 'Sauke Hoto (PNG)'}</span>
          </button>
          <button
            type="button"
            disabled={Boolean(exportingFormat)}
            onClick={() => void handleDownload('pdf')}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#1B5E3C] px-4 py-2 text-sm font-medium text-white hover:bg-[#14472D] disabled:opacity-60 cursor-pointer"
          >
            {exportingFormat === 'pdf' ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Download className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{exportingFormat === 'pdf' ? 'Ana haɗa PDF...' : 'Sauke PDF'}</span>
          </button>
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

      {/* Printable Poster Card */}
      <div className="print-sheet rounded-xl border border-border-subtle bg-surface p-6 sm:p-8">
        <div className="border-b-2 border-[#132018] pb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#1B5E3C] dark:text-[#86EFAC]">
              JAGORAR KIWO · TAKARDAR LIƘAWA A BANGO
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-ink">
              {sheet === 'vaccines'
                ? 'Jadawalin Alluran Riga-Kafi na Kaji (Broiler & Layer)'
                : sheet === 'medicines'
                  ? 'Teburin Magunguna, Adadin Sha da Lokacin Jira'
                  : 'Jagorar Gane Cutar Kaji ta Launin Kashi'}
            </h2>
          </div>
          <p className="text-xs text-ink-muted">Ajiye a bango kusa da ƙofar gidan dabbobi</p>
        </div>

        {sheet === 'vaccines' && poultry && (
          <div className="mt-6 space-y-6">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#132018] text-xs font-semibold text-ink">
                  <th className="py-2.5 pr-3">Lokaci</th>
                  <th className="py-2.5 pr-3">Sunan Allura</th>
                  <th className="py-2.5 pr-3">Hanyar Bayarwa</th>
                  <th className="py-2.5 pr-3">Amfani</th>
                  <th className="py-2.5 text-center">An Yi?</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {poultry.vaccineSchedule.map((v) => (
                  <tr key={v.id}>
                    <td className="py-3 pr-3 font-mono text-xs font-semibold tabular-nums whitespace-nowrap">
                      {v.timingLabel}
                    </td>
                    <td className="py-3 pr-3 font-medium">{v.vaccineName}</td>
                    <td className="py-3 pr-3 text-ink-muted">{v.method}</td>
                    <td className="py-3 pr-3 text-ink-muted">{v.purpose}</td>
                    <td className="py-3 text-center">
                      <span className="inline-block h-4 w-4 rounded border border-[#132018]" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="rounded-lg border border-border-subtle bg-canvas p-4 text-xs leading-relaxed text-ink">
              <strong>Dokar Allura 5:</strong> (1) Ajiye allura a sanyi (2–8 °C). (2) Yi
              amfani da ruwa mara chlorine. (3) Zuba garin madara (2g/L) minti 15 kafin
              allura. (4) Janye ruwa awa 2 kafin bayarwa. (5) Kammala cikin awa 2 — kada a
              ba da antibiotic kwana 1 kafin da kwana 2 bayan allura!
            </div>
          </div>
        )}

        {sheet === 'medicines' && (
          <div className="mt-6">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#132018] font-semibold text-ink">
                  <th className="py-2 pr-3">Magani</th>
                  <th className="py-2 pr-3">Adadin Sha / Amfani</th>
                  <th className="py-2 pr-3">Tsawon Sha</th>
                  <th className="py-2">Lokacin Jira</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {MEDICINES.map((m) => (
                  <tr key={m.id}>
                    <td className="py-2 pr-3 font-medium text-ink">
                      {m.commonHausaName}
                    </td>
                    <td className="py-2 pr-3 font-mono tabular-nums">{m.dosageLabel}</td>
                    <td className="py-2 pr-3 text-ink-muted">{m.durationLabel}</td>
                    <td className="py-2 text-ink-muted">{m.withdrawalLabel}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {sheet === 'droppings' && (
          <div className="mt-6 space-y-4">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#132018] text-xs font-semibold text-ink">
                  <th className="py-2.5 pr-3">Launi</th>
                  <th className="py-2.5 pr-3">Matsayi</th>
                  <th className="py-2.5 pr-3">Ma’ana</th>
                  <th className="py-2.5">Abin da za a yi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {DROPPINGS_GUIDE.map((d) => (
                  <tr key={d.id}>
                    <td className="py-3 pr-3 font-semibold text-ink">{d.colorName}</td>
                    <td className="py-3 pr-3 text-xs font-medium">{d.statusLabel}</td>
                    <td className="py-3 pr-3 text-xs text-ink-muted">{d.meaning}</td>
                    <td className="py-3 text-xs text-ink">{d.action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
