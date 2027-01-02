import React, { useMemo, useState } from 'react';
import { ArrowLeft, Check, Download, ImageDown, Link2, Search } from 'lucide-react';
import { GuideItem, LEARNING_AGE_STAGES, PARENT_GUIDES } from '../data/guidesAndPacks';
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
import { WORKSHEET_THEMES } from '../lib/worksheetEngines';
import { WorksheetPreview } from './WorksheetPreview';

export const LearningCentreView: React.FC<{ lang: Lang; onNavigate: (path: string) => void }> = ({ lang, onNavigate }) => (
  <div className="band-sky-sun min-h-[calc(100vh-4rem)] py-12">
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-10">
      <div className="max-w-3xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#2F7DA5]">Learning Centre</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1F2937]">Early learning guidance by age (2–8)</h1>
        <p className="text-base text-[#526071] leading-relaxed">
          Explore gentle, practical worksheet suggestions organised by age group. These ranges serve strictly as general guidance—every child learns and grows at their own comfortable pace.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {LEARNING_AGE_STAGES.map((stage) => (
          <div key={stage.slug} className="rounded-2xl p-6 border flex flex-col justify-between space-y-5" style={{ backgroundColor: stage.tint, borderColor: stage.border }}>
            <div className="space-y-3">
              <div className="text-xs font-semibold" style={{ color: stage.accent }}>{stage.shortLabel}</div>
              <h2 className="font-display text-2xl font-bold text-[#1F2937]">{stage.label}</h2>
              <p className="text-sm text-[#374151] leading-relaxed">{stage.subtitle}</p>
              <ul className="space-y-1.5 text-sm text-[#374151] pt-1">
                {stage.focusAreas.map((area) => (
                  <li key={area}>• {area}</li>
                ))}
              </ul>
              <p className="text-xs text-[#526071] italic">{stage.guidanceNote}</p>
            </div>
            <div className="flex flex-wrap gap-2 pt-2 border-t border-white/70">
              {stage.recommendedTools.map((tool) => (
                <a
                  key={tool.key}
                  href={buildPath(lang, tool.key)}
                  onClick={(e) => { e.preventDefault(); onNavigate(buildPath(lang, tool.key)); }}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-[#E6E0D6] hover:border-[#6B5BD2] text-[#1F2937]"
                >
                  {tool.label} →
                </a>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export const ThemesGalleryView: React.FC<{
  lang: Lang;
  onSelectTheme: (themeId: string) => void;
  onNavigate: (path: string) => void;
}> = ({ lang, onSelectTheme, onNavigate }) => (
  <div className="band-berry-peach min-h-[calc(100vh-4rem)] py-12">
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-10">
      <div className="max-w-3xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#B85374]">Themes Gallery</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1F2937]">12 calm, child-friendly worksheet themes</h1>
        <p className="text-base text-[#526071] leading-relaxed">
          Pick a favourite theme to launch the Name Tracing Generator instantly with matching pastel accents and clean vector motifs.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {WORKSHEET_THEMES.map((t) => (
          <div key={t.id} className="rounded-2xl border p-5 flex flex-col justify-between space-y-4" style={{ backgroundColor: t.tint, borderColor: t.border }}>
            <div className="space-y-2">
              <div className="w-8 h-1.5 rounded-full" style={{ backgroundColor: t.accent }} />
              <h2 className="font-display text-xl font-bold text-[#1F2937]">{t.label}</h2>
              <p className="text-sm text-[#374151] leading-relaxed">{t.description}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                onSelectTheme(t.id);
                onNavigate(`${buildPath(lang, 'gen-name')}?theme=${encodeURIComponent(t.id)}`);
              }}
              className="w-full py-2 px-3 text-xs font-semibold rounded-xl bg-white border border-[#E6E0D6] hover:border-[#6B5BD2] text-[#1F2937]"
            >
              Use {t.label} theme →
            </button>
          </div>
        ))}
      </div>
    </div>
  </div>
);

interface LibraryViewProps {
  lang: Lang;
  query: URLSearchParams;
  fixedAge?: SheetAge;
  fixedLevel?: SheetLevel;
  fixedAgeLabel?: string;
  onNavigate: (path: string) => void;
}

export const LibraryView: React.FC<LibraryViewProps> = ({ lang, query, fixedAge, fixedLevel, fixedAgeLabel, onNavigate }) => {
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
    : fixedAgeLabel
    ? `Free Printable Worksheets — ${fixedAgeLabel}`
    : fixedAge
    ? `Free Printable Worksheets for Age ${fixedAge}`
    : '120 Free Printable Worksheets';

  return (
    <div className="band-lavender min-h-[calc(100vh-4rem)] py-10">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="mb-8 max-w-3xl space-y-2">
          <div className="text-xs font-semibold text-[#2C7F65] tabular-nums">
            {filtered.length} / {SHEETS_CATALOG.length} worksheets · Free · US Letter &amp; A4
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1F2937]">{heading}</h1>
          <p className="text-base text-[#526071] leading-relaxed">
            Calm, ad-free printables organised by age, learning stage, skill, and theme. Ready for colour or ink-saving black-and-white printing.
          </p>
        </div>

        <div className="soft-card rounded-2xl p-4 mb-8 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#526071] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={c.common.searchPlaceholder}
              className="w-full pl-11 pr-4 py-2.5 text-sm border border-[#D5CDC0] rounded-xl outline-none focus:border-[#6B5BD2] bg-[#FCFAF6]"
            />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2.5">
            <select value={age} onChange={(e) => setAge(e.target.value)} className="px-3 py-2 text-sm border border-[#D5CDC0] rounded-xl bg-[#FCFAF6]">
              <option value="all">Age: All</option>
              {[3, 4, 5, 6, 7].map((a) => <option key={a} value={String(a)}>Age {a}</option>)}
            </select>
            <select value={level} onChange={(e) => setLevel(e.target.value)} className="px-3 py-2 text-sm border border-[#D5CDC0] rounded-xl bg-[#FCFAF6]">
              <option value="all">Stage: All</option>
              {(['PS', 'MS', 'GS', 'CP', 'CE1'] as SheetLevel[]).map((l) => <option key={l} value={l}>{LEVEL_ENGLISH_LABELS[l]}</option>)}
            </select>
            <select value={skill} onChange={(e) => setSkill(e.target.value)} className="px-3 py-2 text-sm border border-[#D5CDC0] rounded-xl bg-[#FCFAF6]">
              <option value="all">Skill: All</option>
              {(Object.keys(SKILL_LABELS) as SheetSkill[]).map((sk) => <option key={sk} value={sk}>{SKILL_LABELS[sk].en}</option>)}
            </select>
            <select value={season} onChange={(e) => setSeason(e.target.value)} className="px-3 py-2 text-sm border border-[#D5CDC0] rounded-xl bg-[#FCFAF6]">
              <option value="all">Theme: All</option>
              {(Object.keys(SEASON_LABELS) as SheetSeason[]).map((se) => <option key={se} value={se}>{SEASON_LABELS[se].en}</option>)}
            </select>
            <button
              type="button"
              onClick={() => { setSearch(''); setAge('all'); setLevel('all'); setSkill('all'); setSeason('all'); }}
              className="px-3 py-2 text-sm font-medium text-[#374151] border border-[#D5CDC0] rounded-xl hover:bg-[#F6F2EA]"
            >
              {c.common.resetFilters}
            </button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="soft-card rounded-2xl p-10 text-center text-sm text-[#526071]">{c.common.noResults}</div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.slice(0, visibleCount).map((sheet) => {
                const href = buildPath(lang, 'sheet-detail', sheet.slugEn);
                const skillMeta = SKILL_LABELS[sheet.skill];
                return (
                  <a
                    key={sheet.id}
                    href={href}
                    onClick={(e) => { e.preventDefault(); onNavigate(href); }}
                    className="group soft-card soft-card-hover rounded-2xl p-5 flex flex-col justify-between space-y-4"
                  >
                    <div>
                      <div className="text-xs font-medium text-[#526071] mb-1.5">
                        <span style={{ color: skillMeta.color }}>{skillMeta.en}</span> · {LEVEL_ENGLISH_LABELS[sheet.level]}
                      </div>
                      <h2 className="font-display text-lg font-bold text-[#1F2937] group-hover:text-[#6B5BD2] transition-colors leading-snug">
                        {sheet.titleEn}
                      </h2>
                      <p className="text-xs text-[#526071] mt-2 line-clamp-2 leading-relaxed">{sheet.learningGoalEn}</p>
                    </div>
                    <div className="pt-3 border-t border-[#ECE6DC] flex items-center justify-between text-xs text-[#526071]">
                      <span>{SEASON_LABELS[sheet.season].en}</span>
                      <span className="font-semibold text-[#6B5BD2]">Preview →</span>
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
                  className="px-6 py-2.5 text-sm font-semibold text-white bg-[#6B5BD2] rounded-xl hover:bg-[#5848BC]"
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
  const [copied, setCopied] = useState(false);

  const related = useMemo(
    () => SHEETS_CATALOG.filter((s) => s.id !== sheet.id && (s.skill === sheet.skill || s.level === sheet.level)).slice(0, 3),
    [sheet]
  );

  const handleDownload = (paper: 'a4' | 'letter') => {
    onTrackDownload(sheet.id);
    if (sheet.generatorType === 'name') {
      exportNameTracingPdf({
        names: [childName || sheet.config.sampleName || 'Olivia'],
        format: paper,
        orientation: 'portrait',
        bwMode,
        lang: 'en',
        cursive: Boolean(sheet.config.cursive),
        letterHeightMm: sheet.age <= 3 ? 16 : sheet.age === 4 ? 14 : sheet.age === 5 ? 11 : 9,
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
        childName: childName || 'Olivia',
        format: paper,
        bwMode,
        lang: 'en',
      });
    } else if (sheet.generatorType === 'maths') {
      exportMathsPdf({
        mode: sheet.config.mathMode || 'add10',
        tableOf: sheet.config.tableOf || 2,
        seed: sheet.seed,
        childName: childName || 'Olivia',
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
        childName: childName || 'Olivia',
        includeKey: true,
        format: paper,
        bwMode,
        lang: 'en',
      });
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10">
      <a
        href={buildPath(lang, 'library')}
        onClick={(e) => { e.preventDefault(); onNavigate(buildPath(lang, 'library')); }}
        className="no-print inline-flex items-center gap-1.5 text-sm text-[#526071] hover:text-[#6B5BD2] mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        {c.common.backToLibrary}
      </a>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-6">
          <WorksheetPreview
            lang="en"
            type={sheet.generatorType}
            childName={childName || sheet.config.sampleName || 'Olivia'}
            title={sheet.titleEn}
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
              <span className="font-semibold" style={{ color: SKILL_LABELS[sheet.skill].color }}>{SKILL_LABELS[sheet.skill].en}</span> · {LEVEL_ENGLISH_LABELS[sheet.level]} · {SEASON_LABELS[sheet.season].en}
            </div>
            <h1 className="font-display text-3xl font-bold text-[#1F2937] leading-tight">{sheet.titleEn}</h1>
          </div>

          <div className="soft-card rounded-2xl p-5 space-y-3">
            <label htmlFor="sheet-name-opt" className="block text-sm font-semibold text-[#1F2937]">{c.common.personalize}</label>
            <input
              id="sheet-name-opt"
              type="text"
              value={childName}
              onChange={(e) => onNameChange(e.target.value)}
              placeholder={sheet.config.sampleName || 'Olivia'}
              className="w-full px-4 py-2.5 text-sm border border-[#D5CDC0] rounded-xl bg-[#FCFAF6]"
            />
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => handleDownload('letter')} className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#2C7F65] rounded-xl hover:bg-[#236952]">
                <Download className="w-4 h-4" />
                US Letter PDF
              </button>
              <button type="button" onClick={() => handleDownload('a4')} className="px-4 py-2.5 text-sm font-semibold text-[#2F7DA5] bg-[#EDF5FA] border border-[#CDE2EE] rounded-xl hover:bg-white">
                A4 PDF
              </button>
              <button type="button" onClick={() => setBwMode((v) => !v)} className="px-3.5 py-2.5 text-xs font-medium border border-[#D5CDC0] rounded-xl hover:bg-[#F6F2EA]">
                {bwMode ? c.common.colorMode : c.common.bwMode}
              </button>
            </div>
            <div className="flex flex-wrap gap-4 pt-1 text-xs text-[#526071]">
              <button type="button" onClick={() => setShowSolution((v) => !v)} className="text-[#6B5BD2] font-medium hover:underline">
                {showSolution ? c.common.hideSolution : c.common.showSolution}
              </button>
              <button
                type="button"
                onClick={() => downloadPinterestPin({ title: sheet.titleEn, subtitle: `${LEVEL_ENGLISH_LABELS[sheet.level]} · bloomkids.org`, badgeText: SKILL_LABELS[sheet.skill].en, accentHex: '#6B5BD2' })}
                className="inline-flex items-center gap-1 hover:text-[#1F2937]"
              >
                <ImageDown className="w-3.5 h-3.5" />
                {c.common.downloadPin}
              </button>
              <button
                type="button"
                onClick={async () => {
                  try { await navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch {}
                }}
                className="inline-flex items-center gap-1 hover:text-[#1F2937]"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#2C7F65]" /> : <Link2 className="w-3.5 h-3.5" />}
                {copied ? c.common.copied : c.common.copyLink}
              </button>
            </div>
          </div>

          <div className="space-y-4 text-sm text-[#374151] leading-relaxed">
            <div><h2 className="font-display font-bold text-lg text-[#1F2937] mb-1">{c.common.learningGoal}</h2><p>{sheet.learningGoalEn}</p></div>
            <div><h2 className="font-display font-bold text-lg text-[#1F2937] mb-1">{c.common.howToUse}</h2><p>{sheet.howToUseEn}</p></div>
            <div><h2 className="font-display font-bold text-lg text-[#1F2937] mb-1">{c.common.parentTip}</h2><p>{sheet.parentTipEn}</p></div>
            <div className="pt-3 border-t border-[#E6E0D6]">
              <h2 className="font-display font-bold text-lg text-[#1F2937] mb-1">{c.common.faqTitle}</h2>
              <p className="font-semibold text-[#1F2937]">{sheet.faqQEn}</p>
              <p className="text-[#526071] mt-1">{sheet.faqAEn}</p>
            </div>
          </div>
        </div>
      </div>

      <section className="no-print mt-14 pt-10 border-t border-[#E6E0D6]">
        <h2 className="font-display text-2xl font-bold text-[#1F2937] mb-6">{c.common.relatedSheets}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {related.map((r) => {
            const href = buildPath(lang, 'sheet-detail', r.slugEn);
            return (
              <a key={r.id} href={href} onClick={(e) => { e.preventDefault(); onNavigate(href); }} className="soft-card soft-card-hover rounded-2xl p-5">
                <div className="text-xs text-[#526071] mb-1">{LEVEL_ENGLISH_LABELS[r.level]}</div>
                <div className="font-display font-bold text-[#1F2937]">{r.titleEn}</div>
              </a>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export const GuidesIndexView: React.FC<{ lang: Lang; onNavigate: (path: string) => void }> = ({ lang, onNavigate }) => (
  <div className="band-sunny min-h-[calc(100vh-4rem)] py-12">
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-10">
      <div className="max-w-3xl space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#2C7F65]">Educational Blog</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1F2937]">Early learning articles &amp; practical guides</h1>
        <p className="text-base text-[#526071] leading-relaxed">
          Calm, honest articles prepared by the bloomkids.org Editorial Team covering name writing, fine motor skills, letters, numbers, and screen-free home routines.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {PARENT_GUIDES.map((g) => {
          const href = buildPath(lang, 'guide-detail', g.slugEn);
          return (
            <a
              key={g.id}
              href={href}
              onClick={(e) => { e.preventDefault(); onNavigate(href); }}
              className="group soft-card soft-card-hover rounded-2xl overflow-hidden flex flex-col"
            >
              <div className="aspect-[16/10] bg-[#F6F2EA] overflow-hidden">
                <img src={g.image} alt={g.titleEn} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div className="text-xs font-medium text-[#6B5BD2] mb-1.5 tabular-nums">
                    {g.category} · {g.publishedDate} · {g.readTimeMin} min read
                  </div>
                  <h2 className="font-display text-lg font-bold text-[#1F2937] group-hover:text-[#6B5BD2] transition-colors leading-snug">
                    {g.titleEn}
                  </h2>
                  <p className="text-sm text-[#526071] mt-2 leading-relaxed">{g.excerptEn}</p>
                </div>
                <span className="text-xs font-semibold text-[#2F7DA5]">Read article →</span>
              </div>
            </a>
          );
        })}
      </div>
    </div>
  </div>
);

export const GuideDetailView: React.FC<{ lang: Lang; guide: GuideItem; onNavigate: (path: string) => void }> = ({
  lang,
  guide,
  onNavigate,
}) => (
  <div className="band-lavender min-h-[calc(100vh-4rem)]">
  <article className="max-w-[820px] mx-auto px-4 sm:px-6 py-12">
    <a
      href={buildPath(lang, 'guides')}
      onClick={(e) => { e.preventDefault(); onNavigate(buildPath(lang, 'guides')); }}
      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#334155] hover:text-[#0284C7] mb-6"
    >
      <ArrowLeft className="w-4 h-4" />
      All blog articles
    </a>
    <p className="text-xs font-bold text-[#DB2777] mb-2">{guide.category}</p>
    <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1E293B] leading-tight">{guide.titleEn}</h1>
    <div className="text-sm text-[#475569] mt-3 pb-6 border-b-2 border-white/80">
      By <strong className="text-[#1E293B]">{guide.author}</strong> · Published <span className="tabular-nums">{guide.publishedDate}</span> · Updated <span className="tabular-nums">{guide.reviewedDate}</span> · {guide.readTimeMin} min read
    </div>
    <div className="my-8 aspect-[16/9] rounded-3xl overflow-hidden bg-white border-4 border-white shadow-lg">
      <img src={guide.image} alt={guide.titleEn} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
    </div>
    <div className="space-y-8 text-base text-[#334155] leading-relaxed">
      {guide.sectionsEn.map((s, i) => (
        <React.Fragment key={i}>
          <section className="soft-card rounded-3xl p-6 sm:p-7 space-y-2" style={{ borderColor: i % 2 === 0 ? '#7DD3FC' : '#F9A8D4' }}>
            <h2 className="font-display text-2xl font-bold text-[#1E293B]">{s.heading}</h2>
            <p>{s.body}</p>
          </section>
          {i === 1 && guide.secondaryImage && (
            <figure className="space-y-2.5">
              <div className="aspect-[16/9] rounded-3xl overflow-hidden bg-white border-4 border-white shadow-lg">
                <img
                  src={guide.secondaryImage}
                  alt={guide.secondaryImageAlt || guide.titleEn}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              {guide.secondaryImageCaption && (
                <figcaption className="text-xs font-medium text-[#475569] text-center">
                  {guide.secondaryImageCaption}
                </figcaption>
              )}
            </figure>
          )}
        </React.Fragment>
      ))}
      <div className="p-6 rounded-3xl bg-white border-2 border-[#38BDF8] shadow-[0_5px_0_#7DD3FC] flex flex-wrap items-center justify-between gap-4">
        <div className="text-sm font-semibold text-[#1E293B]">Ready to try this at home with a printable sheet?</div>
        <a
          href={buildPath(lang, guide.relatedTool.key)}
          onClick={(e) => { e.preventDefault(); onNavigate(buildPath(lang, guide.relatedTool.key)); }}
          className="px-5 py-2.5 text-sm font-bold rounded-2xl btn-toy-primary"
        >
          {guide.relatedTool.label}
        </a>
      </div>
      <div className="pt-6 border-t-2 border-white/80 space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#1E293B]">Frequently asked questions</h2>
        {guide.faqsEn.map((f, i) => (
          <div key={i} className="rounded-2xl bg-white p-5 border-2" style={{ borderColor: i % 2 === 0 ? '#BAE6FD' : '#FBCFE8' }}>
            <h3 className="font-display font-bold text-[#1E293B]">{f.q}</h3>
            <p className="text-[#475569] mt-1">{f.a}</p>
          </div>
        ))}
      </div>
      <div className="bg-white border-2 border-[#E2E8F0] rounded-2xl p-5 text-sm text-[#475569]">
        <strong className="text-[#1E293B]">Public educational reference:</strong>{' '}
        <a href={guide.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-[#0284C7] font-semibold underline">
          {guide.sourceLabel}
        </a>
      </div>
    </div>
  </article>
  </div>
);
