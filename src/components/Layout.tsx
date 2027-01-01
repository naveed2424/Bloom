import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { getCopy } from '../lib/i18n';
import { buildPath, Lang, RouteKey } from '../lib/routes';
import { SITE_CONFIG } from '../lib/siteConfig';

interface LayoutProps {
  lang: Lang;
  routeKey: RouteKey;
  dyslexiaMode: boolean;
  onToggleDyslexia: () => void;
  onNavigate: (path: string) => void;
  userEmail?: string | null;
  children: React.ReactNode;
}

function BloomKidsMark() {
  return (
    <svg width="24" height="24" viewBox="0 0 28 28" fill="none" aria-hidden="true" className="shrink-0">
      <rect x="2" y="2" width="24" height="24" rx="8" fill="#F3F1FC" stroke="#DCD6F7" strokeWidth="1.2" />
      <circle cx="14" cy="9.2" r="2.7" fill="#B85374" />
      <circle cx="18.6" cy="12.6" r="2.7" fill="#6B5BD2" />
      <circle cx="16.8" cy="18" r="2.7" fill="#2F7DA5" />
      <circle cx="11.2" cy="18" r="2.7" fill="#2C7F65" />
      <circle cx="9.4" cy="12.6" r="2.7" fill="#C26846" />
      <circle cx="14" cy="14" r="2.5" fill="#FCFAF6" />
    </svg>
  );
}

export const Layout: React.FC<LayoutProps> = ({
  lang,
  routeKey,
  dyslexiaMode,
  onToggleDyslexia,
  onNavigate,
  userEmail,
  children,
}) => {
  const c = getCopy(lang);
  const [menuOpen, setMenuOpen] = useState(false);

  const linkClick = (path: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setMenuOpen(false);
    onNavigate(path);
  };

  // Clean 3-zone header: 5 concise single-line links matching all core destinations
  const desktopNav: Array<{ label: string; key: RouteKey }> = [
    { label: 'Name Tracing', key: 'gen-name' },
    { label: 'Worksheets', key: 'library' },
    { label: 'Learning Packs', key: 'packs' },
    { label: 'Blog', key: 'guides' },
    { label: 'About', key: 'about' },
  ];

  const mobileLinks: Array<{ label: string; key: RouteKey }> = [
    { label: 'Home', key: 'home' },
    { label: 'Name Tracing', key: 'gen-name' },
    { label: 'First & Last Name', key: 'gen-full-name' },
    { label: 'Alphabet A–Z', key: 'gen-letters' },
    { label: 'Numbers 0–100', key: 'gen-numbers' },
    { label: 'Shape Tracing', key: 'gen-shapes' },
    { label: 'Colour Learning', key: 'gen-colours' },
    { label: 'Word Tracing', key: 'gen-words' },
    { label: 'Handwriting Practice', key: 'gen-handwriting' },
    { label: 'Worksheets Library', key: 'library' },
    { label: 'Learning Centre', key: 'learning-centre' },
    { label: 'Themes', key: 'themes' },
    { label: 'Learning Packs', key: 'packs' },
    { label: 'Blog', key: 'guides' },
    { label: 'About', key: 'about' },
    { label: 'Contact', key: 'contact' },
  ];

  return (
    <div className={`min-h-screen flex flex-col bg-[#FCFAF6] text-[#1F2937] ${dyslexiaMode ? 'dyslexia-mode' : ''}`}>
      {/* Clean Sticky Header */}
      <header className="no-print sticky top-0 z-40 bg-[#FCFAF6]/95 backdrop-blur border-b border-[#E6E0D6]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Brand Wordmark */}
          <a
            href={buildPath(lang, 'home')}
            onClick={linkClick(buildPath(lang, 'home'))}
            className="inline-flex items-center gap-2.5 font-display text-xl font-bold tracking-tight text-[#1F2937] whitespace-nowrap shrink-0"
          >
            <BloomKidsMark />
            <span>
              bloomkids<span className="text-[#6B5BD2]">.org</span>
            </span>
          </a>

          {/* Zone 2: Single-line navigation */}
          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-6 text-sm font-medium text-[#374151]">
            {desktopNav.map((item) => {
              const active = routeKey === item.key;
              return (
                <a
                  key={item.key}
                  href={buildPath(lang, item.key)}
                  onClick={linkClick(buildPath(lang, item.key))}
                  className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#6B5BD2] ${
                    active ? 'text-[#6B5BD2] font-semibold' : ''
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Single clear primary CTA + mobile drawer toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href={buildPath(lang, 'gen-name')}
              onClick={linkClick(buildPath(lang, 'gen-name'))}
              className="hidden md:inline-flex items-center px-4 py-2 text-sm font-semibold text-white bg-[#6B5BD2] rounded-xl hover:bg-[#5848BC] transition-colors whitespace-nowrap shrink-0 shadow-xs"
            >
              {c.nav.cta}
            </a>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#E6E0D6] bg-white text-[#1F2937]"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Responsive Mobile Drawer */}
        {menuOpen && (
          <div className="md:hidden bg-[#FCFAF6] border-t border-[#E6E0D6] px-4 py-4 max-h-[80vh] overflow-y-auto">
            <div className="grid grid-cols-2 gap-1.5 pb-3">
              {mobileLinks.map((item) => (
                <a
                  key={item.key}
                  href={buildPath(lang, item.key)}
                  onClick={linkClick(buildPath(lang, item.key))}
                  className={`px-3 py-2 text-sm rounded-lg transition-colors ${
                    routeKey === item.key
                      ? 'bg-[#F3F1FC] text-[#6B5BD2] font-semibold'
                      : 'text-[#374151] hover:bg-[#F6F2EA]'
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </div>
            <div className="pt-3 border-t border-[#E6E0D6] flex items-center gap-3">
              <a
                href={buildPath(lang, 'gen-name')}
                onClick={linkClick(buildPath(lang, 'gen-name'))}
                className="flex-1 text-center px-4 py-2.5 text-sm font-semibold text-white bg-[#6B5BD2] rounded-xl"
              >
                {c.nav.cta}
              </a>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Calm, Trustworthy Editorial Footer */}
      <footer className="no-print border-t border-[#E6E0D6] bg-[#F6F2EA]/70">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            <div className="space-y-3.5">
              <div className="inline-flex items-center gap-2 font-display text-lg font-bold text-[#1F2937]">
                <BloomKidsMark />
                <span>
                  bloomkids<span className="text-[#6B5BD2]">.org</span>
                </span>
              </div>
              <p className="text-xs font-semibold text-[#6B5BD2]">{SITE_CONFIG.tagline}</p>
              <p className="text-sm text-[#526071] leading-relaxed">{c.footer.tagline}</p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={onToggleDyslexia}
                  className={`text-xs font-medium rounded-lg px-3 py-1.5 border transition-colors ${
                    dyslexiaMode
                      ? 'bg-[#2C7F65] text-white border-[#2C7F65]'
                      : 'bg-white text-[#374151] border-[#D5CDC0] hover:bg-[#ECF6F2]'
                  }`}
                >
                  {c.footer.dyslexiaLabel}
                </button>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#1F2937] mb-3.5">{c.footer.colTools}</h3>
              <ul className="space-y-2 text-sm text-[#526071]">
                <li><a href={buildPath(lang, 'gen-name')} onClick={linkClick(buildPath(lang, 'gen-name'))} className="hover:text-[#6B5BD2]">Name tracing</a></li>
                <li><a href={buildPath(lang, 'gen-full-name')} onClick={linkClick(buildPath(lang, 'gen-full-name'))} className="hover:text-[#6B5BD2]">First &amp; last name</a></li>
                <li><a href={buildPath(lang, 'gen-letters')} onClick={linkClick(buildPath(lang, 'gen-letters'))} className="hover:text-[#6B5BD2]">Alphabet tracing</a></li>
                <li><a href={buildPath(lang, 'gen-numbers')} onClick={linkClick(buildPath(lang, 'gen-numbers'))} className="hover:text-[#6B5BD2]">Number tracing (0–100)</a></li>
                <li><a href={buildPath(lang, 'gen-shapes')} onClick={linkClick(buildPath(lang, 'gen-shapes'))} className="hover:text-[#6B5BD2]">Shape tracing</a></li>
                <li><a href={buildPath(lang, 'gen-colours')} onClick={linkClick(buildPath(lang, 'gen-colours'))} className="hover:text-[#6B5BD2]">Colour learning</a></li>
                <li><a href={buildPath(lang, 'gen-words')} onClick={linkClick(buildPath(lang, 'gen-words'))} className="hover:text-[#6B5BD2]">Word tracing</a></li>
                <li><a href={buildPath(lang, 'gen-handwriting')} onClick={linkClick(buildPath(lang, 'gen-handwriting'))} className="hover:text-[#6B5BD2]">Handwriting practice</a></li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#1F2937] mb-3.5">{c.footer.colLibrary}</h3>
              <ul className="space-y-2 text-sm text-[#526071]">
                <li><a href={buildPath(lang, 'library')} onClick={linkClick(buildPath(lang, 'library'))} className="hover:text-[#6B5BD2]">120 free worksheets</a></li>
                <li><a href={buildPath(lang, 'learning-centre')} onClick={linkClick(buildPath(lang, 'learning-centre'))} className="hover:text-[#6B5BD2]">Learning centre (ages 2–8)</a></li>
                <li><a href={buildPath(lang, 'themes')} onClick={linkClick(buildPath(lang, 'themes'))} className="hover:text-[#6B5BD2]">Themed worksheets</a></li>
                <li><a href={buildPath(lang, 'gen-maths')} onClick={linkClick(buildPath(lang, 'gen-maths'))} className="hover:text-[#6B5BD2]">Math worksheets</a></li>
                <li><a href={buildPath(lang, 'gen-logic')} onClick={linkClick(buildPath(lang, 'gen-logic'))} className="hover:text-[#6B5BD2]">Mazes &amp; logic puzzles</a></li>
                <li><a href={buildPath(lang, 'name-book')} onClick={linkClick(buildPath(lang, 'name-book'))} className="hover:text-[#6B5BD2]">Personalized name book</a></li>
                <li><a href={buildPath(lang, 'packs')} onClick={linkClick(buildPath(lang, 'packs'))} className="hover:text-[#6B5BD2]">Printable learning packs</a></li>
                <li><a href={buildPath(lang, 'guides')} onClick={linkClick(buildPath(lang, 'guides'))} className="hover:text-[#6B5BD2]">Educational blog</a></li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#1F2937] mb-3.5">{c.footer.colHelp}</h3>
              <ul className="space-y-2 text-sm text-[#526071]">
                <li><a href={buildPath(lang, 'about')} onClick={linkClick(buildPath(lang, 'about'))} className="hover:text-[#6B5BD2]">About bloomkids.org</a></li>
                <li><a href={buildPath(lang, 'contact')} onClick={linkClick(buildPath(lang, 'contact'))} className="hover:text-[#6B5BD2]">Contact</a></li>
                <li><a href={buildPath(lang, 'faq')} onClick={linkClick(buildPath(lang, 'faq'))} className="hover:text-[#6B5BD2]">FAQ</a></li>
                <li><a href={buildPath(lang, 'privacy')} onClick={linkClick(buildPath(lang, 'privacy'))} className="hover:text-[#6B5BD2]">Privacy policy</a></li>
                <li><a href={buildPath(lang, 'terms')} onClick={linkClick(buildPath(lang, 'terms'))} className="hover:text-[#6B5BD2]">Terms &amp; conditions</a></li>
                <li><a href={buildPath(lang, 'cookie-policy')} onClick={linkClick(buildPath(lang, 'cookie-policy'))} className="hover:text-[#6B5BD2]">Cookie policy</a></li>
                <li><a href={buildPath(lang, 'disclaimer')} onClick={linkClick(buildPath(lang, 'disclaimer'))} className="hover:text-[#6B5BD2]">Disclaimer</a></li>
                <li><a href={buildPath(lang, 'copyright')} onClick={linkClick(buildPath(lang, 'copyright'))} className="hover:text-[#6B5BD2]">Copyright notice</a></li>
                {userEmail && (
                  <li><a href={buildPath(lang, 'account')} onClick={linkClick(buildPath(lang, 'account'))} className="hover:text-[#6B5BD2]">Parent account</a></li>
                )}
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-[#E6E0D6] space-y-2 text-xs text-[#526071]">
            <p>{c.complianceBadge}</p>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
              <span>{c.footer.copyright}</span>
              <span>{c.footer.bwNotice} · {SITE_CONFIG.contactEmail}</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
