import React, { useMemo, useState } from 'react';
import { Check, Download, Eye, EyeOff, ImageDown, Link2, Printer, RefreshCw, Users } from 'lucide-react';
import type { ColorPalette } from '../App';
import { SheetGeneratorType } from '../data/sheetsCatalog';
import { getCopy } from '../lib/i18n';
import {
  CaseMode,
  DifficultyMode,
  downloadPinterestPin,
  exportColoursPdf,
  exportHandwritingSentencesPdf,
  exportLettersOrNumbersPdf,
  exportLogicPdf,
  exportMathsPdf,
  exportNameTracingPdf,
  exportPersonalizedBookPdf,
  exportShapesPdf,
  exportWordsPdf,
  TracingStyleMode,
} from '../lib/pdfExporter';
import { buildPath, Lang, RouteKey } from '../lib/routes';
import {
  encodeBookCode,
  getThemeMeta,
  parseClassList,
  parseWordList,
  sanitizeChildName,
  SENTENCE_PRESETS,
  SHAPE_CATALOG,
  WORD_PRESETS,
  WORKSHEET_THEMES,
} from '../lib/worksheetEngines';
import { ExtendedPreviewType, WorksheetPreview } from './WorksheetPreview';

export type GeneratorMode =
  | 'gen-name'
  | 'gen-full-name'
  | 'gen-letters'
  | 'gen-numbers'
  | 'gen-shapes'
  | 'gen-colours'
  | 'gen-words'
  | 'gen-handwriting'
  | 'gen-maths'
  | 'gen-mazes'
  | 'gen-logic'
  | 'name-book';

interface GeneratorsViewProps {
  lang: Lang;
  mode: GeneratorMode;
  initialName: string;
  initialTheme?: string;
  palette: ColorPalette;
  onPaletteChange: (next: ColorPalette) => void;
  onNameChange: (name: string) => void;
  onNavigate: (path: string) => void;
  onTrackEvent: (type: 'generate' | 'download' | 'checkout_attempt') => void;
  authToken?: string | null;
  onStartCheckout: (itemId: string) => void;
  checkoutNotice?: string | null;
}

const LOGIC_OPTIONS: Array<{ type: SheetGeneratorType; label: string; skill: string }> = [
  { type: 'maze', label: 'Printable Maze', skill: 'Ages 4–7' },
  { type: 'sudoku', label: 'Kid Sudoku', skill: 'Ages 5–8' },
  { type: 'coding', label: 'Arrow Coding', skill: 'Ages 5–8' },
  { type: 'odd-one-out', label: 'Odd One Out', skill: 'Ages 3–5' },
  { type: 'matching', label: 'Matching Pairs', skill: 'Ages 3–5' },
  { type: 'symmetry', label: 'Symmetry Grid', skill: 'Ages 6–8' },
  { type: 'color-by-number', label: 'Colour by Number', skill: 'Ages 4–6' },
  { type: 'name-puzzle', label: 'Name Puzzle', skill: 'Ages 3–6' },
];

export const GeneratorsView: React.FC<GeneratorsViewProps> = ({
  lang,
  mode,
  initialName,
  initialTheme,
  palette,
  onPaletteChange,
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
  const [copied, setCopied] = useState(false);

  // Name & Full Name options
  const [lastName, setLastName] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [classListMode, setClassListMode] = useState(false);
  const [classListRaw, setClassListRaw] = useState('Olivia\nNoah\nMaya\nChloe\nLiam\nEmma');
  const [cursive, setCursive] = useState(mode === 'name-book');
  const [letterHeightMm, setLetterHeightMm] = useState(12);
  const [caseMode, setCaseMode] = useState<CaseMode>('title');
  const [styleMode, setStyleMode] = useState<TracingStyleMode>('dotted');
  const [difficulty, setDifficulty] = useState<DifficultyMode>('beginner');
  const [repetitions, setRepetitions] = useState(3);
  const [showArrows, setShowArrows] = useState(true);
  const [themeId, setThemeId] = useState<string>(initialTheme || 'flowers');

  // Alphabet & Numbers options
  const [startLetter, setStartLetter] = useState('A');
  const [letterCaseMode, setLetterCaseMode] = useState<'upper' | 'lower' | 'both'>('both');
  const [numberStart, setNumberStart] = useState(0);
  const [numberMax, setNumberMax] = useState(10);

  // Shapes & Colours options
  const [selectedShape, setSelectedShape] = useState<'all' | 'circle' | 'square' | 'triangle' | 'rectangle' | 'star' | 'heart' | 'oval'>('all');
  const [colourActivity, setColourActivity] = useState<'identify' | 'matching' | 'colouring'>('identify');

  // Words & Handwriting Sentences options
  const [wordsRaw, setWordsRaw] = useState(WORD_PRESETS.family.words.join('\n'));
  const [sentencesRaw, setSentencesRaw] = useState(SENTENCE_PRESETS.slice(0, 2).join('\n'));

  // Math & Logic options
  const [mathMode, setMathMode] = useState<'counting' | 'comparing' | 'add10' | 'sub10' | 'complements10' | 'add20' | 'ce1-ops' | 'tables'>('add10');
  const [tableOf, setTableOf] = useState(2);
  const [logicType, setLogicType] = useState<SheetGeneratorType>(mode === 'gen-mazes' ? 'maze' : 'sudoku');
  const [gridSize, setGridSize] = useState(mode === 'gen-mazes' ? 7 : 4);

  // Name Book options
  const [bookAge, setBookAge] = useState(5);
  const [bookSavedMsg, setBookSavedMsg] = useState<string | null>(null);

  const parsedNames = useMemo(() => parseClassList(classListRaw), [classListRaw]);
  const parsedWords = useMemo(() => parseWordList(wordsRaw), [wordsRaw]);
  const parsedSentences = useMemo(
    () => sentencesRaw.split('\n').map((s) => s.trim().slice(0, 62)).filter(Boolean).slice(0, 4),
    [sentencesRaw]
  );

  const combinedName = useMemo(() => {
    if (mode === 'gen-full-name') {
      const first = sanitizeChildName(initialName) || 'Olivia';
      const last = sanitizeChildName(lastName) || 'Parker';
      return `${first} ${last}`.trim();
    }
    if (mode === 'gen-name' && classListMode && parsedNames[0]) return parsedNames[0];
    return sanitizeChildName(initialName) || 'Olivia';
  }, [mode, initialName, lastName, classListMode, parsedNames]);

  const theme = getThemeMeta(themeId);
  const bookCode = useMemo(
    () => encodeBookCode(sanitizeChildName(initialName) || 'Olivia', theme.id, bookAge, cursive),
    [initialName, theme.id, bookAge, cursive]
  );

  const toolTabs: Array<{ key: RouteKey; label: string }> = [
    { key: 'gen-name', label: 'Name Tracing' },
    { key: 'gen-full-name', label: 'First & Last' },
    { key: 'gen-letters', label: 'Alphabet A–Z' },
    { key: 'gen-numbers', label: 'Numbers' },
    { key: 'gen-shapes', label: 'Shapes' },
    { key: 'gen-colours', label: 'Colours' },
    { key: 'gen-words', label: 'Words' },
    { key: 'gen-handwriting', label: 'Handwriting' },
    { key: 'gen-maths', label: 'Math' },
    { key: 'gen-logic', label: 'Logic & Mazes' },
    { key: 'name-book', label: 'Name Book' },
  ];

  const pageMeta: Record<GeneratorMode, { title: string; desc: string }> = {
    'gen-name': {
      title: 'Smart Name Tracing Generator',
      desc: 'Personalise with accents, tracing styles, difficulty levels, repetitions, and 12 gentle themes. Batch up to 60 students.',
    },
    'gen-full-name': {
      title: 'First Name & Last Name Practice',
      desc: 'Help early writers practise proper spacing between their first and last name on clear three-line ruling.',
    },
    'gen-letters': {
      title: 'Alphabet Tracing Generator (A–Z)',
      desc: 'Choose starting letters, uppercase, lowercase, paired cases, or cursive tracing with clear visual guides.',
    },
    'gen-numbers': {
      title: 'Number Tracing Generator (0–100)',
      desc: 'Generate clean number recognition and tracing rows from 0–10, 0–20, or expanded ranges up to 100.',
    },
    'gen-shapes': {
      title: 'Shape Tracing Worksheets',
      desc: 'Practise circle, square, triangle, rectangle, star, heart, and oval outlines for early pencil control.',
    },
    'gen-colours': {
      title: 'Colour Learning Worksheets',
      desc: 'Create colour identification, matching, or simple black-and-white colouring activity sheets.',
    },
    'gen-words': {
      title: 'Custom Word Tracing Generator',
      desc: 'Type sight words, family words, or vocabulary lists with adjustable repetitions and fading tracing lines.',
    },
    'gen-handwriting': {
      title: 'Handwriting Sentence Practice',
      desc: 'Enter custom sentences to generate clean three-line guided copywriting pages with independent writing space.',
    },
    'gen-maths': {
      title: 'Visual Math Worksheet Generator',
      desc: 'Fresh counting, comparing, addition, subtraction, number bonds, and multiplication sheets with answer keys.',
    },
    'gen-mazes': {
      title: 'Printable Maze Generator',
      desc: 'Generate fresh easy, medium, or challenge mazes with optional answer-key solutions.',
    },
    'gen-logic': {
      title: 'Logic & Brain Puzzle Generator',
      desc: 'Kids Sudoku, arrow coding, odd-one-out, matching, symmetry, colour-by-number, and name puzzles.',
    },
    'name-book': {
      title: 'Personalized Name Activity Book',
      desc: 'Create a printable multi-page PDF booklet with a keepsake cover, tracing pages, letters, and certificate.',
    },
  };

  const handleDownload = (paper: 'a4' | 'letter') => {
    onTrackEvent('download');
    if (mode === 'gen-name' || mode === 'gen-full-name') {
      const names =
        mode === 'gen-name' && classListMode && parsedNames.length > 0 ? parsedNames : [combinedName];
      exportNameTracingPdf({
        names,
        customTitle: customTitle.trim() || undefined,
        format: paper,
        orientation,
        bwMode,
        lang: 'en',
        cursive,
        letterHeightMm,
        caseMode,
        showArrows,
        styleMode,
        repetitions,
        difficulty,
        theme: theme.id,
      });
    } else if (mode === 'gen-letters' || mode === 'gen-numbers') {
      exportLettersOrNumbersPdf({
        kind: mode === 'gen-letters' ? 'letters' : 'numbers',
        startLetter,
        letterCase: letterCaseMode,
        numberStart,
        numberMax,
        repetitions,
        cursive,
        childName: sanitizeChildName(initialName) || 'Olivia',
        format: paper,
        bwMode,
        lang: 'en',
        theme: theme.id,
      });
    } else if (mode === 'gen-shapes') {
      exportShapesPdf({
        selectedShape,
        childName: sanitizeChildName(initialName) || 'Olivia',
        format: paper,
        bwMode,
        theme: theme.id,
      });
    } else if (mode === 'gen-colours') {
      exportColoursPdf({
        activity: colourActivity,
        childName: sanitizeChildName(initialName) || 'Olivia',
        format: paper,
        bwMode,
      });
    } else if (mode === 'gen-words') {
      exportWordsPdf({
        words: parsedWords,
        repetitions,
        styleMode,
        cursive,
        childName: sanitizeChildName(initialName) || 'Olivia',
        format: paper,
        bwMode,
        theme: theme.id,
      });
    } else if (mode === 'gen-handwriting') {
      exportHandwritingSentencesPdf({
        sentences: parsedSentences,
        cursive,
        styleMode,
        childName: sanitizeChildName(initialName) || 'Olivia',
        format: paper,
        bwMode,
        theme: theme.id,
      });
    } else if (mode === 'gen-maths') {
      exportMathsPdf({
        mode: mathMode,
        tableOf,
        seed,
        childName: sanitizeChildName(initialName) || 'Olivia',
        includeKey: true,
        format: paper,
        bwMode,
        lang: 'en',
      });
    } else if (mode === 'gen-mazes' || mode === 'gen-logic') {
      const exportKind = logicType === 'sudoku' ? 'sudoku' : logicType === 'coding' ? 'coding' : 'maze';
      exportLogicPdf({
        type: exportKind,
        gridSize,
        seed,
        childName: sanitizeChildName(initialName) || 'Olivia',
        includeKey: true,
        format: paper,
        bwMode,
        lang: 'en',
      });
    } else {
      exportPersonalizedBookPdf({
        childName: sanitizeChildName(initialName) || 'Olivia',
        age: bookAge,
        theme: theme.id,
        cursive,
        lang: 'en',
        format: paper,
      });
    }
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleSaveBookToAccount = async () => {
    if (!authToken) {
      setBookSavedMsg('Sign in on a server-enabled deployment to save books to an account.');
      return;
    }
    try {
      const resp = await fetch('/api/account/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({
          childName: sanitizeChildName(initialName) || 'Olivia',
          age: bookAge,
          theme: theme.id,
          cursive,
          code: bookCode,
        }),
      });
      if (resp.ok) setBookSavedMsg(`Saved (${bookCode}) to your Account.`);
      else setBookSavedMsg('Unable to save right now.');
    } catch {
      setBookSavedMsg('Account saving is only available when backend hosting is active.');
    }
  };

  const previewType: ExtendedPreviewType =
    mode === 'gen-name' || mode === 'gen-full-name' || mode === 'name-book'
      ? 'name'
      : mode === 'gen-letters'
      ? 'letters'
      : mode === 'gen-numbers'
      ? 'numbers'
      : mode === 'gen-shapes'
      ? 'shapes'
      : mode === 'gen-colours'
      ? 'colors'
      : mode === 'gen-words'
      ? 'words'
      : mode === 'gen-handwriting'
      ? 'sentences'
      : mode === 'gen-maths'
      ? 'maths'
      : mode === 'gen-mazes'
      ? 'maze'
      : logicType;

  const info = pageMeta[mode];
  const sheetTitle =
    customTitle.trim() ||
    (mode === 'name-book' ? `${sanitizeChildName(initialName) || 'Olivia'}'s Booklet (${bookCode})` : info.title);

  return (
    <div className="band-hero-garden min-h-[calc(100vh-4rem)] py-8">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-6">
        {/* Scrollable colorful tool selector bar + Blue/Pink quick picker */}
        <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b-2 border-white/80">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {toolTabs.map((t, idx) => {
              const active = t.key === mode || (mode === 'gen-mazes' && t.key === 'gen-logic');
              const isBlue = palette === 'blue' ? true : palette === 'pink' ? false : idx % 2 === 0;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => onNavigate(buildPath(lang, t.key))}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-bold rounded-xl whitespace-nowrap shrink-0 border-2 transition-all ${
                    active
                      ? isBlue
                        ? 'bg-[#0284C7] text-white border-[#075985] shadow-sm'
                        : 'bg-[#DB2777] text-white border-[#9D174D] shadow-sm'
                      : 'bg-white/90 text-[#1E293B] border-white hover:border-[#38BDF8]'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onPaletteChange('rainbow')}
              className={`px-3 py-1.5 text-[11px] font-bold rounded-xl border-2 whitespace-nowrap ${
                palette === 'rainbow'
                  ? 'bg-gradient-to-r from-[#0284C7] to-[#DB2777] text-white border-white'
                  : 'bg-white text-[#1E293B] border-[#CBD5E1]'
              }`}
            >
              Blue + Pink
            </button>
            <button
              type="button"
              onClick={() => {
                onPaletteChange('blue');
                if (themeId === 'flowers') setThemeId('ocean');
              }}
              className={`px-3 py-1.5 text-[11px] font-bold rounded-xl border-2 whitespace-nowrap ${
                palette === 'blue'
                  ? 'bg-[#0284C7] text-white border-[#075985]'
                  : 'bg-[#E0F2FE] text-[#0369A1] border-[#38BDF8]'
              }`}
            >
              Boys · Blue
            </button>
            <button
              type="button"
              onClick={() => {
                onPaletteChange('pink');
                if (themeId === 'ocean') setThemeId('flowers');
              }}
              className={`px-3 py-1.5 text-[11px] font-bold rounded-xl border-2 whitespace-nowrap ${
                palette === 'pink'
                  ? 'bg-[#DB2777] text-white border-[#9D174D]'
                  : 'bg-[#FCE7F3] text-[#9D174D] border-[#F472B6]'
              }`}
            >
              Girls · Pink
            </button>
          </div>
        </div>

        {/* Clean page heading */}
        <div className="no-print max-w-3xl">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1E293B]">{info.title}</h1>
          <p className="text-sm sm:text-base text-[#334155] font-medium mt-1.5 leading-relaxed">{info.desc}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Controls Panel */}
          <div
            className="no-print lg:col-span-5 soft-card rounded-3xl p-6 space-y-5"
            style={{ borderColor: palette === 'blue' ? '#38BDF8' : palette === 'pink' ? '#F472B6' : '#7DD3FC' }}
          >
            {!(mode === 'gen-name' && classListMode) && (
              <div className={mode === 'gen-full-name' ? 'grid grid-cols-1 sm:grid-cols-2 gap-3' : ''}>
                <div>
                  <label htmlFor="gen-first-name" className="block text-sm font-semibold text-[#1F2937] mb-1.5">
                    {mode === 'gen-full-name' ? 'First name' : 'Child’s name'}
                  </label>
                  <input
                    id="gen-first-name"
                    type="text"
                    value={initialName}
                    onChange={(e) => onNameChange(e.target.value)}
                    placeholder="e.g. Olivia, Noah, Maya"
                    maxLength={28}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#D5CDC0] rounded-xl bg-[#FCFAF6] focus:border-[#6B5BD2] outline-none"
                  />
                </div>
                {mode === 'gen-full-name' && (
                  <div>
                    <label htmlFor="gen-last-name" className="block text-sm font-semibold text-[#1F2937] mb-1.5">
                      Last name
                    </label>
                    <input
                      id="gen-last-name"
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="e.g. Parker"
                      maxLength={28}
                      className="w-full px-3.5 py-2.5 text-sm border border-[#D5CDC0] rounded-xl bg-[#FCFAF6] focus:border-[#6B5BD2] outline-none"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Shared Custom Title + Theme for tracing generators */}
            {(mode === 'gen-name' || mode === 'gen-full-name' || mode === 'gen-words' || mode === 'gen-handwriting' || mode === 'gen-shapes') && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="gen-custom-title" className="block text-xs font-semibold text-[#526071] mb-1">
                    Custom title (optional)
                  </label>
                  <input
                    id="gen-custom-title"
                    type="text"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    placeholder="e.g. Morning Practice"
                    maxLength={42}
                    className="w-full px-3 py-2 text-sm border border-[#D5CDC0] rounded-xl bg-[#FCFAF6]"
                  />
                </div>
                <div>
                  <label htmlFor="gen-theme" className="block text-xs font-semibold text-[#526071] mb-1">
                    Theme
                  </label>
                  <select
                    id="gen-theme"
                    value={themeId}
                    onChange={(e) => setThemeId(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#D5CDC0] rounded-xl bg-[#FCFAF6]"
                  >
                    {WORKSHEET_THEMES.map((t) => (
                      <option key={t.id} value={t.id}>{t.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* Name Tracing & Full Name Controls */}
            {(mode === 'gen-name' || mode === 'gen-full-name') && (
              <div className="space-y-4">
                {mode === 'gen-name' && (
                  <div className="flex items-center justify-between pt-1 pb-2 border-b border-[#ECE6DC]">
                    <span className="text-sm font-medium text-[#1F2937] inline-flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-[#6B5BD2]" />
                      Class list batch (up to 60)
                    </span>
                    <button
                      type="button"
                      onClick={() => setClassListMode((v) => !v)}
                      className={`px-3 py-1 text-xs font-semibold rounded-lg border transition-colors ${
                        classListMode ? 'bg-[#2C7F65] text-white border-[#2C7F65]' : 'border-[#D5CDC0] text-[#374151]'
                      }`}
                    >
                      {classListMode ? 'Active' : 'Enable'}
                    </button>
                  </div>
                )}

                {mode === 'gen-name' && classListMode && (
                  <div>
                    <textarea
                      rows={4}
                      value={classListRaw}
                      onChange={(e) => setClassListRaw(e.target.value)}
                      className="w-full p-3 text-sm border border-[#D5CDC0] rounded-xl font-mono bg-[#FCFAF6]"
                      placeholder="Olivia&#10;Noah&#10;Maya"
                    />
                    <div className="text-xs text-[#526071] mt-1 tabular-nums">
                      {parsedNames.length} / 60 students · 1 page per child
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#526071] mb-1">Tracing style</label>
                    <select
                      value={styleMode}
                      onChange={(e) => setStyleMode(e.target.value as TracingStyleMode)}
                      className="w-full px-3 py-2 text-sm border border-[#D5CDC0] rounded-xl bg-[#FCFAF6]"
                    >
                      <option value="dotted">Dotted</option>
                      <option value="dashed">Dashed</option>
                      <option value="grey">Light grey guide</option>
                      <option value="solid">Solid model</option>
                      <option value="blank">Blank lines</option>
                      <option value="hollow">Outline</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#526071] mb-1">Letter case</label>
                    <select
                      value={caseMode}
                      onChange={(e) => setCaseMode(e.target.value as CaseMode)}
                      className="w-full px-3 py-2 text-sm border border-[#D5CDC0] rounded-xl bg-[#FCFAF6]"
                    >
                      <option value="title">Title case</option>
                      <option value="upper">UPPERCASE</option>
                      <option value="lower">lowercase</option>
                      <option value="original">Original case</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#526071] mb-1">Difficulty</label>
                    <select
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value as DifficultyMode)}
                      className="w-full px-3 py-2 text-sm border border-[#D5CDC0] rounded-xl bg-[#FCFAF6]"
                    >
                      <option value="beginner">Beginner (large lines)</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced (more blank rows)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#526071] mb-1">Font</label>
                    <select
                      value={cursive ? 'cursive' : 'print'}
                      onChange={(e) => setCursive(e.target.value === 'cursive')}
                      className="w-full px-3 py-2 text-sm border border-[#D5CDC0] rounded-xl bg-[#FCFAF6]"
                    >
                      <option value="print">Print</option>
                      <option value="cursive">Cursive</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#526071] mb-1 tabular-nums">
                      Repetitions per row: {repetitions}
                    </label>
                    <input
                      type="range"
                      min={1}
                      max={4}
                      value={repetitions}
                      onChange={(e) => setRepetitions(Number(e.target.value))}
                      className="w-full accent-[#6B5BD2]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#526071] mb-1 tabular-nums">
                      Line height: {letterHeightMm} mm
                    </label>
                    <input
                      type="range"
                      min={8}
                      max={18}
                      step={2}
                      value={letterHeightMm}
                      onChange={(e) => setLetterHeightMm(Number(e.target.value))}
                      className="w-full accent-[#6B5BD2]"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2 text-sm text-[#374151]">
                  <input type="checkbox" checked={showArrows} onChange={(e) => setShowArrows(e.target.checked)} className="accent-[#2C7F65]" />
                  Show green starting dots
                </label>
              </div>
            )}

            {/* Alphabet Controls */}
            {mode === 'gen-letters' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#526071] mb-1">Starting letter</label>
                  <select value={startLetter} onChange={(e) => setStartLetter(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#D5CDC0] rounded-xl bg-[#FCFAF6]">
                    {'AFKPU'.split('').map((ch) => <option key={ch} value={ch}>{ch}…</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#526071] mb-1">Letter case</label>
                  <select value={letterCaseMode} onChange={(e) => setLetterCaseMode(e.target.value as 'upper' | 'lower' | 'both')} className="w-full px-3 py-2 text-sm border border-[#D5CDC0] rounded-xl bg-[#FCFAF6]">
                    <option value="both">Upper &amp; Lower (Aa)</option>
                    <option value="upper">Uppercase (A)</option>
                    <option value="lower">Lowercase (a)</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="flex items-center gap-2 text-sm text-[#374151]">
                    <input type="checkbox" checked={cursive} onChange={(e) => setCursive(e.target.checked)} className="accent-[#6B5BD2]" />
                    Use cursive letter style
                  </label>
                </div>
              </div>
            )}

            {/* Numbers 0-100 Controls */}
            {mode === 'gen-numbers' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#526071] mb-1">Range preset</label>
                    <select
                      value={`${numberStart}-${numberMax}`}
                      onChange={(e) => {
                        const [s, m] = e.target.value.split('-').map(Number);
                        setNumberStart(s);
                        setNumberMax(m);
                      }}
                      className="w-full px-3 py-2 text-sm border border-[#D5CDC0] rounded-xl bg-[#FCFAF6]"
                    >
                      <option value="0-5">0 – 5 (Beginner)</option>
                      <option value="0-10">0 – 10 (Preschool)</option>
                      <option value="11-20">11 – 20 (Kindergarten)</option>
                      <option value="0-50">0 – 50 (Sample row)</option>
                      <option value="0-100">0 – 100 (Sample row)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#526071] mb-1 tabular-nums">Repetitions: {repetitions}</label>
                    <input type="range" min={2} max={4} value={repetitions} onChange={(e) => setRepetitions(Number(e.target.value))} className="w-full accent-[#6B5BD2] mt-2" />
                  </div>
                </div>
              </div>
            )}

            {/* Shapes Controls */}
            {mode === 'gen-shapes' && (
              <div>
                <label className="block text-xs font-semibold text-[#526071] mb-1.5">Choose shape</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedShape('all')}
                    className={`px-2.5 py-2 text-xs font-medium rounded-lg border ${selectedShape === 'all' ? 'bg-[#6B5BD2] text-white border-[#6B5BD2]' : 'border-[#D5CDC0] bg-[#FCFAF6]'}`}
                  >
                    All shapes
                  </button>
                  {SHAPE_CATALOG.map((sh) => (
                    <button
                      key={sh.id}
                      type="button"
                      onClick={() => setSelectedShape(sh.id)}
                      className={`px-2.5 py-2 text-xs font-medium rounded-lg border ${selectedShape === sh.id ? 'bg-[#6B5BD2] text-white border-[#6B5BD2]' : 'border-[#D5CDC0] bg-[#FCFAF6]'}`}
                    >
                      {sh.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Colours Controls */}
            {mode === 'gen-colours' && (
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#526071]">Activity type</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'identify', label: 'Identify & Trace' },
                    { id: 'matching', label: 'Match Words' },
                    { id: 'colouring', label: 'Colouring Outlines' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setColourActivity(opt.id as 'identify' | 'matching' | 'colouring')}
                      className={`px-3 py-2 text-xs font-medium rounded-lg border ${colourActivity === opt.id ? 'bg-[#6B5BD2] text-white border-[#6B5BD2]' : 'border-[#D5CDC0] bg-[#FCFAF6]'}`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Word Tracing Controls */}
            {mode === 'gen-words' && (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {Object.entries(WORD_PRESETS).map(([k, p]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setWordsRaw(p.words.join('\n'))}
                      className="px-2.5 py-1 text-xs font-medium rounded-lg border border-[#D5CDC0] bg-[#FCFAF6] hover:bg-[#F3F1FC]"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
                <textarea
                  rows={4}
                  value={wordsRaw}
                  onChange={(e) => setWordsRaw(e.target.value)}
                  placeholder="Enter one word per line (up to 6 shown)"
                  className="w-full p-3 text-sm border border-[#D5CDC0] rounded-xl bg-[#FCFAF6]"
                />
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#526071] mb-1">Tracing style</label>
                    <select value={styleMode} onChange={(e) => setStyleMode(e.target.value as TracingStyleMode)} className="w-full px-3 py-2 text-sm border border-[#D5CDC0] rounded-xl bg-[#FCFAF6]">
                      <option value="dotted">Dotted</option>
                      <option value="dashed">Dashed</option>
                      <option value="grey">Light grey</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#526071] mb-1 tabular-nums">Repetitions: {repetitions}</label>
                    <input type="range" min={1} max={4} value={repetitions} onChange={(e) => setRepetitions(Number(e.target.value))} className="w-full accent-[#6B5BD2] mt-2" />
                  </div>
                </div>
              </div>
            )}

            {/* Handwriting Practice Sentence Controls */}
            {mode === 'gen-handwriting' && (
              <div className="space-y-3">
                <label className="block text-xs font-semibold text-[#526071]">Custom sentences (one per line)</label>
                <textarea
                  rows={3}
                  value={sentencesRaw}
                  onChange={(e) => setSentencesRaw(e.target.value)}
                  placeholder="I can try my best today."
                  className="w-full p-3 text-sm border border-[#D5CDC0] rounded-xl bg-[#FCFAF6]"
                />
                <div className="flex flex-wrap gap-1.5">
                  {SENTENCE_PRESETS.map((s, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setSentencesRaw((prev) => `${prev ? prev + '\n' : ''}${s}`.split('\n').slice(-4).join('\n'))}
                      className="px-2.5 py-1 text-[11px] rounded-lg border border-[#D5CDC0] bg-[#FCFAF6] hover:bg-[#EDF5FA]"
                    >
                      + {s.slice(0, 22)}…
                    </button>
                  ))}
                </div>
                <label className="flex items-center gap-2 text-sm text-[#374151]">
                  <input type="checkbox" checked={cursive} onChange={(e) => setCursive(e.target.checked)} className="accent-[#6B5BD2]" />
                  Cursive style
                </label>
              </div>
            )}

            {/* Math Controls */}
            {mode === 'gen-maths' && (
              <div className="space-y-3">
                <select value={mathMode} onChange={(e) => setMathMode(e.target.value as typeof mathMode)} className="w-full px-3 py-2 text-sm border border-[#D5CDC0] rounded-xl bg-[#FCFAF6]">
                  <option value="counting">Visual counting (Ages 3–4)</option>
                  <option value="comparing">Comparing quantities (Age 4)</option>
                  <option value="add10">Additions to 10 (Age 5)</option>
                  <option value="sub10">Subtractions to 10 (Ages 5–6)</option>
                  <option value="complements10">Number bonds to 10 (Ages 5–6)</option>
                  <option value="add20">Mixed +/- to 20 (Age 6)</option>
                  <option value="ce1-ops">Operations to 100 (Age 7)</option>
                  <option value="tables">Multiplication tables (Ages 7–8)</option>
                </select>
                {mathMode === 'tables' && (
                  <div className="flex gap-2">
                    {[2, 3, 4, 5, 10].map((t) => (
                      <button key={t} type="button" onClick={() => setTableOf(t)} className={`px-3 py-1.5 text-sm font-medium rounded-lg border ${tableOf === t ? 'bg-[#6B5BD2] text-white border-[#6B5BD2]' : 'border-[#D5CDC0]'}`}>
                        ×{t}
                      </button>
                    ))}
                  </div>
                )}
                <button type="button" onClick={() => { setSeed((s) => s + 13); onTrackEvent('generate'); }} className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2F7DA5] hover:underline">
                  <RefreshCw className="w-4 h-4" />
                  Generate new problems
                </button>
              </div>
            )}

            {/* Logic & Mazes Controls */}
            {(mode === 'gen-logic' || mode === 'gen-mazes') && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-1.5">
                  {LOGIC_OPTIONS.map((opt) => (
                    <button
                      key={opt.type}
                      type="button"
                      onClick={() => setLogicType(opt.type)}
                      className={`text-left px-3 py-2 rounded-xl border text-xs transition-colors ${logicType === opt.type ? 'bg-[#6B5BD2] text-white border-[#6B5BD2]' : 'border-[#E6E0D6] bg-[#FCFAF6] hover:bg-[#F3F1FC]'}`}
                    >
                      <div className="font-semibold">{opt.label}</div>
                      <div className={logicType === opt.type ? 'text-white/85' : 'text-[#526071]'}>{opt.skill}</div>
                    </button>
                  ))}
                </div>
                {(logicType === 'maze' || logicType === 'sudoku' || logicType === 'coding') && (
                  <select value={gridSize} onChange={(e) => setGridSize(Number(e.target.value))} className="w-full px-3 py-2 text-sm border border-[#D5CDC0] rounded-xl bg-[#FCFAF6]">
                    {logicType === 'sudoku' ? (
                      <>
                        <option value={4}>4×4 (Beginner)</option>
                        <option value={6}>6×6 (Challenge)</option>
                      </>
                    ) : (
                      <>
                        <option value={5}>Easy (5×5)</option>
                        <option value={7}>Medium (7×7)</option>
                        <option value={9}>Challenge (9×9)</option>
                      </>
                    )}
                  </select>
                )}
                <button type="button" onClick={() => { setSeed((s) => s + 19); onTrackEvent('generate'); }} className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6B5BD2] hover:underline">
                  <RefreshCw className="w-4 h-4" />
                  Generate new puzzle
                </button>
              </div>
            )}

            {/* Personalized Name Book Controls */}
            {mode === 'name-book' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#526071] mb-1">Suggested age</label>
                    <select value={bookAge} onChange={(e) => setBookAge(Number(e.target.value))} className="w-full px-3 py-2 text-sm border border-[#D5CDC0] rounded-xl bg-[#FCFAF6]">
                      {[3, 4, 5, 6, 7].map((a) => <option key={a} value={a}>Age {a}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#526071] mb-1">Theme</label>
                    <select value={themeId} onChange={(e) => setThemeId(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#D5CDC0] rounded-xl bg-[#FCFAF6]">
                      {WORKSHEET_THEMES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
                    </select>
                  </div>
                </div>
                <label className="flex items-center gap-2 text-sm text-[#374151]">
                  <input type="checkbox" checked={cursive} onChange={(e) => setCursive(e.target.checked)} className="accent-[#6B5BD2]" />
                  Use cursive tracing inside booklet
                </label>
                <div className="p-3.5 bg-[#F6F2EA] rounded-xl border border-[#E6E0D6] text-xs space-y-1">
                  <div className="font-semibold text-[#1F2937]">Booklet Reference Code</div>
                  <div className="font-mono text-[#6B5BD2] text-sm">{bookCode}</div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={handleSaveBookToAccount} className="px-3.5 py-2 text-xs font-medium border border-[#D5CDC0] rounded-lg hover:bg-[#F6F2EA]">
                    Save reference code
                  </button>
                  <button type="button" onClick={() => onStartCheckout('complete-name-tracing-collection')} className="px-3.5 py-2 text-xs font-semibold bg-[#6B5BD2] text-white rounded-lg hover:bg-[#5848BC]">
                    View Name Tracing Bundle
                  </button>
                </div>
                {bookSavedMsg && <p className="text-xs text-[#2C7F65]">{bookSavedMsg}</p>}
                {checkoutNotice && <p className="text-xs text-[#7C4A19] bg-[#FBF6E8] border border-[#EBDEC0] p-2.5 rounded-lg">{checkoutNotice}</p>}
              </div>
            )}

            {/* Shared Output Controls */}
            <div className="pt-4 border-t border-[#ECE6DC] space-y-3">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setBwMode((v) => !v)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${bwMode ? 'bg-[#1F2937] text-white border-[#1F2937]' : 'border-[#D5CDC0] text-[#374151] hover:bg-[#F6F2EA]'}`}
                >
                  {bwMode ? c.common.colorMode : c.common.bwMode}
                </button>
                {(mode === 'gen-name' || mode === 'gen-full-name') && (
                  <button
                    type="button"
                    onClick={() => setOrientation((o) => (o === 'portrait' ? 'landscape' : 'portrait'))}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[#D5CDC0] text-[#374151] hover:bg-[#F6F2EA]"
                  >
                    {orientation === 'portrait' ? 'Landscape' : 'Portrait'}
                  </button>
                )}
                {(mode === 'gen-maths' || mode === 'gen-logic' || mode === 'gen-mazes') && (
                  <button
                    type="button"
                    onClick={() => setShowSolution((v) => !v)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#D5CDC0] text-[#374151]"
                  >
                    {showSolution ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {showSolution ? c.common.hideSolution : c.common.showSolution}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => { setFormat('letter'); handleDownload('letter'); }}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-[#2C7F65] rounded-xl hover:bg-[#236952] transition-colors"
                >
                  <Download className="w-4 h-4" />
                  US Letter PDF
                </button>
                <button
                  type="button"
                  onClick={() => { setFormat('a4'); handleDownload('a4'); }}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-[#2F7DA5] bg-[#EDF5FA] border border-[#CDE2EE] rounded-xl hover:bg-white transition-colors"
                >
                  A4 PDF
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[#526071]">
                <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 hover:text-[#1F2937] font-medium">
                  <Printer className="w-3.5 h-3.5" />
                  Print
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadPinterestPin({
                      title: info.title,
                      subtitle: 'Little Steps. Beautiful Learning.',
                      badgeText: theme.label,
                      accentHex: theme.accent,
                    })
                  }
                  className="inline-flex items-center gap-1.5 hover:text-[#6B5BD2] font-medium"
                >
                  <ImageDown className="w-3.5 h-3.5" />
                  Pinterest Pin
                </button>
                <button type="button" onClick={handleCopyShareLink} className="inline-flex items-center gap-1.5 hover:text-[#2F7DA5] font-medium">
                  {copied ? <Check className="w-3.5 h-3.5 text-[#2C7F65]" /> : <Link2 className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Share link'}
                </button>
              </div>
            </div>
          </div>

          {/* Live Preview */}
          <div className="lg:col-span-7 flex flex-col items-center">
            <div className="w-full max-w-[540px]">
              <WorksheetPreview
                lang="en"
                type={previewType}
                childName={combinedName}
                title={sheetTitle}
                seed={seed}
                bwMode={bwMode}
                showSolution={showSolution}
                cursive={cursive}
                letterHeightMm={letterHeightMm}
                caseMode={caseMode}
                letterCaseMode={letterCaseMode}
                styleMode={styleMode}
                difficulty={difficulty}
                repetitions={repetitions}
                showArrows={showArrows}
                startLetter={startLetter}
                numberStart={numberStart}
                numberMax={numberMax}
                mathMode={mathMode}
                tableOf={tableOf}
                gridSize={gridSize}
                format={format}
                orientation={orientation}
                themeId={theme.id}
                selectedShape={selectedShape}
                colourActivity={colourActivity}
                customWords={parsedWords}
                customSentences={parsedSentences}
                pageLabel={mode === 'gen-name' && classListMode ? `1 of ${Math.max(1, parsedNames.length)}` : undefined}
              />
            </div>
            <p className="no-print text-xs text-[#526071] mt-3 text-center">{c.hero.previewTip}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
