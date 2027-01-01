import React, { useMemo, useState } from 'react';
import { Download, Eye, EyeOff, Printer, RefreshCw, Users } from 'lucide-react';
import { SheetGeneratorType } from '../data/sheetsCatalog';
import { getCopy } from '../lib/i18n';
import {
  exportLettersOrNumbersPdf,
  exportLogicPdf,
  exportMathsPdf,
  exportNameTracingPdf,
  exportPersonalizedBookPdf,
} from '../lib/pdfExporter';
import { buildPath, Lang, RouteKey } from '../lib/routes';
import { encodeBookCode, parseClassList, sanitizeChildName } from '../lib/worksheetEngines';
import { WorksheetPreview } from './WorksheetPreview';

interface GeneratorsViewProps {
  lang: Lang;
  mode: 'gen-name' | 'gen-letters' | 'gen-numbers' | 'gen-maths' | 'gen-mazes' | 'gen-logic' | 'name-book';
  initialName: string;
  onNameChange: (name: string) => void;
  onNavigate: (path: string) => void;
  onTrackEvent: (type: 'generate' | 'download' | 'checkout_attempt') => void;
  authToken?: string | null;
  onStartCheckout: (itemId: string) => void;
  checkoutNotice?: string | null;
}

const LOGIC_OPTIONS: Array<{ type: SheetGeneratorType; label: string; skill: string }> = [
  { type: 'maze', label: 'Butterfly Maze', skill: 'Observation · Ages 4–7' },
  { type: 'sudoku', label: 'Kid Sudoku', skill: 'Logic · Ages 5–8' },
  { type: 'coding', label: 'Arrow Coding', skill: 'Direction · Ages 5–8' },
  { type: 'odd-one-out', label: 'Odd One Out', skill: 'Attention · Ages 3–5' },
  { type: 'matching', label: 'Matching Pairs', skill: 'Visual match · Ages 3–5' },
  { type: 'sequencing', label: 'Patterns', skill: 'Sequencing · Ages 4–6' },
  { type: 'spot-diff', label: 'Spot Difference', skill: 'Focus · Ages 5–7' },
  { type: 'color-by-number', label: 'Color by Number', skill: 'Reading key · Ages 4–6' },
  { type: 'name-puzzle', label: 'Name Puzzle', skill: 'Letters · Ages 3–6' },
  { type: 'symmetry', label: 'Garden Symmetry', skill: 'Geometry · Ages 6–8' },
  { type: 'memory', label: 'Memory Pairs', skill: 'Memory · Ages 4–7' },
];

const THEMES = ['butterflies', 'flowers', 'garden', 'rainbow', 'animals', 'space', 'dinosaurs', 'pets'] as const;

export const GeneratorsView: React.FC<GeneratorsViewProps> = ({
  lang,
  mode,
  initialName,
  onNameChange,
  onNavigate,
  onTrackEvent,
  authToken,
  onStartCheckout,
  checkoutNotice,
}) => {
  const c = getCopy(lang);

  const [bwMode, setBwMode] = useState(false);
  const [format, setFormat] = useState<'a4' | 'letter'>('letter');
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [showSolution, setShowSolution] = useState(false);
  const [seed, setSeed] = useState(2027);

  const [classListMode, setClassListMode] = useState(false);
  const [classListRaw, setClassListRaw] = useState('Lily\nNoah\nMaya\nChloe\nOliver\nEmma');
  const [cursive, setCursive] = useState(mode === 'name-book');
  const [letterHeightMm, setLetterHeightMm] = useState(12);
  const [caseMode, setCaseMode] = useState<'title' | 'upper' | 'lower'>('title');
  const [styleMode, setStyleMode] = useState<'dotted' | 'hollow' | 'grey'>('dotted');
  const [showArrows, setShowArrows] = useState(true);

  const [startLetter, setStartLetter] = useState('A');
  const [numberMax, setNumberMax] = useState(10);

  const [mathMode, setMathMode] = useState<'counting' | 'comparing' | 'add10' | 'sub10' | 'complements10' | 'add20' | 'ce1-ops' | 'tables'>('add10');
  const [tableOf, setTableOf] = useState(2);

  const [logicType, setLogicType] = useState<SheetGeneratorType>(mode === 'gen-mazes' ? 'maze' : 'sudoku');
  const [gridSize, setGridSize] = useState(mode === 'gen-mazes' ? 7 : 4);

  const [bookAge, setBookAge] = useState(5);
  const [bookTheme, setBookTheme] = useState<string>('butterflies');
  const [bookSavedMsg, setBookSavedMsg] = useState<string | null>(null);

  const parsedNames = useMemo(() => parseClassList(classListRaw), [classListRaw]);
  const bookCode = useMemo(
    () => encodeBookCode(sanitizeChildName(initialName) || 'Lily', bookTheme, bookAge, cursive),
    [initialName, bookTheme, bookAge, cursive]
  );

  const toolTabs: Array<{ key: RouteKey; label: string; color: string; tint: string }> = [
    { key: 'gen-name', label: 'Name Tracing', color: '#0F7CB8', tint: '#E4F5FF' },
    { key: 'gen-letters', label: 'Letters A–Z', color: '#1B8755', tint: '#E3F8EE' },
    { key: 'gen-numbers', label: 'Numbers 0–20', color: '#D45B22', tint: '#FFF0E6' },
    { key: 'gen-maths', label: 'Math', color: '#A86B00', tint: '#FFF6D6' },
    { key: 'gen-logic', label: 'Logic & Mazes', color: '#6E48B8', tint: '#F1EBFF' },
    { key: 'name-book', label: 'Name Book', color: '#D9466A', tint: '#FFEBF0' },
  ];

  const activeTabMeta = toolTabs.find((t) => t.key === mode || (mode === 'gen-mazes' && t.key === 'gen-logic')) || toolTabs[0];

  const handleDownload = (paper: 'a4' | 'letter') => {
    onTrackEvent('download');
    if (mode === 'gen-name') {
      const names = classListMode && parsedNames.length > 0 ? parsedNames : [sanitizeChildName(initialName) || 'Lily'];
      exportNameTracingPdf({ names, format: paper, orientation, bwMode, lang: 'en', cursive, letterHeightMm, caseMode, showArrows, styleMode });
    } else if (mode === 'gen-letters' || mode === 'gen-numbers') {
      exportLettersOrNumbersPdf({
        kind: mode === 'gen-letters' ? 'letters' : 'numbers',
        startLetter,
        numberMax,
        cursive,
        childName: sanitizeChildName(initialName) || 'Lily',
        format: paper,
        bwMode,
        lang: 'en',
      });
    } else if (mode === 'gen-maths') {
      exportMathsPdf({ mode: mathMode, tableOf, seed, childName: sanitizeChildName(initialName) || 'Lily', includeKey: true, format: paper, bwMode, lang: 'en' });
    } else if (mode === 'gen-mazes' || mode === 'gen-logic') {
      const exportKind = logicType === 'sudoku' ? 'sudoku' : logicType === 'coding' ? 'coding' : 'maze';
      exportLogicPdf({ type: exportKind, gridSize, seed, childName: sanitizeChildName(initialName) || 'Lily', includeKey: true, format: paper, bwMode, lang: 'en' });
    } else {
      exportPersonalizedBookPdf({
        childName: sanitizeChildName(initialName) || 'Lily',
        age: bookAge,
        theme: bookTheme,
        cursive,
        lang: 'en',
        format: paper,
      });
    }
  };

  const handleSaveBookToAccount = async () => {
    if (!authToken) {
      setBookSavedMsg('Sign in to save this book to your parent account.');
      return;
    }
    const resp = await fetch('/api/account/books', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        childName: sanitizeChildName(initialName) || 'Lily',
        age: bookAge,
        theme: bookTheme,
        cursive,
        code: bookCode,
      }),
    });
    if (resp.ok) setBookSavedMsg(`Saved (${bookCode}) to your Account.`);
    else setBookSavedMsg('Unable to save right now.');
  };

  const previewType: SheetGeneratorType =
    mode === 'gen-name' || mode === 'name-book'
      ? 'name'
      : mode === 'gen-letters'
      ? 'letters'
      : mode === 'gen-numbers'
      ? 'numbers'
      : mode === 'gen-maths'
      ? 'maths'
      : mode === 'gen-mazes'
      ? 'maze'
      : logicType;

  const pageTitle = {
    'gen-name': 'Butterfly Name Tracing Generator',
    'gen-letters': 'Alphabet & Letter Tracing (A–Z)',
    'gen-numbers': 'Number Tracing & Counting (0–20)',
    'gen-maths': 'Math Worksheet Generator',
    'gen-mazes': 'Garden Maze Generator',
    'gen-logic': 'Logic & Brain Puzzle Generator',
    'name-book': 'Personalized Name Book Builder',
  }[mode];

  return (
    <div className="band-sky min-h-[calc(100vh-4rem)] py-8">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="no-print flex items-center gap-2 overflow-x-auto pb-3 mb-6 border-b-2 border-[#CFE6FA]">
          {toolTabs.map((t) => {
            const active = t.key === mode || (mode === 'gen-mazes' && t.key === 'gen-logic');
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => onNavigate(buildPath(lang, t.key))}
                className="px-4 py-2 text-sm font-semibold rounded-full whitespace-nowrap shrink-0 border-2 transition-colors"
                style={
                  active
                    ? { backgroundColor: t.color, color: '#FFFFFF', borderColor: t.color }
                    : { backgroundColor: t.tint, color: t.color, borderColor: 'transparent' }
                }
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="no-print mb-6 rounded-2xl p-5 border-2 bg-white/80" style={{ borderColor: activeTabMeta.color }}>
          <h1 className="font-display text-3xl font-bold" style={{ color: activeTabMeta.color }}>{pageTitle}</h1>
          <p className="text-sm text-[#334155] mt-1">
            Children’s names stay locally in your browser. Live preview matches your printable PDF.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="no-print lg:col-span-5 bg-white border-2 rounded-2xl p-5 space-y-5 shadow-md" style={{ borderColor: activeTabMeta.color }}>
            {!(mode === 'gen-name' && classListMode) && (
              <div>
                <label className="block text-sm font-bold text-[#1E293B] mb-1.5" htmlFor="gen-child-name">
                  {c.hero.label}
                </label>
                <input
                  id="gen-child-name"
                  type="text"
                  value={initialName}
                  onChange={(e) => onNameChange(e.target.value)}
                  placeholder={c.hero.placeholder}
                  className="w-full px-4 py-2.5 text-base border-2 border-[#CFE6FA] rounded-full focus:border-[#0F7CB8] outline-none bg-[#F8FCFF]"
                  maxLength={28}
                />
                <p className="text-xs text-[#475569] mt-1">Accents, hyphens, and apostrophes are supported.</p>
              </div>
            )}

            {mode === 'gen-name' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between pt-1">
                  <span className="text-sm font-semibold inline-flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-[#0F7CB8]" />
                    Class list batch (up to 60)
                  </span>
                <button
                  type="button"
                  onClick={() => setClassListMode((v) => !v)}
                  className={`px-3 py-1 text-xs font-semibold rounded-full border ${
                    classListMode ? 'bg-[#1F8A5B] text-white border-[#1F8A5B]' : 'border-[#E6D5BE] text-[#1E293B]'
                  }`}
                >
                  {classListMode ? 'On' : 'Enable'}
                </button>
              </div>

              {classListMode && (
                <div>
                  <textarea
                    rows={5}
                    value={classListRaw}
                    onChange={(e) => setClassListRaw(e.target.value)}
                    className="w-full p-3 text-sm border border-[#E6D5BE] rounded-xl font-mono"
                    placeholder="Lily&#10;Noah&#10;Maya"
                  />
                  <div className="text-xs text-[#526071] mt-1 tabular-nums">
                    {parsedNames.length} / 60 students · 1 page each in a single PDF
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#526071] mb-1">Font style</label>
                  <select
                    value={cursive ? 'cursive' : 'script'}
                    onChange={(e) => setCursive(e.target.value === 'cursive')}
                    className="w-full px-3 py-2 text-sm border border-[#E6D5BE] rounded-xl"
                  >
                    <option value="script">Print</option>
                    <option value="cursive">Connected Cursive</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#526071] mb-1">Tracing style</label>
                  <select
                    value={styleMode}
                    onChange={(e) => setStyleMode(e.target.value as 'dotted' | 'hollow' | 'grey')}
                    className="w-full px-3 py-2 text-sm border border-[#E6D5BE] rounded-xl"
                  >
                    <option value="dotted">Fading dotted</option>
                    <option value="hollow">Hollow outline</option>
                    <option value="grey">Light grey</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#526071] mb-1">Letter case</label>
                  <select
                    value={caseMode}
                    onChange={(e) => setCaseMode(e.target.value as 'title' | 'upper' | 'lower')}
                    className="w-full px-3 py-2 text-sm border border-[#E6D5BE] rounded-xl"
                  >
                    <option value="title">Title case</option>
                    <option value="upper">UPPERCASE</option>
                    <option value="lower">lowercase</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#526071] mb-1 tabular-nums">
                    Height: {letterHeightMm} mm
                  </label>
                  <input
                    type="range"
                    min={6}
                    max={20}
                    step={2}
                    value={letterHeightMm}
                    onChange={(e) => setLetterHeightMm(Number(e.target.value))}
                    className="w-full accent-[#D9466A]"
                  />
                  <div className="flex justify-between text-[10px] text-[#526071]">
                    <span>G1 (6–8)</span>
                    <span>K (10–12)</span>
                    <span>Pre (18)</span>
                  </div>
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm text-[#1E293B]">
                <input type="checkbox" checked={showArrows} onChange={(e) => setShowArrows(e.target.checked)} className="accent-[#1F8A5B]" />
                Show green start dots
              </label>
            </div>
          )}

          {mode === 'gen-letters' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#526071] mb-1">Start letter</label>
                <select value={startLetter} onChange={(e) => setStartLetter(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E6D5BE] rounded-xl">
                  {'AFKPU'.split('').map((ch) => (
                    <option key={ch} value={ch}>{ch}…</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#526071] mb-1">Style</label>
                <select value={cursive ? 'c' : 's'} onChange={(e) => setCursive(e.target.value === 'c')} className="w-full px-3 py-2 text-sm border border-[#E6D5BE] rounded-xl">
                  <option value="s">Uppercase</option>
                  <option value="c">Cursive</option>
                </select>
              </div>
            </div>
          )}

          {mode === 'gen-numbers' && (
            <div>
              <label className="block text-xs font-semibold text-[#526071] mb-1">Number range</label>
              <select value={numberMax} onChange={(e) => setNumberMax(Number(e.target.value))} className="w-full px-3 py-2 text-sm border border-[#E6D5BE] rounded-xl">
                <option value={5}>0 – 5 (Preschool)</option>
                <option value={10}>0 – 10 (Pre-K / Kindergarten)</option>
                <option value={20}>11 – 20 (Grade 1)</option>
              </select>
            </div>
          )}

          {mode === 'gen-maths' && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#526071] mb-1">Math stage &amp; topic</label>
                <select
                  value={mathMode}
                  onChange={(e) => setMathMode(e.target.value as typeof mathMode)}
                  className="w-full px-3 py-2 text-sm border border-[#E6D5BE] rounded-xl"
                >
                  <option value="counting">Ages 3–4 · Visual flower counting</option>
                  <option value="comparing">Age 4 · Comparing quantities</option>
                  <option value="add10">Age 5 · Additions to 10</option>
                  <option value="sub10">Ages 5–6 · Subtractions to 10</option>
                  <option value="complements10">Ages 5–6 · Number bonds to 10</option>
                  <option value="add20">Age 6 · Mixed +/- to 20</option>
                  <option value="ce1-ops">Age 7 · Operations to 100</option>
                  <option value="tables">Ages 7–8 · Multiplication tables</option>
                </select>
              </div>
              {mathMode === 'tables' && (
                <div>
                  <label className="block text-xs font-semibold text-[#526071] mb-1">Table</label>
                  <div className="flex gap-2">
                    {[2, 3, 4, 5, 10].map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTableOf(t)}
                        className={`px-3 py-1.5 text-sm font-semibold rounded-full border tabular-nums ${
                          tableOf === t ? 'bg-[#D9466A] text-white border-[#D9466A]' : 'border-[#E6D5BE]'
                        }`}
                      >
                        ×{t}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <button
                type="button"
                onClick={() => {
                  setSeed((s) => s + 13);
                  onTrackEvent('generate');
                }}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#1680B2] hover:underline"
              >
                <RefreshCw className="w-4 h-4" />
                Randomize fresh problems
              </button>
            </div>
          )}

          {(mode === 'gen-logic' || mode === 'gen-mazes') && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-1.5">
                {LOGIC_OPTIONS.map((opt) => (
                  <button
                    key={opt.type}
                    type="button"
                    onClick={() => setLogicType(opt.type)}
                    className={`text-left px-3 py-2 rounded-xl border text-xs transition-colors ${
                      logicType === opt.type
                        ? 'bg-[#7551B5] text-white border-[#7551B5]'
                        : 'border-[#F0E6D8] hover:bg-[#FFF8EE] text-[#1E293B]'
                    }`}
                  >
                    <div className="font-semibold">{opt.label}</div>
                    <div className={logicType === opt.type ? 'text-white/85' : 'text-[#526071]'}>{opt.skill}</div>
                  </button>
                ))}
              </div>

              {(logicType === 'maze' || logicType === 'sudoku' || logicType === 'coding') && (
                <div className="flex items-center justify-between gap-3">
                  <label className="text-xs font-semibold text-[#526071]">Grid size</label>
                  <select value={gridSize} onChange={(e) => setGridSize(Number(e.target.value))} className="px-3 py-1.5 text-sm border border-[#E6D5BE] rounded-xl">
                    {logicType === 'sudoku' ? (
                      <>
                        <option value={4}>4×4 (Age 5)</option>
                        <option value={6}>6×6 (Age 7)</option>
                      </>
                    ) : (
                      <>
                        <option value={5}>Easy (5×5)</option>
                        <option value={7}>Medium (7×7)</option>
                        <option value={9}>Challenge (9×9)</option>
                      </>
                    )}
                  </select>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setSeed((s) => s + 19);
                  onTrackEvent('generate');
                }}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#7551B5] hover:underline"
              >
                <RefreshCw className="w-4 h-4" />
                Generate new puzzle
              </button>
            </div>
          )}

          {mode === 'name-book' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#526071] mb-1">Age</label>
                  <select value={bookAge} onChange={(e) => setBookAge(Number(e.target.value))} className="w-full px-3 py-2 text-sm border border-[#E6D5BE] rounded-xl">
                    {[3, 4, 5, 6, 7].map((a) => (
                      <option key={a} value={a}>{a} years</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#526071] mb-1">Theme</label>
                  <select value={bookTheme} onChange={(e) => setBookTheme(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E6D5BE] rounded-xl capitalize">
                    {THEMES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={cursive} onChange={(e) => setCursive(e.target.checked)} className="accent-[#D9466A]" />
                Use connected cursive tracing
              </label>
              <div className="p-3 bg-[#FFF8EE] rounded-xl border border-[#F0E6D8] text-xs space-y-1">
                <div className="font-semibold text-[#1E293B]">Unique Book Code</div>
                <div className="font-mono text-[#D9466A] text-sm tabular-nums">{bookCode}</div>
                <div className="text-[#526071]">
                  Regenerates the exact same booklet (cover + name tracing + per-letter pages + diploma).
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleSaveBookToAccount}
                  className="px-4 py-2 text-xs font-semibold border border-[#E6D5BE] rounded-full hover:bg-[#FFF8EE]"
                >
                  Save to account
                </button>
                <button
                  type="button"
                  onClick={() => onStartCheckout('name-book')}
                  className="px-4 py-2 text-xs font-semibold bg-[#D9466A] text-white rounded-full hover:bg-[#BE3458]"
                >
                  Order full book pack ($5.99)
                </button>
              </div>
              {bookSavedMsg && <p className="text-xs text-[#1F8A5B] font-medium">{bookSavedMsg}</p>}
              {checkoutNotice && <p className="text-xs text-[#9A3412] bg-[#FFF7ED] border border-[#FED7AA] p-2.5 rounded-xl">{checkoutNotice}</p>}
            </div>
          )}

          <div className="pt-4 border-t border-[#F0E6D8] space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setBwMode((v) => !v)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-full border ${
                  bwMode ? 'bg-[#1E293B] text-white border-[#1E293B]' : 'border-[#E6D5BE] text-[#1E293B]'
                }`}
              >
                {bwMode ? c.common.colorMode : c.common.bwMode}
              </button>
              {mode === 'gen-name' && (
                <button
                  type="button"
                  onClick={() => setOrientation((o) => (o === 'portrait' ? 'landscape' : 'portrait'))}
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-full border border-[#E6D5BE] text-[#1E293B]"
                >
                  {orientation === 'portrait' ? 'Landscape' : 'Portrait'}
                </button>
              )}
              {(mode === 'gen-maths' || mode === 'gen-logic' || mode === 'gen-mazes') && (
                <button
                  type="button"
                  onClick={() => setShowSolution((v) => !v)}
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold rounded-full border border-[#E6D5BE] text-[#1E293B]"
                >
                  {showSolution ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  {showSolution ? c.common.hideSolution : c.common.showSolution}
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setFormat('letter');
                  handleDownload('letter');
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1F8A5B] rounded-full hover:bg-[#176E48]"
              >
                <Download className="w-4 h-4" />
                PDF US Letter
              </button>
              <button
                type="button"
                onClick={() => {
                  setFormat('a4');
                  handleDownload('a4');
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0F7CB8] bg-[#E4F5FF] border-2 border-[#A6DCF9] rounded-full hover:bg-white"
              >
                PDF A4
              </button>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-[#334155] hover:text-[#0F7CB8]"
            >
              <Printer className="w-4 h-4" />
              {c.common.printSheet}
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="w-full max-w-[540px]">
            <WorksheetPreview
              lang="en"
              type={previewType}
              childName={classListMode && parsedNames[0] ? parsedNames[0] : initialName}
              title={
                mode === 'name-book'
                  ? `Book · ${sanitizeChildName(initialName) || 'Lily'} (${bookCode})`
                  : pageTitle
              }
              seed={seed}
              bwMode={bwMode}
              showSolution={showSolution}
              cursive={cursive}
              letterHeightMm={letterHeightMm}
              caseMode={caseMode}
              styleMode={styleMode}
              showArrows={showArrows}
              startLetter={startLetter}
              numberMax={numberMax}
              mathMode={mathMode}
              tableOf={tableOf}
              gridSize={gridSize}
              format={format}
              orientation={orientation}
            />
          </div>
          <p className="no-print text-xs text-[#475569] mt-3 text-center">{c.hero.previewTip}</p>
        </div>
      </div>
      </div>
    </div>
  );
};
