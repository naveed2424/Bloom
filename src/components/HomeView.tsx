import React, { useState } from 'react';
import { ArrowRight, Check, Download, Sparkles } from 'lucide-react';
import { LEARNING_AGE_STAGES, PARENT_GUIDES, PRINTABLE_PACKS } from '../data/guidesAndPacks';
import { ASSETS, getCopy } from '../lib/i18n';
import { exportNameTracingPdf } from '../lib/pdfExporter';
import { buildPath, Lang, RouteKey } from '../lib/routes';
import { SITE_CONFIG } from '../lib/siteConfig';
import { WORKSHEET_THEMES } from '../lib/worksheetEngines';
import { WorksheetPreview } from './WorksheetPreview';

interface HomeViewProps {
  lang: Lang;
  childName: string;
  onNameChange: (name: string) => void;
  onNavigate: (path: string) => void;
  onTrackEvent: (type: 'generate' | 'download' | 'email_signup') => void;
}

const TOOL_CARDS: Array<{ key: RouteKey; title: string; desc: string; accent: string; tint: string }> = [
  { key: 'gen-name', title: 'Name Tracing Generator', desc: 'Dotted, dashed, grey, solid, or blank lines with themes and class list batching.', accent: '#6B5BD2', tint: '#F3F1FC' },
  { key: 'gen-full-name', title: 'First & Last Name', desc: 'Separate first and last name spacing on clear three-line handwriting guides.', accent: '#2F7DA5', tint: '#EDF5FA' },
  { key: 'gen-letters', title: 'Alphabet Tracing A–Z', desc: 'Uppercase, lowercase, paired cases, or cursive rows with picture words.', accent: '#2C7F65', tint: '#ECF6F2' },
  { key: 'gen-numbers', title: 'Number Tracing 0–100', desc: 'Count visual dots and trace clear numerals from 0–10, 0–20, up to 100.', accent: '#C26846', tint: '#FCF2ED' },
  { key: 'gen-shapes', title: 'Shape Tracing', desc: 'Circle, square, triangle, rectangle, star, heart, and oval outlines.', accent: '#B85374', tint: '#FBF0F4' },
  { key: 'gen-colours', title: 'Colour Learning', desc: 'Colour recognition, word matching, and calm simple colouring sheets.', accent: '#A87A18', tint: '#FBF6E8' },
  { key: 'gen-words', title: 'Word Tracing', desc: 'Type sight words, family words, or vocabulary presets with custom repetitions.', accent: '#2F7DA5', tint: '#EDF5FA' },
  { key: 'gen-handwriting', title: 'Handwriting Practice', desc: 'Custom sentence copywriting sheets with guided and independent blank lines.', accent: '#6B5BD2', tint: '#F3F1FC' },
  { key: 'gen-maths', title: 'Visual Math Sheets', desc: 'Counting, comparing, number bonds, addition, subtraction, and tables.', accent: '#2C7F65', tint: '#ECF6F2' },
  { key: 'gen-logic', title: 'Mazes & Logic Puzzles', desc: 'Fresh printable mazes, 4×4/6×6 Sudoku, coding, symmetry, and patterns.', accent: '#C26846', tint: '#FCF2ED' },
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
  onNameChange,
  onNavigate,
  onTrackEvent,
}) => {
  const c = getCopy(lang);
  const [heroTheme, setHeroTheme] = useState('flowers');
  const [newsEmail, setNewsEmail] = useState('');
  const [newsAge, setNewsAge] = useState(4);
  const [newsState, setNewsState] = useState<'idle' | 'ok' | 'unconfigured' | 'err'>('idle');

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
      theme: heroTheme,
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

  return (
    <div className="bg-[#FCFAF6]">
      {/* 1. HERO SECTION */}
      <section className="border-b border-[#E6E0D6] bg-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-sm font-semibold text-[#6B5BD2]">{c.hero.kicker}</p>
              <h1 className="font-display text-[clamp(2.25rem,4vw,3.4rem)] font-bold leading-[1.08] text-[#1F2937]">
                {c.hero.title}
              </h1>
              <p className="text-base sm:text-lg text-[#526071] leading-relaxed max-w-[58ch]">
                {c.hero.subtitle}
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href={buildPath(lang, 'gen-name')}
                  onClick={linkGo(buildPath(lang, 'gen-name'))}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#6B5BD2] rounded-xl hover:bg-[#5848BC] transition-colors shadow-xs"
                >
                  {c.hero.tryBtn}
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href={buildPath(lang, 'library')}
                  onClick={linkGo(buildPath(lang, 'library'))}
                  className="inline-flex items-center px-6 py-3 text-sm font-semibold text-[#1F2937] bg-[#F6F2EA] border border-[#E6E0D6] rounded-xl hover:bg-[#EDE7DC] transition-colors"
                >
                  {c.hero.secondaryBtn}
                </a>
              </div>

              <div className="pt-2 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#526071]">
                {['No account required', 'Instant PDF downloads', 'Print at home', 'Designed for early learners'].map((txt) => (
                  <span key={txt} className="inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#2C7F65]" />
                    {txt}
                  </span>
                ))}
              </div>
            </div>

            {/* Live personalised printable preview */}
            <div className="lg:col-span-6 flex justify-center">
              <div className="w-full max-w-[440px]">
                <WorksheetPreview
                  lang="en"
                  type="name"
                  childName={childName || 'Olivia'}
                  title="Name Tracing Practice"
                  seed={2027}
                  themeId={heroTheme}
                  letterHeightMm={14}
                  styleMode="dotted"
                  repetitions={2}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. INTERACTIVE QUICK GENERATOR BAR */}
      <section className="py-12 border-b border-[#E6E0D6] bg-[#F3F1FC]/55">
        <div className="max-w-[1000px] mx-auto px-4 sm:px-6">
          <div className="soft-card rounded-2xl p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#1F2937]">
                <Sparkles className="w-4 h-4 text-[#6B5BD2]" />
                Try it right now — watch the preview above update live
              </div>
              <span className="text-xs text-[#526071]">Browser-local privacy</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <input
                type="text"
                value={childName}
                onChange={(e) => onNameChange(e.target.value)}
                placeholder="Type a child’s name (e.g. Olivia, Noah)"
                maxLength={28}
                aria-label="Child’s name for instant worksheet preview"
                className="md:col-span-5 px-4 py-2.5 text-sm border border-[#D5CDC0] rounded-xl bg-[#FCFAF6] focus:border-[#6B5BD2] outline-none"
              />
              <select
                value={heroTheme}
                onChange={(e) => setHeroTheme(e.target.value)}
                aria-label="Choose worksheet theme"
                className="md:col-span-3 px-3 py-2.5 text-sm border border-[#D5CDC0] rounded-xl bg-[#FCFAF6]"
              >
                {WORKSHEET_THEMES.slice(0, 8).map((t) => (
                  <option key={t.id} value={t.id}>{t.label} theme</option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleQuickPdf}
                className="md:col-span-2 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-[#2C7F65] rounded-xl hover:bg-[#236952]"
              >
                <Download className="w-4 h-4" />
                PDF
              </button>
              <a
                href={buildPath(lang, 'gen-name')}
                onClick={linkGo(buildPath(lang, 'gen-name'))}
                className="md:col-span-2 inline-flex items-center justify-center px-3 py-2.5 text-sm font-semibold text-[#6B5BD2] bg-[#F3F1FC] border border-[#DCD6F7] rounded-xl hover:bg-white"
              >
                Customise
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 3. HOW bloomkids.org WORKS */}
      <section className="py-16 lg:py-20 border-b border-[#E6E0D6]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#2C7F65] mb-2">Simple Process</p>
            <h2 className="font-display text-3xl font-bold text-[#1F2937]">How bloomkids.org works</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { step: '01', title: 'Choose a learning tool', desc: 'Pick name tracing, alphabet, numbers, shapes, colours, words, sentences, math, or puzzles.', tint: '#F3F1FC', accent: '#6B5BD2' },
              { step: '02', title: 'Personalise your sheet', desc: 'Add a child’s name, custom words, tracing style, difficulty level, and gentle theme.', tint: '#EDF5FA', accent: '#2F7DA5' },
              { step: '03', title: 'Download & print', desc: 'Export a crisp US Letter or A4 PDF in colour or ink-saving black and white.', tint: '#ECF6F2', accent: '#2C7F65' },
            ].map((item) => (
              <div key={item.step} className="soft-card rounded-2xl p-6 space-y-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-mono font-semibold" style={{ backgroundColor: item.tint, color: item.accent }}>
                  {item.step}
                </div>
                <h3 className="font-display text-xl font-bold text-[#1F2937]">{item.title}</h3>
                <p className="text-sm text-[#526071] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. POPULAR FREE LEARNING TOOLS */}
      <section className="py-16 lg:py-20 border-b border-[#E6E0D6] bg-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#6B5BD2] mb-2">Free Toolbox</p>
              <h2 className="font-display text-3xl font-bold text-[#1F2937]">{c.generatorsTitle}</h2>
              <p className="text-sm sm:text-base text-[#526071] mt-2">{c.generatorsSubtitle}</p>
            </div>
            <a href={buildPath(lang, 'themes')} onClick={linkGo(buildPath(lang, 'themes'))} className="text-sm font-semibold text-[#6B5BD2] hover:underline">
              Explore 12 themes →
            </a>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {TOOL_CARDS.map((t) => (
              <a
                key={t.key}
                href={buildPath(lang, t.key)}
                onClick={linkGo(buildPath(lang, t.key))}
                className="group soft-card soft-card-hover rounded-2xl p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="w-8 h-1.5 rounded-full" style={{ backgroundColor: t.accent }} />
                  <h3 className="font-display text-base font-bold text-[#1F2937] group-hover:text-[#6B5BD2] transition-colors">
                    {t.title}
                  </h3>
                  <p className="text-xs text-[#526071] leading-relaxed">{t.desc}</p>
                </div>
                <span className="text-xs font-semibold" style={{ color: t.accent }}>Open tool →</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 5. LEARNING BY AGE (2-3, 3-4, 4-5, 5-6, 6-8) */}
      <section className="py-16 lg:py-20 border-b border-[#E6E0D6] bg-[#FCFAF6]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#2F7DA5] mb-2">Learning Centre</p>
              <h2 className="font-display text-3xl font-bold text-[#1F2937]">Explore learning by age</h2>
              <p className="text-sm text-[#526071] mt-2">
                General guidance only—every child builds skills on their own comfortable timeline.
              </p>
            </div>
            <a href={buildPath(lang, 'learning-centre')} onClick={linkGo(buildPath(lang, 'learning-centre'))} className="text-sm font-semibold text-[#2F7DA5] hover:underline">
              Visit Learning Centre →
            </a>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {LEARNING_AGE_STAGES.map((stage) => (
              <a
                key={stage.slug}
                href={buildPath(lang, 'age-hub', stage.slug)}
                onClick={linkGo(buildPath(lang, 'age-hub', stage.slug))}
                className="rounded-2xl p-5 border transition-transform hover:-translate-y-0.5 flex flex-col justify-between space-y-4"
                style={{ backgroundColor: stage.tint, borderColor: stage.border }}
              >
                <div>
                  <div className="text-xs font-semibold mb-1.5" style={{ color: stage.accent }}>{stage.shortLabel}</div>
                  <h3 className="font-display text-lg font-bold text-[#1F2937]">{stage.label.split('·')[1]?.trim()}</h3>
                  <p className="text-xs text-[#374151] mt-2 leading-relaxed">{stage.subtitle}</p>
                </div>
                <span className="text-xs font-semibold" style={{ color: stage.accent }}>Browse resources →</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 6. EXPLORE BY CATEGORY & THEME */}
      <section className="py-16 lg:py-20 border-b border-[#E6E0D6] bg-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-[#E6E0D6] aspect-[4/3] bg-[#F6F2EA]">
            <img
              src={ASSETS.kidsColoringFlowers}
              alt="Parent and child practising early writing with calm printable worksheets"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-7 space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#B85374] mb-2">120 Free Printables</p>
              <h2 className="font-display text-3xl font-bold text-[#1F2937]">Explore worksheets by category &amp; theme</h2>
              <p className="text-sm sm:text-base text-[#526071] mt-2 leading-relaxed">
                Find calm, thoughtfully structured activities across early writing, reading, counting, logic, pre-writing, and colouring—available in 12 friendly themes from animals and dinosaurs to space and ocean.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {['Animals', 'Dinosaurs', 'Space', 'Ocean', 'Flowers', 'Vehicles', 'Farm', 'Nature', 'Seasonal', 'Christmas', 'Halloween'].map((t) => (
                <a
                  key={t}
                  href={buildPath(lang, 'themes')}
                  onClick={linkGo(buildPath(lang, 'themes'))}
                  className="px-3.5 py-1.5 text-xs font-medium rounded-lg border border-[#E6E0D6] bg-[#FCFAF6] text-[#374151] hover:border-[#6B5BD2] hover:text-[#6B5BD2] transition-colors"
                >
                  {t}
                </a>
              ))}
            </div>
            <div className="flex flex-wrap gap-4 pt-1">
              <a href={buildPath(lang, 'library')} onClick={linkGo(buildPath(lang, 'library'))} className="px-5 py-2.5 text-sm font-semibold text-white bg-[#2C7F65] rounded-xl hover:bg-[#236952]">
                Browse all 120 worksheets
              </a>
              <a href={buildPath(lang, 'name-book')} onClick={linkGo(buildPath(lang, 'name-book'))} className="px-5 py-2.5 text-sm font-semibold text-[#1F2937] bg-[#F6F2EA] border border-[#E6E0D6] rounded-xl hover:bg-[#EDE7DC]">
                Build a Name Book
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 7. FEATURED PRINTABLE COLLECTIONS (8 BUNDLES) */}
      <section className="py-16 lg:py-20 border-b border-[#E6E0D6] bg-[#FCFAF6]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#6B5BD2] mb-2">Printable Collections</p>
              <h2 className="font-display text-3xl font-bold text-[#1F2937]">Curated learning packs &amp; workbooks</h2>
              <p className="text-sm text-[#526071] mt-2">
                Optional ready-to-print digital PDF bundles designed to complement our free tools.
              </p>
            </div>
            <a href={buildPath(lang, 'packs')} onClick={linkGo(buildPath(lang, 'packs'))} className="text-sm font-semibold text-[#6B5BD2] hover:underline">
              View all 8 collections →
            </a>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PRINTABLE_PACKS.slice(0, 4).map((p) => (
              <a
                key={p.id}
                href={buildPath(lang, 'pack-detail', p.slugEn)}
                onClick={linkGo(buildPath(lang, 'pack-detail', p.slugEn))}
                className="soft-card soft-card-hover rounded-2xl overflow-hidden flex flex-col justify-between"
              >
                <div className="p-5 space-y-3" style={{ backgroundColor: p.tint }}>
                  <div className="text-[11px] font-semibold" style={{ color: p.accent }}>{p.ageRange}</div>
                  <h3 className="font-display text-lg font-bold text-[#1F2937] leading-snug">{p.titleEn}</h3>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <p className="text-xs text-[#526071] leading-relaxed">{p.shortDescEn}</p>
                  <div className="flex items-center justify-between pt-2 border-t border-[#ECE6DC]">
                    <span className="font-display text-lg font-bold tabular-nums text-[#1F2937]">${p.priceUsd.toFixed(2)}</span>
                    <span className="text-xs font-semibold" style={{ color: p.accent }}>Details →</span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 8. BENEFITS FOR PARENTS & TEACHERS */}
      <section className="py-16 lg:py-20 border-b border-[#E6E0D6] bg-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <h2 className="font-display text-3xl font-bold text-[#1F2937]">
              Thoughtful for children, effortless for parents &amp; teachers
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { title: 'Browser-local privacy', desc: 'Names typed into free generators never leave your device.' },
                { title: 'US Letter & A4 ready', desc: 'Prints cleanly on North American, UK, Australian, and global printers.' },
                { title: 'Ink-saving B/W mode', desc: 'Switch any worksheet to crisp outlines to save printer ink.' },
                { title: 'Class list batching', desc: 'Teachers can generate up to 60 student pages inside one PDF.' },
              ].map((b) => (
                <div key={b.title} className="p-5 rounded-2xl bg-[#FCFAF6] border border-[#E6E0D6] space-y-1.5">
                  <h3 className="font-display font-bold text-[#1F2937]">{b.title}</h3>
                  <p className="text-sm text-[#526071] leading-relaxed">{b.desc}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-[#E6E0D6] aspect-[4/3] bg-[#F6F2EA]">
            <img
              src={ASSETS.teacherClassroom}
              alt="Clean wooden classroom desk with printable learning sheets"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* 9. EDUCATIONAL BLOG PREVIEW */}
      <section className="py-16 lg:py-20 border-b border-[#E6E0D6] bg-[#FCFAF6]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#2C7F65] mb-2">Early Learning Blog</p>
              <h2 className="font-display text-3xl font-bold text-[#1F2937]">Practical guides for home &amp; preschool</h2>
            </div>
            <a href={buildPath(lang, 'guides')} onClick={linkGo(buildPath(lang, 'guides'))} className="text-sm font-semibold text-[#2C7F65] hover:underline">
              Read all 10 articles →
            </a>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PARENT_GUIDES.slice(0, 3).map((g) => (
              <a
                key={g.id}
                href={buildPath(lang, 'guide-detail', g.slugEn)}
                onClick={linkGo(buildPath(lang, 'guide-detail', g.slugEn))}
                className="soft-card soft-card-hover rounded-2xl overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/10] bg-[#F6F2EA] overflow-hidden">
                  <img src={g.image} alt={g.titleEn} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="text-xs font-medium text-[#6B5BD2] mb-1">{g.category} · {g.readTimeMin} min read</div>
                    <h3 className="font-display text-lg font-bold text-[#1F2937] leading-snug">{g.titleEn}</h3>
                    <p className="text-xs text-[#526071] mt-2 leading-relaxed">{g.excerptEn}</p>
                  </div>
                  <span className="text-xs font-semibold text-[#2F7DA5]">Read article →</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 10. FAQ + HONEST NEWSLETTER */}
      <section className="py-16 lg:py-20 border-b border-[#E6E0D6] bg-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-5">
            <h2 className="font-display text-3xl font-bold text-[#1F2937]">Frequently asked questions</h2>
            <div className="divide-y divide-[#E6E0D6]">
              {HOME_FAQS.map((f) => (
                <div key={f.q} className="py-4 space-y-1.5">
                  <h3 className="font-semibold text-[#1F2937]">{f.q}</h3>
                  <p className="text-sm text-[#526071] leading-relaxed">{f.a}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl p-7 border border-[#DCD6F7] bg-[#F3F1FC] space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#1F2937]">{c.newsletter.title}</h2>
              <p className="text-sm text-[#374151] leading-relaxed">{c.newsletter.subtitle}</p>
              {newsState === 'ok' ? (
                <p className="p-3 rounded-xl bg-[#ECF6F2] border border-[#C9E6DC] text-sm text-[#1F2937]">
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
                    className="w-full px-4 py-2.5 text-sm border border-[#D5CDC0] rounded-xl bg-white"
                  />
                  <div className="flex gap-2">
                    <select
                      value={newsAge}
                      onChange={(e) => setNewsAge(Number(e.target.value))}
                      aria-label={c.newsletter.ageLabel}
                      className="px-3 py-2.5 text-sm border border-[#D5CDC0] rounded-xl bg-white"
                    >
                      {[2, 3, 4, 5, 6, 7, 8].map((a) => <option key={a} value={a}>Age {a}</option>)}
                    </select>
                    <button type="submit" className="flex-1 px-5 py-2.5 text-sm font-semibold text-white bg-[#6B5BD2] rounded-xl hover:bg-[#5848BC]">
                      {c.newsletter.button}
                    </button>
                  </div>
                  {newsState === 'unconfigured' && (
                    <p className="text-xs text-[#7C4A19] bg-[#FBF6E8] border border-[#EBDEC0] p-2.5 rounded-lg">
                      Email sign-up is not connected to a live mailing provider on this static build yet. Set <code>VITE_NEWSLETTER_ENDPOINT</code> when ready.
                    </p>
                  )}
                  {newsState === 'err' && <p className="text-xs text-[#B91C1C]">Please enter a valid email address.</p>}
                  <p className="text-[11px] text-[#526071]">{c.newsletter.consent}</p>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 11. FINAL CALL TO ACTION */}
      <section className="py-16 bg-[#EDF5FA]">
        <div className="max-w-[780px] mx-auto px-4 text-center space-y-5">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1F2937]">
            Ready to print something personal?
          </h2>
          <p className="text-base text-[#374151]">
            Start with a child’s name and create a calm, crisp printable worksheet in seconds—no account required.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <a href={buildPath(lang, 'gen-name')} onClick={linkGo(buildPath(lang, 'gen-name'))} className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#6B5BD2] rounded-xl hover:bg-[#5848BC]">
              Create Your Free Worksheet
              <ArrowRight className="w-4 h-4" />
            </a>
            <a href={buildPath(lang, 'packs')} onClick={linkGo(buildPath(lang, 'packs'))} className="px-6 py-3 text-sm font-semibold text-[#1F2937] bg-white border border-[#CDE2EE] rounded-xl hover:bg-[#FCFAF6]">
              Explore Learning Packs
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
