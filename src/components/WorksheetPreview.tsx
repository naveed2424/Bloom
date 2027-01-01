import React from 'react';
import { Star } from 'lucide-react';
import { SheetGeneratorType } from '../data/sheetsCatalog';
import { Lang } from '../lib/routes';
import {
  ALPHABET_WORDS,
  createRng,
  generateCodingChallenge,
  generateKidSudoku,
  generateMathProblems,
  generateMaze,
  sanitizeChildName,
} from '../lib/worksheetEngines';

export interface PreviewProps {
  lang?: Lang;
  type: SheetGeneratorType;
  childName: string;
  title: string;
  seed: number;
  bwMode?: boolean;
  showSolution?: boolean;
  cursive?: boolean;
  letterHeightMm?: number;
  caseMode?: 'title' | 'upper' | 'lower';
  styleMode?: 'dotted' | 'hollow' | 'grey';
  showArrows?: boolean;
  startLetter?: string;
  numberMax?: number;
  mathMode?: 'counting' | 'comparing' | 'add10' | 'sub10' | 'complements10' | 'add20' | 'ce1-ops' | 'tables';
  tableOf?: number;
  gridSize?: number;
  strokePattern?: 'vertical' | 'horizontal' | 'circles' | 'loops' | 'waves' | 'zigzags';
  format?: 'a4' | 'letter';
  orientation?: 'portrait' | 'landscape';
}

// Crisp smiling flower mascot SVG for inside printable worksheets (ink-saving friendly)
function FlowerMascotSvg({ bw }: { bw: boolean }) {
  return (
    <svg width="36" height="36" viewBox="0 0 40 40" fill="none" aria-hidden="true" className="shrink-0">
      <circle cx="20" cy="9" r="5.5" fill={bw ? '#fff' : '#E85D75'} stroke={bw ? '#334155' : '#9F1239'} strokeWidth="1.5" />
      <circle cx="30" cy="16.5" r="5.5" fill={bw ? '#fff' : '#F4B400'} stroke={bw ? '#334155' : '#92400E'} strokeWidth="1.5" />
      <circle cx="26.5" cy="28" r="5.5" fill={bw ? '#fff' : '#2E9B6C'} stroke={bw ? '#334155' : '#14532D'} strokeWidth="1.5" />
      <circle cx="13.5" cy="28" r="5.5" fill={bw ? '#fff' : '#2196C9'} stroke={bw ? '#334155' : '#0C4A6E'} strokeWidth="1.5" />
      <circle cx="10" cy="16.5" r="5.5" fill={bw ? '#fff' : '#8B63C6'} stroke={bw ? '#334155' : '#4C1D95'} strokeWidth="1.5" />
      <circle cx="20" cy="20" r="7.5" fill={bw ? '#F1F5F9' : '#FDE047'} stroke="#334155" strokeWidth="1.5" />
      <circle cx="17.5" cy="19" r="1.2" fill="#1E293B" />
      <circle cx="22.5" cy="19" r="1.2" fill="#1E293B" />
      <path d="M17.2 22.2C18.2 23.6 21.8 23.6 22.8 22.2" stroke="#1E293B" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

// Tiny fluttering butterfly corner accent SVG
function ButterflySvg({ bw, flip = false }: { bw: boolean; flip?: boolean }) {
  return (
    <svg
      width="28"
      height="24"
      viewBox="0 0 32 28"
      fill="none"
      aria-hidden="true"
      className={flip ? 'scale-x-[-1] shrink-0' : 'shrink-0'}
    >
      <ellipse cx="10" cy="10" rx="7" ry="6" fill={bw ? '#fff' : '#F9A8D4'} stroke={bw ? '#475569' : '#BE185D'} strokeWidth="1.3" />
      <ellipse cx="22" cy="10" rx="7" ry="6" fill={bw ? '#fff' : '#7DD3FC'} stroke={bw ? '#475569' : '#0369A1'} strokeWidth="1.3" />
      <ellipse cx="11" cy="19" rx="5" ry="4.5" fill={bw ? '#fff' : '#FDE047'} stroke={bw ? '#475569' : '#A16207'} strokeWidth="1.2" />
      <ellipse cx="21" cy="19" rx="5" ry="4.5" fill={bw ? '#fff' : '#C4B5FD'} stroke={bw ? '#475569' : '#5B21B6'} strokeWidth="1.2" />
      <rect x="14.6" y="7" width="2.8" height="15" rx="1.4" fill="#334155" />
    </svg>
  );
}

function PetalCounter({ bw, color = '#E85D75' }: { bw: boolean; color?: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <circle cx="10" cy="5.5" r="3" fill={bw ? '#E2E8F0' : color} />
      <circle cx="14.3" cy="8.8" r="3" fill={bw ? '#CBD5E1' : color} />
      <circle cx="12.7" cy="13.8" r="3" fill={bw ? '#E2E8F0' : color} />
      <circle cx="7.3" cy="13.8" r="3" fill={bw ? '#CBD5E1' : color} />
      <circle cx="5.7" cy="8.8" r="3" fill={bw ? '#E2E8F0' : color} />
      <circle cx="10" cy="10" r="2.6" fill={bw ? '#64748B' : '#FDE047'} />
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
  styleMode = 'dotted',
  showArrows = true,
  startLetter = 'A',
  numberMax = 10,
  mathMode = 'add10',
  tableOf = 2,
  gridSize = 6,
  strokePattern = 'loops',
  format = 'letter',
  orientation = 'portrait',
}) => {
  const cleanName = sanitizeChildName(childName) || 'Lily';
  const displayName =
    caseMode === 'upper' ? cleanName.toUpperCase() : caseMode === 'lower' ? cleanName.toLowerCase() : cleanName;

  const accentPetal = bwMode ? '#334155' : '#D9466A';
  const accentSky = bwMode ? '#475569' : '#1680B2';
  const accentLeaf = bwMode ? '#334155' : '#1F8A5B';
  const accentGold = bwMode ? '#475569' : '#C48400';

  const aspectClass =
    orientation === 'landscape'
      ? format === 'a4'
        ? 'aspect-[297/210]'
        : 'aspect-[11/8.5]'
      : format === 'a4'
      ? 'aspect-[210/297]'
      : 'aspect-[8.5/11]';

  const instructionMap: Record<SheetGeneratorType, string> = {
    name: 'Follow the green dots',
    letters: 'Trace then color',
    numbers: 'Count petals & trace',
    maths: 'Solve step by step',
    maze: 'Help the butterfly fly home',
    'odd-one-out': 'Circle the odd one out',
    matching: 'Match each pair',
    sequencing: 'Continue the pattern',
    'spot-diff': 'Find 3 differences',
    'color-by-number': 'Color using the key',
    'name-puzzle': 'Cut and paste in order',
    symmetry: 'Mirror the garden shape',
    coding: 'Follow the arrows',
    sudoku: 'Once per row & column',
    memory: 'Cut out the pairs',
  };

  const renderBody = () => {
    if (type === 'name') {
      const rowCount = orientation === 'landscape' ? 4 : 6;
      const fontSizePx = Math.min(40, Math.max(22, Math.round(letterHeightMm * 2.15)));
      return (
        <div className="flex flex-col h-full justify-between py-2">
          {/* Joyful first-3-seconds name centerpiece framed by butterflies */}
          <div className="flex items-center justify-center gap-3 py-2">
            <ButterflySvg bw={bwMode} />
            <div
              className={`leading-tight tracking-wide ${cursive ? 'font-cursive-fr' : 'font-display font-bold'}`}
              style={{
                fontSize: `${Math.min(54, Math.max(30, Math.round(270 / Math.max(3.8, displayName.length * 0.92))))}px`,
                color: bwMode ? '#334155' : '#0F7CB8',
              }}
            >
              {displayName}
            </div>
            <ButterflySvg bw={bwMode} flip />
          </div>

          <div className="flex-1 flex flex-col justify-evenly gap-3 my-2">
            {Array.from({ length: rowCount }).map((_, r) => {
              const isBlank = r >= rowCount - 2;
              const opacity = r === 0 ? 0.55 : r === 1 ? 0.36 : 0.22;
              const repeats = displayName.length <= 5 ? 3 : displayName.length <= 8 ? 2 : 1;
              return (
                <div key={r} className="relative flex items-end pb-1" style={{ height: `${Math.max(44, letterHeightMm * 3.1)}px` }}>
                  <div className="absolute inset-x-0 top-1 border-t" style={{ borderColor: bwMode ? '#94A3B8' : '#7DD3FC' }} />
                  <div className="absolute inset-x-0 top-1/2 border-t border-dashed" style={{ borderColor: bwMode ? '#CBD5E1' : '#F9A8D4' }} />
                  <div className="absolute inset-x-0 bottom-1 border-t-2" style={{ borderColor: accentLeaf }} />

                  {!isBlank && (
                    <div className="relative z-10 w-full flex justify-around items-end px-2">
                      {Array.from({ length: repeats }).map((__, c) => (
                        <div key={c} className="relative flex items-center">
                          {showArrows && c === 0 && (
                            <span
                              className="inline-block w-2.5 h-2.5 rounded-full mr-1.5 shrink-0"
                              style={{ backgroundColor: accentLeaf }}
                              title="Start dot"
                            />
                          )}
                          <span
                            className={`select-none leading-none ${cursive ? 'font-cursive-fr' : 'font-display font-bold'}`}
                            style={{
                              fontSize: `${fontSizePx}px`,
                              opacity,
                              color: styleMode === 'hollow' ? 'transparent' : '#1E293B',
                              WebkitTextStroke: styleMode === 'hollow' ? '1.3px #334155' : undefined,
                            }}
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
            {letterHeightMm} mm · {cursive ? 'Cursive' : 'Print'}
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
        const s = numberMax > 10 ? 11 : 0;
        const e = numberMax > 10 ? 20 : Math.min(10, Math.max(3, numberMax));
        for (let i = s; i <= e && items.length < 5; i++) items.push(String(i));
      }
      const colors = ['#D9466A', '#1680B2', '#1F8A5B', '#C48400', '#7551B5'];
      return (
        <div className="flex flex-col justify-evenly h-full py-2 gap-3">
          {items.map((glyph, gi) => (
            <div key={glyph} className="flex items-center gap-3 pb-2 border-b border-dashed border-[#F0E6D8]">
              <div className="w-20 shrink-0 flex flex-col items-center">
                <span
                  className={`text-4xl leading-none ${cursive && type === 'letters' ? 'font-cursive-fr' : 'font-display font-bold'}`}
                  style={{ color: bwMode ? '#334155' : colors[gi % colors.length] }}
                >
                  {type === 'letters' && cursive ? glyph.toLowerCase() : glyph}
                </span>
                {type === 'letters' ? (
                  <span className="text-[10px] text-[#526071] mt-1">{ALPHABET_WORDS[glyph]?.en || glyph}</span>
                ) : (
                  <div className="flex flex-wrap justify-center gap-0.5 mt-1 max-w-[68px]">
                    {Array.from({ length: Math.min(10, Number(glyph)) }).map((_, d) => (
                      <span key={d} className="w-2 h-2 rounded-full" style={{ backgroundColor: bwMode ? '#475569' : colors[gi % colors.length] }} />
                    ))}
                  </div>
                )}
              </div>
              <div className="flex-1 flex items-center justify-around py-2 px-2 rounded-lg border border-[#F0E6D8]">
                {[0, 1, 2, 3].map((k) => (
                  <span
                    key={k}
                    className={`text-3xl leading-none ${cursive && type === 'letters' ? 'font-cursive-fr' : 'font-display font-bold'}`}
                    style={{
                      color: k === 3 ? 'transparent' : '#64748B',
                      opacity: k === 3 ? 0 : 0.45 - k * 0.1,
                      borderBottom: `2px solid ${accentPetal}`,
                      minWidth: '30px',
                      textAlign: 'center',
                    }}
                  >
                    {type === 'letters' && cursive ? glyph.toLowerCase() : glyph}
                  </span>
                ))}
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
            <div key={idx} className="rounded-xl border border-[#F0E6D8] p-3 flex flex-col justify-between min-h-[104px] bg-[#FFFDF7]">
              <div className="flex items-center justify-between">
                <span className="text-lg font-display font-bold text-[#1E293B] tabular-nums">
                  {showSolution ? p.prompt.replace('___', p.answer).replace('?', p.answer) : p.prompt}
                </span>
                {showSolution && <span className="text-xs font-semibold text-[#1F8A5B] tabular-nums">{p.answer}</span>}
              </div>
              {(p.visualCountA || p.visualCountB) && (
                <div className="flex flex-wrap items-center gap-1 mt-2">
                  {Array.from({ length: Math.min(8, p.visualCountA || 0) }).map((_, i) => (
                    <PetalCounter key={`a${i}`} bw={bwMode} color="#E85D75" />
                  ))}
                  {p.visualCountB ? <span className="text-xs font-bold text-[#526071] mx-1">{p.operator === 'compare' ? '·' : p.operator}</span> : null}
                  {Array.from({ length: Math.min(8, p.visualCountB || 0) }).map((_, i) => (
                    <PetalCounter key={`b${i}`} bw={bwMode} color="#2196C9" />
                  ))}
                </div>
              )}
              {!p.visualCountA && <div className="h-5 border-b border-dotted border-[#E6D5BE]" />}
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
          <div className="flex justify-between w-full max-w-[300px] text-[11px] font-semibold mb-1">
            <span style={{ color: accentLeaf }}>Start (Butterfly)</span>
            <span style={{ color: accentPetal }}>Flower ★</span>
          </div>
          <svg viewBox="-2 -2 104 104" className="w-full max-w-[300px] aspect-square">
            {maze.cells.map((c, i) => {
              const gx = i % maze.size;
              const gy = Math.floor(i / maze.size);
              const x = gx * cell;
              const y = gy * cell;
              return (
                <g key={i} stroke="#1E293B" strokeWidth="1.4" strokeLinecap="round">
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
                stroke={accentPetal}
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={maze.solutionPath.map(([px, py]) => `${(px + 0.5) * cell},${(py + 0.5) * cell}`).join(' ')}
              />
            )}
            <circle cx={0.5 * cell} cy={0.5 * cell} r={cell * 0.24} fill={accentLeaf} />
            <circle cx={(maze.size - 0.5) * cell} cy={(maze.size - 0.5) * cell} r={cell * 0.24} fill={accentPetal} />
          </svg>
        </div>
      );
    }

    if (type === 'sudoku') {
      const s = generateKidSudoku(gridSize >= 6 ? 6 : 4, seed);
      return (
        <div className="flex flex-col items-center justify-center h-full gap-3 py-2">
          <div
            className="grid border-2 border-[#1E293B] w-full max-w-[290px] aspect-square"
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
                      fontSize: s.size === 4 ? '28px' : '20px',
                      borderRightWidth: thickR ? '2px' : '1px',
                      borderRightColor: thickR ? '#1E293B' : '#CBD5E1',
                      borderBottomWidth: thickB ? '2px' : '1px',
                      borderBottomColor: thickB ? '#1E293B' : '#CBD5E1',
                      color: val === 0 ? accentPetal : '#1E293B',
                      backgroundColor: val === 0 && showSolution ? (bwMode ? '#F1F5F9' : '#FFF1F4') : '#FFFFFF',
                    }}
                  >
                    {val > 0 ? val : showSolution ? solVal : ''}
                  </div>
                );
              })
            )}
          </div>
          <p className="text-[11px] text-[#526071] tabular-nums">Use numbers 1 to {s.size}.</p>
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
              <span key={i} className="w-8 h-8 rounded-lg border border-[#E6D5BE] flex items-center justify-center text-lg font-bold" style={{ color: accentSky }}>
                {arrowSym[a]}
              </span>
            ))}
          </div>
          <div
            className="grid border-2 border-[#1E293B] w-full max-w-[260px] aspect-square"
            style={{ gridTemplateColumns: `repeat(${challenge.gridSize}, minmax(0, 1fr))` }}
          >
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
                  style={{
                    backgroundColor: isObs ? (bwMode ? '#CBD5E1' : '#FFE4E6') : isStart ? (bwMode ? '#E2E8F0' : '#DCFCE7') : showSolution && isGoal ? (bwMode ? '#94A3B8' : '#FEF08A') : '#FFF',
                  }}
                >
                  {isStart ? 'S' : showSolution && isGoal ? '✿' : isObs ? '×' : ''}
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
                <span key={idx} className="w-11 h-11 rounded-lg border-2 flex items-center justify-center font-display font-bold text-2xl" style={{ borderColor: accentPetal, color: accentPetal }}>
                  {ch}
                </span>
              ))}
            </div>
          </div>
          <div className="text-center">
            <p className="text-xs text-[#526071] mb-2">Paste here</p>
            <div className="flex justify-center gap-2 flex-wrap">
              {letters.map((_, idx) => (
                <span key={idx} className="w-11 h-11 rounded-lg border-2 border-dashed border-[#94A3B8]" />
              ))}
            </div>
          </div>
          <div className="pt-4 border-t-2 border-dashed border-[#64748B] text-center">
            <p className="text-[11px] text-[#526071] mb-2">✂ Cut along the dashed lines</p>
            <div className="flex justify-center gap-2 flex-wrap">
              {shuffled.map((ch, idx) => (
                <span key={idx} className="w-11 h-11 rounded-lg border-2 border-dashed border-[#1E293B] flex items-center justify-center font-display font-bold text-2xl text-[#1E293B]">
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
        for (let c = 0; c < half; c++) {
          if (rng() > 0.55) pattern.push([r, c]);
        }
      }
      if (pattern.length < 4) pattern.push([1, 2], [2, 1], [2, 2], [3, 2], [4, 1]);
      return (
        <div className="flex flex-col items-center justify-center h-full py-3">
          <div className="grid border-2 border-[#1E293B] w-full max-w-[270px] aspect-square" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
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
                    borderRightColor: c === half - 1 ? accentPetal : '#CBD5E1',
                    backgroundColor: isLeft && filledLeft ? accentSky : filledRight ? (bwMode ? '#CBD5E1' : '#FBCFE8') : '#FFFFFF',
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
        { n: 1, label: 'Pink', hex: bwMode ? '#475569' : '#E85D75' },
        { n: 2, label: 'Sky Blue', hex: bwMode ? '#64748B' : '#2196C9' },
        { n: 3, label: 'Yellow', hex: bwMode ? '#94A3B8' : '#F4B400' },
        { n: 4, label: 'Green', hex: bwMode ? '#CBD5E1' : '#2E9B6C' },
      ];
      return (
        <div className="flex flex-col items-center justify-between h-full py-2 gap-3">
          <div className="flex flex-wrap justify-center gap-3 text-[11px] font-semibold">
            {legend.map((l) => (
              <span key={l.n} className="inline-flex items-center gap-1.5">
                <span className="w-4 h-4 rounded-sm border border-[#334155]" style={{ backgroundColor: l.hex }} />
                {l.n} = {l.label}
              </span>
            ))}
          </div>
          {/* Flower coloring sheet */}
          <svg viewBox="0 0 220 200" className="w-full max-w-[260px]">
            <path d="M110 120 L110 190" stroke={bwMode ? '#334155' : '#2E9B6C'} strokeWidth="6" strokeLinecap="round" />
            <ellipse cx="86" cy="162" rx="18" ry="8" fill={showSolution ? legend[3].hex : '#fff'} stroke="#1E293B" strokeWidth="2" transform="rotate(-25 86 162)" />
            <ellipse cx="134" cy="162" rx="18" ry="8" fill={showSolution ? legend[3].hex : '#fff'} stroke="#1E293B" strokeWidth="2" transform="rotate(25 134 162)" />
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <circle
                key={deg}
                cx={110 + Math.cos((deg * Math.PI) / 180) * 34}
                cy={82 + Math.sin((deg * Math.PI) / 180) * 34}
                r="22"
                fill={showSolution ? legend[0].hex : '#fff'}
                stroke="#1E293B"
                strokeWidth="2.2"
              />
            ))}
            <circle cx="110" cy="82" r="22" fill={showSolution ? legend[2].hex : '#fff'} stroke="#1E293B" strokeWidth="2.2" />
            <text x="110" y="88" textAnchor="middle" fontSize="15" fontWeight="bold" fill="#1E293B">3</text>
            <text x="110" y="48" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#1E293B">1</text>
            <text x="86" y="166" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1E293B">4</text>
          </svg>
        </div>
      );
    }

    if (type === 'odd-one-out' || type === 'matching' || type === 'spot-diff' || type === 'memory') {
      const icons = ['✿', '★', '♥', '◆'];
      if (type === 'odd-one-out') {
        const rows = [
          { items: ['✿', '✿', '★', '✿'], odd: 2 },
          { items: ['♥', '♥', '♥', '◆'], odd: 3 },
          { items: ['◆', '★', '★', '★'], odd: 0 },
          { items: ['✿', '♥', '✿', '✿'], odd: 1 },
        ];
        return (
          <div className="flex flex-col justify-evenly h-full py-2 gap-3">
            {rows.map((r, ri) => (
              <div key={ri} className="grid grid-cols-4 gap-2 py-2 border-b border-dashed border-[#F0E6D8]">
                {r.items.map((sh, ci) => (
                  <div
                    key={ci}
                    className="h-14 rounded-xl border-2 flex items-center justify-center text-3xl"
                    style={{
                      borderColor: showSolution && ci === r.odd ? accentPetal : '#F0E6D8',
                      color: ci === r.odd && showSolution ? accentPetal : accentSky,
                    }}
                  >
                    {sh}
                  </div>
                ))}
              </div>
            ))}
          </div>
        );
      }
      if (type === 'matching') {
        const rightOrder = ['♥', '✿', '◆', '★'];
        return (
          <div className="grid grid-cols-2 gap-12 h-full content-evenly px-6">
            <div className="flex flex-col gap-5">
              {icons.map((s, i) => (
                <div key={i} className="h-12 rounded-xl border-2 border-[#E6D5BE] flex items-center justify-center text-2xl" style={{ color: accentPetal }}>{s}</div>
              ))}
            </div>
            <div className="flex flex-col gap-5">
              {rightOrder.map((s, i) => (
                <div key={i} className="h-12 rounded-xl border-2 border-[#E6D5BE] flex items-center justify-center text-2xl" style={{ color: accentLeaf }}>{s}</div>
              ))}
            </div>
          </div>
        );
      }
      if (type === 'memory') {
        const deck = ['✿', '★', '♥', '◆', '●', '■', '✿', '★', '♥', '◆', '●', '■'];
        return (
          <div className="grid grid-cols-3 gap-2.5 h-full py-2">
            {deck.map((sym, i) => (
              <div key={i} className="rounded-xl border-2 border-dashed border-[#64748B] flex items-center justify-center text-3xl" style={{ color: i % 2 === 0 ? accentPetal : accentSky }}>
                {sym}
              </div>
            ))}
          </div>
        );
      }
      return (
        <div className="grid grid-cols-2 gap-4 h-full items-center py-2">
          {[false, true].map((isSecond) => (
            <svg key={String(isSecond)} viewBox="0 0 140 180" className="w-full border border-[#F0E6D8] rounded-xl p-1 bg-white">
              <circle cx="40" cy="40" r={isSecond ? 13 : 18} fill={bwMode ? '#CBD5E1' : '#FDE047'} stroke="#1E293B" strokeWidth="2" />
              <ellipse cx="70" cy="128" rx="40" ry="28" fill={bwMode ? '#E2E8F0' : '#FBCFE8'} stroke="#1E293B" strokeWidth="2" />
              <circle cx="70" cy="84" r="24" fill={bwMode ? '#F1F5F9' : '#BAE6FD'} stroke="#1E293B" strokeWidth="2" />
              {!isSecond && <circle cx="108" cy="36" r="10" fill={bwMode ? '#E2E8F0' : '#86EFAC'} stroke="#1E293B" strokeWidth="2" />}
              {isSecond && <rect x="92" y="114" width="14" height="14" fill="#fff" stroke="#1E293B" strokeWidth="2" />}
            </svg>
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
          <svg key={r} viewBox="0 0 200 52" className="w-full h-16">
            <path
              d={paths[strokePattern] || paths.loops}
              fill="none"
              stroke={r === 0 ? accentPetal : '#94A3B8'}
              strokeWidth={r === 0 ? 3.2 : 2.2}
              strokeDasharray={r === 0 ? undefined : '4 5'}
              strokeLinecap="round"
            />
          </svg>
        ))}
      </div>
    );
  };

  return (
    <div
      className={`worksheet-paper print-only-sheet relative overflow-hidden w-full ${aspectClass} rounded-2xl p-4 sm:p-6 flex flex-col border-2 bg-white text-[#1E293B]`}
      style={{ borderColor: bwMode ? '#334155' : '#0F7CB8' }}
    >
      {!bwMode && <div className="absolute inset-x-0 top-0 h-1.5 garden-rainbow-bar" aria-hidden="true" />}
      {/* Header Zone with Smiling Daisy Mascot */}
      <div className="flex items-start justify-between gap-2 pt-1 pb-2.5 border-b border-[#E2E8F0]">
        <div className="flex items-center gap-2.5 min-w-0">
          <FlowerMascotSvg bw={bwMode} />
          <div className="min-w-0">
            <div className="text-sm sm:text-base font-display font-bold truncate">{title}</div>
            <div className="text-[11px] font-semibold" style={{ color: accentLeaf }}>
              {instructionMap[type]}
            </div>
          </div>
        </div>
        <div className="text-right text-[10px] sm:text-[11px] text-[#526071] shrink-0">
          <div>Name: <strong className="text-[#1E293B]">{cleanName}</strong></div>
          <div>Date: ________</div>
        </div>
      </div>

      {/* Main Single-Task Body */}
      <div className="flex-1 min-h-0 flex flex-col">{renderBody()}</div>

      {/* Cheerful Star Reward Footer */}
      <div className="pt-2.5 border-t border-[#F0E6D8] flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold" style={{ color: accentPetal }}>
          <span>Great job {cleanName}!</span>
          <span className="inline-flex items-center gap-0.5">
            {[0, 1, 2, 3, 4].map((i) => (
              <Star key={i} className="w-3.5 h-3.5" style={{ color: bwMode ? '#475569' : accentGold }} />
            ))}
          </span>
        </div>
        <span className="text-[9px] text-[#64748B] font-mono tabular-nums">
          BloomTrace · {format.toUpperCase()}
        </span>
      </div>
    </div>
  );
};
