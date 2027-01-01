import React, { useState } from 'react';
import { ArrowRight, Download } from 'lucide-react';
import { SHEETS_CATALOG, SheetLevel, SKILL_LABELS } from '../data/sheetsCatalog';
import { ASSETS, getCopy, LEVEL_ENGLISH_LABELS } from '../lib/i18n';
import { exportNameTracingPdf } from '../lib/pdfExporter';
import { buildPath, Lang, RouteKey } from '../lib/routes';
import { WorksheetPreview } from './WorksheetPreview';

interface HomeViewProps {
  lang: Lang;
  childName: string;
  onNameChange: (name: string) => void;
  onNavigate: (path: string) => void;
  onTrackEvent: (type: 'generate' | 'download' | 'email_signup') => void;
}

const GARDEN_COLORS = ['#0F7CB8', '#D9466A', '#1B8755', '#6E48B8', '#D45B22', '#C27D00'];
const GARDEN_BG = ['#E4F5FF', '#FFEBF0', '#E3F8EE', '#F1EBFF', '#FFF0E6', '#FFF6D6'];
const GARDEN_BORDERS = ['#A6DCF9', '#F8C1D1', '#A8E4C7', '#D0BDF9', '#F9C9AD', '#F6D982'];

export const HomeView: React.FC<HomeViewProps> = ({
  lang,
  childName,
  onNameChange,
  onNavigate,
  onTrackEvent,
}) => {
  const c = getCopy(lang);
  const [cursive, setCursive] = useState(false);
  const [email, setEmail] = useState('');
  const [newsAge, setNewsAge] = useState(5);
  const [newsStatus, setNewsStatus] = useState<'idle' | 'ok' | 'err'>('idle');
  const [newsError, setNewsError] = useState<string | null>(null);

  const popularSheets = SHEETS_CATALOG.slice(0, 6);

  const handleQuickDownload = () => {
    onTrackEvent('download');
    exportNameTracingPdf({
      names: [childName || 'Lily'],
      format: 'letter',
      orientation: 'portrait',
      bwMode: false,
      lang: 'en',
      cursive,
      letterHeightMm: 12,
      caseMode: 'title',
      showArrows: true,
      styleMode: 'dotted',
    });
  };

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewsError(null);
    const resp = await fetch('/api/newsletter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, childAge: newsAge, lang: 'en' }),
    });
    if (resp.ok) {
      setNewsStatus('ok');
      setEmail('');
      onTrackEvent('email_signup');
    } else {
      const d = await resp.json().catch(() => ({}));
      setNewsStatus('err');
      setNewsError(d.error || 'Please enter a valid email address.');
    }
  };

  const generators: Array<{ key: RouteKey; title: string; desc: string; accent: string; tint: string; border: string }> = [
    {
      key: 'gen-name',
      title: 'Butterfly Name Tracing',
      desc: 'Print or cursive, accented names, 3-line ruling, flowers, and class lists up to 60 kids.',
      accent: '#0F7CB8',
      tint: '#E4F5FF',
      border: '#A6DCF9',
    },
    {
      key: 'gen-letters',
      title: 'Alphabet & Letters A–Z',
      desc: 'Custom A–Z ranges, uppercase or cursive, cheerful picture words, and green start dots.',
      accent: '#1B8755',
      tint: '#E3F8EE',
      border: '#A8E4C7',
    },
    {
      key: 'gen-numbers',
      title: 'Counting Numbers 0–20',
      desc: 'Guided number tracing paired with colorful petal and star counting dots.',
      accent: '#D45B22',
      tint: '#FFF0E6',
      border: '#F9C9AD',
    },
    {
      key: 'gen-maths',
      title: 'Math by Learning Stage',
      desc: 'Visual counting, number bonds to 10, Grade 1 addition, and multiplication tables with answer keys.',
      accent: '#A86B00',
      tint: '#FFF6D6',
      border: '#F6D982',
    },
    {
      key: 'gen-logic',
      title: 'Mazes & Logic Puzzles',
      desc: 'Butterfly mazes, 4x4/6x6 Sudoku, arrow coding, odd-one-out, symmetry, and memory pairs.',
      accent: '#6E48B8',
      tint: '#F1EBFF',
      border: '#D0BDF9',
    },
    {
      key: 'name-book',
      title: 'Personalized Name Book',
      desc: 'Multi-page printable PDF with cover, per-letter pages, tracing, and blooming certificate.',
      accent: '#D9466A',
      tint: '#FFEBF0',
      border: '#F8C1D1',
    },
  ];

  const linkGo = (path: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div>
      {/* SECTION 1: JOYFUL RAINBOW FLOWERS & BUTTERFLIES HERO */}
      <section className="relative overflow-hidden band-hero border-b-2 border-[#CFE6FA]">
        <div
          className="absolute inset-0 bg-cover bg-bottom opacity-30 pointer-events-none"
          style={{ backgroundImage: `url(${ASSETS.heroGarden})` }}
          aria-hidden="true"
        />
        <div className="relative max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 pb-14 lg:pt-14 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <div className="text-sm font-bold text-[#0F7CB8]">{c.hero.kicker}</div>
              <h1 className="font-display text-[clamp(2.25rem,3.8vw,3.35rem)] font-bold leading-[1.08] tracking-tight text-[#1E293B]">
                {c.hero.title}
              </h1>
              <p className="text-base text-[#334155] leading-relaxed max-w-[60ch]">
                {c.hero.subtitle}
              </p>

              {/* First-3-seconds personal hook input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onTrackEvent('generate');
                  onNavigate(buildPath(lang, 'gen-name'));
                }}
                className="bg-white/95 border-2 border-[#A6DCF9] rounded-2xl p-4 space-y-3 max-w-lg shadow-md"
              >
                <label htmlFor="hero-name" className="block text-xs font-bold text-[#0F7CB8]">
                  {c.hero.label}
                </label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    id="hero-name"
                    type="text"
                    value={childName}
                    onChange={(e) => onNameChange(e.target.value)}
                    placeholder={c.hero.placeholder}
                    maxLength={28}
                    className="flex-1 px-4 py-2.5 text-base border-2 border-[#CFE6FA] rounded-full focus:border-[#0F7CB8] outline-none bg-[#F8FCFF]"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0F7CB8] rounded-full hover:bg-[#0B6396] whitespace-nowrap shrink-0 shadow-sm"
                  >
                    {c.hero.tryBtn}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-[#475569]">{c.hero.privacyNote}</p>
              </form>
            </div>

            <div className="lg:col-span-6 relative flex flex-col">
              <div className="flex-1 rounded-3xl overflow-hidden bg-[#E4F5FF] min-h-[300px] border-4 border-white shadow-lg">
                <img
                  src={ASSETS.kidsColoringFlowers}
                  alt="Mother and child joyfully coloring flower and butterfly worksheets with bright crayons"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              {/* Smiling Butterfly & Daisy Mascot Card */}
              <div className="hidden sm:flex items-center gap-3 bg-white border-2 border-[#F8C1D1] rounded-2xl p-2.5 shadow-lg absolute -bottom-5 left-6 max-w-[285px]">
                <img
                  src={ASSETS.mascotButterfly}
                  alt="Smiling daisy and butterfly mascot for BloomTrace"
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-xl object-cover bg-white shrink-0"
                />
                <div className="text-xs leading-snug pr-1">
                  <div className="font-display font-bold text-[#0F7CB8]">
                    Hello <span className="text-[#D9466A]">{childName || 'Lily'}</span>!
                  </div>
                  <div className="text-[#334155]">
                    Pip the butterfly &amp; Daisy cheer you on!
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Full-width colorful boy-and-girl proof cards */}
          <div className="mt-14 grid grid-cols-2 lg:grid-cols-4 gap-4">
            {c.trustRow.map((item, idx) => (
              <div
                key={item.label}
                className="rounded-2xl p-4 border-2 shadow-sm bg-white/90"
                style={{ borderColor: GARDEN_BORDERS[idx], backgroundColor: GARDEN_BG[idx] }}
              >
                <div className="font-display text-3xl font-bold tabular-nums" style={{ color: GARDEN_COLORS[idx] }}>
                  {item.value}
                </div>
                <div className="text-sm font-medium text-[#334155] mt-0.5">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 2: LIVE INTERACTIVE PREVIEW (SKY BLUE BAND) */}
      <section className="band-sky py-16 lg:py-20 border-b-2 border-[#CFE6FA]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-6">
              <div>
                <h2 className="font-display text-3xl font-bold text-[#1E293B]">
                  Live personalized garden preview
                </h2>
                <p className="text-sm text-[#334155] mt-2 leading-relaxed">
                  Seeing their own name framed by cheerful flowers and butterflies excites both boys and girls in seconds. Dark starter lines fade gently into blank practice space so confidence grows naturally.
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => setCursive((v) => !v)}
                  className="px-4 py-2 text-xs font-semibold rounded-full border-2 border-[#D0BDF9] bg-[#F1EBFF] text-[#6E48B8] hover:bg-white transition-colors"
                >
                  {cursive ? 'Switch to print' : 'Switch to cursive'}
                </button>
                <button
                  type="button"
                  onClick={handleQuickDownload}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1B8755] rounded-full hover:bg-[#146C43] shadow-sm"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download PDF Letter
                </button>
              </div>

              <div className="pt-4 border-t border-[#BFE0F5] space-y-3">
                <div className="text-xs font-bold text-[#0F7CB8]">{c.levelPrompt}</div>
                <div className="flex flex-wrap gap-2">
                  {(['PS', 'MS', 'GS', 'CP', 'CE1'] as SheetLevel[]).map((lvl, idx) => {
                    const href = buildPath(lang, 'level-hub', lvl.toLowerCase());
                    return (
                      <a
                        key={lvl}
                        href={href}
                        onClick={linkGo(href)}
                        className="px-3.5 py-2 text-xs font-semibold rounded-full border-2 transition-colors hover:bg-white"
                        style={{
                          backgroundColor: GARDEN_BG[idx],
                          borderColor: GARDEN_BORDERS[idx],
                          color: GARDEN_COLORS[idx],
                        }}
                      >
                        {LEVEL_ENGLISH_LABELS[lvl]}
                      </a>
                    );
                  })}
                </div>
                <div className="text-xs font-bold text-[#1B8755] pt-2">{c.agePrompt}</div>
                <div className="flex flex-wrap gap-3 text-sm">
                  {[3, 4, 5, 6, 7].map((age, idx) => {
                    const href = buildPath(lang, 'age-hub', `${age}-years`);
                    return (
                      <a
                        key={age}
                        href={href}
                        onClick={linkGo(href)}
                        className="font-bold hover:underline tabular-nums px-2.5 py-1 rounded-lg bg-white/80 border"
                        style={{ color: GARDEN_COLORS[idx], borderColor: GARDEN_BORDERS[idx] }}
                      >
                        Age {age}
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 flex justify-center">
              <div className="w-full max-w-[465px]">
                <WorksheetPreview
                  lang="en"
                  type="name"
                  childName={childName || 'Lily'}
                  title="My Garden Name Sheet"
                  seed={2027}
                  cursive={cursive}
                  letterHeightMm={14}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: COLORFUL RAINBOW GENERATORS SUITE (SUNNY YELLOW & PEACH BAND) */}
      <section className="band-sunny py-16 lg:py-20 border-b-2 border-[#F6D982]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-8">
            <h2 className="font-display text-3xl font-bold text-[#1E293B]">{c.generatorsTitle}</h2>
            <p className="text-base text-[#334155] mt-2">{c.generatorsSubtitle}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {generators.map((g, idx) => {
              const href = buildPath(lang, g.key);
              return (
                <a
                  key={g.key}
                  href={href}
                  onClick={linkGo(href)}
                  className="group rounded-2xl p-6 flex flex-col justify-between border-2 transition-transform hover:-translate-y-0.5 shadow-sm"
                  style={{ backgroundColor: g.tint, borderColor: g.border }}
                >
                  <div>
                    <div
                      className="inline-block text-xs font-mono font-bold tabular-nums px-2.5 py-1 rounded-md mb-3 bg-white border"
                      style={{ color: g.accent, borderColor: g.border }}
                    >
                      0{idx + 1}.
                    </div>
                    <h3 className="font-display text-xl font-bold text-[#1E293B] group-hover:underline">
                      {g.title}
                    </h3>
                    <p className="text-sm text-[#334155] mt-2 leading-relaxed">{g.desc}</p>
                  </div>
                  <div className="mt-5 text-xs font-bold" style={{ color: g.accent }}>
                    Open generator →
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 4: POPULAR FREE SHEETS (FRESH MEADOW GREEN & SKY BAND) */}
      <section className="band-meadow py-16 lg:py-20 border-b-2 border-[#A8E4C7]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl font-bold text-[#1E293B]">{c.popularTitle}</h2>
              <p className="text-sm text-[#334155] mt-2">{c.popularSubtitle}</p>
            </div>
            <a
              href={buildPath(lang, 'library')}
              onClick={linkGo(buildPath(lang, 'library'))}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#1B8755] rounded-full hover:bg-[#146C43] whitespace-nowrap shadow-sm"
            >
              Browse all 120 sheets →
            </a>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {popularSheets.map((s, idx) => {
              const href = buildPath(lang, 'sheet-detail', s.slugEn);
              return (
                <a
                  key={s.id}
                  href={href}
                  onClick={linkGo(href)}
                  className="rounded-2xl p-5 transition-transform hover:-translate-y-0.5 flex flex-col justify-between border-2 bg-white shadow-sm"
                  style={{ borderColor: GARDEN_BORDERS[idx % GARDEN_BORDERS.length] }}
                >
                  <div>
                    <div
                      className="inline-block text-xs font-semibold px-2.5 py-1 rounded-md mb-2"
                      style={{
                        backgroundColor: GARDEN_BG[idx % GARDEN_BG.length],
                        color: GARDEN_COLORS[idx % GARDEN_COLORS.length],
                      }}
                    >
                      {SKILL_LABELS[s.skill].en} · {LEVEL_ENGLISH_LABELS[s.level]}
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#1E293B] leading-snug">
                      {s.titleEn}
                    </h3>
                  </div>
                  <div className="mt-4 text-xs font-bold" style={{ color: GARDEN_COLORS[idx % GARDEN_COLORS.length] }}>
                    Preview &amp; print →
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 5: NAME BOOK & WEEKLY PACK (ROYAL LAVENDER / SKY / PINK BAND) */}
      <section className="band-lavender py-16 lg:py-20 border-b-2 border-[#D0BDF9]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
            <div className="bg-gradient-to-br from-[#FFE4EC] via-[#FFF4E6] to-[#F3ECFF] border-2 border-[#F8C1D1] rounded-3xl p-8 flex flex-col justify-between space-y-6 shadow-md">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#1E293B]">{c.bookPromoTitle}</h2>
                <p className="text-sm text-[#334155] mt-2 leading-relaxed">{c.bookPromoDesc}</p>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <a
                  href={buildPath(lang, 'name-book')}
                  onClick={linkGo(buildPath(lang, 'name-book'))}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#D9466A] rounded-full hover:bg-[#BE3458] shadow-sm"
                >
                  {c.bookPromoCta}
                </a>
                <a
                  href={buildPath(lang, 'packs')}
                  onClick={linkGo(buildPath(lang, 'packs'))}
                  className="text-sm font-bold text-[#6E48B8] hover:underline"
                >
                  Explore printable packs →
                </a>
              </div>
            </div>

            <div className="bg-gradient-to-br from-[#0F7CB8] to-[#1B8755] text-white rounded-3xl p-8 flex flex-col justify-between shadow-md">
              <div>
                <h2 className="font-display text-2xl font-bold">{c.newsletter.title}</h2>
                <p className="text-sm text-white/95 mt-2 leading-relaxed">{c.newsletter.subtitle}</p>
              </div>
              {newsStatus === 'ok' ? (
                <p className="mt-6 p-3.5 rounded-xl bg-white/20 text-sm font-semibold">{c.newsletter.success}</p>
              ) : (
                <form onSubmit={handleNewsletter} className="mt-6 space-y-3">
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={c.newsletter.emailPlaceholder}
                      className="flex-1 px-4 py-2.5 text-sm text-[#1E293B] bg-white rounded-full outline-none"
                    />
                    <select
                      value={newsAge}
                      onChange={(e) => setNewsAge(Number(e.target.value))}
                      aria-label={c.newsletter.ageLabel}
                      className="px-4 py-2.5 text-sm text-[#1E293B] bg-white rounded-full"
                    >
                      {[3, 4, 5, 6, 7, 8].map((a) => (
                        <option key={a} value={a}>Age {a}</option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2.5 text-sm font-bold bg-[#FFC83D] text-[#1E293B] rounded-full hover:bg-[#F4B400] shadow-sm"
                  >
                    {c.newsletter.button}
                  </button>
                  {newsError && <p className="text-xs text-[#FFE4E6]">{newsError}</p>}
                  <p className="text-xs text-white/90">{c.newsletter.consent} {c.newsletter.privacy}</p>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6: PARENT TRUST & SAFETY (SUNNY MINT & SKY BAND) */}
      <section className="band-trust py-16 lg:py-20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 rounded-3xl overflow-hidden bg-white aspect-[4/3] border-4 border-white shadow-lg">
              <img
                src={ASSETS.teacherClassroom}
                alt="Sunlit preschool wooden table with printed sheets and letter blocks"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-7 space-y-5">
              <h2 className="font-display text-3xl font-bold text-[#1E293B]">
                Cheerful for kids, calm and trustworthy for parents
              </h2>
              <div className="space-y-3 text-sm text-[#334155] leading-relaxed">
                <div className="p-4 rounded-2xl bg-[#E4F5FF] border-2 border-[#A6DCF9]">
                  <strong className="text-[#0F7CB8]">Early-learning accuracy:</strong>{' '}
                  Age-appropriate letter heights, clean stroke directions, and balanced logic challenges keep boys and girls confident and smiling.
                </div>
                <div className="p-4 rounded-2xl bg-[#E3F8EE] border-2 border-[#A8E4C7]">
                  <strong className="text-[#1B8755]">Privacy by design:</strong>{' '}
                  Zero ads, zero behavioral tracking, and no child accounts. Names typed into free generators stay locally inside your browser.
                </div>
                <div className="p-4 rounded-2xl bg-[#F1EBFF] border-2 border-[#D0BDF9]">
                  <strong className="text-[#6E48B8]">Zero pressure or diagnosis claims:</strong>{' '}
                  Every child blossoms at their own pace. Always talk with your child’s teacher or pediatrician if you have any learning questions.
                </div>
              </div>
              <div className="pt-2">
                <a href={buildPath(lang, 'guides')} onClick={linkGo(buildPath(lang, 'guides'))} className="inline-flex items-center px-5 py-2.5 text-sm font-semibold text-white bg-[#6E48B8] rounded-full hover:bg-[#5A389D] shadow-sm">
                  Read our 6 parent guides →
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
