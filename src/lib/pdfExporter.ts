import { jsPDF } from 'jspdf';
import {
  ALPHABET_WORDS,
  applyCaseMode,
  COLOUR_CATALOG,
  encodeBookCode,
  generateCodingChallenge,
  generateKidSudoku,
  generateMathProblems,
  generateMaze,
  getThemeMeta,
  sanitizeChildName,
  SHAPE_CATALOG,
} from './worksheetEngines';

export type TracingStyleMode = 'dotted' | 'dashed' | 'grey' | 'solid' | 'blank' | 'hollow';
export type CaseMode = 'title' | 'upper' | 'lower' | 'original';
export type DifficultyMode = 'beginner' | 'intermediate' | 'advanced';

function getDims(format: 'a4' | 'letter', orientation: 'portrait' | 'landscape') {
  const baseW = format === 'a4' ? 210 : 215.9;
  const baseH = format === 'a4' ? 297 : 279.4;
  return orientation === 'portrait' ? { w: baseW, h: baseH } : { w: baseH, h: baseW };
}

function drawRulingLine(
  doc: jsPDF,
  x: number,
  y: number,
  width: number,
  heightMm: number,
  bw: boolean,
  accentRgb: [number, number, number]
) {
  const top = y;
  const mid = y + heightMm * 0.5;
  const base = y + heightMm;
  doc.setLineDashPattern([], 0);
  doc.setLineWidth(0.28);
  doc.setDrawColor(bw ? 130 : 120, bw ? 130 : 158, bw ? 130 : 185);
  doc.line(x, top, x + width, top);

  doc.setLineDashPattern([1.8, 1.8], 0);
  doc.setDrawColor(bw ? 165 : 170, bw ? 165 : 180, bw ? 165 : 194);
  doc.line(x, mid, x + width, mid);

  doc.setLineDashPattern([], 0);
  doc.setLineWidth(0.45);
  doc.setDrawColor(bw ? 90 : accentRgb[0], bw ? 90 : accentRgb[1], bw ? 90 : accentRgb[2]);
  doc.line(x, base, x + width, base);
}

function drawThemeMotif(doc: jsPDF, cx: number, cy: number, r: number, bw: boolean, themeId?: string) {
  const theme = getThemeMeta(themeId);
  const [cr, cg, cb] = bw ? [110, 110, 110] : theme.rgb;
  doc.setDrawColor(cr, cg, cb);
  doc.setFillColor(cr, cg, cb);
  doc.setLineWidth(0.3);

  if (theme.id === 'space' || theme.id === 'princess-fantasy') {
    // 5-point crisp star
    const pts: Array<[number, number]> = [];
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? r * 1.15 : r * 0.5;
      pts.push([cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad]);
    }
    doc.lines(
      pts.slice(1).map((p, i) => [p[0] - pts[i][0], p[1] - pts[i][1]]),
      pts[0][0],
      pts[0][1],
      [1, 1],
      bw ? 'S' : 'F',
      true
    );
    return;
  }

  if (theme.id === 'ocean') {
    // Gentle concentric water bubbles
    doc.circle(cx - r * 0.4, cy + r * 0.1, r * 0.55, bw ? 'S' : 'F');
    doc.circle(cx + r * 0.55, cy - r * 0.45, r * 0.35, 'S');
    return;
  }

  if (theme.id === 'flowers' || theme.id === 'nature' || theme.id === 'seasonal') {
    for (let i = 0; i < 5; i++) {
      const ang = (i * Math.PI * 2) / 5;
      doc.circle(cx + Math.cos(ang) * r * 0.85, cy + Math.sin(ang) * r * 0.85, r * 0.5, bw ? 'S' : 'F');
    }
    doc.setFillColor(bw ? 170 : 229, bw ? 170 : 178, bw ? 170 : 42);
    doc.circle(cx, cy, r * 0.42, 'F');
    return;
  }

  // Calm geometric emblem for remaining themes
  doc.roundedRect(cx - r, cy - r * 0.75, r * 2, r * 1.5, r * 0.45, r * 0.45, 'S');
  doc.circle(cx, cy, r * 0.38, bw ? 'S' : 'F');
}

function drawHeaderAndFooter(
  doc: jsPDF,
  w: number,
  h: number,
  title: string,
  childName: string,
  bw: boolean,
  subtitle?: string,
  themeId?: string,
  pageLabel?: string
) {
  const m = 13;
  const theme = getThemeMeta(themeId);
  const [ar, ag, ab] = bw ? [90, 90, 90] : theme.rgb;

  doc.setLineWidth(0.55);
  doc.setDrawColor(bw ? 120 : 210, bw ? 120 : 204, bw ? 120 : 194);
  doc.roundedRect(m, m, w - m * 2, h - m * 2, 4, 4);

  if (!bw) {
    doc.setFillColor(ar, ag, ab);
    doc.rect(m + 4, m + 0.5, w - m * 2 - 8, 1.8, 'F');
  }

  drawThemeMotif(doc, m + 9, m + 10.5, 2.2, bw, themeId);

  doc.setTextColor(31, 41, 55);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13.5);
  doc.text(title.slice(0, 48), m + 15, m + 11.5);

  if (subtitle) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(82, 96, 113);
    doc.text(subtitle.slice(0, 72), m + 15, m + 16.5);
  }

  doc.setTextColor(31, 41, 55);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Name: ${childName || '________________'}`, w - m - 5, m + 11, { align: 'right' });
  doc.text('Date: ____________', w - m - 5, m + 16.5, { align: 'right' });

  doc.setLineWidth(0.25);
  doc.setDrawColor(bw ? 200 : 226, bw ? 200 : 220, bw ? 200 : 210);
  doc.line(m + 4, m + 20.5, w - m - 4, m + 20.5);

  const fy = h - m - 9.5;
  doc.line(m + 4, fy - 4, w - m - 4, fy - 4);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(ar, ag, ab);
  doc.text(`Well done${childName ? `, ${childName}` : ''}! Little Steps. Beautiful Learning.`, m + 5, fy + 2.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  const footRight = pageLabel ? `bloomkids.org · ${pageLabel}` : 'bloomkids.org';
  doc.text(footRight, w - m - 5, fy + 2.5, { align: 'right' });
}

function drawStyledGuideText(
  doc: jsPDF,
  text: string,
  x: number,
  y: number,
  fontSizePt: number,
  style: TracingStyleMode,
  cursive: boolean,
  bw: boolean,
  rowIndex: number,
  accentRgb: [number, number, number]
) {
  if (style === 'blank') return;

  doc.setFont('helvetica', cursive ? 'italic' : 'bold');
  doc.setFontSize(fontSizePt);

  if (style === 'solid') {
    doc.setTextColor(bw ? 45 : accentRgb[0], bw ? 45 : accentRgb[1], bw ? 45 : accentRgb[2]);
    doc.text(text, x, y);
    return;
  }

  if (style === 'hollow') {
    doc.setDrawColor(115, 125, 138);
    doc.setLineWidth(0.32);
    doc.setLineDashPattern([], 0);
    doc.text(text, x, y, { renderingMode: 'stroke' });
    return;
  }

  if (style === 'dashed') {
    doc.setDrawColor(Math.min(200, 110 + rowIndex * 20), Math.min(205, 120 + rowIndex * 18), Math.min(215, 135 + rowIndex * 15));
    doc.setLineWidth(0.34);
    doc.setLineDashPattern([1.2, 1.1], 0);
    doc.text(text, x, y, { renderingMode: 'stroke' });
    doc.setLineDashPattern([], 0);
    return;
  }

  if (style === 'dotted') {
    // True dotted stroke rendering in jsPDF
    doc.setDrawColor(Math.min(198, 108 + rowIndex * 22), Math.min(204, 116 + rowIndex * 20), Math.min(214, 128 + rowIndex * 16));
    doc.setLineWidth(0.45);
    doc.setLineDashPattern([0.35, 1.25], 0);
    doc.text(text, x, y, { renderingMode: 'stroke' });
    doc.setLineDashPattern([], 0);
    return;
  }

  // Light grey guide fading progressively
  const shade = Math.min(220, 140 + rowIndex * 22);
  doc.setTextColor(shade, shade, shade);
  doc.text(text, x, y);
}

function drawNameTracingPage(
  doc: jsPDF,
  opts: {
    name: string;
    customTitle?: string;
    format: 'a4' | 'letter';
    orientation: 'portrait' | 'landscape';
    bwMode: boolean;
    lang: 'fr' | 'en';
    cursive: boolean;
    letterHeightMm: number;
    caseMode: CaseMode;
    showArrows: boolean;
    styleMode: TracingStyleMode;
    repetitions?: number;
    difficulty?: DifficultyMode;
    theme?: string;
    pageNumber?: number;
    totalPages?: number;
  }
) {
  const { w, h } = getDims(opts.format, opts.orientation);
  const theme = getThemeMeta(opts.theme);
  const rawName = sanitizeChildName(opts.name) || 'Olivia';
  const display = applyCaseMode(rawName, opts.caseMode);
  const diff = opts.difficulty || 'beginner';
  const heightMm =
    diff === 'beginner' ? Math.max(opts.letterHeightMm, 14) : diff === 'advanced' ? Math.min(opts.letterHeightMm, 10) : opts.letterHeightMm;

  const pageLabel = opts.pageNumber && opts.totalPages ? `Page ${opts.pageNumber} of ${opts.totalPages}` : undefined;
  const headerTitle = opts.customTitle?.trim() || `Name Tracing: ${display}`;

  drawHeaderAndFooter(
    doc,
    w,
    h,
    headerTitle,
    display,
    opts.bwMode,
    opts.showArrows ? 'Start at the green dot. Trace slowly, then try on your own.' : 'Trace along the guides, then practice below.',
    theme.id,
    pageLabel
  );

  // Clean hero display name at top
  const m = 18;
  drawThemeMotif(doc, m + 12, 49, 4, opts.bwMode, theme.id);
  drawThemeMotif(doc, w - m - 12, 49, 4, opts.bwMode, theme.id);

  doc.setFont('helvetica', opts.cursive ? 'italic' : 'bold');
  const heroFontSize = Math.min(44, Math.max(20, 410 / Math.max(4, display.length * 1.9)));
  doc.setFontSize(heroFontSize);
  const [ar, ag, ab] = opts.bwMode ? [40, 40, 40] : theme.rgb;
  doc.setTextColor(ar, ag, ab);
  doc.text(display, w / 2, 53.5, { align: 'center' });

  const usableH = h - 98;
  const rowStep = Math.max(heightMm + 11, 22);
  const rows = Math.min(8, Math.max(4, Math.floor(usableH / rowStep)));
  const startY = 66;
  const lineW = w - m * 2;
  const rawPt = Math.round(heightMm * 2.45);
  const maxCopiesByLen = display.length <= 5 ? 4 : display.length <= 9 ? 3 : display.length <= 14 ? 2 : 1;
  const copies = Math.max(1, Math.min(opts.repetitions || 3, maxCopiesByLen));
  const cellW = (lineW - 8) / copies;
  const fitPt = Math.min(rawPt, Math.max(14, (cellW * 2.8) / Math.max(3, display.length * 0.65)));

  for (let r = 0; r < rows; r++) {
    const ry = startY + r * rowStep;
    drawRulingLine(doc, m, ry, lineW, heightMm, opts.bwMode, theme.rgb);

    const isBlankRow =
      opts.styleMode === 'blank' || (diff === 'advanced' ? r >= rows - 3 : diff === 'intermediate' ? r >= rows - 2 : r === rows - 1);

    if (!isBlankRow) {
      const effectiveStyle: TracingStyleMode =
        r === 0 && (opts.styleMode === 'dotted' || opts.styleMode === 'dashed') ? 'solid' : opts.styleMode;

      for (let c = 0; c < copies; c++) {
        const tx = m + 6 + c * cellW;
        if (opts.showArrows && c === 0) {
          doc.setFillColor(opts.bwMode ? 70 : 44, opts.bwMode ? 70 : 127, opts.bwMode ? 70 : 101);
          doc.circle(tx - 2.6, ry + heightMm * 0.56, 1.3, 'F');
        }
        drawStyledGuideText(doc, display, tx, ry + heightMm - 1.1, fitPt, effectiveStyle, opts.cursive, opts.bwMode, r, theme.rgb);
      }
    }
  }
}

export function exportNameTracingPdf(opts: {
  names: string[];
  customTitle?: string;
  format: 'a4' | 'letter';
  orientation: 'portrait' | 'landscape';
  bwMode: boolean;
  lang: 'fr' | 'en';
  cursive: boolean;
  letterHeightMm: number;
  caseMode: CaseMode;
  showArrows: boolean;
  styleMode: TracingStyleMode;
  repetitions?: number;
  difficulty?: DifficultyMode;
  theme?: string;
}) {
  const doc = new jsPDF({
    orientation: opts.orientation,
    unit: 'mm',
    format: opts.format === 'a4' ? 'a4' : 'letter',
  });
  const list = opts.names.length > 0 ? opts.names.slice(0, 60) : ['Olivia'];
  list.forEach((name, idx) => {
    if (idx > 0) doc.addPage();
    drawNameTracingPage(doc, {
      ...opts,
      name,
      pageNumber: idx + 1,
      totalPages: list.length,
    });
  });
  const safeSlug =
    list.length === 1
      ? sanitizeChildName(list[0]).toLowerCase().replace(/\s+/g, '-')
      : `class-${list.length}-students`;
  doc.save(`bloomkids-name-${safeSlug || 'worksheet'}.pdf`);
}

export function exportLettersOrNumbersPdf(opts: {
  kind: 'letters' | 'numbers';
  startLetter: string;
  letterCase?: 'upper' | 'lower' | 'both';
  numberStart?: number;
  numberMax: number;
  repetitions?: number;
  cursive: boolean;
  childName: string;
  format: 'a4' | 'letter';
  bwMode: boolean;
  lang: 'fr' | 'en';
  theme?: string;
}) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: opts.format });
  const { w, h } = getDims(opts.format, 'portrait');
  const theme = getThemeMeta(opts.theme);
  const startNum = opts.numberStart ?? (opts.numberMax > 10 && opts.numberMax <= 20 ? 11 : 0);
  const title =
    opts.kind === 'letters'
      ? `Alphabet Tracing (${opts.startLetter}…)`
      : `Number Tracing (${startNum}–${opts.numberMax})`;

  drawHeaderAndFooter(
    doc,
    w,
    h,
    title,
    opts.childName,
    opts.bwMode,
    opts.kind === 'letters' ? 'Trace each letter smoothly along the guides.' : 'Count the dots, then trace each number.',
    theme.id,
    'Page 1 of 1'
  );

  const items: string[] = [];
  if (opts.kind === 'letters') {
    const startIdx = Math.max(0, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.indexOf(opts.startLetter.toUpperCase()));
    for (let i = 0; i < 5; i++) {
      items.push('ABCDEFGHIJKLMNOPQRSTUVWXYZ'[(startIdx + i) % 26]);
    }
  } else {
    const maxCount = 6;
    const span = Math.max(1, opts.numberMax - startNum);
    const step = span > maxCount - 1 ? Math.max(1, Math.floor(span / (maxCount - 1))) : 1;
    for (let i = startNum; i <= opts.numberMax && items.length < maxCount; i += step) {
      items.push(String(i));
    }
  }

  const m = 18;
  const reps = Math.max(2, Math.min(5, opts.repetitions || 4));
  let y = 44;
  items.forEach((glyph) => {
    drawRulingLine(doc, m + 30, y, w - m * 2 - 30, 15, opts.bwMode, theme.rgb);
    const labelText =
      opts.kind === 'letters'
        ? opts.letterCase === 'both'
          ? `${glyph}${glyph.toLowerCase()}`
          : opts.letterCase === 'lower' || opts.cursive
          ? glyph.toLowerCase()
          : glyph
        : glyph;

    doc.setFont('helvetica', opts.cursive && opts.kind === 'letters' ? 'italic' : 'bold');
    doc.setFontSize(opts.kind === 'letters' && opts.letterCase === 'both' ? 24 : 30);
    doc.setTextColor(opts.bwMode ? 40 : theme.rgb[0], opts.bwMode ? 40 : theme.rgb[1], opts.bwMode ? 40 : theme.rgb[2]);
    doc.text(labelText, m + 4, y + 13);

    if (opts.kind === 'letters') {
      const word = ALPHABET_WORDS[glyph]?.en || glyph;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(82, 96, 113);
      doc.text(word, m + 4, y + 20);
    } else {
      const n = Math.min(10, Number(glyph));
      for (let d = 0; d < n; d++) {
        doc.setFillColor(opts.bwMode ? 120 : theme.rgb[0], opts.bwMode ? 120 : theme.rgb[1], opts.bwMode ? 120 : theme.rgb[2]);
        doc.circle(m + 2 + (d % 5) * 4.4, y + 19.5 + Math.floor(d / 5) * 4.2, 1.35, 'F');
      }
    }

    const colSpan = (w - m * 2 - 34) / reps;
    for (let c = 0; c < reps; c++) {
      const tx = m + 36 + c * colSpan;
      drawStyledGuideText(
        doc,
        labelText,
        tx,
        y + 13,
        opts.kind === 'letters' && opts.letterCase === 'both' ? 24 : 29,
        c === reps - 1 ? 'blank' : 'dotted',
        opts.cursive && opts.kind === 'letters',
        opts.bwMode,
        c,
        theme.rgb
      );
    }
    y += 37;
  });

  doc.save(`bloomkids-${opts.kind}.pdf`);
}

function drawShapeVector(doc: jsPDF, shapeId: string, cx: number, cy: number, r: number, dashed: boolean, bw: boolean, rgb: [number, number, number]) {
  doc.setDrawColor(dashed ? 125 : bw ? 50 : rgb[0], dashed ? 135 : bw ? 50 : rgb[1], dashed ? 148 : bw ? 50 : rgb[2]);
  doc.setLineWidth(dashed ? 0.65 : 0.9);
  doc.setLineDashPattern(dashed ? [1.8, 1.8] : [], 0);

  if (shapeId === 'circle') {
    doc.circle(cx, cy, r, 'S');
  } else if (shapeId === 'square') {
    doc.rect(cx - r, cy - r, r * 2, r * 2, 'S');
  } else if (shapeId === 'rectangle') {
    doc.rect(cx - r * 1.25, cy - r * 0.72, r * 2.5, r * 1.44, 'S');
  } else if (shapeId === 'oval') {
    doc.ellipse(cx, cy, r * 1.22, r * 0.76, 'S');
  } else if (shapeId === 'triangle') {
    doc.triangle(cx, cy - r, cx - r * 1.05, cy + r * 0.85, cx + r * 1.05, cy + r * 0.85, 'S');
  } else if (shapeId === 'star') {
    const pts: Array<[number, number]> = [];
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? r * 1.05 : r * 0.48;
      pts.push([cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad]);
    }
    doc.lines(pts.slice(1).map((p, i) => [p[0] - pts[i][0], p[1] - pts[i][1]]), pts[0][0], pts[0][1], [1, 1], 'S', true);
  } else if (shapeId === 'heart') {
    // Smooth geometric heart approximation using line segments
    const pts: Array<[number, number]> = [];
    for (let i = 0; i <= 32; i++) {
      const t = (i / 32) * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      pts.push([cx + (hx / 18) * r, cy + (hy / 18) * r + r * 0.08]);
    }
    doc.lines(pts.slice(1).map((p, i) => [p[0] - pts[i][0], p[1] - pts[i][1]]), pts[0][0], pts[0][1], [1, 1], 'S', true);
  }
  doc.setLineDashPattern([], 0);
}

export function exportShapesPdf(opts: {
  selectedShape: 'all' | 'circle' | 'square' | 'triangle' | 'rectangle' | 'star' | 'heart' | 'oval';
  childName: string;
  format: 'a4' | 'letter';
  bwMode: boolean;
  theme?: string;
}) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: opts.format });
  const { w, h } = getDims(opts.format, 'portrait');
  const theme = getThemeMeta(opts.theme);
  const shapes = opts.selectedShape === 'all' ? SHAPE_CATALOG.slice(0, 6) : SHAPE_CATALOG.filter((s) => s.id === opts.selectedShape);

  drawHeaderAndFooter(
    doc,
    w,
    h,
    opts.selectedShape === 'all' ? 'Shape Tracing Practice' : `Trace the ${shapes[0]?.label || 'Shape'}`,
    opts.childName,
    opts.bwMode,
    'Trace each dashed shape carefully, then colour inside.',
    theme.id,
    'Page 1 of 1'
  );

  const m = 18;
  if (opts.selectedShape === 'all') {
    const colW = (w - m * 2 - 8) / 2;
    shapes.forEach((sh, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const bx = m + col * (colW + 8);
      const by = 42 + row * 68;
      doc.setDrawColor(226, 220, 210);
      doc.setLineWidth(0.35);
      doc.roundedRect(bx, by, colW, 60, 4, 4);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(31, 41, 55);
      doc.text(sh.label, bx + 6, by + 10);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(82, 96, 113);
      doc.text(sh.sides, bx + 6, by + 15);
      drawShapeVector(doc, sh.id, bx + colW * 0.3, by + 38, 13, false, opts.bwMode, theme.rgb);
      drawShapeVector(doc, sh.id, bx + colW * 0.72, by + 38, 13, true, opts.bwMode, theme.rgb);
    });
  } else {
    const sh = shapes[0];
    drawShapeVector(doc, sh.id, w / 2, 92, 34, true, opts.bwMode, theme.rgb);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(31, 41, 55);
    doc.text(`${sh.label} — ${sh.sides}`, w / 2, 146, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(82, 96, 113);
    doc.text(sh.tip, w / 2, 154, { align: 'center' });

    for (let i = 0; i < 3; i++) {
      drawShapeVector(doc, sh.id, 48 + i * 57, 190, 15, i > 0, opts.bwMode, theme.rgb);
    }
    drawRulingLine(doc, m, 224, w - m * 2, 14, opts.bwMode, theme.rgb);
    drawStyledGuideText(doc, sh.label, m + 10, 236.5, 26, 'dotted', false, opts.bwMode, 0, theme.rgb);
    drawStyledGuideText(doc, sh.label, m + 88, 236.5, 26, 'dotted', false, opts.bwMode, 1, theme.rgb);
  }

  doc.save(`bloomkids-shapes-${opts.selectedShape}.pdf`);
}

export function exportColoursPdf(opts: {
  activity: 'identify' | 'matching' | 'colouring';
  childName: string;
  format: 'a4' | 'letter';
  bwMode: boolean;
}) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: opts.format });
  const { w, h } = getDims(opts.format, 'portrait');
  const titleMap = {
    identify: 'Colour Identification & Tracing',
    matching: 'Match the Colour Words',
    colouring: 'Simple Colouring Shapes',
  };
  drawHeaderAndFooter(
    doc,
    w,
    h,
    titleMap[opts.activity],
    opts.childName,
    opts.bwMode,
    'Say each colour out loud, then trace or colour the matching shape.',
    'flowers',
    'Page 1 of 1'
  );

  const m = 18;
  const list = COLOUR_CATALOG.slice(0, 6);
  if (opts.activity === 'matching') {
    const right = [list[2], list[4], list[0], list[5], list[1], list[3]];
    list.forEach((col, i) => {
      const y = 50 + i * 33;
      doc.setFillColor(opts.bwMode ? 225 : col.rgb[0], opts.bwMode ? 225 : col.rgb[1], opts.bwMode ? 225 : col.rgb[2]);
      doc.circle(m + 22, y + 6, 9, opts.bwMode ? 'S' : 'F');
      doc.setDrawColor(100, 116, 139);
      doc.circle(m + 52, y + 6, 2, 'S');
      doc.circle(w - m - 62, y + 6, 2, 'S');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.setTextColor(31, 41, 55);
      doc.text(right[i].label, w - m - 52, y + 10);
    });
  } else {
    list.forEach((col, i) => {
      const y = 46 + i * 34;
      doc.setDrawColor(226, 220, 210);
      doc.roundedRect(m, y, w - m * 2, 27, 3, 3);
      doc.setFillColor(opts.bwMode ? 245 : col.rgb[0], opts.bwMode ? 245 : col.rgb[1], opts.bwMode ? 245 : col.rgb[2]);
      doc.setDrawColor(82, 96, 113);
      doc.circle(m + 15, y + 13.5, 8, opts.activity === 'colouring' || opts.bwMode ? 'S' : 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.setTextColor(31, 41, 55);
      doc.text(col.label, m + 30, y + 11.5);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(82, 96, 113);
      doc.text(`Example: ${col.objectHint}`, m + 30, y + 17.5);
      drawStyledGuideText(doc, col.label, m + 92, y + 17.5, 22, 'dotted', false, opts.bwMode, 0, col.rgb);
    });
  }

  doc.save(`bloomkids-colours-${opts.activity}.pdf`);
}

export function exportWordsPdf(opts: {
  words: string[];
  repetitions: number;
  styleMode: TracingStyleMode;
  cursive: boolean;
  childName: string;
  format: 'a4' | 'letter';
  bwMode: boolean;
  theme?: string;
}) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: opts.format });
  const { w, h } = getDims(opts.format, 'portrait');
  const theme = getThemeMeta(opts.theme);
  drawHeaderAndFooter(
    doc,
    w,
    h,
    'Custom Word Tracing Practice',
    opts.childName,
    opts.bwMode,
    'Trace each word neatly along the three-line guides.',
    theme.id,
    'Page 1 of 1'
  );

  const m = 18;
  const words = (opts.words.length > 0 ? opts.words : ['sun', 'leaf', 'play', 'kind', 'read']).slice(0, 6);
  const step = Math.min(34, (h - 86) / words.length);
  const reps = Math.max(1, Math.min(4, opts.repetitions));
  const colW = (w - m * 2 - 6) / reps;

  words.forEach((word, i) => {
    const ry = 46 + i * step;
    drawRulingLine(doc, m, ry, w - m * 2, 13, opts.bwMode, theme.rgb);
    const pt = Math.min(26, Math.max(14, (colW * 2.5) / Math.max(3, word.length * 0.7)));
    for (let c = 0; c < reps; c++) {
      drawStyledGuideText(
        doc,
        word,
        m + 5 + c * colW,
        ry + 11.8,
        pt,
        c === 0 && opts.styleMode === 'dotted' ? 'solid' : opts.styleMode,
        opts.cursive,
        opts.bwMode,
        c,
        theme.rgb
      );
    }
  });

  doc.save('bloomkids-word-tracing.pdf');
}

export function exportHandwritingSentencesPdf(opts: {
  sentences: string[];
  cursive: boolean;
  styleMode: TracingStyleMode;
  childName: string;
  format: 'a4' | 'letter';
  bwMode: boolean;
  theme?: string;
}) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: opts.format });
  const { w, h } = getDims(opts.format, 'portrait');
  const theme = getThemeMeta(opts.theme);
  drawHeaderAndFooter(
    doc,
    w,
    h,
    'Handwriting Sentence Practice',
    opts.childName,
    opts.bwMode,
    'Read the sentence aloud, trace it carefully, then copy it on the blank line below.',
    theme.id,
    'Page 1 of 1'
  );

  const m = 18;
  const list = (opts.sentences.length > 0 ? opts.sentences : ['I can try my best today.']).slice(0, 4);
  let y = 46;

  list.forEach((sentence) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(opts.bwMode ? 40 : theme.rgb[0], opts.bwMode ? 40 : theme.rgb[1], opts.bwMode ? 40 : theme.rgb[2]);
    doc.text(sentence.slice(0, 62), m, y);

    drawRulingLine(doc, m, y + 6, w - m * 2, 12, opts.bwMode, theme.rgb);
    drawStyledGuideText(doc, sentence.slice(0, 56), m + 3, y + 16.8, 17, opts.styleMode, opts.cursive, opts.bwMode, 1, theme.rgb);

    drawRulingLine(doc, m, y + 26, w - m * 2, 12, opts.bwMode, theme.rgb);
    y += 50;
  });

  doc.save('bloomkids-handwriting-practice.pdf');
}

export function exportMathsPdf(opts: {
  mode: 'counting' | 'comparing' | 'add10' | 'sub10' | 'complements10' | 'add20' | 'ce1-ops' | 'tables';
  tableOf: number;
  seed: number;
  childName: string;
  includeKey: boolean;
  format: 'a4' | 'letter';
  bwMode: boolean;
  lang: 'fr' | 'en';
}) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: opts.format });
  const { w, h } = getDims(opts.format, 'portrait');
  const probs = generateMathProblems(opts.mode, opts.seed, opts.tableOf, 8, 8);
  const label =
    opts.mode === 'tables'
      ? `Times Table ×${opts.tableOf}`
      : opts.mode === 'complements10'
      ? 'Number Bonds to 10'
      : 'Math Practice Worksheet';

  drawHeaderAndFooter(doc, w, h, label, opts.childName, opts.bwMode, 'Work through each box step by step.', 'animals', opts.includeKey ? 'Page 1 of 2' : 'Page 1 of 1');

  const colW = (w - 42) / 2;
  probs.forEach((p, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 18 + col * (colW + 6);
    const y = 44 + row * 48;
    doc.setDrawColor(opts.bwMode ? 190 : 226, opts.bwMode ? 190 : 220, opts.bwMode ? 190 : 210);
    doc.setLineWidth(0.35);
    doc.roundedRect(x, y, colW, 38, 3, 3);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(17);
    doc.setTextColor(31, 41, 55);
    doc.text(p.prompt, x + 8, y + 16);

    if (p.visualCountA && p.visualCountA <= 10) {
      for (let d = 0; d < p.visualCountA; d++) {
        doc.setFillColor(opts.bwMode ? 115 : 47, opts.bwMode ? 115 : 125, opts.bwMode ? 115 : 165);
        doc.circle(x + 9 + d * 6, y + 28, 2, 'F');
      }
    }
  });

  if (opts.includeKey) {
    doc.addPage();
    drawHeaderAndFooter(doc, w, h, `${label} — Answer Key`, opts.childName, opts.bwMode, 'For parents and teachers', 'animals', 'Page 2 of 2');
    probs.forEach((p, idx) => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(14);
      doc.setTextColor(31, 41, 55);
      doc.text(`${idx + 1}. ${p.prompt.replace('___', p.answer)}`, 22, 52 + idx * 14);
    });
  }

  doc.save(`bloomkids-math-${opts.mode}.pdf`);
}

export function exportLogicPdf(opts: {
  type: 'maze' | 'sudoku' | 'coding';
  gridSize: number;
  seed: number;
  childName: string;
  includeKey: boolean;
  format: 'a4' | 'letter';
  bwMode: boolean;
  lang: 'fr' | 'en';
}) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: opts.format });
  const { w, h } = getDims(opts.format, 'portrait');
  const titleMap = {
    maze: 'Printable Garden Maze',
    sudoku: `Kid Sudoku ${opts.gridSize}×${opts.gridSize}`,
    coding: 'Unplugged Arrow Coding',
  };
  drawHeaderAndFooter(doc, w, h, titleMap[opts.type], opts.childName, opts.bwMode, undefined, 'nature', opts.includeKey ? 'Page 1 of 2' : 'Page 1 of 1');

  if (opts.type === 'maze') {
    const maze = generateMaze(opts.gridSize, opts.seed);
    const board = 138;
    const cell = board / maze.size;
    const ox = (w - board) / 2;
    const oy = 60;
    doc.setLineWidth(1);
    doc.setDrawColor(31, 41, 55);
    maze.cells.forEach((c, i) => {
      const gx = i % maze.size;
      const gy = Math.floor(i / maze.size);
      const x1 = ox + gx * cell;
      const y1 = oy + gy * cell;
      if (c.n) doc.line(x1, y1, x1 + cell, y1);
      if (c.e) doc.line(x1 + cell, y1, x1 + cell, y1 + cell);
      if (c.s) doc.line(x1, y1 + cell, x1 + cell, y1 + cell);
      if (c.w) doc.line(x1, y1, x1, y1 + cell);
    });
    if (opts.includeKey) {
      doc.addPage();
      drawHeaderAndFooter(doc, w, h, `${titleMap.maze} — Solution`, opts.childName, opts.bwMode, undefined, 'nature', 'Page 2 of 2');
      doc.setLineWidth(0.7);
      doc.setDrawColor(31, 41, 55);
      maze.cells.forEach((c, i) => {
        const gx = i % maze.size;
        const gy = Math.floor(i / maze.size);
        const x1 = ox + gx * cell;
        const y1 = oy + gy * cell;
        if (c.n) doc.line(x1, y1, x1 + cell, y1);
        if (c.e) doc.line(x1 + cell, y1, x1 + cell, y1 + cell);
        if (c.s) doc.line(x1, y1 + cell, x1 + cell, y1 + cell);
        if (c.w) doc.line(x1, y1, x1, y1 + cell);
      });
      doc.setDrawColor(opts.bwMode ? 110 : 184, opts.bwMode ? 110 : 83, opts.bwMode ? 110 : 116);
      doc.setLineWidth(1.5);
      for (let i = 0; i < maze.solutionPath.length - 1; i++) {
        const [x1, y1] = maze.solutionPath[i];
        const [x2, y2] = maze.solutionPath[i + 1];
        doc.line(ox + (x1 + 0.5) * cell, oy + (y1 + 0.5) * cell, ox + (x2 + 0.5) * cell, oy + (y2 + 0.5) * cell);
      }
    }
  } else if (opts.type === 'sudoku') {
    const s = generateKidSudoku(opts.gridSize === 6 ? 6 : 4, opts.seed);
    const board = 132;
    const cell = board / s.size;
    const ox = (w - board) / 2;
    const oy = 62;
    const renderGrid = (grid: number[][], highlight: boolean) => {
      for (let r = 0; r < s.size; r++) {
        for (let c = 0; c < s.size; c++) {
          doc.setDrawColor(31, 41, 55);
          doc.setLineWidth(0.45);
          doc.rect(ox + c * cell, oy + r * cell, cell, cell);
          const v = grid[r][c];
          if (v > 0) {
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(s.size === 4 ? 22 : 16);
            doc.setTextColor(highlight && s.puzzle[r][c] === 0 ? 47 : 31, highlight && s.puzzle[r][c] === 0 ? 125 : 41, highlight && s.puzzle[r][c] === 0 ? 165 : 55);
            doc.text(String(v), ox + (c + 0.5) * cell, oy + (r + 0.62) * cell, { align: 'center' });
          }
        }
      }
    };
    renderGrid(s.puzzle, false);
    if (opts.includeKey) {
      doc.addPage();
      drawHeaderAndFooter(doc, w, h, `${titleMap.sudoku} — Solution`, opts.childName, opts.bwMode, undefined, 'nature', 'Page 2 of 2');
      renderGrid(s.solution, true);
    }
  } else {
    const c = generateCodingChallenge(opts.gridSize, opts.seed);
    const board = 120;
    const cell = board / c.gridSize;
    const ox = (w - board) / 2;
    const oy = 76;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    const sym = { R: '→', D: '↓', L: '←', U: '↑' };
    doc.text(c.arrows.map((a) => sym[a]).join('   '), w / 2, 56, { align: 'center' });
    for (let r = 0; r < c.gridSize; r++) {
      for (let col = 0; col < c.gridSize; col++) {
        doc.setDrawColor(160, 170, 185);
        doc.rect(ox + col * cell, oy + r * cell, cell, cell);
        if (col === c.start[0] && r === c.start[1]) {
          doc.setFontSize(11);
          doc.setTextColor(44, 127, 101);
          doc.text('S', ox + (col + 0.5) * cell, oy + (r + 0.6) * cell, { align: 'center' });
        }
        if (opts.includeKey && col === c.goal[0] && r === c.goal[1]) {
          doc.setFillColor(47, 125, 165);
          doc.circle(ox + (col + 0.5) * cell, oy + (r + 0.5) * cell, 4, 'F');
        }
      }
    }
  }

  doc.save(`bloomkids-${opts.type}.pdf`);
}

export function exportPersonalizedBookPdf(opts: {
  childName: string;
  age: number;
  theme: string;
  cursive: boolean;
  lang: 'fr' | 'en';
  format: 'a4' | 'letter';
}) {
  const name = sanitizeChildName(opts.childName) || 'Olivia';
  const theme = getThemeMeta(opts.theme);
  const code = encodeBookCode(name, theme.id, opts.age, opts.cursive);
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: opts.format });
  const { w, h } = getDims(opts.format, 'portrait');

  // Cover
  doc.setDrawColor(theme.rgb[0], theme.rgb[1], theme.rgb[2]);
  doc.setLineWidth(1.2);
  doc.roundedRect(14, 14, w - 28, h - 28, 6, 6);
  drawThemeMotif(doc, 32, 34, 5.5, false, theme.id);
  drawThemeMotif(doc, w - 32, 34, 5.5, false, theme.id);
  drawThemeMotif(doc, 32, h - 34, 5.5, false, theme.id);
  drawThemeMotif(doc, w - 32, h - 34, 5.5, false, theme.id);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(82, 96, 113);
  doc.text('MY PERSONALIZED ACTIVITY BOOK', w / 2, 74, { align: 'center' });
  doc.setFontSize(42);
  doc.setTextColor(theme.rgb[0], theme.rgb[1], theme.rgb[2]);
  doc.text(name, w / 2, 114, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.setTextColor(55, 65, 81);
  doc.text(`Suggested age ${opts.age} · ${theme.label} · ${code}`, w / 2, 134, { align: 'center' });
  doc.setFontSize(9.5);
  doc.setTextColor(100, 116, 139);
  doc.text('bloomkids.org · Little Steps. Beautiful Learning.', w / 2, h - 28, { align: 'center' });

  // Tracing page
  doc.addPage();
  drawNameTracingPage(doc, {
    name,
    format: opts.format,
    orientation: 'portrait',
    bwMode: false,
    lang: 'en',
    cursive: opts.cursive,
    letterHeightMm: opts.age <= 3 ? 18 : opts.age === 4 ? 14 : opts.age === 5 ? 11 : 9,
    caseMode: 'title',
    showArrows: true,
    styleMode: 'dotted',
    theme: theme.id,
  });

  // Up to 6 unique letters
  const cleanLetters = Array.from(
    new Set(
      name
        .toUpperCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^A-Z]/g, '')
        .split('')
    )
  ).slice(0, 6);

  cleanLetters.forEach((letter, i) => {
    doc.addPage();
    const word = ALPHABET_WORDS[letter]?.en || letter;
    drawHeaderAndFooter(doc, w, h, `${letter} — ${word}`, name, false, 'Trace and say the letter sound aloud.', theme.id, `Page ${i + 3}`);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(82);
    doc.setTextColor(theme.rgb[0], theme.rgb[1], theme.rgb[2]);
    doc.text(letter, w / 2, 92, { align: 'center' });
    for (let r = 0; r < 4; r++) {
      drawRulingLine(doc, 22, 118 + r * 28, w - 44, 13, false, theme.rgb);
    }
  });

  // Completion certificate
  doc.addPage();
  doc.setDrawColor(168, 122, 24);
  doc.setLineWidth(1.4);
  doc.roundedRect(18, 18, w - 36, h - 36, 7, 7);
  drawThemeMotif(doc, w / 2 - 48, 56, 5.5, false, theme.id);
  drawThemeMotif(doc, w / 2 + 48, 56, 5.5, false, theme.id);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(theme.rgb[0], theme.rgb[1], theme.rgb[2]);
  doc.text('CERTIFICATE OF ACHIEVEMENT', w / 2, 86, { align: 'center' });
  doc.setFontSize(38);
  doc.setTextColor(31, 41, 55);
  doc.text(name, w / 2, 126, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.setTextColor(82, 96, 113);
  doc.text('Completed this personalized activity booklet with curiosity and pride.', w / 2, 148, { align: 'center' });
  doc.text(`Book code: ${code}`, w / 2, h - 40, { align: 'center' });

  doc.save(`bloomkids-book-${name.toLowerCase().replace(/\s+/g, '-')}.pdf`);
}

// Upgraded 1000x1500 Pinterest Pin PNG generator with calm pastel aesthetic
export function downloadPinterestPin(opts: {
  title: string;
  subtitle: string;
  badgeText: string;
  accentHex?: string;
}) {
  const canvas = document.createElement('canvas');
  canvas.width = 1000;
  canvas.height = 1500;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const accent = opts.accentHex || '#6B5BD2';

  // Soft warm cream background
  ctx.fillStyle = '#FCFAF6';
  ctx.fillRect(0, 0, 1000, 1500);

  // Clean pastel top accent bar
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 1000, 26);

  // Soft corner circle accent
  ctx.fillStyle = '#EDF5FA';
  ctx.beginPath();
  ctx.arc(880, 180, 160, 0, Math.PI * 2);
  ctx.fill();

  // Brand name
  ctx.fillStyle = '#1F2937';
  ctx.font = 'bold 46px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('bloomkids.org', 500, 118);

  // Tagline
  ctx.fillStyle = accent;
  ctx.font = '600 28px sans-serif';
  ctx.fillText(opts.badgeText.toUpperCase(), 500, 182);

  // Wrap title nicely
  ctx.fillStyle = '#1F2937';
  ctx.font = 'bold 62px sans-serif';
  const words = opts.title.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > 820) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  lines.slice(0, 3).forEach((ln, i) => ctx.fillText(ln, 500, 290 + i * 78));

  // Crisp printable sheet mockup card
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#E6E0D6';
  ctx.lineWidth = 4;
  ctx.fillRect(150, 560, 700, 720);
  ctx.strokeRect(150, 560, 700, 720);

  // Mini header strip inside mockup
  ctx.fillStyle = accent;
  ctx.fillRect(150, 560, 700, 14);
  ctx.fillStyle = '#526071';
  ctx.font = '600 22px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Name: ________________', 195, 630);
  ctx.textAlign = 'right';
  ctx.fillText('bloomkids.org', 805, 630);

  // Ruling lines with subtle guide letters
  ctx.textAlign = 'left';
  for (let i = 0; i < 5; i++) {
    const y = 720 + i * 102;
    ctx.strokeStyle = '#9EC5DA';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(195, y);
    ctx.lineTo(805, y);
    ctx.stroke();

    ctx.setLineDash([8, 8]);
    ctx.strokeStyle = '#CBD5E1';
    ctx.beginPath();
    ctx.moveTo(195, y + 26);
    ctx.lineTo(805, y + 26);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(195, y + 52);
    ctx.lineTo(805, y + 52);
    ctx.stroke();
  }

  // Footer CTA bar
  ctx.textAlign = 'center';
  ctx.fillStyle = accent;
  ctx.fillRect(210, 1345, 580, 76);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('Free Printable PDF · US Letter & A4', 500, 1393);

  ctx.fillStyle = '#526071';
  ctx.font = '500 24px sans-serif';
  ctx.fillText(opts.subtitle, 500, 1458);

  const a = document.createElement('a');
  a.href = canvas.toDataURL('image/png');
  a.download = 'bloomkids-pinterest-pin-1000x1500.png';
  a.click();
}
