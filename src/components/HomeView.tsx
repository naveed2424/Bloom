import React, { useState } from 'react';
import { ArrowRight, Check, Download, Sparkles } from 'lucide-react';
import type { ColorPalette } from '../App';
import { LEARNING_AGE_STAGES, PARENT_GUIDES, PRINTABLE_PACKS } from '../data/guidesAndPacks';
import { ASSETS, getCopy } from '../lib/i18n';
import { exportNameTracingPdf } from '../lib/pdfExporter';
import { buildPath, Lang, RouteKey } from '../lib/routes';
import { SITE_CONFIG } from '../lib/siteConfig';
import { WORKSHEET_THEMES } from '../lib/worksheetEngines';
import {
  BlossomFlower,
  ButterflyVariant,
  FlowerGardenBorder,
  FlowerVariant,
  FlutterButterfly,
  HappyRainbow,
  SparkleStar,
} from './GardenDecor';
import { WorksheetPreview } from './WorksheetPreview';

interface HomeViewProps {
  lang: Lang;
  childName: string;
  palette: ColorPalette;
  onPaletteChange: (next: ColorPalette) => void;
  onNameChange: (name: string) => void;
  onNavigate: (path: string) => void;
  onTrackEvent: (type: 'generate' | 'download' | 'email_signup') => void;
}

const TOOL_CARDS: Array<{
  key: RouteKey;
  title: string;
  desc: string;
  isBlue: boolean;
}> = [
  { key: 'gen-name', title: 'Name Tracing Generator', desc: 'Dotted, dashed, grey, solid, or blank lines with themes and class list batching.', isBlue: false },
  { key: 'gen-full-name', title: 'First & Last Name', desc: 'Separate first and last name spacing on clear three-line handwriting guides.', isBlue: true },
  { key: 'gen-letters', title: 'Alphabet Tracing A–Z', desc: 'Uppercase, lowercase, paired cases, or cursive rows with picture words.', isBlue: false },
  { key: 'gen-numbers', title: 'Number Tracing 0–100', desc: 'Count visual dots and trace clear numerals from 0–10, 0–20, up to 100.', isBlue: true },
  { key: 'gen-shapes', title: 'Shape Tracing', desc: 'Circle, square, triangle, rectangle, star, heart, and oval outlines.', isBlue: false },
  { key: 'gen-colours', title: 'Colour Learning', desc: 'Colour recognition, word matching, and calm simple colouring sheets.', isBlue: true },
  { key: 'gen-words', title: 'Word Tracing', desc: 'Type sight words, family words, or vocabulary presets with custom repetitions.', isBlue: false },
  { key: 'gen-handwriting', title: 'Handwriting Practice', desc: 'Custom sentence copywriting sheets with guided and independent blank lines.', isBlue: true },
  { key: 'gen-maths', title: 'Visual Math Sheets', desc: 'Counting, comparing, number bonds, addition, subtraction, and tables.', isBlue: false },
  { key: 'gen-logic', title: 'Mazes & Logic Puzzles', desc: 'Fresh printable mazes, 4×4/6×6 Sudoku, coding, symmetry, and patterns.', isBlue: true },
];

const HOME_FAQS = [
  {
    q: 'Do I need to create an account to print free worksheets?',
    a: 'No. Every free generator and all 120 library worksheets download instantly as US Letter or A4 PDFs with no sign-up required.',
  },
  {
    q: 'Are children’s names kept private?',
    a: 'Yes. Names typed into our free generators stay strictly inside your browser to create the preview and PDF file.',
  },
  {
    q: 'Will these worksheets print cleanly in the US, UK, Canada, and Australia?',
    a: 'Yes. Choose either US Letter (8.5 × 11 in) or A4 (210 × 297 mm) on every generator before downloading.',
  },
  {
    q: 'Can preschool and kindergarten teachers use bloomkids.org?',
    a: 'Yes. You can print free sheets for your students and batch up to 60 student names into a single PDF in the Name Tracing Generator.',
  },
];

export const HomeView: React.FC<HomeViewProps> = ({
  lang,
  childName,
  palette,
  onPaletteChange,
  onNameChange,
  onNavigate,
  onTrackEvent,
}) => {
  const c = getCopy(lang);
  const [heroTheme, setHeroTheme] = useState('flowers');
  const [newsEmail, setNewsEmail] = useState('');
  const [newsAge, setNewsAge] = useState(4);
  const [newsState, setNewsState] = useState<'idle' | 'ok' | 'unconfigured' | 'err'>('idle');

  const getTone = (preferBlue: boolean) => {
    const useBlue = palette === 'blue' ? true : palette === 'pink' ? false : preferBlue;
    return useBlue
      ? {
          bg: '#F0F9FF',
          border: '#38BDF8',
          shadow: '#7DD3FC',
          accent: '#0284C7',
          text: '#0369A1',
          flower: 'sky' as FlowerVariant,
          butterfly: 'sky' as ButterflyVariant,
        }
      : {
          bg: '#FDF2F8',
          border: '#F472B6',
          shadow: '#F9A8D4',
          accent: '#DB2777',
          text: '#9D174D',
          flower: 'berry' as FlowerVariant,
          butterfly: 'pink' as ButterflyVariant,
        };
  };

  const effectiveTheme =
    palette === 'blue' && heroTheme === 'flowers'
      ? 'ocean'
      : heroTheme;

  const linkGo = (path: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    onNavigate(path);
  };

  const handleQuickPdf = () => {
    onTrackEvent('download');
    exportNameTracingPdf({
      names: [childName || 'Olivia'],
      format: 'letter',
      orientation: 'portrait',
      bwMode: false,
      lang: 'en',
      cursive: false,
      letterHeightMm: 14,
      caseMode: 'title',
      showArrows: true,
      styleMode: 'dotted',
      theme: effectiveTheme,
    });
  };

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    const endpoint = SITE_CONFIG.newsletterEndpoint || '/api/newsletter';
    try {
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsEmail, childAge: newsAge, lang: 'en' }),
      });
      if (resp.ok) {
        setNewsState('ok');
        setNewsEmail('');
        onTrackEvent('email_signup');
      } else if (resp.status === 404 || resp.status === 405) {
        setNewsState('unconfigured');
      } else {
        setNewsState('err');
      }
    } catch {
      setNewsState('unconfigured');
    }
  };

  const previewFrameGradient =
    palette === 'blue'
      ? 'from-[#0284C7] via-[#38BDF8] to-[#22D3EE]'
      : palette === 'pink'
      ? 'from-[#DB2777] via-[#F472B6] to-[#E879F9]'
      : 'from-[#0284C7] via-[#FACC15] to-[#EC4899]';

  const heroOverlayGradient =
    palette === 'blue'
      ? 'from-[#BAE6FD]/85 via-[#DBEAFE]/75 to-[#CFFAFE]/85'
      : palette === 'pink'
      ? 'from-[#FBCFE8]/85 via-[#FCE7F3]/75 to-[#FAE8FF]/85'
      : 'from-[#BAE6FD]/80 via-[#FEF9C3]/65 to-[#FBCFE8]/80';

  const themeChips = [
    'Animals', 'Dinosaurs', 'Space', 'Ocean', 'Flowers', 'Butterflies',
    'Vehicles', 'Farm', 'Nature', 'Seasonal', 'Christmas', 'Halloween',
  ];

  return (
    <div className="bg-[#FFFDF7]">
      {/* 1. VIBRANT BLOOMING GARDEN HERO */}
      <section className={`relative overflow-hidden band-hero-garden border-b-4 ${palette === 'blue' ? 'border-[#0284C7]' : palette === 'pink' ? 'border-[#DB2777]' : 'border-[#38BDF8]'}`}>
        <div className="absolute inset-0 pointer-events-none">
          <img
            src={ASSETS.heroGarden}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-30"
          />
          <div className={`absolute inset-0 bg-gradient-to-br ${heroOverlayGradient}`} />
        </div>

        {/* Animated Flowers, Butterflies & Sparkles matching palette */}
        <div className="hidden sm:block absolute top-6 left-4 pointer-events-none z-10">
          <BlossomFlower variant={palette === 'pink' ? 'berry' : 'sky'} size={58} className="animate-float-slow drop-shadow-md" smile />
        </div>
        <div className="hidden md:block absolute top-14 left-[44%] pointer-events-none z-10">
          <FlutterButterfly variant={palette === 'blue' ? 'sky' : palette === 'pink' ? 'pink' : 'rainbow'} size={56} className="animate-float-drift drop-shadow-sm" />
        </div>
        <div className="hidden sm:block absolute top-8 right-6 pointer-events-none z-10">
          <BlossomFlower variant={palette === 'blue' ? 'sky' : 'berry'} size={54} className="animate-sway drop-shadow-md" />
        </div>
        <div className="hidden lg:block absolute bottom-28 left-12 pointer-events-none z-10">
          <FlutterButterfly variant={palette === 'pink' ? 'pink' : 'sky'} size={48} className="animate-float-drift drop-shadow-sm" />
        </div>
        <div className="hidden lg:block absolute bottom-32 right-8 pointer-events-none z-10">
          <BlossomFlower variant={palette === 'blue' ? 'mint' : 'berry'} size={50} className="animate-float-slow drop-shadow-md" />
        </div>
        <div className="hidden sm:block absolute top-28 left-24 pointer-events-none z-10">
          <SparkleStar color={palette === 'blue' ? '#38BDF8' : palette === 'pink' ? '#EC4899' : '#FACC15'} size={24} className="animate-twinkle" />
        </div>
        <div className="hidden sm:block absolute top-44 right-20 pointer-events-none z-10">
          <SparkleStar color={palette === 'pink' ? '#F472B6' : '#0EA5E9'} size={20} className="animate-twinkle" />
        </div>

        <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 pb-8 lg:pt-14 lg:pb-10">
          {/* Interactive Blue + Pink (Unisex) / Boys Blue / Girls Pink Selector */}
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <span className="text-xs font-bold text-[#1E293B] mr-1">Choose colours:</span>
            <button
              type="button"
              onClick={() => {
                onPaletteChange('rainbow');
                setHeroTheme('flowers');
              }}
              className={`px-4 py-2 text-xs font-bold rounded-2xl border-2 transition-all whitespace-nowrap ${
                palette === 'rainbow'
                  ? 'bg-gradient-to-r from-[#0284C7] to-[#DB2777] text-white border-white shadow-md scale-[1.03]'
                  : 'bg-white/90 text-[#1E293B] border-[#CBD5E1] hover:border-[#0EA5E9]'
              }`}
            >
              Blue + Pink · Both
            </button>
            <button
              type="button"
              onClick={() => {
                onPaletteChange('blue');
                setHeroTheme('ocean');
              }}
              className={`px-4 py-2 text-xs font-bold rounded-2xl border-2 transition-all whitespace-nowrap ${
                palette === 'blue'
                  ? 'bg-[#0284C7] text-white border-[#075985] shadow-[0_3px_0_#075985] scale-[1.03]'
                  : 'bg-[#E0F2FE]/90 text-[#0369A1] border-[#38BDF8] hover:bg-white'
              }`}
            >
              Boys · Blue
            </button>
            <button
              type="button"
              onClick={() => {
                onPaletteChange('pink');
                setHeroTheme('flowers');
              }}
              className={`px-4 py-2 text-xs font-bold rounded-2xl border-2 transition-all whitespace-nowrap ${
                palette === 'pink'
                  ? 'bg-[#DB2777] text-white border-[#9D174D] shadow-[0_3px_0_#9D174D] scale-[1.03]'
                  : 'bg-[#FCE7F3]/90 text-[#9D174D] border-[#F472B6] hover:bg-white'
              }`}
            >
              Girls · Pink
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 font-display text-sm font-bold text-[#1E293B]">
                <BlossomFlower variant={palette === 'pink' ? 'berry' : 'sky'} size={24} />
                <span>{c.hero.kicker}</span>
                <FlutterButterfly variant={palette === 'blue' ? 'sky' : 'pink'} size={26} />
              </div>

              <h1 className="font-display text-[clamp(2.35rem,4.5vw,3.65rem)] font-bold leading-[1.06] text-[#1E293B]">
                Make Learning <span className="text-rainbow">Bright &amp; Personal</span>, One Little Step at a Time.
              </h1>

              <p className="text-base sm:text-lg text-[#334155] font-medium leading-relaxed max-w-[56ch]">
                {c.hero.subtitle}
              </p>

              <div className="flex flex-wrap gap-3.5 pt-1">
                <a
                  href={buildPath(lang, 'gen-name')}
                  onClick={linkGo(buildPath(lang, 'gen-name'))}
                  className="inline-flex items-center gap-2 px-7 py-3.5 text-sm sm:text-base font-bold rounded-2xl btn-toy-primary"
                >
                  {c.hero.tryBtn}
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href={buildPath(lang, 'library')}
                  onClick={linkGo(buildPath(lang, 'library'))}
                  className="inline-flex items-center px-6 py-3.5 text-sm sm:text-base font-bold rounded-2xl btn-toy-green"
                >
                  {c.hero.secondaryBtn}
                </a>
              </div>

              <div className="pt-2 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-[#334155]">
                {['No account required', 'Instant PDF downloads', 'Print at home', 'Boys Blue · Girls Pink · Both'].map((txt, idx) => (
                  <span key={txt} className="inline-flex items-center gap-1.5">
                    <Check className="w-4 h-4" style={{ color: getTone(idx % 2 === 0).accent }} />
                    {txt}
                  </span>
                ))}
              </div>
            </div>

            {/* Live personalised printable preview framed with flowers & butterfly mascot */}
            <div className="lg:col-span-6 flex justify-center relative">
              <div className="relative w-full max-w-[440px]">
                <div className="hidden sm:block absolute -top-6 -left-6 z-20 pointer-events-none">
                  <BlossomFlower variant={palette === 'blue' ? 'sky' : 'berry'} size={52} className="animate-sway drop-shadow-md" />
                </div>
                <div className="hidden sm:block absolute -top-7 -right-6 z-20 pointer-events-none">
                  <FlutterButterfly variant={palette === 'pink' ? 'pink' : 'sky'} size={54} className="animate-float-drift drop-shadow-md" />
                </div>
                <div className="hidden sm:flex absolute -bottom-5 -left-8 z-20 w-24 h-24 rounded-full overflow-hidden border-4 border-white shadow-xl bg-[#FEF9C3]">
                  <img
                    src={ASSETS.mascotButterfly}
                    alt="Cheerful butterfly garden illustration"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="hidden sm:block absolute -bottom-4 -right-5 z-20 pointer-events-none">
                  <BlossomFlower variant={palette === 'pink' ? 'berry' : 'sky'} size={48} className="animate-float-slow drop-shadow-md" smile />
                </div>

                <div className={`rounded-[28px] p-2.5 bg-gradient-to-br ${previewFrameGradient} shadow-xl`}>
                  <WorksheetPreview
                    lang="en"
                    type="name"
                    childName={childName || (palette === 'blue' ? 'Noah' : 'Olivia')}
                    title="Name Tracing Practice"
                    seed={2027}
                    themeId={effectiveTheme}
                    letterHeightMm={14}
                    styleMode="dotted"
                    repetitions={2}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <FlowerGardenBorder className="relative z-10 -mb-px" />
      </section>

      {/* 2. QUICK GENERATOR BAR */}
      <section className={`py-12 band-sunny border-b-2 ${palette === 'blue' ? 'border-[#38BDF8]' : 'border-[#F9A8D4]'}`}>
        <div className="max-w-[1000px] mx-auto px-4 sm:px-6">
          <div
            className="relative soft-card rounded-3xl p-6 sm:p-8 space-y-5 overflow-hidden"
            style={{ borderColor: getTone(palette === 'blue').border }}
          >
            <div className="hidden sm:block absolute -right-4 -top-4 opacity-90 pointer-events-none">
              <BlossomFlower variant={palette === 'blue' ? 'sky' : 'berry'} size={64} />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pr-12">
              <div className="flex items-center gap-2 font-display text-base sm:text-lg font-bold text-[#1E293B]">
                <Sparkles className="w-5 h-5" style={{ color: getTone(false).accent }} />
                Type a child’s name — watch the sheet update live!
              </div>
              <span className="text-xs font-semibold text-[#475569]">100% browser-local privacy</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <input
                type="text"
                value={childName}
                onChange={(e) => onNameChange(e.target.value)}
                placeholder={palette === 'blue' ? 'Type a boy’s name (e.g. Noah, Leo)' : palette === 'pink' ? 'Type a girl’s name (e.g. Olivia, Maya)' : 'Type any name (e.g. Olivia, Noah)'}
                maxLength={28}
                aria-label="Child’s name for instant worksheet preview"
                className="md:col-span-5 px-4 py-3 text-sm font-semibold border-2 rounded-2xl bg-white outline-none"
                style={{ borderColor: getTone(false).border }}
              />
              <select
                value={heroTheme}
                onChange={(e) => setHeroTheme(e.target.value)}
                aria-label="Choose worksheet theme"
                className="md:col-span-3 px-3 py-3 text-sm font-semibold border-2 rounded-2xl bg-white"
                style={{ borderColor: getTone(true).border }}
              >
                {WORKSHEET_THEMES.slice(0, 8).map((t) => (
                  <option key={t.id} value={t.id}>{t.label} theme</option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleQuickPdf}
                className="md:col-span-2 inline-flex items-center justify-center gap-1.5 px-4 py-3 text-sm font-bold rounded-2xl btn-toy-green"
              >
                <Download className="w-4 h-4" />
                PDF
              </button>
              <a
                href={buildPath(lang, 'gen-name')}
                onClick={linkGo(buildPath(lang, 'gen-name'))}
                className="md:col-span-2 inline-flex items-center justify-center px-3 py-3 text-sm font-bold rounded-2xl btn-toy-primary"
              >
                Customise
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 3. HOW bloomkids.org WORKS */}
      <section className="relative py-16 lg:py-20 band-sky-sun border-b-2 border-[#7DD3FC] overflow-hidden">
        <div className="hidden lg:block absolute top-10 right-10 pointer-events-none">
          <FlutterButterfly variant={palette === 'pink' ? 'pink' : 'sky'} size={46} className="animate-float-drift" />
        </div>
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-bold mb-1.5" style={{ color: getTone(true).accent }}>Simple 3-Step Magic</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1E293B]">How bloomkids.org works</h2>
            </div>
            <HappyRainbow className="w-28 h-14 hidden sm:block" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { step: '01', title: 'Choose a learning tool', desc: 'Pick name tracing, alphabet, numbers, shapes, colours, words, sentences, math, or puzzles.', preferBlue: true },
              { step: '02', title: 'Pick Blue, Pink, or Both', desc: 'Add a child’s name, tracing style, difficulty level, and cheerful flower or adventure theme.', preferBlue: false },
              { step: '03', title: 'Download & print', desc: 'Export a crisp US Letter or A4 PDF in vibrant colour or ink-saving black and white.', preferBlue: true },
            ].map((item) => {
              const t = getTone(item.preferBlue);
              return (
                <div
                  key={item.step}
                  className="relative rounded-3xl p-7 border-2 soft-card-hover space-y-3 overflow-hidden"
                  style={{ backgroundColor: t.bg, borderColor: t.border, boxShadow: `0 6px 0 ${t.shadow}` }}
                >
                  <div className="flex items-center justify-between">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center text-base font-mono font-bold text-white shadow-sm"
                      style={{ backgroundColor: t.accent }}
                    >
                      {item.step}
                    </div>
                    <BlossomFlower variant={t.flower} size={42} className="animate-sway" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#1E293B]">{item.title}</h3>
                  <p className="text-sm text-[#334155] font-medium leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. POPULAR FREE LEARNING TOOLS (Blue + Pink Unisex Combo!) */}
      <section className="relative py-16 lg:py-20 band-lavender border-b-2 border-[#C4B5FD]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-bold mb-1.5" style={{ color: getTone(false).accent }}>Free Colourful Toolbox</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1E293B]">{c.generatorsTitle}</h2>
              <p className="text-sm sm:text-base text-[#334155] font-medium mt-2">{c.generatorsSubtitle}</p>
            </div>
            <a
              href={buildPath(lang, 'themes')}
              onClick={linkGo(buildPath(lang, 'themes'))}
              className="inline-flex items-center gap-1.5 text-sm font-bold hover:underline"
              style={{ color: getTone(true).accent }}
            >
              <BlossomFlower variant={palette === 'pink' ? 'berry' : 'sky'} size={22} />
              Explore 12 themes →
            </a>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {TOOL_CARDS.map((card) => {
              const t = getTone(card.isBlue);
              return (
                <a
                  key={card.key}
                  href={buildPath(lang, card.key)}
                  onClick={linkGo(buildPath(lang, card.key))}
                  className="group rounded-3xl p-5 border-2 soft-card-hover flex flex-col justify-between space-y-4"
                  style={{ backgroundColor: t.bg, borderColor: t.border, boxShadow: `0 5px 0 ${t.shadow}` }}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <BlossomFlower variant={t.flower} size={34} />
                      <SparkleStar color={t.accent} size={16} />
                    </div>
                    <h3 className="font-display text-base font-bold text-[#1E293B] group-hover:underline leading-snug">
                      {card.title}
                    </h3>
                    <p className="text-xs text-[#334155] font-medium leading-relaxed">{card.desc}</p>
                  </div>
                  <span className="text-xs font-bold" style={{ color: t.accent }}>Open tool →</span>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. LEARNING BY AGE (2-3, 3-4, 4-5, 5-6, 6-8) */}
      <section className="relative py-16 lg:py-20 band-berry-peach border-b-2 border-[#F9A8D4]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-bold mb-1.5" style={{ color: getTone(false).accent }}>Early Learning Centre</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1E293B]">Explore learning by age</h2>
              <p className="text-sm text-[#334155] font-medium mt-2">
                General guidance only—every child blooms on their own comfortable timeline.
              </p>
            </div>
            <a href={buildPath(lang, 'learning-centre')} onClick={linkGo(buildPath(lang, 'learning-centre'))} className="text-sm font-bold hover:underline" style={{ color: getTone(false).accent }}>
              Visit Learning Centre →
            </a>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {LEARNING_AGE_STAGES.map((stage, idx) => {
              const t = getTone(idx % 2 === 1);
              return (
                <a
                  key={stage.slug}
                  href={buildPath(lang, 'age-hub', stage.slug)}
                  onClick={linkGo(buildPath(lang, 'age-hub', stage.slug))}
                  className="rounded-3xl p-5 border-2 soft-card-hover flex flex-col justify-between space-y-4"
                  style={{ backgroundColor: t.bg, borderColor: t.border, boxShadow: `0 5px 0 ${t.shadow}` }}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-display text-xs font-bold" style={{ color: t.accent }}>
                        {stage.shortLabel}
                      </span>
                      <FlutterButterfly variant={t.butterfly} size={28} />
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#1E293B]">{stage.label.split('·')[1]?.trim()}</h3>
                    <p className="text-xs text-[#334155] font-medium leading-relaxed">{stage.subtitle}</p>
                  </div>
                  <span className="text-xs font-bold" style={{ color: t.accent }}>Browse resources →</span>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. EXPLORE BY CATEGORY & THEME */}
      <section className="relative py-16 lg:py-20 band-ocean border-b-2 border-[#38BDF8] overflow-hidden">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 relative">
            <div className="hidden sm:block absolute -top-5 -left-5 z-10 pointer-events-none">
              <BlossomFlower variant={palette === 'pink' ? 'berry' : 'sky'} size={50} className="animate-sway" smile />
            </div>
            <div className="hidden sm:block absolute -bottom-5 -right-5 z-10 pointer-events-none">
              <FlutterButterfly variant={palette === 'blue' ? 'sky' : 'pink'} size={52} className="animate-float-drift" />
            </div>
            <div className="rounded-3xl overflow-hidden border-4 border-white shadow-xl aspect-[4/3] bg-white">
              <img
                src={ASSETS.kidsColoringFlowers}
                alt="Happy children colouring bright flowers and butterflies on printable worksheets"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div>
              <p className="text-xs font-bold mb-1.5" style={{ color: getTone(true).accent }}>120 Free Printables</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1E293B]">
                Explore worksheets by category &amp; theme
              </h2>
              <p className="text-sm sm:text-base text-[#334155] font-medium mt-2 leading-relaxed">
                Vibrant printable activities for boys, girls, and everyone—across flowers, butterflies, dinosaurs, vehicles, ocean, and space.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {themeChips.map((label, idx) => {
                const t = getTone(idx % 2 === 0);
                return (
                  <a
                    key={label}
                    href={buildPath(lang, 'themes')}
                    onClick={linkGo(buildPath(lang, 'themes'))}
                    className="px-4 py-2 text-xs font-bold rounded-xl border-2 transition-transform hover:-translate-y-0.5"
                    style={{ backgroundColor: t.bg, borderColor: t.border, color: t.text }}
                  >
                    {label}
                  </a>
                );
              })}
            </div>
            <div className="flex flex-wrap gap-3.5 pt-1">
              <a href={buildPath(lang, 'library')} onClick={linkGo(buildPath(lang, 'library'))} className="px-6 py-3 text-sm font-bold rounded-2xl btn-toy-green">
                Browse all 120 worksheets
              </a>
              <a href={buildPath(lang, 'name-book')} onClick={linkGo(buildPath(lang, 'name-book'))} className="px-6 py-3 text-sm font-bold rounded-2xl btn-toy-primary">
                Build a Name Book
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 7. FEATURED PRINTABLE COLLECTIONS (8 BUNDLES) */}
      <section className="py-16 lg:py-20 band-sunny border-b-2 border-[#BAE6FD]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-bold mb-1.5" style={{ color: getTone(false).accent }}>Printable Collections</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1E293B]">
                Curated learning packs &amp; workbooks
              </h2>
              <p className="text-sm text-[#334155] font-medium mt-2">
                Optional ready-to-print digital PDF bundles designed to complement our free tools.
              </p>
            </div>
            <a href={buildPath(lang, 'packs')} onClick={linkGo(buildPath(lang, 'packs'))} className="text-sm font-bold hover:underline" style={{ color: getTone(true).accent }}>
              View all 8 collections →
            </a>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PRINTABLE_PACKS.slice(0, 4).map((p, idx) => {
              const t = getTone(idx % 2 === 1);
              return (
                <a
                  key={p.id}
                  href={buildPath(lang, 'pack-detail', p.slugEn)}
                  onClick={linkGo(buildPath(lang, 'pack-detail', p.slugEn))}
                  className="bg-white rounded-3xl overflow-hidden border-2 soft-card-hover flex flex-col justify-between"
                  style={{ borderColor: t.border, boxShadow: `0 6px 0 ${t.shadow}` }}
                >
                  <div className="p-5 space-y-3" style={{ backgroundColor: t.bg }}>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold" style={{ color: t.accent }}>{p.ageRange}</span>
                      <BlossomFlower variant={t.flower} size={30} />
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#1E293B] leading-snug">{p.titleEn}</h3>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <p className="text-xs text-[#334155] font-medium leading-relaxed">{p.shortDescEn}</p>
                    <div className="flex items-center justify-between pt-3 border-t-2 border-dashed border-[#E2E8F0]">
                      <span className="font-display text-xl font-bold tabular-nums text-[#1E293B]">${p.priceUsd.toFixed(2)}</span>
                      <span className="text-xs font-bold" style={{ color: t.accent }}>Details →</span>
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. BENEFITS FOR PARENTS & TEACHERS */}
      <section className="py-16 lg:py-20 band-meadow border-b-2 border-[#7DD3FC]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1E293B]">
              Joyful for kids, effortless for parents &amp; teachers
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { title: 'Browser-local privacy', desc: 'Names typed into free generators never leave your device.', preferBlue: false },
                { title: 'US Letter & A4 ready', desc: 'Prints cleanly on North American, UK, Australian, and global printers.', preferBlue: true },
                { title: 'Ink-saving B/W mode', desc: 'Switch any worksheet to crisp outlines whenever you want to save ink.', preferBlue: true },
                { title: 'Class list batching', desc: 'Teachers can generate up to 60 student pages inside one PDF.', preferBlue: false },
              ].map((b) => {
                const t = getTone(b.preferBlue);
                return (
                  <div
                    key={b.title}
                    className="p-5 rounded-3xl border-2 space-y-2"
                    style={{ backgroundColor: t.bg, borderColor: t.border, boxShadow: `0 4px 0 ${t.shadow}` }}
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-display font-bold text-[#1E293B]">{b.title}</h3>
                      <BlossomFlower variant={t.flower} size={28} />
                    </div>
                    <p className="text-sm text-[#334155] font-medium leading-relaxed">{b.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="rounded-3xl overflow-hidden border-4 border-white shadow-xl aspect-[4/3] bg-white">
              <img
                src={ASSETS.teacherClassroom}
                alt="Bright wooden classroom table with printable learning worksheets"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 9. EDUCATIONAL BLOG PREVIEW */}
      <section className="py-16 lg:py-20 band-lavender border-b-2 border-[#C4B5FD]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-bold mb-1.5" style={{ color: getTone(true).accent }}>Early Learning Blog</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1E293B]">
                Practical guides for home &amp; preschool
              </h2>
            </div>
            <a href={buildPath(lang, 'guides')} onClick={linkGo(buildPath(lang, 'guides'))} className="text-sm font-bold hover:underline" style={{ color: getTone(false).accent }}>
              Read all {PARENT_GUIDES.length} articles →
            </a>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PARENT_GUIDES.slice(0, 3).map((g, idx) => {
              const t = getTone(idx % 2 === 0);
              return (
                <a
                  key={g.id}
                  href={buildPath(lang, 'guide-detail', g.slugEn)}
                  onClick={linkGo(buildPath(lang, 'guide-detail', g.slugEn))}
                  className="bg-white rounded-3xl overflow-hidden border-2 soft-card-hover flex flex-col"
                  style={{ borderColor: t.border, boxShadow: `0 6px 0 ${t.shadow}` }}
                >
                  <div className="aspect-[16/10] bg-white overflow-hidden">
                    <img src={g.image} alt={g.titleEn} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <div className="text-xs font-bold mb-1.5" style={{ color: t.accent }}>
                        {g.category} · {g.readTimeMin} min read
                      </div>
                      <h3 className="font-display text-lg font-bold text-[#1E293B] leading-snug">{g.titleEn}</h3>
                      <p className="text-xs text-[#334155] font-medium mt-2 leading-relaxed">{g.excerptEn}</p>
                    </div>
                    <span className="text-xs font-bold" style={{ color: t.accent }}>Read article →</span>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. FAQ + HONEST COLOURFUL NEWSLETTER */}
      <section className="py-16 lg:py-20 band-sky-sun border-b-2 border-[#7DD3FC]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 space-y-5">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1E293B]">Frequently asked questions</h2>
            <div className="space-y-3">
              {HOME_FAQS.map((f, idx) => {
                const t = getTone(idx % 2 === 0);
                return (
                  <div
                    key={f.q}
                    className="rounded-2xl bg-white p-5 border-2 space-y-1.5"
                    style={{ borderColor: t.border }}
                  >
                    <h3 className="font-display font-bold text-[#1E293B]">{f.q}</h3>
                    <p className="text-sm text-[#334155] font-medium leading-relaxed">{f.a}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div
              className="relative rounded-3xl p-7 border-2 bg-white space-y-4"
              style={{ borderColor: getTone(false).border, boxShadow: `0 7px 0 ${getTone(false).shadow}` }}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-2xl font-bold text-[#1E293B]">{c.newsletter.title}</h2>
                <FlutterButterfly variant={palette === 'blue' ? 'sky' : 'pink'} size={40} className="animate-float-slow" />
              </div>
              <p className="text-sm text-[#334155] font-medium leading-relaxed">{c.newsletter.subtitle}</p>
              {newsState === 'ok' ? (
                <p className="p-3 rounded-2xl bg-[#ECFDF5] border-2 border-[#34D399] text-sm font-semibold text-[#065F46]">
                  {c.newsletter.success}
                </p>
              ) : (
                <form onSubmit={handleNewsletter} className="space-y-3">
                  <input
                    type="email"
                    required
                    value={newsEmail}
                    onChange={(e) => setNewsEmail(e.target.value)}
                    placeholder={c.newsletter.emailPlaceholder}
                    className="w-full px-4 py-3 text-sm font-medium border-2 border-[#7DD3FC] rounded-2xl bg-[#F0F9FF] focus:bg-white focus:border-[#0284C7] outline-none"
                  />
                  <div className="flex gap-2">
                    <select
                      value={newsAge}
                      onChange={(e) => setNewsAge(Number(e.target.value))}
                      aria-label={c.newsletter.ageLabel}
                      className="px-3 py-3 text-sm font-semibold border-2 border-[#F9A8D4] rounded-2xl bg-[#FDF2F8]"
                    >
                      {[2, 3, 4, 5, 6, 7, 8].map((a) => <option key={a} value={a}>Age {a}</option>)}
                    </select>
                    <button type="submit" className="flex-1 px-5 py-3 text-sm font-bold rounded-2xl btn-toy-primary">
                      {c.newsletter.button}
                    </button>
                  </div>
                  {newsState === 'unconfigured' && (
                    <p className="text-xs text-[#92400E] bg-[#FEF3C7] border border-[#F59E0B] p-2.5 rounded-xl">
                      Email sign-up is not connected to a live mailing provider on this static build yet. Set <code>VITE_NEWSLETTER_ENDPOINT</code> when ready.
                    </p>
                  )}
                  {newsState === 'err' && <p className="text-xs font-semibold text-[#DC2626]">Please enter a valid email address.</p>}
                  <p className="text-[11px] text-[#475569]">{c.newsletter.consent}</p>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 11. BRIGHT FINAL CALL TO ACTION */}
      <section className="relative py-16 sm:py-20 band-final-rainbow overflow-hidden">
        <div className="hidden md:block absolute left-10 top-10 pointer-events-none">
          <BlossomFlower variant={palette === 'pink' ? 'berry' : 'sky'} size={58} className="animate-sway" smile />
        </div>
        <div className="hidden md:block absolute right-12 top-12 pointer-events-none">
          <FlutterButterfly variant={palette === 'blue' ? 'sky' : 'pink'} size={58} className="animate-float-drift" />
        </div>
        <div className="hidden lg:block absolute left-28 bottom-8 pointer-events-none">
          <FlutterButterfly variant={palette === 'pink' ? 'pink' : 'sky'} size={44} className="animate-float-slow" />
        </div>
        <div className="hidden lg:block absolute right-28 bottom-8 pointer-events-none">
          <BlossomFlower variant={palette === 'blue' ? 'sky' : 'berry'} size={50} className="animate-float-slow" />
        </div>

        <div className="relative z-10 max-w-[780px] mx-auto px-4 text-center space-y-5">
          <div className="flex justify-center">
            <HappyRainbow className="w-28 h-14" />
          </div>
          <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#1E293B]">
            Ready to print something <span className="text-rainbow">bright &amp; personal?</span>
          </h2>
          <p className="text-base sm:text-lg text-[#334155] font-medium">
            Choose Blue for boys, Pink for girls, or our playful Blue + Pink combo for everyone—free PDF in seconds.
          </p>
          <div className="flex flex-wrap justify-center gap-3.5 pt-2">
            <a href={buildPath(lang, 'gen-name')} onClick={linkGo(buildPath(lang, 'gen-name'))} className="inline-flex items-center gap-2 px-7 py-3.5 text-sm sm:text-base font-bold rounded-2xl btn-toy-primary">
              Create Your Free Worksheet
              <ArrowRight className="w-4 h-4" />
            </a>
            <a href={buildPath(lang, 'packs')} onClick={linkGo(buildPath(lang, 'packs'))} className="px-6 py-3.5 text-sm sm:text-base font-bold rounded-2xl btn-toy-green">
              Explore Learning Packs
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
