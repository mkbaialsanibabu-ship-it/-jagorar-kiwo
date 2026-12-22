import { jsPDF } from 'jspdf';
import type {
  DroppingsEntry,
  FarmBatch,
  FarmEntry,
  MedicineEntry,
  VaccineScheduleItem,
} from '../types';

export type ExportFormat = 'pdf' | 'png';

const PAGE_W = 1240; // A4 @ 150 DPI
const PAGE_H = 1754;
const MARGIN_X = 72;
const MARGIN_TOP = 64;
const MARGIN_BOTTOM = 72;
const CONTENT_W = PAGE_W - MARGIN_X * 2;
const MAX_Y = PAGE_H - MARGIN_BOTTOM;

const COLOR_INK = '#132018';
const COLOR_MUTED = '#4A584F';
const COLOR_SOFT = '#637268';
const COLOR_ACCENT = '#1B5E3C';
const COLOR_ACCENT_SOFT = '#E6F0EA';
const COLOR_BORDER = '#DCE4DD';
const COLOR_SURFACE_ALT = '#F5F8F6';
const COLOR_DANGER = '#991B1B';

const FONT_SANS = '"Plus Jakarta Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
const FONT_SERIF = '"Lora", Georgia, "Times New Roman", serif';
const FONT_MONO = '"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace';

interface PdfPageBuilder {
  pages: HTMLCanvasElement[];
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  y: number;
  newPage: () => void;
}

function createCanvas(): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = PAGE_W;
  canvas.height = PAGE_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Ba za a iya ƙirƙirar PDF a wannan burauza ba.');
  }
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);
  return [canvas, ctx];
}

function createBuilder(): PdfPageBuilder {
  const [canvas, ctx] = createCanvas();
  const builder: PdfPageBuilder = {
    pages: [canvas],
    canvas,
    ctx,
    y: MARGIN_TOP,
    newPage() {
      const [nextCanvas, nextCtx] = createCanvas();
      builder.pages.push(nextCanvas);
      builder.canvas = nextCanvas;
      builder.ctx = nextCtx;
      builder.y = MARGIN_TOP;
    },
  };
  return builder;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const cleaned = String(text || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return [''];
  const words = cleaned.split(' ');
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawHeader(
  builder: PdfPageBuilder,
  kicker: string,
  title: string,
  subtitle: string
) {
  const { ctx } = builder;
  ctx.textBaseline = 'top';

  ctx.fillStyle = COLOR_ACCENT;
  ctx.font = `700 18px ${FONT_SANS}`;
  ctx.fillText(kicker.toUpperCase(), MARGIN_X, builder.y);
  builder.y += 30;

  ctx.fillStyle = COLOR_INK;
  ctx.font = `700 38px ${FONT_SERIF}`;
  const titleLines = wrapText(ctx, title, CONTENT_W);
  for (const line of titleLines) {
    ctx.fillText(line, MARGIN_X, builder.y);
    builder.y += 48;
  }

  if (subtitle) {
    ctx.fillStyle = COLOR_SOFT;
    ctx.font = `400 20px ${FONT_SANS}`;
    const subLines = wrapText(ctx, subtitle, CONTENT_W);
    for (const line of subLines) {
      ctx.fillText(line, MARGIN_X, builder.y);
      builder.y += 28;
    }
  }

  builder.y += 14;
  ctx.strokeStyle = COLOR_INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(MARGIN_X, builder.y);
  ctx.lineTo(PAGE_W - MARGIN_X, builder.y);
  ctx.stroke();
  builder.y += 28;
}

function downloadCanvasAsPng(canvas: HTMLCanvasElement, filename: string): Promise<void> {
  const safeBase =
    filename
      .replace(/\.pdf$/i, '')
      .replace(/[^a-zA-Z0-9._-]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'jagorar-kiwo';
  const pngName = safeBase.endsWith('.png') ? safeBase : `${safeBase}.png`;

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Ba za a iya ƙirƙirar hoto ba. Sake gwadawa.'));
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = pngName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      resolve();
    }, 'image/png');
  });
}

async function finalizeAndDownload(
  builder: PdfPageBuilder,
  filename: string,
  format: ExportFormat = 'pdf'
): Promise<void> {
  const total = builder.pages.length;
  const dateStamp = new Date().toISOString().slice(0, 10);

  // Stamp footer + page numbers onto every rendered page
  builder.pages.forEach((canvas, idx) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.strokeStyle = COLOR_BORDER;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(MARGIN_X, PAGE_H - 52);
    ctx.lineTo(PAGE_W - MARGIN_X, PAGE_H - 52);
    ctx.stroke();

    ctx.textBaseline = 'top';
    ctx.fillStyle = COLOR_SOFT;
    ctx.font = `400 16px ${FONT_SANS}`;
    ctx.textAlign = 'left';
    ctx.fillText(`Jagorar Kiwo · ${dateStamp}`, MARGIN_X, PAGE_H - 40);
    ctx.textAlign = 'right';
    ctx.fillText(`Shafi ${idx + 1} / ${total}`, PAGE_W - MARGIN_X, PAGE_H - 40);
    ctx.textAlign = 'left';
  });

  if (format === 'png') {
    if (builder.pages.length === 1) {
      await downloadCanvasAsPng(builder.pages[0], filename);
      return;
    }
    // Stitch multi-page documents vertically into one crisp shareable PNG image
    const gap = 24;
    const totalH = builder.pages.length * PAGE_H + (builder.pages.length - 1) * gap;
    const stitched = document.createElement('canvas');
    stitched.width = PAGE_W;
    stitched.height = totalH;
    const sCtx = stitched.getContext('2d');
    if (!sCtx) {
      await downloadCanvasAsPng(builder.pages[0], filename);
      return;
    }
    sCtx.fillStyle = '#E6ECE8';
    sCtx.fillRect(0, 0, PAGE_W, totalH);
    builder.pages.forEach((pg, idx) => {
      sCtx.drawImage(pg, 0, idx * (PAGE_H + gap));
    });
    await downloadCanvasAsPng(stitched, filename);
    return;
  }

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pdfW = pdf.internal.pageSize.getWidth();
  const pdfH = pdf.internal.pageSize.getHeight();

  builder.pages.forEach((canvas, idx) => {
    if (idx > 0) pdf.addPage();
    const imgData = canvas.toDataURL('image/jpeg', 0.92);
    pdf.addImage(imgData, 'JPEG', 0, 0, pdfW, pdfH, undefined, 'FAST');
  });

  const safeName =
    filename
      .replace(/[^a-zA-Z0-9._-]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'jagorar-kiwo.pdf';
  pdf.save(safeName.endsWith('.pdf') ? safeName : `${safeName}.pdf`);
}

interface TableColumn {
  label: string;
  width: number;
  align?: 'left' | 'right' | 'center';
  mono?: boolean;
  bold?: boolean;
  checkbox?: boolean;
  color?: (rowIndex: number) => string;
}

function drawTable(
  builder: PdfPageBuilder,
  columns: TableColumn[],
  rows: string[][],
  options: { fontSize?: number; lineHeight?: number; padY?: number; padX?: number } = {}
) {
  const fontSize = options.fontSize ?? 19;
  const lineHeight = options.lineHeight ?? 26;
  const padY = options.padY ?? 14;
  const padX = options.padX ?? 12;

  const drawTableHead = () => {
    const { ctx } = builder;
    const headH = 44;
    ctx.fillStyle = COLOR_ACCENT_SOFT;
    ctx.fillRect(MARGIN_X, builder.y, CONTENT_W, headH);
    ctx.strokeStyle = COLOR_INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(MARGIN_X, builder.y + headH);
    ctx.lineTo(PAGE_W - MARGIN_X, builder.y + headH);
    ctx.stroke();

    ctx.textBaseline = 'middle';
    ctx.fillStyle = COLOR_INK;
    ctx.font = `700 ${Math.max(15, fontSize - 2)}px ${FONT_SANS}`;
    let x = MARGIN_X;
    for (const col of columns) {
      const tx =
        col.align === 'right'
          ? x + col.width - padX
          : col.align === 'center'
            ? x + col.width / 2
            : x + padX;
      ctx.textAlign = col.align ?? 'left';
      ctx.fillText(col.label, tx, builder.y + headH / 2);
      x += col.width;
    }
    ctx.textAlign = 'left';
    builder.y += headH;
  };

  drawTableHead();

  rows.forEach((row, rowIdx) => {
    const { ctx } = builder;
    const wrappedCols: string[][] = columns.map((col, colIdx) => {
      if (col.checkbox) return [''];
      const weight = col.bold ? '600' : '400';
      const family = col.mono ? FONT_MONO : FONT_SANS;
      ctx.font = `${weight} ${fontSize}px ${family}`;
      return wrapText(ctx, row[colIdx] ?? '', col.width - padX * 2);
    });

    const maxLines = Math.max(1, ...wrappedCols.map((lines) => lines.length));
    const rowH = maxLines * lineHeight + padY * 2;

    if (builder.y + rowH > MAX_Y) {
      builder.newPage();
      drawTableHead();
    }

    const rCtx = builder.ctx;
    if (rowIdx % 2 === 1) {
      rCtx.fillStyle = COLOR_SURFACE_ALT;
      rCtx.fillRect(MARGIN_X, builder.y, CONTENT_W, rowH);
    }

    let x = MARGIN_X;
    rCtx.textBaseline = 'top';
    columns.forEach((col, colIdx) => {
      if (col.checkbox) {
        const box = 22;
        const bx = x + col.width / 2 - box / 2;
        const by = builder.y + rowH / 2 - box / 2;
        rCtx.strokeStyle = COLOR_INK;
        rCtx.lineWidth = 2;
        rCtx.strokeRect(bx, by, box, box);
      } else {
        const weight = col.bold ? '600' : '400';
        const family = col.mono ? FONT_MONO : FONT_SANS;
        rCtx.font = `${weight} ${fontSize}px ${family}`;
        rCtx.fillStyle = col.color ? col.color(rowIdx) : col.bold ? COLOR_INK : COLOR_MUTED;
        rCtx.textAlign = col.align ?? 'left';
        const tx =
          col.align === 'right'
            ? x + col.width - padX
            : col.align === 'center'
              ? x + col.width / 2
              : x + padX;
        const lines = wrappedCols[colIdx];
        lines.forEach((line, li) => {
          rCtx.fillText(line, tx, builder.y + padY + li * lineHeight);
        });
      }
      x += col.width;
    });
    rCtx.textAlign = 'left';

    builder.y += rowH;
    rCtx.strokeStyle = COLOR_BORDER;
    rCtx.lineWidth = 1;
    rCtx.beginPath();
    rCtx.moveTo(MARGIN_X, builder.y);
    rCtx.lineTo(PAGE_W - MARGIN_X, builder.y);
    rCtx.stroke();
  });
}

async function ensureFontsReady() {
  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
  } catch {
    // Proceed with fallback system fonts if offline
  }
}

export async function exportPrintableGuidePdf(
  sheet: 'vaccines' | 'medicines' | 'droppings',
  vaccines: VaccineScheduleItem[],
  medicines: MedicineEntry[],
  droppings: DroppingsEntry[],
  format: ExportFormat = 'pdf'
): Promise<void> {
  await ensureFontsReady();
  const builder = createBuilder();

  if (sheet === 'vaccines') {
    drawHeader(
      builder,
      'Jagorar Kiwo · Takardar Liƙawa a Bango',
      'Jadawalin Alluran Riga-Kafi na Kaji (Broiler & Layer)',
      'Ajiye a bango kusa da ƙofar gidan dabbobi · Saka alamar (✓) idan an yi.'
    );

    drawTable(
      builder,
      [
        { label: 'Lokaci', width: 170, mono: true, bold: true },
        { label: 'Sunan Allura', width: 255, bold: true },
        { label: 'Hanyar Bayarwa', width: 245 },
        { label: 'Amfani', width: 336 },
        { label: 'An Yi?', width: 90, align: 'center', checkbox: true },
      ],
      vaccines.map((v) => [v.timingLabel, v.vaccineName, v.method, v.purpose, '']),
      { fontSize: 19, lineHeight: 26, padY: 16 }
    );

    builder.y += 28;
    const ruleText =
      'Dokar Allura 5: (1) Ajiye allura a sanyi (2–8 °C). (2) Yi amfani da ruwa mara chlorine. (3) Zuba garin madara (2g/L) minti 15 kafin allura. (4) Janye ruwa awa 2 kafin bayarwa. (5) Kammala cikin awa 2 — kada a ba da antibiotic kwana 1 kafin da kwana 2 bayan allura!';
    builder.ctx.font = `400 18px ${FONT_SANS}`;
    const lines = wrapText(builder.ctx, ruleText, CONTENT_W - 44);
    const boxH = lines.length * 26 + 40;
    if (builder.y + boxH > MAX_Y) builder.newPage();
    drawRoundedRect(builder.ctx, MARGIN_X, builder.y, CONTENT_W, boxH, 10);
    builder.ctx.fillStyle = COLOR_ACCENT_SOFT;
    builder.ctx.fill();
    builder.ctx.strokeStyle = COLOR_ACCENT;
    builder.ctx.lineWidth = 2;
    builder.ctx.stroke();

    builder.ctx.fillStyle = COLOR_INK;
    builder.ctx.textBaseline = 'top';
    lines.forEach((line, idx) => {
      builder.ctx.fillText(line, MARGIN_X + 22, builder.y + 20 + idx * 26);
    });

    await finalizeAndDownload(builder, 'jagorar-kiwo-allurar-kaji.pdf', format);
    return;
  }

  if (sheet === 'medicines') {
    drawHeader(
      builder,
      'Jagorar Kiwo · Takardar Liƙawa a Bango',
      'Teburin Magunguna, Adadin Sha da Lokacin Jira',
      'Karanta adadin (%) a jikin kowace kwalba ko leda kafin aunawa.'
    );

    drawTable(
      builder,
      [
        { label: 'Magani', width: 270, bold: true },
        { label: 'Adadin Sha / Amfani', width: 320, mono: true },
        { label: 'Tsawon Sha', width: 230 },
        { label: 'Lokacin Jira', width: 276 },
      ],
      medicines.map((m) => [
        m.commonHausaName,
        m.dosageLabel,
        m.durationLabel,
        m.withdrawalLabel,
      ]),
      { fontSize: 16, lineHeight: 22, padY: 11, padX: 10 }
    );

    await finalizeAndDownload(builder, 'jagorar-kiwo-magunguna.pdf', format);
    return;
  }

  drawHeader(
    builder,
    'Jagorar Kiwo · Takardar Liƙawa a Bango',
    'Jagorar Gane Cutar Kaji ta Launin Kashi',
    'Duba launin kashin kaji kullum da safe don gane matsala da wuri.'
  );

  drawTable(
    builder,
    [
      { label: 'Launi', width: 195, bold: true },
      { label: 'Matsayi', width: 165, bold: true },
      { label: 'Ma’ana', width: 356 },
      { label: 'Abin da za a yi', width: 380 },
    ],
    droppings.map((d) => [d.colorName, d.statusLabel, d.meaning, d.action]),
    { fontSize: 18, lineHeight: 25, padY: 14 }
  );

  await finalizeAndDownload(builder, 'jagorar-kiwo-kashi.pdf', format);
}

export interface FarmReportSummary {
  totalExpense: number;
  totalIncome: number;
  totalMortality: number;
  alive: number;
  mortalityPct: number;
  profit: number;
  costPerBird: number;
  expenseBreakdown: [string, number][];
}

export async function exportFarmReportPdf(
  batch: FarmBatch,
  animalName: string,
  summary: FarmReportSummary,
  entries: FarmEntry[],
  format: ExportFormat = 'pdf'
): Promise<void> {
  await ensureFontsReady();
  const builder = createBuilder();

  drawHeader(
    builder,
    'Jagorar Kiwo · Rahoton Lissafin Gona',
    batch.name,
    `${animalName} · Ranar farawa: ${batch.startDate} · Adadin farko: ${batch.initialCount}`
  );

  // 4 KPI Summary Cards
  const gap = 18;
  const cardW = (CONTENT_W - gap * 3) / 4;
  const cardH = 122;
  const kpis = [
    {
      label: 'Jumlar Kashewa',
      value: `₦${summary.totalExpense.toLocaleString()}`,
      sub: `₦${Math.round(summary.costPerBird).toLocaleString()} / dabba`,
      valueColor: COLOR_INK,
    },
    {
      label: 'Jumlar Ciniki',
      value: `₦${summary.totalIncome.toLocaleString()}`,
      sub: 'Kuɗin shiga',
      valueColor: COLOR_INK,
    },
    {
      label: summary.profit >= 0 ? 'Riba' : 'Asara',
      value: `₦${summary.profit.toLocaleString()}`,
      sub: summary.profit >= 0 ? 'Kariya mai kyau' : 'Rage kashewa',
      valueColor: summary.profit >= 0 ? COLOR_ACCENT : COLOR_DANGER,
    },
    {
      label: 'Masu Rai',
      value: `${summary.alive} / ${batch.initialCount}`,
      sub: `Mutuwa: ${summary.totalMortality} (${summary.mortalityPct.toFixed(1)}%)`,
      valueColor: summary.mortalityPct > 7 ? COLOR_DANGER : COLOR_INK,
    },
  ];

  kpis.forEach((kpi, i) => {
    const x = MARGIN_X + i * (cardW + gap);
    const { ctx } = builder;
    drawRoundedRect(ctx, x, builder.y, cardW, cardH, 10);
    ctx.fillStyle = COLOR_SURFACE_ALT;
    ctx.fill();
    ctx.strokeStyle = COLOR_BORDER;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textBaseline = 'top';
    ctx.fillStyle = COLOR_SOFT;
    ctx.font = `500 15px ${FONT_SANS}`;
    ctx.fillText(kpi.label, x + 16, builder.y + 18);

    ctx.fillStyle = kpi.valueColor;
    ctx.font = `700 24px ${FONT_MONO}`;
    ctx.fillText(kpi.value, x + 16, builder.y + 46);

    ctx.fillStyle = COLOR_MUTED;
    ctx.font = `400 14px ${FONT_SANS}`;
    ctx.fillText(kpi.sub, x + 16, builder.y + 84);
  });

  builder.y += cardH + 34;

  // Expense Breakdown Bars
  if (summary.expenseBreakdown.length > 0) {
    builder.ctx.fillStyle = COLOR_INK;
    builder.ctx.font = `700 22px ${FONT_SANS}`;
    builder.ctx.fillText('Inda kuɗin kashewa suka tafi', MARGIN_X, builder.y);
    builder.y += 34;

    for (const [cat, amt] of summary.expenseBreakdown) {
      if (builder.y + 48 > MAX_Y) builder.newPage();
      const pct = summary.totalExpense > 0 ? (amt / summary.totalExpense) * 100 : 0;
      const { ctx } = builder;
      ctx.font = `500 17px ${FONT_SANS}`;
      ctx.fillStyle = COLOR_INK;
      ctx.textAlign = 'left';
      ctx.fillText(cat, MARGIN_X, builder.y);

      ctx.font = `600 17px ${FONT_MONO}`;
      ctx.fillStyle = COLOR_MUTED;
      ctx.textAlign = 'right';
      ctx.fillText(`₦${amt.toLocaleString()} (${pct.toFixed(0)}%)`, PAGE_W - MARGIN_X, builder.y);
      ctx.textAlign = 'left';

      builder.y += 24;
      drawRoundedRect(ctx, MARGIN_X, builder.y, CONTENT_W, 12, 6);
      ctx.fillStyle = COLOR_BORDER;
      ctx.fill();
      if (pct > 0) {
        const barW = Math.max(12, (CONTENT_W * Math.min(100, pct)) / 100);
        drawRoundedRect(ctx, MARGIN_X, builder.y, barW, 12, 6);
        ctx.fillStyle = COLOR_ACCENT;
        ctx.fill();
      }
      builder.y += 28;
    }
    builder.y += 16;
  }

  // Ledger Table
  builder.ctx.fillStyle = COLOR_INK;
  builder.ctx.font = `700 22px ${FONT_SANS}`;
  builder.ctx.fillText(`Jerin Rubuce-Rubuce (${entries.length})`, MARGIN_X, builder.y);
  builder.y += 34;

  if (entries.length === 0) {
    builder.ctx.fillStyle = COLOR_SOFT;
    builder.ctx.font = `400 18px ${FONT_SANS}`;
    builder.ctx.fillText('Babu rubutu a wannan batch tukuna.', MARGIN_X, builder.y);
  } else {
    drawTable(
      builder,
      [
        { label: 'Kwanan Wata', width: 170, mono: true },
        { label: 'Rukuni / Bayani', width: 696 },
        {
          label: 'Adadi',
          width: 230,
          align: 'right',
          mono: true,
          bold: true,
          color: (idx) => {
            const e = entries[idx];
            if (e?.type === 'income') return COLOR_ACCENT;
            if (e?.type === 'mortality') return COLOR_DANGER;
            return COLOR_INK;
          },
        },
      ],
      entries.map((e) => [
        e.date,
        e.note ? `${e.category} — ${e.note}` : e.category,
        e.type === 'income'
          ? `+₦${e.amount.toLocaleString()}`
          : e.type === 'mortality'
            ? `-${e.amount} kai`
            : `-₦${e.amount.toLocaleString()}`,
      ]),
      { fontSize: 17, lineHeight: 24, padY: 12 }
    );
  }

  const slug = batch.name.toLowerCase().replace(/\s+/g, '_');
  await finalizeAndDownload(builder, `${slug}_rahoton_gona.pdf`, format);
}

export interface BlueprintPdfPlan {
  count: number;
  widthM: number;
  lengthM: number;
  widthFt: number;
  lengthFt: number;
  actualAreaM2: number;
  feeders: number;
  drinkers: number;
  chickTrays: number;
  heatBulbs200W: number;
  brooderRadiusM: number;
  litterBags: number;
  feederCost: number;
  drinkerCost: number;
  trayCost: number;
  bulbCost: number;
  brooderGuardCost: number;
  litterCost: number;
  footbathAndDisinfectant: number;
  buildingCost: number;
  grandTotal: number;
}

function loadSvgAsImage(svgEl: SVGSVGElement): Promise<HTMLImageElement> {
  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', '1100');
  clone.setAttribute('height', '513');
  // Force clean light print background even if app is in Dark Mode
  clone.style.backgroundColor = '#F2F6F3';
  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(clone);
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Ba a iya zana taswirar gidan kaji a PDF ba.'));
    };
    img.src = url;
  });
}

export async function exportHouseBlueprintPdf(
  svgEl: SVGSVGElement,
  plan: BlueprintPdfPlan,
  birdLabel: string,
  includeBuildingCost: boolean,
  format: ExportFormat = 'pdf'
): Promise<void> {
  await ensureFontsReady();
  const builder = createBuilder();

  drawHeader(
    builder,
    'Jagorar Kiwo · Zanen Gidan Kaji',
    `Zanen Gidan Kaji ${plan.count} (${birdLabel})`,
    `Girman gida: ${plan.lengthM}m × ${plan.widthM}m (${plan.lengthFt}ft × ${plan.widthFt}ft) · Faɗi: ${plan.actualAreaM2} m² · Fuskantar Gabas–Yamma`
  );

  // Render SVG Floorplan onto A4 page
  const svgImg = await loadSvgAsImage(svgEl);
  const drawW = CONTENT_W;
  const drawH = Math.round((drawW * 345) / 740);
  drawRoundedRect(builder.ctx, MARGIN_X, builder.y, drawW, drawH, 12);
  builder.ctx.fillStyle = '#F2F6F3';
  builder.ctx.fill();
  builder.ctx.drawImage(svgImg, MARGIN_X, builder.y, drawW, drawH);
  builder.ctx.strokeStyle = COLOR_BORDER;
  builder.ctx.lineWidth = 2;
  builder.ctx.stroke();
  builder.y += drawH + 30;

  // Equipment Checklist Grid (3 x 2)
  const equipItems = [
    { label: 'Kwanon Abinci', val: `${plan.feeders} guda` },
    { label: 'Kwanon Ruwa', val: `${plan.drinkers} guda` },
    { label: 'Tire na Ƙanana', val: `${plan.chickTrays} guda` },
    { label: 'Fitilar Zafi 200W', val: `${plan.heatBulbs200W} guda` },
    { label: 'Buhun Burji', val: `~${plan.litterBags} buhu` },
    { label: 'Zoben Brooder', val: `r = ${plan.brooderRadiusM}m` },
  ];

  const colGap = 16;
  const cellW = (CONTENT_W - colGap * 2) / 3;
  const cellH = 82;
  equipItems.forEach((item, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const x = MARGIN_X + col * (cellW + colGap);
    const y = builder.y + row * (cellH + 14);
    const { ctx } = builder;
    drawRoundedRect(ctx, x, y, cellW, cellH, 8);
    ctx.fillStyle = COLOR_SURFACE_ALT;
    ctx.fill();
    ctx.strokeStyle = COLOR_BORDER;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.textBaseline = 'top';
    ctx.fillStyle = COLOR_SOFT;
    ctx.font = `500 16px ${FONT_SANS}`;
    ctx.fillText(item.label, x + 16, y + 14);
    ctx.fillStyle = COLOR_INK;
    ctx.font = `700 22px ${FONT_MONO}`;
    ctx.fillText(item.val, x + 16, y + 40);
  });

  builder.y += cellH * 2 + 14 + 34;

  // Startup Budget Table
  builder.ctx.fillStyle = COLOR_INK;
  builder.ctx.font = `700 24px ${FONT_SERIF}`;
  builder.ctx.fillText('Kiyasin Kasafin Kuɗin Farawa (₦)', MARGIN_X, builder.y);
  builder.y += 38;

  const formatNaira = (n: number) => `₦${Math.round(n).toLocaleString('en-NG')}`;
  const budgetRows: string[][] = [
    [`Kwanon abinci (${plan.feeders} × ₦6,500)`, formatNaira(plan.feederCost)],
    [`Kwanon ruwa (${plan.drinkers} × ₦7,000)`, formatNaira(plan.drinkerCost)],
    [`Tire na ƙananan kaji (${plan.chickTrays} × ₦2,800)`, formatNaira(plan.trayCost)],
    [
      `Fitilar zafi (${plan.heatBulbs200W}) + zoben brooder`,
      formatNaira(plan.bulbCost + plan.brooderGuardCost),
    ],
    [
      `Burjin ƙasa (${plan.litterBags} buhu) + Footbath & disinfectant`,
      formatNaira(plan.litterCost + plan.footbathAndDisinfectant),
    ],
  ];
  if (includeBuildingCost) {
    budgetRows.push([
      `Kiyasin ginin ɗaki (${plan.actualAreaM2} m²: bulo, raga, zinc)`,
      formatNaira(plan.buildingCost),
    ]);
  }

  drawTable(
    builder,
    [
      { label: 'Abun Bukata', width: 836 },
      { label: 'Kiyasin Kuɗi', width: 260, align: 'right', mono: true, bold: true },
    ],
    budgetRows,
    { fontSize: 18, lineHeight: 24, padY: 14 }
  );

  builder.y += 24;
  if (builder.y + 110 > MAX_Y) builder.newPage();
  drawRoundedRect(builder.ctx, MARGIN_X, builder.y, CONTENT_W, 96, 10);
  builder.ctx.fillStyle = COLOR_ACCENT_SOFT;
  builder.ctx.fill();
  builder.ctx.strokeStyle = COLOR_ACCENT;
  builder.ctx.lineWidth = 2;
  builder.ctx.stroke();

  builder.ctx.textBaseline = 'middle';
  builder.ctx.fillStyle = COLOR_ACCENT;
  builder.ctx.font = `700 20px ${FONT_SANS}`;
  builder.ctx.textAlign = 'left';
  builder.ctx.fillText(
    includeBuildingCost ? 'Jimlar Gini + Kayan Aiki' : 'Jimlar Kayan Aiki Kaɗai',
    MARGIN_X + 26,
    builder.y + 48
  );
  builder.ctx.fillStyle = COLOR_INK;
  builder.ctx.font = `700 32px ${FONT_MONO}`;
  builder.ctx.textAlign = 'right';
  builder.ctx.fillText(formatNaira(plan.grandTotal), PAGE_W - MARGIN_X - 26, builder.y + 48);
  builder.ctx.textAlign = 'left';

  await finalizeAndDownload(builder, `zanen-gidan-kaji-${plan.count}.pdf`, format);
}

export interface AutopilotPdfTimelineRow {
  dateLabel: string;
  dayLabel: string;
  phase: string;
  action: string;
}

export interface AutopilotPdfPayload {
  title: string;
  speciesLabel: string;
  count: number;
  startDate: string;
  marketDate: string;
  totalCapital: number;
  expectedRevenue: number;
  netProfit: number;
  roiPct: number;
  breakEvenPrice: number;
  feedBags: number;
  bagWeightKg: number;
  mortalityPct: number;
  feedShiftPct: number;
  timeline: AutopilotPdfTimelineRow[];
}

export async function exportAutopilotPlanPdf(
  payload: AutopilotPdfPayload,
  format: ExportFormat = 'pdf'
): Promise<void> {
  await ensureFontsReady();
  const builder = createBuilder();

  drawHeader(
    builder,
    'Jagorar Kiwo · Tsarin Kiwo na Kai-Tsaye',
    payload.title,
    `${payload.speciesLabel} (${payload.count}) · Farawa: ${payload.startDate} → Kasuwa: ${payload.marketDate} · Buhunan abinci: ~${payload.feedBags} (${payload.bagWeightKg}kg)`
  );

  const fmtN = (n: number) => `₦${Math.round(n).toLocaleString('en-NG')}`;
  const gap = 18;
  const cardW = (CONTENT_W - gap * 3) / 4;
  const cardH = 118;
  const kpis = [
    { label: 'Jarinsu / Kashewa', value: fmtN(payload.totalCapital), sub: `Abinci: ${payload.feedShiftPct >= 0 ? '+' : ''}${payload.feedShiftPct}%`, color: COLOR_INK },
    { label: 'Hasashen Ciniki', value: fmtN(payload.expectedRevenue), sub: `Mutuwa: ${payload.mortalityPct}%`, color: COLOR_INK },
    { label: payload.netProfit >= 0 ? 'Hasashen Riba' : 'Hasashen Asara', value: fmtN(payload.netProfit), sub: `ROI: ${payload.roiPct.toFixed(1)}%`, color: payload.netProfit >= 0 ? COLOR_ACCENT : COLOR_DANGER },
    { label: 'Farashin Fita (Break-Even)', value: fmtN(payload.breakEvenPrice), sub: 'kowace dabba', color: COLOR_INK },
  ];

  kpis.forEach((kpi, i) => {
    const x = MARGIN_X + i * (cardW + gap);
    const { ctx } = builder;
    drawRoundedRect(ctx, x, builder.y, cardW, cardH, 10);
    ctx.fillStyle = COLOR_SURFACE_ALT;
    ctx.fill();
    ctx.strokeStyle = COLOR_BORDER;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textBaseline = 'top';
    ctx.fillStyle = COLOR_SOFT;
    ctx.font = `500 14px ${FONT_SANS}`;
    ctx.fillText(kpi.label, x + 14, builder.y + 16);

    ctx.fillStyle = kpi.color;
    ctx.font = `700 22px ${FONT_MONO}`;
    ctx.fillText(kpi.value, x + 14, builder.y + 46);

    ctx.fillStyle = COLOR_MUTED;
    ctx.font = `400 14px ${FONT_SANS}`;
    ctx.fillText(kpi.sub, x + 14, builder.y + 82);
  });

  builder.y += cardH + 34;
  builder.ctx.fillStyle = COLOR_INK;
  builder.ctx.font = `700 24px ${FONT_SERIF}`;
  builder.ctx.fillText('Jadawalin Ayyuka da Kwanakin Kalanda', MARGIN_X, builder.y);
  builder.y += 38;

  drawTable(
    builder,
    [
      { label: 'Kwanan Wata', width: 175, mono: true, bold: true },
      { label: 'Lokaci', width: 145, mono: true },
      { label: 'Mataki', width: 220, bold: true },
      { label: 'Abin da za a yi', width: 470 },
      { label: 'An Yi?', width: 86, align: 'center', checkbox: true },
    ],
    payload.timeline.map((row) => [row.dateLabel, row.dayLabel, row.phase, row.action, '']),
    { fontSize: 16, lineHeight: 22, padY: 12, padX: 10 }
  );

  const safeSlug = payload.speciesLabel.toLowerCase().replace(/\s+/g, '_');
  await finalizeAndDownload(builder, `tsarin_kiwo_${safeSlug}_${payload.count}.pdf`, format);
}
