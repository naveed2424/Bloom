import React from 'react';
import { SheetGeneratorType } from '../data/sheetsCatalog';
import { Lang } from '../lib/routes';
import { CaseMode, DifficultyMode, TracingStyleMode } from '../lib/pdfExporter';
import {
  ALPHABET_WORDS,
  applyCaseMode,
  COLOUR_CATALOG,
  createRng,
  generateCodingChallenge,
  generateKidSudoku,
  generateMathProblems,
  generateMaze,
  getThemeMeta,
  sanitizeChildName,
  SHAPE_CATALOG,
} from '../lib/worksheetEngines';

export type ExtendedPreviewType = SheetGeneratorType | 'shapes' | 'colors' | 'words' | 'sentences';

export interface PreviewProps {
  lang?: Lang;
  type: ExtendedPreviewType;
  childName: string;
  title: string;
  seed: number;
  bwMode?: boolean;
  showSolution?: boolean;
  cursive?: boolean;
  letterHeightMm?: number;
  caseMode?: CaseMode;
  letterCaseMode?: 'upper' | 'lower' | 'both';
  styleMode?: TracingStyleMode;
  difficulty?: DifficultyMode;
  repetitions?: number;
  showArrows?: boolean;
  startLetter?: string;
  numberStart?: number;
  numberMax?: number;
  mathMode?: 'counting' | 'comparing' | 'add10' | 'sub10' | 'complements10' | 'add20' | 'ce1-ops' | 'tables';
  tableOf?: number;
  gridSize?: number;
  strokePattern?: 'vertical' | 'horizontal' | 'circles' | 'loops' | 'waves' | 'zigzags';
  format?: 'a4' | 'letter';
  orientation?: 'portrait' | 'landscape';
  themeId?: string;
  selectedShape?: 'all' | 'circle' | 'square' | 'triangle' | 'rectangle' | 'star' | 'heart' | 'oval';
  colourActivity?: 'identify' | 'matching' | 'colouring';
  customWords?: string[];
  customSentences?: string[];
  pageLabel?: string;
}

function ThemeEmblemSvg({ themeId, bw, size = 26 }: { themeId?: string; bw: boolean; size?: number }) {
  const theme = getThemeMeta(themeId);
  const stroke = bw ? '#475569' : theme.accent;
  const fill = bw ? '#F1F5F9' : theme.tint;

  if (theme.id === 'space' || theme.id === 'princess-fantasy') {
    return (
      <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true" className="shrink-0">
        <path
          d="M14 3.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L14 18.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9L14 3.5z"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (theme.id === 'ocean') {
    return (
      <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true" className="shrink-0">
        <path d="M3 16c3-3 6-3 9 0s6 3 9 0 3.5-2 4-1" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="10" cy="9" r="3" fill={fill} stroke={stroke} strokeWidth="1.4" />
        <circle cx="18" cy="11" r="2" fill={fill} stroke={stroke} strokeWidth="1.4" />
      </svg>
    );
  }

  if (theme.id === 'dinosaurs' || theme.id === 'animals' || theme.id === 'nature') {
    return (
      <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true" className="shrink-0">
        <path
          d="M14 23c6-3 9-8.5 8-15-6.5-1-12 2-15 8-1 2.4-.5 5 1.8 6.8"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path d="M10 19l9-9" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }

  if (theme.id === 'vehicles' || theme.id === 'farm' || theme.id === 'christmas' || theme.id === 'halloween') {
    return (
      <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true" className="shrink-0">
        <rect x="4" y="6" width="20" height="16" rx="5" fill={fill} stroke={stroke} strokeWidth="1.6" />
        <circle cx="14" cy="14" r="3.6" fill={stroke} opacity={bw ? 0.35 : 0.75} />
      </svg>
    );
  }

  // Calm minimal blossom emblem for flowers & seasonal
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true" className="shrink-0">
      <circle cx="14" cy="7.5" r="3.8" fill={fill} stroke={stroke} strokeWidth="1.3" />
      <circle cx="20.2" cy="12" r="3.8" fill={fill} stroke={stroke} strokeWidth="1.3" />
      <circle cx="17.8" cy="19.3" r="3.8" fill={fill} stroke={stroke} strokeWidth="1.3" />
      <circle cx="10.2" cy="19.3" r="3.8" fill={fill} stroke={stroke} strokeWidth="1.3" />
      <circle cx="7.8" cy="12" r="3.8" fill={fill} stroke={stroke} strokeWidth="1.3" />
      <circle cx="14" cy="14" r="3.2" fill={bw ? '#CBD5E1' : '#E5B22A'} stroke={stroke} strokeWidth="1.1" />
    </svg>
  );
}

function ShapeSvg({ shapeId, dashed, stroke, size = 56 }: { shapeId: string; dashed: boolean; stroke: string; size?: number }) {
  const dash = dashed ? '4 4' : undefined;
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
      {shapeId === 'circle' && <circle cx="40" cy="40" r="28" stroke={stroke} strokeWidth="3.2" strokeDasharray={dash} />}
      {shapeId === 'square' && <rect x="14" y="14" width="52" height="52" rx="2" stroke={stroke} strokeWidth="3.2" strokeDasharray={dash} />}
      {shapeId === 'rectangle' && <rect x="8" y="22" width="64" height="36" rx="2" stroke={stroke} strokeWidth="3.2" strokeDasharray={dash} />}
      {shapeId === 'oval' && <ellipse cx="40" cy="40" rx="32" ry="20" stroke={stroke} strokeWidth="3.2" strokeDasharray={dash} />}
      {shapeId === 'triangle' && <polygon points="40,12 10,66 70,66" stroke={stroke} strokeWidth="3.2" strokeDasharray={dash} strokeLinejoin="round" />}
      {shapeId === 'star' && (
        <polygon
          points="40,10 48,30 70,32 53,46 58,68 40,56 22,68 27,46 10,32 32,30"
          stroke={stroke}
          strokeWidth="3"
          strokeDasharray={dash}
          strokeLinejoin="round"
        />
      )}
      {shapeId === 'heart' && (
        <path
          d="M40 66 C40 66 12 48 12 29 C12 19 20 13 29 13 C35 13 38 17 40 21 C42 17 45 13 51 13 C60 13 68 19 68 29 C68 48 40 66 40 66 Z"
          stroke={stroke}
          strokeWidth="3.2"
          strokeDasharray={dash}
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

export const WorksheetPreview: React.FC<PreviewProps> = ({
  type,
  childName,
  title,
  seed,
  bwMode = false,
  showSolution = false,
  cursive = false,
  letterHeightMm = 12,
  caseMode = 'title',
  letterCaseMode = 'upper',
  styleMode = 'dotted',
  difficulty = 'beginner',
  repetitions = 3,
  showArrows = true,
  startLetter = 'A',
  numberStart = 0,
  numberMax = 10,
  mathMode = 'add10',
  tableOf = 2,
  gridSize = 6,
  strokePattern = 'loops',
  format = 'letter',
  orientation = 'portrait',
  themeId = 'flowers',
  selectedShape = 'all',
  colourActivity = 'identify',
  customWords = ['sun', 'leaf', 'play', 'kind', 'read'],
  customSentences = ['I can try my best today.', 'Little steps lead to big smiles.'],
  pageLabel,
}) => {
  const theme = getThemeMeta(themeId);
  const cleanName = sanitizeChildName(childName) || 'Olivia';
  const displayName = applyCaseMode(cleanName, caseMode);
  const accent = bwMode ? '#334155' : theme.accent;
  const mutedStroke = bwMode ? '#94A3B8' : '#CBD5E1';

  const aspectClass =
    orientation === 'landscape'
      ? format === 'a4'
        ? 'aspect-[297/210]'
        : 'aspect-[11/8.5]'
      : format === 'a4'
      ? 'aspect-[210/297]'
      : 'aspect-[8.5/11]';

  const instructionMap: Record<ExtendedPreviewType, string> = {
    name: showArrows ? 'Start at the green dot, trace, then write.' : 'Trace each guide carefully, then try below.',
    letters: 'Trace each letter smoothly along the guidelines.',
    numbers: 'Count the dots, then trace each number.',
    shapes: 'Trace the dashed outlines, then colour inside.',
    colors: 'Say each colour aloud, then match or trace.',
    words: 'Read and trace each word on the lines.',
    sentences: 'Read the sentence, trace it, then copy below.',
    maths: 'Solve each problem step by step.',
    maze: 'Find a calm path from Start to Finish.',
    'odd-one-out': 'Circle the item that looks different.',
    matching: 'Draw a line to match each pair.',
    sequencing: 'Continue each gentle pattern.',
    'spot-diff': 'Find the differences between both pictures.',
    'color-by-number': 'Colour each section using the number key.',
    'name-puzzle': 'Cut along the dashes and paste in order.',
    symmetry: 'Mirror the shaded squares across the centre line.',
    coding: 'Follow the arrow steps from S to the finish.',
    sudoku: 'Use each number once per row and column.',
    memory: 'Cut out the pairs and match face-down.',
  };

  const guideTextStyle = (effectiveStyle: TracingStyleMode, rowIdx: number): React.CSSProperties => {
    if (effectiveStyle === 'solid') return { color: accent, opacity: 0.92 };
    if (effectiveStyle === 'hollow') return { color: 'transparent', WebkitTextStroke: '1.2px #64748B' };
    if (effectiveStyle === 'dashed') {
      return {
        color: 'transparent',
        WebkitTextStroke: '1.15px #64748B',
        opacity: Math.max(0.32, 0.72 - rowIdx * 0.12),
        letterSpacing: '0.03em',
      };
    }
    if (effectiveStyle === 'dotted') {
      return {
        color: '#64748B',
        opacity: Math.max(0.28, 0.56 - rowIdx * 0.08),
      };
    }
    // grey
    return {
      color: '#475569',
      opacity: Math.max(0.22, 0.45 - rowIdx * 0.07),
    };
  };

  const renderBody = () => {
    if (type === 'name') {
      const effectiveHeight =
        difficulty === 'beginner' ? Math.max(letterHeightMm, 14) : difficulty === 'advanced' ? Math.min(letterHeightMm, 10) : letterHeightMm;
      const rowCount = orientation === 'landscape' ? 4 : difficulty === 'beginner' ? 5 : 6;
      const maxFit = displayName.length <= 5 ? 4 : displayName.length <= 9 ? 3 : displayName.length <= 14 ? 2 : 1;
      const copies = Math.max(1, Math.min(repetitions, maxFit));
      const basePx = Math.min(34, Math.max(18, Math.round(effectiveHeight * 1.95)));
      const fitPx = Math.min(basePx, Math.round(280 / Math.max(copies * 1.05, 1) / Math.max(displayName.length * 0.58, 2.2)));

      return (
        <div className="flex flex-col h-full justify-between py-2">
          <div className="flex items-center justify-center gap-3 py-2">
            <ThemeEmblemSvg themeId={theme.id} bw={bwMode} size={24} />
            <div
              className={`leading-tight tracking-wide text-center ${cursive ? 'font-cursive-fr' : 'font-display font-bold'}`}
              style={{
                fontSize: `${Math.min(44, Math.max(22, Math.round(255 / Math.max(4, displayName.length * 0.85))))}px`,
                color: accent,
              }}
            >
              {displayName}
            </div>
            <ThemeEmblemSvg themeId={theme.id} bw={bwMode} size={24} />
          </div>

          <div className="flex-1 flex flex-col justify-evenly gap-2 my-1">
            {Array.from({ length: rowCount }).map((_, r) => {
              const isBlank =
                styleMode === 'blank' ||
                (difficulty === 'advanced' ? r >= rowCount - 2 : r === rowCount - 1);
              const effStyle: TracingStyleMode =
                r === 0 && (styleMode === 'dotted' || styleMode === 'dashed') ? 'solid' : styleMode;

              return (
                <div
                  key={r}
                  className="relative flex items-end pb-1"
                  style={{ height: `${Math.max(38, effectiveHeight * 2.85)}px` }}
                >
                  <div className="absolute inset-x-0 top-1 border-t" style={{ borderColor: bwMode ? '#94A3B8' : '#9EC5DA' }} />
                  <div className="absolute inset-x-0 top-1/2 border-t border-dashed" style={{ borderColor: mutedStroke }} />
                  <div className="absolute inset-x-0 bottom-1 border-t-2" style={{ borderColor: accent }} />

                  {!isBlank && (
                    <div className="relative z-10 w-full flex justify-around items-end px-1">
                      {Array.from({ length: copies }).map((__, c) => (
                        <div key={c} className="relative flex items-center">
                          {showArrows && c === 0 && (
                            <span
                              className="inline-block w-2 h-2 rounded-full mr-1 shrink-0"
                              style={{ backgroundColor: bwMode ? '#475569' : '#2C7F65' }}
                            />
                          )}
                          <span
                            className={`select-none leading-none whitespace-nowrap ${cursive ? 'font-cursive-fr' : 'font-display font-bold'}`}
                            style={{ fontSize: `${Math.max(15, fitPx)}px`, ...guideTextStyle(effStyle, r) }}
                          >
                            {displayName}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="text-[10px] text-[#526071] text-right font-mono tabular-nums">
            {theme.label} · {effectiveHeight} mm · {styleMode}
          </div>
        </div>
      );
    }

    if (type === 'letters' || type === 'numbers') {
      const items: string[] = [];
      if (type === 'letters') {
        const sIdx = Math.max(0, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.indexOf((startLetter || 'A').toUpperCase()));
        for (let i = 0; i < 5; i++) items.push('ABCDEFGHIJKLMNOPQRSTUVWXYZ'[(sIdx + i) % 26]);
      } else {
        const s = numberStart;
        const e = Math.max(s, numberMax);
        const span = e - s;
        const step = span > 4 ? Math.max(1, Math.floor(span / 4)) : 1;
        for (let i = s; i <= e && items.length < 5; i += step) items.push(String(i));
      }

      return (
        <div className="flex flex-col justify-evenly h-full py-2 gap-2.5">
          {items.map((glyph) => {
            const labelText =
              type === 'letters'
                ? letterCaseMode === 'both'
                  ? `${glyph}${glyph.toLowerCase()}`
                  : letterCaseMode === 'lower' || cursive
                  ? glyph.toLowerCase()
                  : glyph
                : glyph;

            return (
              <div key={glyph} className="flex items-center gap-3 pb-2 border-b border-dashed border-[#E6E0D6]">
                <div className="w-16 shrink-0 flex flex-col items-center">
                  <span
                    className={`leading-none ${type === 'letters' && letterCaseMode === 'both' ? 'text-2xl' : 'text-3xl'} ${cursive && type === 'letters' ? 'font-cursive-fr' : 'font-display font-bold'}`}
                    style={{ color: accent }}
                  >
                    {labelText}
                  </span>
                  {type === 'letters' ? (
                    <span className="text-[10px] text-[#526071] mt-1">{ALPHABET_WORDS[glyph]?.en || glyph}</span>
                  ) : (
                    <div className="flex flex-wrap justify-center gap-0.5 mt-1 max-w-[56px]">
                      {Array.from({ length: Math.min(10, Number(glyph)) }).map((_, d) => (
                        <span key={d} className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accent }} />
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex-1 flex items-center justify-around py-2 px-2 rounded-lg border border-[#E6E0D6] bg-[#FCFAF6]">
                  {Array.from({ length: Math.min(4, Math.max(2, repetitions)) }).map((_, k, arr) => (
                    <span
                      key={k}
                      className={`leading-none border-b-2 min-w-[28px] text-center ${type === 'letters' && letterCaseMode === 'both' ? 'text-xl' : 'text-2xl'} ${cursive && type === 'letters' ? 'font-cursive-fr' : 'font-display font-bold'}`}
                      style={{
                        borderColor: accent,
                        color: k === arr.length - 1 ? 'transparent' : '#64748B',
                        opacity: k === arr.length - 1 ? 0 : 0.5 - k * 0.1,
                      }}
                    >
                      {labelText}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      );
    }

    if (type === 'shapes') {
      const shapes = selectedShape === 'all' ? SHAPE_CATALOG.slice(0, 6) : SHAPE_CATALOG.filter((s) => s.id === selectedShape);
      if (selectedShape === 'all') {
        return (
          <div className="grid grid-cols-2 gap-3 h-full content-evenly py-2">
            {shapes.map((sh) => (
              <div key={sh.id} className="rounded-xl border border-[#E6E0D6] p-2.5 flex flex-col justify-between bg-[#FCFAF6]">
                <div className="flex items-center justify-between text-[11px]">
                  <strong className="text-[#1F2937]">{sh.label}</strong>
                  <span className="text-[#526071] text-[9px]">{sh.sides}</span>
                </div>
                <div className="flex items-center justify-around pt-1">
                  <ShapeSvg shapeId={sh.id} dashed={false} stroke={accent} size={44} />
                  <ShapeSvg shapeId={sh.id} dashed stroke="#64748B" size={44} />
                </div>
              </div>
            ))}
          </div>
        );
      }
      const sh = shapes[0] || SHAPE_CATALOG[0];
      return (
        <div className="flex flex-col items-center justify-evenly h-full py-2">
          <ShapeSvg shapeId={sh.id} dashed stroke={accent} size={130} />
          <div className="text-center">
            <div className="font-display text-2xl font-bold text-[#1F2937]">{sh.label}</div>
            <div className="text-xs text-[#526071]">{sh.sides} · {sh.tip}</div>
          </div>
          <div className="flex items-center justify-center gap-6">
            <ShapeSvg shapeId={sh.id} dashed={false} stroke={accent} size={56} />
            <ShapeSvg shapeId={sh.id} dashed stroke="#64748B" size={56} />
            <ShapeSvg shapeId={sh.id} dashed stroke="#94A3B8" size={56} />
          </div>
        </div>
      );
    }

    if (type === 'colors') {
      const list = COLOUR_CATALOG.slice(0, 6);
      if (colourActivity === 'matching') {
        const right = [list[2], list[4], list[0], list[5], list[1], list[3]];
        return (
          <div className="flex flex-col justify-evenly h-full py-2 px-4 gap-2">
            {list.map((col, idx) => (
              <div key={col.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span
                    className="w-9 h-9 rounded-full border border-[#526071]"
                    style={{ backgroundColor: bwMode ? '#E5E7EB' : col.hex }}
                  />
                  <span className="w-2.5 h-2.5 rounded-full border border-[#64748B]" />
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-2.5 h-2.5 rounded-full border border-[#64748B]" />
                  <span className="font-display text-lg font-bold text-[#1F2937] w-20 text-right">{right[idx].label}</span>
                </div>
              </div>
            ))}
          </div>
        );
      }

      return (
        <div className="flex flex-col justify-evenly h-full py-1.5 gap-2">
          {list.map((col) => (
            <div key={col.id} className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl border border-[#E6E0D6] bg-[#FCFAF6]">
              <div className="flex items-center gap-3">
                <span
                  className="w-8 h-8 rounded-full border border-[#526071] shrink-0"
                  style={{ backgroundColor: bwMode || colourActivity === 'colouring' ? '#FFFFFF' : col.hex }}
                />
                <div>
                  <div className="font-display text-sm font-bold text-[#1F2937]">{col.label}</div>
                  <div className="text-[10px] text-[#526071]">Example: {col.objectHint}</div>
                </div>
              </div>
              <span className="font-display text-xl font-bold text-[#94A3B8] opacity-55 tracking-wide">{col.label}</span>
            </div>
          ))}
        </div>
      );
    }

    if (type === 'words') {
      const words = (customWords.length > 0 ? customWords : ['sun', 'leaf', 'play', 'kind', 'read']).slice(0, 6);
      const reps = Math.max(1, Math.min(4, repetitions));
      return (
        <div className="flex flex-col justify-evenly h-full py-2 gap-2.5">
          {words.map((word) => (
            <div key={word} className="relative flex items-end pb-1" style={{ height: '42px' }}>
              <div className="absolute inset-x-0 top-1 border-t border-[#9EC5DA]" />
              <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-[#CBD5E1]" />
              <div className="absolute inset-x-0 bottom-1 border-t-2" style={{ borderColor: accent }} />
              <div className="relative z-10 w-full flex justify-around items-end">
                {Array.from({ length: reps }).map((_, idx) => (
                  <span
                    key={idx}
                    className={`leading-none ${cursive ? 'font-cursive-fr' : 'font-display font-bold'} text-xl`}
                    style={guideTextStyle(idx === 0 && styleMode === 'dotted' ? 'solid' : styleMode, idx)}
                  >
                    {word}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (type === 'sentences') {
      const list = (customSentences.length > 0 ? customSentences : ['I can try my best today.']).slice(0, 4);
      return (
        <div className="flex flex-col justify-evenly h-full py-2 gap-4">
          {list.map((sentence, idx) => (
            <div key={idx} className="space-y-2">
              <div className="text-xs font-semibold" style={{ color: accent }}>{sentence}</div>
              <div className="relative h-9 flex items-end pb-0.5">
                <div className="absolute inset-x-0 top-1 border-t border-[#9EC5DA]" />
                <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-[#CBD5E1]" />
                <div className="absolute inset-x-0 bottom-1 border-t-2" style={{ borderColor: accent }} />
                <span
                  className={`relative z-10 text-base truncate ${cursive ? 'font-cursive-fr' : 'font-display font-medium'}`}
                  style={guideTextStyle(styleMode, 1)}
                >
                  {sentence}
                </span>
              </div>
              <div className="relative h-8">
                <div className="absolute inset-x-0 top-1 border-t border-[#9EC5DA]" />
                <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-[#CBD5E1]" />
                <div className="absolute inset-x-0 bottom-1 border-t-2" style={{ borderColor: accent }} />
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (type === 'maths') {
      const probs = generateMathProblems(mathMode, seed, tableOf, 6, Math.min(10, numberMax || 6));
      return (
        <div className="grid grid-cols-2 gap-3 h-full content-evenly py-2">
          {probs.map((p, idx) => (
            <div key={idx} className="rounded-xl border border-[#E6E0D6] p-3 flex flex-col justify-between min-h-[96px] bg-[#FCFAF6]">
              <div className="flex items-center justify-between">
                <span className="text-lg font-display font-bold text-[#1F2937] tabular-nums">
                  {showSolution ? p.prompt.replace('___', p.answer).replace('?', p.answer) : p.prompt}
                </span>
                {showSolution && <span className="text-xs font-semibold text-[#2C7F65] tabular-nums">{p.answer}</span>}
              </div>
              {(p.visualCountA || p.visualCountB) && (
                <div className="flex flex-wrap items-center gap-1 mt-2">
                  {Array.from({ length: Math.min(8, p.visualCountA || 0) }).map((_, i) => (
                    <span key={`a${i}`} className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: bwMode ? '#64748B' : '#B85374' }} />
                  ))}
                  {p.visualCountB ? <span className="text-xs font-bold text-[#526071] mx-1">{p.operator === 'compare' ? '·' : p.operator}</span> : null}
                  {Array.from({ length: Math.min(8, p.visualCountB || 0) }).map((_, i) => (
                    <span key={`b${i}`} className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: bwMode ? '#94A3B8' : '#2F7DA5' }} />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      );
    }

    if (type === 'maze') {
      const maze = generateMaze(gridSize, seed);
      const cell = 100 / maze.size;
      return (
        <div className="flex flex-col items-center justify-center h-full py-2">
          <div className="flex justify-between w-full max-w-[290px] text-[11px] font-semibold mb-1.5">
            <span className="text-[#2C7F65]">Start</span>
            <span style={{ color: accent }}>Finish</span>
          </div>
          <svg viewBox="-2 -2 104 104" className="w-full max-w-[290px] aspect-square">
            {maze.cells.map((c, i) => {
              const gx = i % maze.size;
              const gy = Math.floor(i / maze.size);
              const x = gx * cell;
              const y = gy * cell;
              return (
                <g key={i} stroke="#1F2937" strokeWidth="1.4" strokeLinecap="round">
                  {c.n && <line x1={x} y1={y} x2={x + cell} y2={y} />}
                  {c.e && <line x1={x + cell} y1={y} x2={x + cell} y2={y + cell} />}
                  {c.s && <line x1={x} y1={y + cell} x2={x + cell} y2={y + cell} />}
                  {c.w && <line x1={x} y1={y} x2={x} y2={y + cell} />}
                </g>
              );
            })}
            {showSolution && (
              <polyline
                fill="none"
                stroke={accent}
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={maze.solutionPath.map(([px, py]) => `${(px + 0.5) * cell},${(py + 0.5) * cell}`).join(' ')}
              />
            )}
            <circle cx={0.5 * cell} cy={0.5 * cell} r={cell * 0.24} fill="#2C7F65" />
            <circle cx={(maze.size - 0.5) * cell} cy={(maze.size - 0.5) * cell} r={cell * 0.24} fill={accent} />
          </svg>
        </div>
      );
    }

    if (type === 'sudoku') {
      const s = generateKidSudoku(gridSize >= 6 ? 6 : 4, seed);
      return (
        <div className="flex flex-col items-center justify-center h-full gap-3 py-2">
          <div
            className="grid border-2 border-[#1F2937] w-full max-w-[280px] aspect-square"
            style={{ gridTemplateColumns: `repeat(${s.size}, minmax(0, 1fr))` }}
          >
            {s.puzzle.flatMap((row, r) =>
              row.map((val, c) => {
                const solVal = s.solution[r][c];
                const thickR = (c + 1) % (s.size === 4 ? 2 : 3) === 0 && c < s.size - 1;
                const thickB = (r + 1) % 2 === 0 && r < s.size - 1;
                return (
                  <div
                    key={`${r}-${c}`}
                    className="flex items-center justify-center font-display font-bold tabular-nums border border-[#CBD5E1]"
                    style={{
                      fontSize: s.size === 4 ? '26px' : '18px',
                      borderRightWidth: thickR ? '2px' : '1px',
                      borderRightColor: thickR ? '#1F2937' : '#CBD5E1',
                      borderBottomWidth: thickB ? '2px' : '1px',
                      borderBottomColor: thickB ? '#1F2937' : '#CBD5E1',
                      color: val === 0 ? accent : '#1F2937',
                      backgroundColor: val === 0 && showSolution ? (bwMode ? '#F1F5F9' : theme.tint) : '#FFFFFF',
                    }}
                  >
                    {val > 0 ? val : showSolution ? solVal : ''}
                  </div>
                );
              })
            )}
          </div>
          <p className="text-[11px] text-[#526071]">Use numbers 1 to {s.size}.</p>
        </div>
      );
    }

    if (type === 'coding') {
      const challenge = generateCodingChallenge(gridSize >= 6 ? 6 : 5, seed);
      const arrowSym = { R: '→', D: '↓', L: '←', U: '↑' };
      return (
        <div className="flex flex-col items-center justify-center h-full gap-4 py-2">
          <div className="flex items-center gap-2 flex-wrap justify-center">
            {challenge.arrows.map((a, i) => (
              <span key={i} className="w-8 h-8 rounded-lg border border-[#E6E0D6] flex items-center justify-center text-lg font-bold" style={{ color: accent }}>
                {arrowSym[a]}
              </span>
            ))}
          </div>
          <div className="grid border-2 border-[#1F2937] w-full max-w-[250px] aspect-square" style={{ gridTemplateColumns: `repeat(${challenge.gridSize}, minmax(0, 1fr))` }}>
            {Array.from({ length: challenge.gridSize * challenge.gridSize }).map((_, idx) => {
              const x = idx % challenge.gridSize;
              const y = Math.floor(idx / challenge.gridSize);
              const isStart = x === challenge.start[0] && y === challenge.start[1];
              const isGoal = x === challenge.goal[0] && y === challenge.goal[1];
              const isObs = challenge.obstacles.some(([ox, oy]) => ox === x && oy === y);
              return (
                <div
                  key={idx}
                  className="border border-[#CBD5E1] flex items-center justify-center text-xs font-bold"
                  style={{ backgroundColor: isObs ? '#F3F4F6' : isStart ? '#ECF6F2' : showSolution && isGoal ? theme.tint : '#FFF' }}
                >
                  {isStart ? 'S' : showSolution && isGoal ? '★' : isObs ? '×' : ''}
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    if (type === 'name-puzzle') {
      const letters = Array.from(displayName.replace(/\s+/g, ''));
      const rng = createRng(seed);
      const shuffled = [...letters].sort(() => rng() - 0.5);
      return (
        <div className="flex flex-col justify-between h-full py-4 gap-5">
          <div className="text-center">
            <p className="text-xs text-[#526071] mb-2">Model</p>
            <div className="flex justify-center gap-2 flex-wrap">
              {letters.map((ch, idx) => (
                <span key={idx} className="w-10 h-10 rounded-lg border-2 flex items-center justify-center font-display font-bold text-xl" style={{ borderColor: accent, color: accent }}>
                  {ch}
                </span>
              ))}
            </div>
          </div>
          <div className="text-center">
            <p className="text-xs text-[#526071] mb-2">Paste here</p>
            <div className="flex justify-center gap-2 flex-wrap">
              {letters.map((_, idx) => (
                <span key={idx} className="w-10 h-10 rounded-lg border-2 border-dashed border-[#94A3B8]" />
              ))}
            </div>
          </div>
          <div className="pt-4 border-t-2 border-dashed border-[#94A3B8] text-center">
            <p className="text-[11px] text-[#526071] mb-2">Cut along dashed lines</p>
            <div className="flex justify-center gap-2 flex-wrap">
              {shuffled.map((ch, idx) => (
                <span key={idx} className="w-10 h-10 rounded-lg border-2 border-dashed border-[#1F2937] flex items-center justify-center font-display font-bold text-xl text-[#1F2937]">
                  {ch}
                </span>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (type === 'symmetry') {
      const n = 6;
      const half = 3;
      const rng = createRng(seed);
      const pattern: Array<[number, number]> = [];
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < half; c++) if (rng() > 0.55) pattern.push([r, c]);
      }
      if (pattern.length < 4) pattern.push([1, 2], [2, 1], [2, 2], [3, 2], [4, 1]);
      return (
        <div className="flex flex-col items-center justify-center h-full py-3">
          <div className="grid border-2 border-[#1F2937] w-full max-w-[260px] aspect-square" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
            {Array.from({ length: n * n }).map((_, idx) => {
              const r = Math.floor(idx / n);
              const c = idx % n;
              const isLeft = c < half;
              const filledLeft = pattern.some(([pr, pc]) => pr === r && pc === c);
              const filledRight = showSolution && pattern.some(([pr, pc]) => pr === r && n - 1 - pc === c);
              return (
                <div
                  key={idx}
                  className="border border-[#CBD5E1]"
                  style={{
                    borderRightWidth: c === half - 1 ? '3px' : '1px',
                    borderRightColor: c === half - 1 ? accent : '#CBD5E1',
                    backgroundColor: isLeft && filledLeft ? '#2F7DA5' : filledRight ? '#DCD6F7' : '#FFFFFF',
                  }}
                />
              );
            })}
          </div>
        </div>
      );
    }

    if (type === 'color-by-number') {
      const legend = [
        { n: 1, label: 'Rose', hex: bwMode ? '#475569' : '#D67093' },
        { n: 2, label: 'Blue', hex: bwMode ? '#64748B' : '#3B82B6' },
        { n: 3, label: 'Gold', hex: bwMode ? '#94A3B8' : '#E5B22A' },
        { n: 4, label: 'Mint', hex: bwMode ? '#CBD5E1' : '#3D9970' },
      ];
      return (
        <div className="flex flex-col items-center justify-between h-full py-2 gap-3">
          <div className="flex flex-wrap justify-center gap-3 text-[11px] font-semibold">
            {legend.map((l) => (
              <span key={l.n} className="inline-flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded-sm border border-[#334155]" style={{ backgroundColor: l.hex }} />
                {l.n} = {l.label}
              </span>
            ))}
          </div>
          <svg viewBox="0 0 220 200" className="w-full max-w-[240px]">
            <path d="M110 120 L110 190" stroke={bwMode ? '#334155' : '#3D9970'} strokeWidth="5" strokeLinecap="round" />
            <ellipse cx="86" cy="162" rx="18" ry="8" fill={showSolution ? legend[3].hex : '#fff'} stroke="#1F2937" strokeWidth="1.8" transform="rotate(-25 86 162)" />
            <ellipse cx="134" cy="162" rx="18" ry="8" fill={showSolution ? legend[3].hex : '#fff'} stroke="#1F2937" strokeWidth="1.8" transform="rotate(25 134 162)" />
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <circle key={deg} cx={110 + Math.cos((deg * Math.PI) / 180) * 34} cy={82 + Math.sin((deg * Math.PI) / 180) * 34} r="22" fill={showSolution ? legend[0].hex : '#fff'} stroke="#1F2937" strokeWidth="2" />
            ))}
            <circle cx="110" cy="82" r="22" fill={showSolution ? legend[2].hex : '#fff'} stroke="#1F2937" strokeWidth="2" />
            <text x="110" y="88" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#1F2937">3</text>
            <text x="110" y="48" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#1F2937">1</text>
            <text x="86" y="166" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1F2937">4</text>
          </svg>
        </div>
      );
    }

    if (type === 'odd-one-out' || type === 'matching' || type === 'spot-diff' || type === 'memory') {
      const rows = [
        { items: ['●', '●', '★', '●'], odd: 2 },
        { items: ['▲', '▲', '▲', '■'], odd: 3 },
        { items: ['◆', '★', '★', '★'], odd: 0 },
        { items: ['●', '■', '●', '●'], odd: 1 },
      ];
      return (
        <div className="flex flex-col justify-evenly h-full py-2 gap-2.5">
          {rows.map((r, ri) => (
            <div key={ri} className="grid grid-cols-4 gap-2 py-1.5 border-b border-dashed border-[#E6E0D6]">
              {r.items.map((sh, ci) => (
                <div
                  key={ci}
                  className="h-12 rounded-xl border flex items-center justify-center text-2xl bg-[#FCFAF6]"
                  style={{ borderColor: showSolution && ci === r.odd ? accent : '#E6E0D6', color: ci === r.odd && showSolution ? accent : '#2F7DA5' }}
                >
                  {sh}
                </div>
              ))}
            </div>
          ))}
        </div>
      );
    }

    const paths: Record<string, string> = {
      vertical: 'M20,10 L20,42 M50,10 L50,42 M80,10 L80,42 M110,10 L110,42 M140,10 L140,42 M170,10 L170,42',
      horizontal: 'M10,14 L190,14 M10,30 L190,30 M10,44 L190,44',
      circles: 'M26,26 a12,12 0 1,0 24,0 a12,12 0 1,0 -24,0 M76,26 a12,12 0 1,0 24,0 a12,12 0 1,0 -24,0 M126,26 a12,12 0 1,0 24,0 a12,12 0 1,0 -24,0',
      waves: 'M10,28 Q28,8 46,28 T82,28 T118,28 T154,28 T190,28',
      loops: 'M10,38 C18,6 32,6 26,38 C40,6 54,6 48,38 C62,6 76,6 70,38 C84,6 98,6 92,38 C106,6 120,6 114,38',
      zigzags: 'M10,40 L30,12 L50,40 L70,12 L90,40 L110,12 L130,40 L150,12 L170,40 L190,12',
    };
    return (
      <div className="flex flex-col justify-evenly h-full py-2 gap-3">
        {[0, 1, 2, 3].map((r) => (
          <svg key={r} viewBox="0 0 200 52" className="w-full h-14">
            <path d={paths[strokePattern] || paths.loops} fill="none" stroke={r === 0 ? accent : '#94A3B8'} strokeWidth={r === 0 ? 3 : 2.1} strokeDasharray={r === 0 ? undefined : '4 5'} strokeLinecap="round" />
          </svg>
        ))}
      </div>
    );
  };

  return (
    <div
      className={`worksheet-paper print-only-sheet relative overflow-hidden w-full ${aspectClass} rounded-2xl p-4 sm:p-6 flex flex-col border-2 bg-white text-[#1F2937]`}
      style={{ borderColor: bwMode ? '#475569' : theme.accent }}
    >
      {!bwMode && (
        <div
          className="absolute inset-x-0 top-0 h-2"
          style={{
            background:
              theme.id === 'flowers' || theme.id === 'seasonal'
                ? 'linear-gradient(90deg, #EC4899 0%, #F97316 20%, #FACC15 40%, #10B981 62%, #0EA5E9 82%, #8B5CF6 100%)'
                : theme.accent,
          }}
          aria-hidden="true"
        />
      )}

      {/* Subtle cheerful flower & butterfly corner accents inside color-mode sheets */}
      {!bwMode && (
        <>
          <svg
            width="28"
            height="28"
            viewBox="0 0 40 40"
            fill="none"
            aria-hidden="true"
            className="absolute bottom-7 right-2 opacity-60 pointer-events-none"
          >
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <ellipse
                key={a}
                cx="20"
                cy="9"
                rx="5.5"
                ry="7.5"
                fill={theme.id === 'ocean' ? '#38BDF8' : theme.id === 'dinosaurs' ? '#34D399' : '#F472B6'}
                transform={`rotate(${a} 20 20)`}
              />
            ))}
            <circle cx="20" cy="20" r="5.5" fill="#FACC15" />
          </svg>
        </>
      )}

      <div
        className="flex items-start justify-between gap-2 pt-1.5 pb-2.5 px-2 -mx-2 rounded-xl border-b-2"
        style={{
          borderColor: bwMode ? '#CBD5E1' : theme.border,
          backgroundColor: bwMode ? '#FFFFFF' : theme.tint,
        }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <ThemeEmblemSvg themeId={theme.id} bw={bwMode} size={30} />
          <div className="min-w-0">
            <div className="text-sm sm:text-base font-display font-bold truncate" style={{ color: bwMode ? '#1F2937' : theme.accent }}>
              {title}
            </div>
            <div className="text-[11px] font-medium text-[#475569] truncate">{instructionMap[type]}</div>
          </div>
        </div>
        <div className="text-right text-[10px] sm:text-[11px] text-[#475569] shrink-0">
          <div>Name: <strong className="text-[#1E293B]">{cleanName}</strong></div>
          <div>Date: ________</div>
        </div>
      </div>

      <div className="flex-1 min-h-0 flex flex-col">{renderBody()}</div>

      <div className="pt-2 border-t-2 border-dashed flex items-center justify-between gap-2 text-[10px] text-[#475569]" style={{ borderColor: bwMode ? '#CBD5E1' : theme.border }}>
        <span className="font-bold" style={{ color: bwMode ? '#334155' : theme.accent }}>Well done, {cleanName}!</span>
        <span className="font-mono tabular-nums">
          bloomkids.org · {pageLabel || format.toUpperCase()}
        </span>
      </div>
    </div>
  );
};
