import { jsPDF } from 'jspdf';
import {
  ALPHABET_WORDS,
  encodeBookCode,
  generateCodingChallenge,
  generateKidSudoku,
  generateMathProblems,
  generateMaze,
  sanitizeChildName,
} from './worksheetEngines';

export interface PdfExportOptions {
  format: 'a4' | 'letter';
  orientation: 'portrait' | 'landscape';
  bwMode: boolean;
  lang: 'fr' | 'en';
  title: string;
  childName?: string;
  theme?: string;
  fileName: string;
}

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
  bw: boolean
) {
  const top = y;
  const mid = y + heightMm * 0.5;
  const base = y + heightMm;
  doc.setLineWidth(0.3);
  doc.setDrawColor(bw ? 130 : 22, bw ? 130 : 128, bw ? 130 : 178);
  doc.line(x, top, x + width, top);
  doc.setLineDashPattern([2, 2], 0);
  doc.setDrawColor(bw ? 160 : 148, bw ? 160 : 163, bw ? 160 : 184);
  doc.line(x, mid, x + width, mid);
  doc.setLineDashPattern([], 0);
  doc.setLineWidth(0.45);
  doc.setDrawColor(bw ? 90 : 217, bw ? 90 : 70, bw ? 90 : 106);
  doc.line(x, base, x + width, base);
}

function drawMiniFlower(doc: jsPDF, cx: number, cy: number, r: number, bw: boolean, petalRgb: [number, number, number] = [217, 70, 106]) {
  if (bw) {
    doc.setDrawColor(110, 110, 110);
    doc.setLineWidth(0.3);
    for (let i = 0; i < 5; i++) {
      const ang = (i * Math.PI * 2) / 5;
      doc.circle(cx + Math.cos(ang) * r * 0.9, cy + Math.sin(ang) * r * 0.9, r * 0.55, 'S');
    }
    doc.setFillColor(160, 160, 160);
    doc.circle(cx, cy, r * 0.45, 'F');
    return;
  }
  doc.setFillColor(petalRgb[0], petalRgb[1], petalRgb[2]);
  for (let i = 0; i < 5; i++) {
    const ang = (i * Math.PI * 2) / 5;
    doc.circle(cx + Math.cos(ang) * r * 0.9, cy + Math.sin(ang) * r * 0.9, r * 0.55, 'F');
  }
  doc.setFillColor(244, 180, 0);
  doc.circle(cx, cy, r * 0.45, 'F');
}

function drawHeaderAndFooter(
  doc: jsPDF,
  w: number,
  h: number,
  title: string,
  childName: string,
  _lang: 'fr' | 'en',
  bw: boolean,
  subtitle?: string
) {
  const m = 14;
  // Clean rounded garden frame
  doc.setLineWidth(0.7);
  doc.setDrawColor(bw ? 80 : 217, bw ? 80 : 70, bw ? 80 : 106);
  doc.roundedRect(m, m, w - m * 2, h - m * 2, 5, 5);

  if (!bw) {
    // Cheerful subtle rainbow top stripe
    const barW = (w - m * 2 - 12) / 5;
    const colors: Array<[number, number, number]> = [
      [217, 70, 106],
      [244, 180, 0],
      [31, 138, 91],
      [22, 128, 178],
      [117, 81, 181],
    ];
    colors.forEach((rgb, i) => {
      doc.setFillColor(rgb[0], rgb[1], rgb[2]);
      doc.rect(m + 6 + i * barW, m + 0.6, barW, 1.4, 'F');
    });
  }

  // Little flower accent beside title
  drawMiniFlower(doc, m + 9.5, m + 9.5, 2.1, bw, [217, 70, 106]);

  // Header strip
  doc.setTextColor(32, 24, 48);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(title, m + 15, m + 11);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(88, 79, 106);
  if (subtitle) {
    doc.text(subtitle, m + 15, m + 16.5);
  }

  // Name & Date right corner
  doc.setTextColor(32, 24, 48);
  doc.setFontSize(9.5);
  doc.text(`Name: ${childName || '________________'}`, w - m - 6, m + 11, { align: 'right' });
  doc.text('Date: ____________', w - m - 6, m + 16.5, { align: 'right' });

  doc.setLineWidth(0.3);
  doc.setDrawColor(bw ? 200 : 239, bw ? 200 : 225, bw ? 200 : 210);
  doc.line(m + 5, m + 20.5, w - m - 5, m + 20.5);

  // Reward stars + Great job footer (child psychology loop)
  const fy = h - m - 11;
  doc.setLineWidth(0.25);
  doc.setDrawColor(bw ? 205 : 239, bw ? 205 : 225, bw ? 205 : 210);
  doc.line(m + 5, fy - 4, w - m - 5, fy - 4);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(bw ? 50 : 217, bw ? 50 : 70, bw ? 50 : 106);
  doc.text(`Great job ${childName || 'star'}! Color your blossoms:`, m + 6, fy + 3);

  for (let i = 0; i < 5; i++) {
    const sx = m + 88 + i * 10;
    const sy = fy + 1.5;
    drawMiniFlower(doc, sx, sy, 2.2, true);
  }

  // Site mark only (no external links on child printables)
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(120, 114, 138);
  doc.text('BloomTrace · Ad-free', w - m - 6, fy + 3, { align: 'right' });
}

function drawNameTracingPage(
  doc: jsPDF,
  opts: {
    name: string;
    format: 'a4' | 'letter';
    orientation: 'portrait' | 'landscape';
    bwMode: boolean;
    lang: 'fr' | 'en';
    cursive: boolean;
    letterHeightMm: number;
    caseMode: 'title' | 'upper' | 'lower';
    showArrows: boolean;
    styleMode: 'dotted' | 'hollow' | 'grey';
  }
) {
  const { w, h } = getDims(opts.format, opts.orientation);
  const rawName = sanitizeChildName(opts.name) || 'Lily';
  const display =
    opts.caseMode === 'upper'
      ? rawName.toUpperCase()
      : opts.caseMode === 'lower'
      ? rawName.toLowerCase()
      : rawName;

  drawHeaderAndFooter(
    doc,
    w,
    h,
    `My name: ${display}`,
    display,
    'en',
    opts.bwMode,
    'Follow the green dots, then try on your own.'
  );

  // Decorative flowers flanking big hero model name
  drawMiniFlower(doc, 32, 49, 4.2, opts.bwMode, [217, 70, 106]);
  drawMiniFlower(doc, w - 32, 49, 4.2, opts.bwMode, [117, 81, 181]);

  // Big hero model name at top
  const m = 20;
  doc.setFont('helvetica', opts.cursive ? 'italic' : 'bold');
  doc.setFontSize(Math.min(48, Math.max(26, 460 / Math.max(4, display.length * 2.2))));
  doc.setTextColor(opts.bwMode ? 40 : 22, opts.bwMode ? 40 : 128, opts.bwMode ? 40 : 178);
  doc.text(display, w / 2, 54, { align: 'center' });

  // Draw fading practice lines across page
  const usableH = h - 102;
  const rowStep = Math.max(opts.letterHeightMm + 13, 24);
  const rows = Math.min(7, Math.max(4, Math.floor(usableH / rowStep)));
  const startY = 68;
  const lineW = w - m * 2;
  const ptSize = Math.round(opts.letterHeightMm * 2.55);

  for (let r = 0; r < rows; r++) {
    const ry = startY + r * rowStep;
    drawRulingLine(doc, m, ry, lineW, opts.letterHeightMm, opts.bwMode);

    // Progressive fading: Row 0 dark guide, Row 1 medium, Row 2-3 light dotted, last rows blank
    const isBlank = r >= rows - 2;
    if (!isBlank) {
      const shade =
        opts.styleMode === 'dotted'
          ? Math.min(220, 125 + r * 26)
          : opts.styleMode === 'hollow'
          ? 200
          : Math.min(225, 130 + r * 24);
      doc.setTextColor(shade, shade, shade);
      doc.setFont('helvetica', opts.cursive ? 'italic' : 'bold');
      doc.setFontSize(Math.min(42, ptSize));

      const copies = display.length <= 5 ? 3 : display.length <= 8 ? 2 : 1;
      for (let c = 0; c < copies; c++) {
        const tx = m + 8 + c * ((lineW - 8) / copies);
        if (opts.showArrows && c === 0) {
          doc.setFillColor(opts.bwMode ? 60 : 31, opts.bwMode ? 60 : 138, opts.bwMode ? 60 : 91);
          doc.circle(tx - 3.5, ry + opts.letterHeightMm * 0.6, 1.4, 'F');
        }
        doc.text(display, tx, ry + opts.letterHeightMm - 1.2);
      }
    }
  }
}

export function exportNameTracingPdf(opts: {
  names: string[];
  format: 'a4' | 'letter';
  orientation: 'portrait' | 'landscape';
  bwMode: boolean;
  lang: 'fr' | 'en';
  cursive: boolean;
  letterHeightMm: number;
  caseMode: 'title' | 'upper' | 'lower';
  showArrows: boolean;
  styleMode: 'dotted' | 'hollow' | 'grey';
}) {
  const doc = new jsPDF({
    orientation: opts.orientation,
    unit: 'mm',
    format: opts.format === 'a4' ? 'a4' : 'letter',
  });
  const list = opts.names.length > 0 ? opts.names.slice(0, 60) : ['Lily'];
  list.forEach((name, idx) => {
    if (idx > 0) doc.addPage();
    drawNameTracingPage(doc, { ...opts, name });
  });
  const safeSlug = list.length === 1 ? sanitizeChildName(list[0]).toLowerCase().replace(/\s+/g, '-') : `class-${list.length}-students`;
  doc.save(`bloomtrace-name-${safeSlug || 'child'}.pdf`);
}

export function exportLettersOrNumbersPdf(opts: {
  kind: 'letters' | 'numbers';
  startLetter: string;
  numberMax: number;
  cursive: boolean;
  childName: string;
  format: 'a4' | 'letter';
  bwMode: boolean;
  lang: 'fr' | 'en';
}) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: opts.format });
  const { w, h } = getDims(opts.format, 'portrait');
  const title =
    opts.kind === 'letters'
      ? `Letter tracing (${opts.startLetter}…)`
      : `Numbers 0 to ${opts.numberMax}`;

  drawHeaderAndFooter(doc, w, h, title, opts.childName, 'en', opts.bwMode);

  const items: string[] = [];
  if (opts.kind === 'letters') {
    const startIdx = Math.max(0, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.indexOf(opts.startLetter.toUpperCase()));
    for (let i = 0; i < 5; i++) {
      items.push('ABCDEFGHIJKLMNOPQRSTUVWXYZ'[(startIdx + i) % 26]);
    }
  } else {
    const start = opts.numberMax > 10 ? 11 : 0;
    const end = opts.numberMax > 10 ? 20 : Math.min(10, opts.numberMax);
    for (let i = start; i <= end && items.length < 6; i++) {
      items.push(String(i));
    }
  }

  const m = 20;
  let y = 44;
  items.forEach((glyph) => {
    drawRulingLine(doc, m + 28, y, w - m * 2 - 28, 16, opts.bwMode);
    doc.setFont('helvetica', opts.cursive ? 'italic' : 'bold');
    doc.setFontSize(34);
    doc.setTextColor(opts.bwMode ? 40 : 22, opts.bwMode ? 40 : 128, opts.bwMode ? 40 : 178);
    doc.text(opts.kind === 'letters' && opts.cursive ? glyph.toLowerCase() : glyph, m + 6, y + 14);

    if (opts.kind === 'letters') {
      const word = ALPHABET_WORDS[glyph]?.en || glyph;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(88, 79, 106);
      doc.text(word, m + 6, y + 21);
    } else {
      const n = Math.min(10, Number(glyph));
      for (let d = 0; d < n; d++) {
        doc.setFillColor(opts.bwMode ? 120 : 217, opts.bwMode ? 120 : 70, opts.bwMode ? 120 : 106);
        doc.circle(m + 2 + (d % 5) * 4.6, y + 20 + Math.floor(d / 5) * 4.6, 1.5, 'F');
      }
    }

    doc.setTextColor(195, 202, 212);
    doc.setFontSize(32);
    for (let c = 0; c < 4; c++) {
      const tx = m + 36 + c * 32;
      doc.text(opts.kind === 'letters' && opts.cursive ? glyph.toLowerCase() : glyph, tx, y + 14);
    }
    y += 38;
  });

  doc.save(`bloomtrace-${opts.kind}.pdf`);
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
      ? 'Number bonds to 10'
      : 'Math practice sheet';

  drawHeaderAndFooter(doc, w, h, label, opts.childName, 'en', opts.bwMode);

  const colW = (w - 46) / 2;
  probs.forEach((p, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 20 + col * (colW + 6);
    const y = 44 + row * 48;

    doc.setDrawColor(opts.bwMode ? 190 : 239, opts.bwMode ? 190 : 225, opts.bwMode ? 190 : 210);
    doc.setLineWidth(0.4);
    doc.roundedRect(x, y, colW, 38, 3, 3);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(17);
    doc.setTextColor(32, 24, 48);
    doc.text(p.prompt, x + 8, y + 16);

    if (p.visualCountA && p.visualCountA <= 10) {
      for (let d = 0; d < p.visualCountA; d++) {
        doc.setFillColor(opts.bwMode ? 110 : 217, opts.bwMode ? 110 : 70, opts.bwMode ? 110 : 106);
        doc.circle(x + 9 + d * 6, y + 28, 2.1, 'F');
      }
    }
  });

  if (opts.includeKey) {
    doc.addPage();
    drawHeaderAndFooter(
      doc,
      w,
      h,
      `${label} — Answer Key`,
      opts.childName,
      'en',
      opts.bwMode
    );
    probs.forEach((p, idx) => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(14);
      doc.setTextColor(32, 24, 48);
      doc.text(`${idx + 1}. ${p.prompt.replace('___', p.answer)}`, 24, 52 + idx * 14);
    });
  }

  doc.save(`bloomtrace-math-${opts.mode}.pdf`);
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
    maze: 'Garden Butterfly Maze',
    sudoku: `Kid Sudoku ${opts.gridSize}×${opts.gridSize}`,
    coding: 'Unplugged Arrow Coding',
  };
  drawHeaderAndFooter(doc, w, h, titleMap[opts.type], opts.childName, 'en', opts.bwMode);

  if (opts.type === 'maze') {
    const maze = generateMaze(opts.gridSize, opts.seed);
    const board = 140;
    const cell = board / maze.size;
    const ox = (w - board) / 2;
    const oy = 60;
    doc.setLineWidth(1);
    doc.setDrawColor(32, 24, 48);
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
      drawHeaderAndFooter(doc, w, h, `${titleMap.maze} — Answer Key`, opts.childName, 'en', opts.bwMode);
      doc.setLineWidth(0.7);
      doc.setDrawColor(32, 24, 48);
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
      doc.setDrawColor(opts.bwMode ? 120 : 217, opts.bwMode ? 120 : 70, opts.bwMode ? 120 : 106);
      doc.setLineWidth(1.6);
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
          doc.setDrawColor(32, 24, 48);
          doc.setLineWidth(0.45);
          doc.rect(ox + c * cell, oy + r * cell, cell, cell);
          const v = grid[r][c];
          if (v > 0) {
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(s.size === 4 ? 22 : 16);
            doc.setTextColor(
              highlight && s.puzzle[r][c] === 0 ? 22 : 32,
              highlight && s.puzzle[r][c] === 0 ? 128 : 24,
              highlight && s.puzzle[r][c] === 0 ? 178 : 48
            );
            doc.text(String(v), ox + (c + 0.5) * cell, oy + (r + 0.62) * cell, { align: 'center' });
          }
        }
      }
    };
    renderGrid(s.puzzle, false);
    if (opts.includeKey) {
      doc.addPage();
      drawHeaderAndFooter(doc, w, h, `${titleMap.sudoku} — Answer Key`, opts.childName, 'en', opts.bwMode);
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
          doc.setTextColor(31, 138, 91);
          doc.text('S', ox + (col + 0.5) * cell, oy + (r + 0.6) * cell, { align: 'center' });
        }
        if (opts.includeKey && col === c.goal[0] && r === c.goal[1]) {
          doc.setFillColor(22, 128, 178);
          doc.circle(ox + (col + 0.5) * cell, oy + (r + 0.5) * cell, 4, 'F');
        }
      }
    }
  }

  doc.save(`bloomtrace-${opts.type}.pdf`);
}

// Multi-page Personalized Name Book PDF (cover + tracing + per-letter + diploma)
export function exportPersonalizedBookPdf(opts: {
  childName: string;
  age: number;
  theme: string;
  cursive: boolean;
  lang: 'fr' | 'en';
  format: 'a4' | 'letter';
}) {
  const name = sanitizeChildName(opts.childName) || 'Lily';
  const code = encodeBookCode(name, opts.theme, opts.age, opts.cursive);
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: opts.format });
  const { w, h } = getDims(opts.format, 'portrait');

  // Page 1: Personalized Cover
  doc.setDrawColor(217, 70, 106);
  doc.setLineWidth(1.6);
  doc.roundedRect(14, 14, w - 28, h - 28, 7, 7);
  drawMiniFlower(doc, 32, 34, 6, false, [217, 70, 106]);
  drawMiniFlower(doc, w - 32, 34, 6, false, [22, 128, 178]);
  drawMiniFlower(doc, 32, h - 34, 6, false, [31, 138, 91]);
  drawMiniFlower(doc, w - 32, h - 34, 6, false, [117, 81, 181]);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(88, 79, 106);
  doc.text('MY PERSONALIZED ACTIVITY BOOK', w / 2, 74, { align: 'center' });
  doc.setFontSize(46);
  doc.setTextColor(217, 70, 106);
  doc.text(name, w / 2, 114, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(13);
  doc.setTextColor(32, 24, 48);
  doc.text(`Age ${opts.age} · ${opts.theme} · ${code}`, w / 2, 134, { align: 'center' });
  doc.setFontSize(10);
  doc.setTextColor(120, 114, 138);
  doc.text('BloomTrace', w / 2, h - 28, { align: 'center' });

  // Page 2: Fading Name Tracing
  doc.addPage();
  drawNameTracingPage(doc, {
    name,
    format: opts.format,
    orientation: 'portrait',
    bwMode: false,
    lang: 'en',
    cursive: opts.cursive,
    letterHeightMm: opts.age <= 3 ? 18 : opts.age === 4 ? 14 : opts.age === 5 ? 10 : 8,
    caseMode: 'title',
    showArrows: true,
    styleMode: 'dotted',
  });

  // One page per letter of the child's name (up to 6 unique letters to keep booklet crisp & printable)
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

  cleanLetters.forEach((letter) => {
    doc.addPage();
    const word = ALPHABET_WORDS[letter]?.en || letter;
    drawHeaderAndFooter(doc, w, h, `${letter} — ${word}`, name, 'en', false);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(88);
    doc.setTextColor(22, 128, 178);
    doc.text(letter, w / 2, 92, { align: 'center' });
    for (let r = 0; r < 4; r++) {
      drawRulingLine(doc, 22, 120 + r * 30, w - 44, 14, false);
    }
  });

  // Final Page: Completion Certificate
  doc.addPage();
  doc.setDrawColor(244, 180, 0);
  doc.setLineWidth(1.8);
  doc.roundedRect(18, 18, w - 36, h - 36, 8, 8);
  drawMiniFlower(doc, w / 2 - 48, 56, 6, false, [217, 70, 106]);
  drawMiniFlower(doc, w / 2 + 48, 56, 6, false, [117, 81, 181]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(217, 70, 106);
  doc.text('CERTIFICATE OF ACHIEVEMENT', w / 2, 86, { align: 'center' });
  doc.setFontSize(40);
  doc.setTextColor(32, 24, 48);
  doc.text(name, w / 2, 126, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(13);
  doc.setTextColor(88, 79, 106);
  doc.text(
    'Completed this personalized book with curiosity and pride.',
    w / 2,
    148,
    { align: 'center' }
  );
  doc.text(`Book code: ${code}`, w / 2, h - 42, { align: 'center' });

  doc.save(`bloomtrace-book-${name.toLowerCase().replace(/\s+/g, '-')}.pdf`);
}

// Auto-generated 1000x1500 Pinterest Pin PNG per worksheet
export function downloadPinterestPin(opts: {
  title: string;
  subtitle: string;
  badgeText: string;
  accentHex: string;
}) {
  const canvas = document.createElement('canvas');
  canvas.width = 1000;
  canvas.height = 1500;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#FFFDF7';
  ctx.fillRect(0, 0, 1000, 1500);

  // Rainbow garden top accent band
  const rainbow = ['#D9466A', '#F4B400', '#1F8A5B', '#1680B2', '#7551B5'];
  rainbow.forEach((hex, idx) => {
    ctx.fillStyle = hex;
    ctx.fillRect(idx * 200, 0, 200, 22);
  });

  // Brand title
  ctx.fillStyle = opts.accentHex || '#D9466A';
  ctx.font = 'bold 44px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BloomTrace', 500, 110);

  // Subtitle metadata
  ctx.fillStyle = '#584F6A';
  ctx.font = '600 30px sans-serif';
  ctx.fillText(opts.badgeText, 500, 175);

  // Wrap title
  ctx.fillStyle = '#201830';
  ctx.font = 'bold 64px sans-serif';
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
  lines.slice(0, 3).forEach((ln, i) => ctx.fillText(ln, 500, 290 + i * 82));

  // Stylized worksheet mockup card in center
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#EFE1D2';
  ctx.lineWidth = 4;
  ctx.fillRect(160, 560, 680, 740);
  ctx.strokeRect(160, 560, 680, 740);

  // Ruling preview lines
  for (let i = 0; i < 6; i++) {
    const y = 700 + i * 88;
    ctx.strokeStyle = '#1680B2';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(220, y);
    ctx.lineTo(780, y);
    ctx.stroke();

    ctx.strokeStyle = '#D9466A';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(220, y + 40);
    ctx.lineTo(780, y + 40);
    ctx.stroke();
  }

  ctx.fillStyle = '#584F6A';
  ctx.font = '500 32px sans-serif';
  ctx.fillText(opts.subtitle, 500, 1405);

  const a = document.createElement('a');
  a.href = canvas.toDataURL('image/png');
  a.download = 'bloomtrace-pinterest-pin-1000x1500.png';
  a.click();
}
