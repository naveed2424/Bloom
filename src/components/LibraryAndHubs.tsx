import React, { useMemo, useState } from 'react';
import { ArrowLeft, Download, ImageDown, Search } from 'lucide-react';
import { GuideItem, PARENT_GUIDES } from '../data/guidesAndPacks';
import {
  LEVEL_META,
  SEASON_LABELS,
  SheetAge,
  SheetItem,
  SheetLevel,
  SheetSeason,
  SheetSkill,
  SHEETS_CATALOG,
  SKILL_LABELS,
} from '../data/sheetsCatalog';
import { getCopy, LEVEL_ENGLISH_LABELS } from '../lib/i18n';
import {
  downloadPinterestPin,
  exportLettersOrNumbersPdf,
  exportLogicPdf,
  exportMathsPdf,
  exportNameTracingPdf,
} from '../lib/pdfExporter';
import { buildPath, Lang } from '../lib/routes';
import { WorksheetPreview } from './WorksheetPreview';

interface LibraryViewProps {
  lang: Lang;
  query: URLSearchParams;
  fixedAge?: SheetAge;
  fixedLevel?: SheetLevel;
  onNavigate: (path: string) => void;
}

export const LibraryView: React.FC<LibraryViewProps> = ({ lang, query, fixedAge, fixedLevel, onNavigate }) => {
  const c = getCopy(lang);
  const [search, setSearch] = useState(query.get('q') || '');
  const [age, setAge] = useState<string>(fixedAge ? String(fixedAge) : query.get('age') || 'all');
  const [level, setLevel] = useState<string>(fixedLevel || query.get('level') || 'all');
  const [skill, setSkill] = useState<string>(query.get('skill') || 'all');
  const [season, setSeason] = useState<string>(query.get('season') || 'all');
  const [visibleCount, setVisibleCount] = useState(24);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SHEETS_CATALOG.filter((s) => {
      if (age !== 'all' && String(s.age) !== age) return false;
      if (level !== 'all' && s.level !== level) return false;
      if (skill !== 'all' && s.skill !== skill) return false;
      if (season !== 'all' && s.season !== season) return false;
      if (q) {
        const hay = `${s.titleEn} ${LEVEL_ENGLISH_LABELS[s.level]} ${SKILL_LABELS[s.skill].en} ${SEASON_LABELS[s.season].en}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [search, age, level, skill, season]);

  const heading = fixedLevel
    ? `${LEVEL_META[fixedLevel].en} Worksheets`
    : fixedAge
    ? `Free Printable Worksheets for Age ${fixedAge}`
    : '120 Free Printable Worksheets';

  const subtitle = fixedLevel
    ? LEVEL_META[fixedLevel].descEn
    : 'Explore our colorful free library organized by age (3–7), learning stage, skill, and seasonal theme. Ink-saving black & white ready.';

  const cardPalette = [
    { bg: '#E4F5FF', border: '#A6DCF9', accent: '#0F7CB8' },
    { bg: '#FFEBF0', border: '#F8C1D1', accent: '#D9466A' },
    { bg: '#E3F8EE', border: '#A8E4C7', accent: '#1B8755' },
    { bg: '#F1EBFF', border: '#D0BDF9', accent: '#6E48B8' },
    { bg: '#FFF0E6', border: '#F9C9AD', accent: '#D45B22' },
    { bg: '#FFF6D6', border: '#F6D982', accent: '#A86B00' },
  ];

  return (
    <div className="band-meadow min-h-[calc(100vh-4rem)] py-10">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="mb-8 max-w-3xl">
          <div className="text-xs font-bold text-[#0F7CB8] mb-1.5 tabular-nums">
            {filtered.length} / {SHEETS_CATALOG.length} worksheets · Free · US Letter &amp; A4
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1E293B]">{heading}</h1>
          <p className="text-base text-[#334155] mt-2 leading-relaxed">{subtitle}</p>
        </div>

        <div className="bg-white border-2 border-[#A8E4C7] rounded-2xl p-4 mb-8 space-y-3 shadow-md">
          <div className="relative">
            <Search className="w-4 h-4 text-[#0F7CB8] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={c.common.searchPlaceholder}
              className="w-full pl-11 pr-4 py-2.5 text-sm border-2 border-[#CFE6FA] rounded-full outline-none focus:border-[#0F7CB8] bg-[#F8FCFF]"
            />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2.5">
            <select value={age} onChange={(e) => setAge(e.target.value)} className="px-3 py-2 text-sm border-2 border-[#CFE6FA] rounded-xl bg-[#F8FCFF]">
              <option value="all">Age: All</option>
              {[3, 4, 5, 6, 7].map((a) => (
                <option key={a} value={String(a)}>Age {a}</option>
              ))}
            </select>
            <select value={level} onChange={(e) => setLevel(e.target.value)} className="px-3 py-2 text-sm border-2 border-[#A8E4C7] rounded-xl bg-[#F4FDF8]">
              <option value="all">Stage: All</option>
              {(['PS', 'MS', 'GS', 'CP', 'CE1'] as SheetLevel[]).map((l) => (
                <option key={l} value={l}>{LEVEL_ENGLISH_LABELS[l]}</option>
              ))}
            </select>
            <select value={skill} onChange={(e) => setSkill(e.target.value)} className="px-3 py-2 text-sm border-2 border-[#D0BDF9] rounded-xl bg-[#F8F5FF]">
              <option value="all">Skill: All</option>
              {(Object.keys(SKILL_LABELS) as SheetSkill[]).map((sk) => (
                <option key={sk} value={sk}>{SKILL_LABELS[sk].en}</option>
              ))}
            </select>
            <select value={season} onChange={(e) => setSeason(e.target.value)} className="px-3 py-2 text-sm border-2 border-[#F8C1D1] rounded-xl bg-[#FFF6F9]">
              <option value="all">Theme: All</option>
              {(Object.keys(SEASON_LABELS) as SheetSeason[]).map((se) => (
                <option key={se} value={se}>{SEASON_LABELS[se].en}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setAge('all');
                setLevel('all');
                setSkill('all');
                setSeason('all');
              }}
              className="px-3 py-2 text-sm font-semibold text-[#0F7CB8] border-2 border-[#A6DCF9] rounded-xl bg-[#E4F5FF] hover:bg-white"
            >
              {c.common.resetFilters}
            </button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white border-2 border-[#CFE6FA] rounded-2xl p-10 text-center text-sm text-[#475569]">
            {c.common.noResults}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.slice(0, visibleCount).map((sheet, idx) => {
                const href = buildPath(lang, 'sheet-detail', sheet.slugEn);
                const skillMeta = SKILL_LABELS[sheet.skill];
                const tone = cardPalette[idx % cardPalette.length];
                return (
                  <a
                    key={sheet.id}
                    href={href}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(href);
                    }}
                    className="group rounded-2xl p-5 flex flex-col justify-between border-2 transition-transform hover:-translate-y-0.5 shadow-sm"
                    style={{ backgroundColor: tone.bg, borderColor: tone.border }}
                  >
                    <div>
                      <div className="inline-block text-xs px-2.5 py-1 rounded-md mb-2 bg-white font-semibold" style={{ color: tone.accent }}>
                        {skillMeta.en} · {LEVEL_ENGLISH_LABELS[sheet.level]}
                      </div>
                      <h2 className="font-display text-lg font-bold text-[#1E293B] group-hover:underline leading-snug">
                        {sheet.titleEn}
                      </h2>
                      <p className="text-sm text-[#334155] mt-2 line-clamp-2">{sheet.learningGoalEn}</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-white/80 flex items-center justify-between text-xs text-[#334155]">
                      <span className="font-medium">{SEASON_LABELS[sheet.season].en}</span>
                      <span className="font-bold" style={{ color: tone.accent }}>Open →</span>
                    </div>
                  </a>
                );
              })}
            </div>
            {visibleCount < filtered.length && (
              <div className="mt-10 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((n) => n + 24)}
                  className="px-6 py-3 text-sm font-semibold text-white bg-[#0F7CB8] rounded-full hover:bg-[#0B6396] shadow-sm"
                >
                  Load more ({filtered.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

interface SheetDetailProps {
  lang: Lang;
  sheet: SheetItem;
  childName: string;
  onNameChange: (v: string) => void;
  onNavigate: (path: string) => void;
  onTrackDownload: (sheetId: string) => void;
}

export const SheetDetailView: React.FC<SheetDetailProps> = ({
  lang,
  sheet,
  childName,
  onNameChange,
  onNavigate,
  onTrackDownload,
}) => {
  const c = getCopy(lang);
  const [bwMode, setBwMode] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  const related = useMemo(
    () => SHEETS_CATALOG.filter((s) => s.id !== sheet.id && (s.skill === sheet.skill || s.level === sheet.level)).slice(0, 3),
    [sheet]
  );

  const title = sheet.titleEn;

  const handleDownload = (paper: 'a4' | 'letter') => {
    onTrackDownload(sheet.id);
    if (sheet.generatorType === 'name') {
      exportNameTracingPdf({
        names: [childName || sheet.config.sampleName || 'Lily'],
        format: paper,
        orientation: 'portrait',
        bwMode,
        lang: 'en',
        cursive: Boolean(sheet.config.cursive),
        letterHeightMm: sheet.age <= 3 ? 16 : sheet.age === 4 ? 14 : sheet.age === 5 ? 11 : 8,
        caseMode: 'title',
        showArrows: true,
        styleMode: 'dotted',
      });
    } else if (sheet.generatorType === 'letters' || sheet.generatorType === 'numbers') {
      exportLettersOrNumbersPdf({
        kind: sheet.generatorType,
        startLetter: sheet.config.startLetter || 'A',
        numberMax: sheet.config.numberMax || 10,
        cursive: Boolean(sheet.config.cursive),
        childName: childName || 'Lily',
        format: paper,
        bwMode,
        lang: 'en',
      });
    } else if (sheet.generatorType === 'maths') {
      exportMathsPdf({
        mode: sheet.config.mathMode || 'add10',
        tableOf: sheet.config.tableOf || 2,
        seed: sheet.seed,
        childName: childName || 'Lily',
        includeKey: true,
        format: paper,
        bwMode,
        lang: 'en',
      });
    } else {
      exportLogicPdf({
        type: sheet.generatorType === 'sudoku' ? 'sudoku' : sheet.generatorType === 'coding' ? 'coding' : 'maze',
        gridSize: sheet.config.gridSize || 6,
        seed: sheet.seed,
        childName: childName || 'Lily',
        includeKey: true,
        format: paper,
        bwMode,
        lang: 'en',
      });
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8">
      <a
        href={buildPath(lang, 'library')}
        onClick={(e) => {
          e.preventDefault();
          onNavigate(buildPath(lang, 'library'));
        }}
        className="no-print inline-flex items-center gap-1.5 text-sm text-[#526071] hover:text-[#D9466A] mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        {c.common.backToLibrary}
      </a>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-6">
          <WorksheetPreview
            lang="en"
            type={sheet.generatorType}
            childName={childName || sheet.config.sampleName || 'Lily'}
            title={title}
            seed={sheet.seed}
            bwMode={bwMode}
            showSolution={showSolution}
            cursive={sheet.config.cursive}
            startLetter={sheet.config.startLetter}
            numberMax={sheet.config.numberMax}
            mathMode={sheet.config.mathMode}
            tableOf={sheet.config.tableOf}
            gridSize={sheet.config.gridSize}
            strokePattern={sheet.config.strokePattern}
          />
        </div>

        <div className="no-print lg:col-span-6 space-y-6">
          <div>
            <div className="text-xs text-[#526071] mb-2">
              <span className="font-semibold" style={{ color: SKILL_LABELS[sheet.skill].color }}>
                {SKILL_LABELS[sheet.skill].en}
              </span>
              <span aria-hidden="true"> · </span>
              <span>{LEVEL_ENGLISH_LABELS[sheet.level]}</span>
              <span aria-hidden="true"> · </span>
              <span>{SEASON_LABELS[sheet.season].en}</span>
            </div>
            <h1 className="font-display text-3xl font-bold text-[#1E293B] leading-tight">{title}</h1>
          </div>

          <div className="bg-white border border-[#F0E6D8] rounded-2xl p-5 space-y-3 shadow-sm">
            <label className="block text-sm font-semibold text-[#1E293B]" htmlFor="sheet-name-opt">
              {c.common.personalize}
            </label>
            <input
              id="sheet-name-opt"
              type="text"
              value={childName}
              onChange={(e) => onNameChange(e.target.value)}
              placeholder={sheet.config.sampleName || 'Lily'}
              className="w-full px-4 py-2 text-sm border border-[#E6D5BE] rounded-full bg-[#FFFDF7]"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleDownload('letter')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1F8A5B] rounded-full hover:bg-[#176E48]"
              >
                <Download className="w-4 h-4" />
                PDF US Letter
              </button>
              <button
                type="button"
                onClick={() => handleDownload('a4')}
                className="px-4 py-2.5 text-sm font-semibold border border-[#E6D5BE] rounded-full hover:bg-[#FFF8EE]"
              >
                PDF A4
              </button>
              <button
                type="button"
                onClick={() => setBwMode((v) => !v)}
                className="px-3.5 py-2.5 text-xs font-semibold border border-[#E6D5BE] rounded-full hover:bg-[#FFF8EE]"
              >
                {bwMode ? c.common.colorMode : c.common.bwMode}
              </button>
            </div>
            <div className="flex flex-wrap gap-4 pt-1 text-xs">
              <button type="button" onClick={() => setShowSolution((v) => !v)} className="text-[#D9466A] font-medium hover:underline">
                {showSolution ? c.common.hideSolution : c.common.showSolution}
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadPinterestPin({
                    title,
                    subtitle: `${LEVEL_ENGLISH_LABELS[sheet.level]} · BloomTrace`,
                    badgeText: SKILL_LABELS[sheet.skill].en,
                    accentHex: '#D9466A',
                  })
                }
                className="inline-flex items-center gap-1 text-[#526071] hover:text-[#1E293B]"
              >
                <ImageDown className="w-3.5 h-3.5" />
                {c.common.downloadPin}
              </button>
            </div>
          </div>

          <div className="space-y-4 text-sm text-[#1E293B] leading-relaxed">
            <div>
              <h2 className="font-display font-bold text-lg mb-1">{c.common.learningGoal}</h2>
              <p className="text-[#526071]">{sheet.learningGoalEn}</p>
            </div>
            <div>
              <h2 className="font-display font-bold text-lg mb-1">{c.common.howToUse}</h2>
              <p className="text-[#526071]">{sheet.howToUseEn}</p>
            </div>
            <div>
              <h2 className="font-display font-bold text-lg mb-1">{c.common.parentTip}</h2>
              <p className="text-[#526071]">{sheet.parentTipEn}</p>
            </div>
            <div className="pt-3 border-t border-[#F0E6D8]">
              <h2 className="font-display font-bold text-lg mb-1">{c.common.faqTitle}</h2>
              <p className="font-semibold">{sheet.faqQEn}</p>
              <p className="text-[#526071] mt-1">{sheet.faqAEn}</p>
            </div>
          </div>
        </div>
      </div>

      <section className="no-print mt-14 pt-10 border-t border-[#F0E6D8]">
        <h2 className="font-display text-2xl font-bold mb-6">{c.common.relatedSheets}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {related.map((r) => {
            const href = buildPath(lang, 'sheet-detail', r.slugEn);
            return (
              <a
                key={r.id}
                href={href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(href);
                }}
                className="bg-white border border-[#F0E6D8] rounded-2xl p-5 hover:border-[#D9466A] transition-colors"
              >
                <div className="text-xs text-[#526071] mb-1">{LEVEL_ENGLISH_LABELS[r.level]}</div>
                <div className="font-display font-bold text-[#1E293B]">{r.titleEn}</div>
              </a>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export const GuidesIndexView: React.FC<{ lang: Lang; onNavigate: (path: string) => void }> = ({ lang, onNavigate }) => {
  const guidePalette = ['#0F7CB8', '#1B8755', '#D9466A', '#6E48B8', '#D45B22', '#C27D00'];
  const guideBg = ['#E4F5FF', '#E3F8EE', '#FFEBF0', '#F1EBFF', '#FFF0E6', '#FFF6D6'];
  const guideBorders = ['#A6DCF9', '#A8E4C7', '#F8C1D1', '#D0BDF9', '#F9C9AD', '#F6D982'];
  return (
    <div className="band-lavender min-h-[calc(100vh-4rem)] py-10">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="max-w-3xl mb-10">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1E293B]">
            Parent guides &amp; early learning articles
          </h1>
          <p className="text-base text-[#334155] mt-2 leading-relaxed">
            Written and reviewed by educators, dated, and grounded in official early-years frameworks. Calm, encouraging guidance with zero medical diagnosis claims.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {PARENT_GUIDES.map((g, idx) => {
            const href = buildPath(lang, 'guide-detail', g.slugEn);
            const i = idx % guidePalette.length;
            return (
              <a
                key={g.id}
                href={href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(href);
                }}
                className="group rounded-2xl overflow-hidden flex flex-col border-2 transition-transform hover:-translate-y-0.5 shadow-sm"
                style={{ backgroundColor: guideBg[i], borderColor: guideBorders[i] }}
              >
                <div className="aspect-[4/3] bg-white overflow-hidden">
                  <img src={g.image} alt={g.titleEn} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-xs font-semibold mb-2 tabular-nums" style={{ color: guidePalette[i] }}>
                      {g.author} · {g.reviewedDate} · {g.readTimeMin} min
                    </div>
                    <h2 className="font-display text-lg font-bold text-[#1E293B] group-hover:underline">
                      {g.titleEn}
                    </h2>
                    <p className="text-sm text-[#334155] mt-2 leading-relaxed">{g.excerptEn}</p>
                  </div>
                  <div className="mt-4 text-xs font-bold" style={{ color: guidePalette[i] }}>Read guide →</div>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const GuideDetailView: React.FC<{ lang: Lang; guide: GuideItem; onNavigate: (path: string) => void }> = ({
  lang,
  guide,
  onNavigate,
}) => (
  <article className="max-w-[820px] mx-auto px-4 sm:px-6 py-10">
    <a
      href={buildPath(lang, 'guides')}
      onClick={(e) => {
        e.preventDefault();
        onNavigate(buildPath(lang, 'guides'));
      }}
      className="inline-flex items-center gap-1.5 text-sm text-[#526071] hover:text-[#D9466A] mb-6"
    >
      <ArrowLeft className="w-4 h-4" />
      All guides
    </a>
    <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1E293B] leading-tight">
      {guide.titleEn}
    </h1>
    <div className="text-sm text-[#526071] mt-3 pb-6 border-b border-[#F0E6D8]">
      By <strong className="text-[#1E293B]">{guide.author}</strong> ({guide.roleEn}) · Reviewed{' '}
      <span className="tabular-nums">{guide.reviewedDate}</span>
    </div>
    <div className="my-8 aspect-[16/9] rounded-2xl overflow-hidden bg-[#FFF8EE]">
      <img src={guide.image} alt={guide.titleEn} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
    </div>
    <div className="space-y-8 text-base text-[#1E293B] leading-relaxed">
      {guide.sectionsEn.map((s, i) => (
        <section key={i}>
          <h2 className="font-display text-2xl font-bold mb-2">{s.heading}</h2>
          <p className="text-[#334155]">{s.body}</p>
        </section>
      ))}
      <div className="pt-6 border-t border-[#F0E6D8] space-y-4">
        <h2 className="font-display text-2xl font-bold">Frequently asked questions</h2>
        {guide.faqsEn.map((f, i) => (
          <div key={i}>
            <h3 className="font-semibold text-[#1E293B]">{f.q}</h3>
            <p className="text-[#526071] mt-1">{f.a}</p>
          </div>
        ))}
      </div>
      <div className="bg-[#FFF8EE] border border-[#F0E6D8] rounded-2xl p-5 text-sm text-[#526071]">
        <strong className="text-[#1E293B]">Official reference:</strong>{' '}
        <a href={guide.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-[#1680B2] underline">
          {guide.sourceLabel}
        </a>
      </div>
    </div>
  </article>
);
