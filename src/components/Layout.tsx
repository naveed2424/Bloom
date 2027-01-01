import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { ColorPalette } from '../App';
import { getCopy } from '../lib/i18n';
import { buildPath, Lang, RouteKey } from '../lib/routes';
import { SITE_CONFIG } from '../lib/siteConfig';
import { BlossomFlower, FlowerGardenBorder, FlutterButterfly, SparkleStar } from './GardenDecor';

interface LayoutProps {
  lang: Lang;
  routeKey: RouteKey;
  dyslexiaMode: boolean;
  onToggleDyslexia: () => void;
  palette: ColorPalette;
  onPaletteChange: (next: ColorPalette) => void;
  onNavigate: (path: string) => void;
  userEmail?: string | null;
  children: React.ReactNode;
}

function BloomKidsMark({ palette }: { palette: ColorPalette }) {
  const ring = palette === 'blue' ? '#38BDF8' : palette === 'pink' ? '#F472B6' : '#0EA5E9';
  const petals =
    palette === 'blue'
      ? ['#0284C7', '#38BDF8', '#0EA5E9', '#2563EB', '#06B6D4']
      : palette === 'pink'
      ? ['#DB2777', '#EC4899', '#F472B6', '#C026D3', '#FB7185']
      : ['#EC4899', '#0EA5E9', '#F472B6', '#38BDF8', '#DB2777'];
  return (
    <svg width="32" height="32" viewBox="0 0 36 36" fill="none" aria-hidden="true" className="shrink-0 drop-shadow-xs">
      <rect x="1.5" y="1.5" width="33" height="33" rx="11" fill="#FEF9C3" stroke={ring} strokeWidth="2" />
      <circle cx="18" cy="10.2" r="4.2" fill={petals[0]} stroke="#FFFFFF" strokeWidth="0.9" />
      <circle cx="25.2" cy="15.4" r="4.2" fill={petals[1]} stroke="#FFFFFF" strokeWidth="0.9" />
      <circle cx="22.4" cy="24" r="4.2" fill={petals[2]} stroke="#FFFFFF" strokeWidth="0.9" />
      <circle cx="13.6" cy="24" r="4.2" fill={petals[3]} stroke="#FFFFFF" strokeWidth="0.9" />
      <circle cx="10.8" cy="15.4" r="4.2" fill={petals[4]} stroke="#FFFFFF" strokeWidth="0.9" />
      <circle cx="18" cy="18" r="4.1" fill="#FACC15" stroke="#FFFFFF" strokeWidth="1" />
      <circle cx="16.6" cy="17.2" r="0.8" fill="#1E293B" />
      <circle cx="19.4" cy="17.2" r="0.8" fill="#1E293B" />
      <path d="M16.5 19.6c0.8 0.9 2.2 0.9 3 0" stroke="#1E293B" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}

export const Layout: React.FC<LayoutProps> = ({
  lang,
  routeKey,
  dyslexiaMode,
  onToggleDyslexia,
  palette,
  onPaletteChange,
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

  // Clean 3-zone header: 5 concise single-line links
  const desktopNav: Array<{ label: string; key: RouteKey; color: string }> = [
    { label: 'Name Tracing', key: 'gen-name', color: 'hover:text-[#0284C7]' },
    { label: 'Worksheets', key: 'library', color: 'hover:text-[#DB2777]' },
    { label: 'Learning Packs', key: 'packs', color: 'hover:text-[#0284C7]' },
    { label: 'Blog', key: 'guides', color: 'hover:text-[#DB2777]' },
    { label: 'About', key: 'about', color: 'hover:text-[#0284C7]' },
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

  const brandBloomColor = palette === 'blue' ? 'text-[#0284C7]' : 'text-[#DB2777]';
  const brandOrgColor = palette === 'pink' ? 'text-[#EC4899]' : 'text-[#0284C7]';
  const headerBorder = palette === 'blue' ? 'border-[#7DD3FC]' : palette === 'pink' ? 'border-[#F9A8D4]' : 'border-[#BAE6FD]';
  const butterflyVariant = palette === 'blue' ? 'sky' : palette === 'pink' ? 'pink' : 'rainbow';
  const flowerVariant = palette === 'blue' ? 'sky' : palette === 'pink' ? 'berry' : 'sunflower';

  return (
    <div
      data-palette={palette}
      className={`min-h-screen flex flex-col bg-[#FFFDF7] text-[#1E293B] ${dyslexiaMode ? 'dyslexia-mode' : ''}`}
    >
      {/* Sticky Joyful Header */}
      <header className={`no-print sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b-2 ${headerBorder} shadow-sm`}>
        <div className="rainbow-ribbon" aria-hidden="true" />
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Brand Wordmark */}
          <a
            href={buildPath(lang, 'home')}
            onClick={linkClick(buildPath(lang, 'home'))}
            className="inline-flex items-center gap-2.5 font-display text-xl sm:text-[22px] font-bold tracking-tight whitespace-nowrap shrink-0"
          >
            <BloomKidsMark palette={palette} />
            <span className="text-[#1E293B]">
              bloom<span className={brandBloomColor}>kids</span>
              <span className={brandOrgColor}>.org</span>
            </span>
          </a>

          {/* Zone 2: Single-line navigation */}
          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-7 text-sm font-semibold text-[#334155]">
            {desktopNav.map((item) => {
              const active = routeKey === item.key;
              return (
                <a
                  key={item.key}
                  href={buildPath(lang, item.key)}
                  onClick={linkClick(buildPath(lang, item.key))}
                  className={`whitespace-nowrap shrink-0 transition-colors ${item.color} ${
                    active ? `${brandBloomColor} underline decoration-2 underline-offset-4` : ''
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
              className="hidden md:inline-flex items-center px-5 py-2.5 text-sm font-bold rounded-2xl whitespace-nowrap shrink-0 btn-toy-primary"
            >
              {c.nav.cta}
            </a>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border-2 border-[#38BDF8] bg-[#F0F9FF] text-[#0284C7]"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Responsive Mobile Drawer */}
        {menuOpen && (
          <div className="md:hidden bg-[#FFFDF7] border-t-2 border-[#BAE6FD] px-4 py-4 max-h-[80vh] overflow-y-auto space-y-3">
            {/* Quick Blue / Pink / Unisex switcher in mobile menu */}
            <div className="flex items-center gap-1.5 pb-2 border-b border-[#E2E8F0]">
              {(
                [
                  { id: 'rainbow', label: 'Blue + Pink', bg: 'bg-gradient-to-r from-[#0EA5E9] to-[#EC4899] text-white' },
                  { id: 'blue', label: 'Boys · Blue', bg: 'bg-[#0284C7] text-white' },
                  { id: 'pink', label: 'Girls · Pink', bg: 'bg-[#DB2777] text-white' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onPaletteChange(opt.id)}
                  className={`flex-1 py-1.5 px-2 text-xs font-bold rounded-xl transition-all ${
                    palette === opt.id ? opt.bg : 'bg-white border border-[#CBD5E1] text-[#334155]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-1.5 pb-2">
              {mobileLinks.map((item, idx) => (
                <a
                  key={item.key}
                  href={buildPath(lang, item.key)}
                  onClick={linkClick(buildPath(lang, item.key))}
                  className={`px-3 py-2 text-sm font-medium rounded-xl transition-colors ${
                    routeKey === item.key
                      ? 'bg-[#FCE7F3] text-[#DB2777] font-bold border border-[#F9A8D4]'
                      : idx % 2 === 0
                      ? 'text-[#334155] hover:bg-[#E0F2FE]'
                      : 'text-[#334155] hover:bg-[#FCE7F3]'
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </div>
            <div className="pt-2 border-t border-[#E2E8F0]">
              <a
                href={buildPath(lang, 'gen-name')}
                onClick={linkClick(buildPath(lang, 'gen-name'))}
                className="block w-full text-center px-4 py-3 text-sm font-bold rounded-2xl btn-toy-primary"
              >
                {c.nav.cta}
              </a>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Lush Colourful Flower Garden Footer */}
      <footer className="no-print relative overflow-hidden band-footer-garden border-t-2 border-[#7DD3FC]">
        <FlowerGardenBorder className="pt-3" />

        <div className="relative max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 pb-12">
          <div className="hidden lg:block absolute top-6 right-8 pointer-events-none">
            <FlutterButterfly variant={butterflyVariant} size={46} className="animate-float-drift" />
          </div>
          <div className="hidden lg:block absolute bottom-14 right-24 pointer-events-none">
            <BlossomFlower variant={flowerVariant} size={44} className="animate-sway" smile />
          </div>
          <div className="hidden lg:block absolute top-24 right-44 pointer-events-none">
            <SparkleStar color={palette === 'blue' ? '#38BDF8' : palette === 'pink' ? '#F472B6' : '#FACC15'} size={20} className="animate-twinkle" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 relative z-10">
            <div className="space-y-3.5">
              <div className="inline-flex items-center gap-2 font-display text-xl font-bold text-[#1E293B]">
                <BloomKidsMark palette={palette} />
                <span>
                  bloom<span className={brandBloomColor}>kids</span>
                  <span className={brandOrgColor}>.org</span>
                </span>
              </div>
              <p className="text-xs font-bold text-[#334155]">{SITE_CONFIG.tagline}</p>
              <p className="text-sm text-[#334155] leading-relaxed">{c.footer.tagline}</p>

              {/* Color mode picker inside footer */}
              <div className="pt-1 space-y-1.5">
                <div className="text-xs font-bold text-[#334155]">Site colour style</div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => onPaletteChange('rainbow')}
                    className={`px-3 py-1.5 text-xs font-bold rounded-xl border-2 transition-all ${
                      palette === 'rainbow'
                        ? 'bg-gradient-to-r from-[#0EA5E9] to-[#EC4899] text-white border-white shadow-sm'
                        : 'bg-white text-[#1E293B] border-[#CBD5E1] hover:border-[#0EA5E9]'
                    }`}
                  >
                    Blue + Pink
                  </button>
                  <button
                    type="button"
                    onClick={() => onPaletteChange('blue')}
                    className={`px-3 py-1.5 text-xs font-bold rounded-xl border-2 transition-all ${
                      palette === 'blue'
                        ? 'bg-[#0284C7] text-white border-[#0369A1]'
                        : 'bg-[#F0F9FF] text-[#0369A1] border-[#7DD3FC] hover:bg-[#E0F2FE]'
                    }`}
                  >
                    Boys · Blue
                  </button>
                  <button
                    type="button"
                    onClick={() => onPaletteChange('pink')}
                    className={`px-3 py-1.5 text-xs font-bold rounded-xl border-2 transition-all ${
                      palette === 'pink'
                        ? 'bg-[#DB2777] text-white border-[#9D174D]'
                        : 'bg-[#FDF2F8] text-[#9D174D] border-[#F9A8D4] hover:bg-[#FCE7F3]'
                    }`}
                  >
                    Girls · Pink
                  </button>
                </div>
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={onToggleDyslexia}
                  className={`text-xs font-bold rounded-xl px-3.5 py-2 border-2 transition-colors ${
                    dyslexiaMode
                      ? 'bg-[#059669] text-white border-[#047857]'
                      : 'bg-white text-[#1E293B] border-[#38BDF8] hover:bg-[#E0F2FE]'
                  }`}
                >
                  {c.footer.dyslexiaLabel}
                </button>
              </div>
            </div>

            <div>
              <h3 className={`font-display text-base font-bold mb-3.5 ${palette === 'blue' ? 'text-[#0369A1]' : 'text-[#DB2777]'}`}>
                {c.footer.colTools}
              </h3>
              <ul className="space-y-2 text-sm font-medium text-[#334155]">
                <li><a href={buildPath(lang, 'gen-name')} onClick={linkClick(buildPath(lang, 'gen-name'))} className="hover:underline">Name tracing</a></li>
                <li><a href={buildPath(lang, 'gen-full-name')} onClick={linkClick(buildPath(lang, 'gen-full-name'))} className="hover:underline">First &amp; last name</a></li>
                <li><a href={buildPath(lang, 'gen-letters')} onClick={linkClick(buildPath(lang, 'gen-letters'))} className="hover:underline">Alphabet tracing</a></li>
                <li><a href={buildPath(lang, 'gen-numbers')} onClick={linkClick(buildPath(lang, 'gen-numbers'))} className="hover:underline">Number tracing (0–100)</a></li>
                <li><a href={buildPath(lang, 'gen-shapes')} onClick={linkClick(buildPath(lang, 'gen-shapes'))} className="hover:underline">Shape tracing</a></li>
                <li><a href={buildPath(lang, 'gen-colours')} onClick={linkClick(buildPath(lang, 'gen-colours'))} className="hover:underline">Colour learning</a></li>
                <li><a href={buildPath(lang, 'gen-words')} onClick={linkClick(buildPath(lang, 'gen-words'))} className="hover:underline">Word tracing</a></li>
                <li><a href={buildPath(lang, 'gen-handwriting')} onClick={linkClick(buildPath(lang, 'gen-handwriting'))} className="hover:underline">Handwriting practice</a></li>
              </ul>
            </div>

            <div>
              <h3 className={`font-display text-base font-bold mb-3.5 ${palette === 'pink' ? 'text-[#9D174D]' : 'text-[#0284C7]'}`}>
                {c.footer.colLibrary}
              </h3>
              <ul className="space-y-2 text-sm font-medium text-[#334155]">
                <li><a href={buildPath(lang, 'library')} onClick={linkClick(buildPath(lang, 'library'))} className="hover:underline">120 free worksheets</a></li>
                <li><a href={buildPath(lang, 'learning-centre')} onClick={linkClick(buildPath(lang, 'learning-centre'))} className="hover:underline">Learning centre (ages 2–8)</a></li>
                <li><a href={buildPath(lang, 'themes')} onClick={linkClick(buildPath(lang, 'themes'))} className="hover:underline">Themed worksheets</a></li>
                <li><a href={buildPath(lang, 'gen-maths')} onClick={linkClick(buildPath(lang, 'gen-maths'))} className="hover:underline">Math worksheets</a></li>
                <li><a href={buildPath(lang, 'gen-logic')} onClick={linkClick(buildPath(lang, 'gen-logic'))} className="hover:underline">Mazes &amp; logic puzzles</a></li>
                <li><a href={buildPath(lang, 'name-book')} onClick={linkClick(buildPath(lang, 'name-book'))} className="hover:underline">Personalized name book</a></li>
                <li><a href={buildPath(lang, 'packs')} onClick={linkClick(buildPath(lang, 'packs'))} className="hover:underline">Printable learning packs</a></li>
                <li><a href={buildPath(lang, 'guides')} onClick={linkClick(buildPath(lang, 'guides'))} className="hover:underline">Educational blog</a></li>
              </ul>
            </div>

            <div>
              <h3 className={`font-display text-base font-bold mb-3.5 ${palette === 'blue' ? 'text-[#0284C7]' : 'text-[#DB2777]'}`}>
                {c.footer.colHelp}
              </h3>
              <ul className="space-y-2 text-sm font-medium text-[#334155]">
                <li><a href={buildPath(lang, 'about')} onClick={linkClick(buildPath(lang, 'about'))} className="hover:underline">About bloomkids.org</a></li>
                <li><a href={buildPath(lang, 'contact')} onClick={linkClick(buildPath(lang, 'contact'))} className="hover:underline">Contact</a></li>
                <li><a href={buildPath(lang, 'faq')} onClick={linkClick(buildPath(lang, 'faq'))} className="hover:underline">FAQ</a></li>
                <li><a href={buildPath(lang, 'privacy')} onClick={linkClick(buildPath(lang, 'privacy'))} className="hover:underline">Privacy policy</a></li>
                <li><a href={buildPath(lang, 'terms')} onClick={linkClick(buildPath(lang, 'terms'))} className="hover:underline">Terms &amp; conditions</a></li>
                <li><a href={buildPath(lang, 'cookie-policy')} onClick={linkClick(buildPath(lang, 'cookie-policy'))} className="hover:underline">Cookie policy</a></li>
                <li><a href={buildPath(lang, 'disclaimer')} onClick={linkClick(buildPath(lang, 'disclaimer'))} className="hover:underline">Disclaimer</a></li>
                <li><a href={buildPath(lang, 'copyright')} onClick={linkClick(buildPath(lang, 'copyright'))} className="hover:underline">Copyright notice</a></li>
                {userEmail && (
                  <li><a href={buildPath(lang, 'account')} onClick={linkClick(buildPath(lang, 'account'))} className="hover:underline">Parent account</a></li>
                )}
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t-2 border-white/80 space-y-2 text-xs text-[#334155] font-medium">
            <p>{c.complianceBadge}</p>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
              <span>{c.footer.copyright}</span>
              <span>{c.footer.bwNotice} · {SITE_CONFIG.contactEmail}</span>
            </div>
          </div>
        </div>
        <div className="rainbow-ribbon" aria-hidden="true" />
      </footer>
    </div>
  );
};
