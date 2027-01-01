import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { getCopy } from '../lib/i18n';
import { buildPath, Lang, RouteKey } from '../lib/routes';

interface LayoutProps {
  lang: Lang;
  routeKey: RouteKey;
  dyslexiaMode: boolean;
  onToggleDyslexia: () => void;
  onNavigate: (path: string) => void;
  userEmail?: string | null;
  children: React.ReactNode;
}

// Crisp tiny decorative butterfly + daisy mark for the header wordmark (single line, clean silhouette)
function FlowerDotIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0">
      <circle cx="12" cy="6.5" r="3.2" fill="#E85D75" />
      <circle cx="17.2" cy="10.2" r="3.2" fill="#F4B400" />
      <circle cx="15.2" cy="16.4" r="3.2" fill="#2E9B6C" />
      <circle cx="8.8" cy="16.4" r="3.2" fill="#2196C9" />
      <circle cx="6.8" cy="10.2" r="3.2" fill="#8B63C6" />
      <circle cx="12" cy="12" r="3" fill="#FFFDF7" stroke="#E85D75" strokeWidth="1.2" />
    </svg>
  );
}

export const Layout: React.FC<LayoutProps> = ({
  lang,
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

  const navItems: Array<{ label: string; key: RouteKey; hoverColor: string }> = [
    { label: c.nav.generators, key: 'gen-name', hoverColor: 'hover:text-[#0F7CB8]' },
    { label: c.nav.library, key: 'library', hoverColor: 'hover:text-[#1B8755]' },
    { label: c.nav.nameBook, key: 'name-book', hoverColor: 'hover:text-[#D9466A]' },
    { label: c.nav.guides, key: 'guides', hoverColor: 'hover:text-[#6E48B8]' },
    { label: c.nav.pricing, key: 'pricing', hoverColor: 'hover:text-[#D45B22]' },
  ];

  return (
    <div className={`min-h-screen flex flex-col bg-[#FFFDF7] text-[#1E293B] ${dyslexiaMode ? 'dyslexia-mode' : ''}`}>
      {/* Joyful boy-and-girl rainbow ribbon */}
      <div className="no-print h-2 w-full garden-rainbow-bar" aria-hidden="true" />

      {/* Strict 3-zone Top Bar Contract */}
      <header className="no-print sticky top-0 z-40 bg-gradient-to-r from-[#EAF6FF]/95 via-[#FFFDF7]/95 to-[#FFF0F4]/95 backdrop-blur border-b-2 border-[#CFE6FA]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand wordmark */}
          <a
            href={buildPath(lang, 'home')}
            onClick={linkClick(buildPath(lang, 'home'))}
            className="inline-flex items-center gap-2 font-display text-xl font-bold tracking-tight text-[#0F7CB8] whitespace-nowrap shrink-0"
          >
            <FlowerDotIcon />
            <span>
              Bloom<span className="text-[#D9466A]">Trace</span>
            </span>
          </a>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-[#334155]">
            {navItems.map((item) => (
              <a
                key={item.key}
                href={buildPath(lang, item.key)}
                onClick={linkClick(buildPath(lang, item.key))}
                className={`${item.hoverColor} hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: 1 primary CTA (desktop) / Menu toggle (mobile) */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href={buildPath(lang, 'gen-name')}
              onClick={linkClick(buildPath(lang, 'gen-name'))}
              className="hidden md:inline-flex items-center px-4 py-2 text-sm font-semibold text-white bg-[#0F7CB8] rounded-full hover:bg-[#0B6396] transition-colors whitespace-nowrap shrink-0 shadow-sm"
            >
              {c.nav.cta}
            </a>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Open menu"
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border-2 border-[#B3E0F9] bg-white text-[#0F7CB8]"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu drawer */}
        {menuOpen && (
          <div className="md:hidden bg-gradient-to-b from-[#F0F9FF] to-[#FFF5F8] border-t border-[#CFE6FA] px-4 py-4 space-y-2">
            {navItems.map((item) => (
              <a
                key={item.key}
                href={buildPath(lang, item.key)}
                onClick={linkClick(buildPath(lang, item.key))}
                className={`block py-2.5 px-2 text-base font-semibold text-[#1E293B] ${item.hoverColor} border-b border-white/80`}
              >
                {item.label}
              </a>
            ))}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <a
                href={buildPath(lang, 'gen-name')}
                onClick={linkClick(buildPath(lang, 'gen-name'))}
                className="inline-flex items-center px-4 py-2.5 text-sm font-semibold text-white bg-[#0F7CB8] rounded-full"
              >
                {c.nav.cta}
              </a>
              <a
                href={buildPath(lang, userEmail ? 'account' : 'login')}
                onClick={linkClick(buildPath(lang, userEmail ? 'account' : 'login'))}
                className="inline-flex items-center px-4 py-2.5 text-sm font-semibold text-[#1E293B] bg-white border-2 border-[#D2C0F9] rounded-full"
              >
                {userEmail ? c.nav.account : c.nav.login}
              </a>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Colorful Boy-and-Girl Inclusive Garden Footer */}
      <footer className="no-print border-t-2 border-[#CFE6FA] band-footer">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 font-display text-lg font-bold text-[#0F7CB8]">
                <FlowerDotIcon />
                <span>
                  Bloom<span className="text-[#D9466A]">Trace</span>
                </span>
              </div>
              <p className="text-sm text-[#334155] leading-relaxed">{c.footer.tagline}</p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={onToggleDyslexia}
                  className={`text-xs font-semibold rounded-full px-3.5 py-1.5 border-2 whitespace-nowrap transition-colors ${
                    dyslexiaMode
                      ? 'bg-[#1B8755] text-white border-[#1B8755]'
                      : 'bg-white text-[#1E293B] border-[#AEE5CB] hover:bg-[#E3F8EE]'
                  }`}
                >
                  {c.footer.dyslexiaLabel}
                </button>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-[#0F7CB8] mb-3">{c.footer.colTools}</h3>
              <ul className="space-y-2 text-sm text-[#334155]">
                <li><a href={buildPath(lang, 'gen-name')} onClick={linkClick(buildPath(lang, 'gen-name'))} className="hover:text-[#D9466A]">Name tracing</a></li>
                <li><a href={buildPath(lang, 'gen-letters')} onClick={linkClick(buildPath(lang, 'gen-letters'))} className="hover:text-[#0F7CB8]">Letters A–Z</a></li>
                <li><a href={buildPath(lang, 'gen-numbers')} onClick={linkClick(buildPath(lang, 'gen-numbers'))} className="hover:text-[#1B8755]">Numbers 0–20</a></li>
                <li><a href={buildPath(lang, 'gen-maths')} onClick={linkClick(buildPath(lang, 'gen-maths'))} className="hover:text-[#C27D00]">Math by stage</a></li>
                <li><a href={buildPath(lang, 'gen-mazes')} onClick={linkClick(buildPath(lang, 'gen-mazes'))} className="hover:text-[#6E48B8]">Garden mazes</a></li>
                <li><a href={buildPath(lang, 'gen-logic')} onClick={linkClick(buildPath(lang, 'gen-logic'))} className="hover:text-[#D45B22]">Logic puzzles</a></li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-bold text-[#1B8755] mb-3">{c.footer.colLibrary}</h3>
              <ul className="space-y-2 text-sm text-[#334155]">
                <li><a href={buildPath(lang, 'library')} onClick={linkClick(buildPath(lang, 'library'))} className="hover:text-[#0F7CB8]">120 free worksheets</a></li>
                <li><a href={buildPath(lang, 'level-hub', 'ps')} onClick={linkClick(buildPath(lang, 'level-hub', 'ps'))} className="hover:text-[#D9466A]">Preschool · Age 3</a></li>
                <li><a href={buildPath(lang, 'level-hub', 'ms')} onClick={linkClick(buildPath(lang, 'level-hub', 'ms'))} className="hover:text-[#0F7CB8]">Pre-K · Age 4</a></li>
                <li><a href={buildPath(lang, 'level-hub', 'gs')} onClick={linkClick(buildPath(lang, 'level-hub', 'gs'))} className="hover:text-[#1B8755]">Kindergarten · Age 5</a></li>
                <li><a href={buildPath(lang, 'level-hub', 'cp')} onClick={linkClick(buildPath(lang, 'level-hub', 'cp'))} className="hover:text-[#C27D00]">Grade 1 · Age 6</a></li>
                <li><a href={buildPath(lang, 'level-hub', 'ce1')} onClick={linkClick(buildPath(lang, 'level-hub', 'ce1'))} className="hover:text-[#6E48B8]">Grade 2 · Age 7</a></li>
                <li><a href={buildPath(lang, 'packs')} onClick={linkClick(buildPath(lang, 'packs'))} className="hover:text-[#D45B22]">PDF Packs</a></li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-bold text-[#6E48B8] mb-3">{c.footer.colHelp}</h3>
              <ul className="space-y-2 text-sm text-[#334155]">
                <li><a href={buildPath(lang, 'about')} onClick={linkClick(buildPath(lang, 'about'))} className="hover:text-[#0F7CB8]">About &amp; authors</a></li>
                <li><a href={buildPath(lang, 'contact')} onClick={linkClick(buildPath(lang, 'contact'))} className="hover:text-[#1B8755]">Contact</a></li>
                <li><a href={buildPath(lang, 'faq')} onClick={linkClick(buildPath(lang, 'faq'))} className="hover:text-[#D45B22]">FAQ</a></li>
                <li><a href={buildPath(lang, 'privacy')} onClick={linkClick(buildPath(lang, 'privacy'))} className="hover:text-[#6E48B8]">Privacy (GDPR/COPPA)</a></li>
                <li><a href={buildPath(lang, 'terms')} onClick={linkClick(buildPath(lang, 'terms'))} className="hover:text-[#D9466A]">Terms &amp; refunds</a></li>
                <li><a href={buildPath(lang, 'legal')} onClick={linkClick(buildPath(lang, 'legal'))} className="hover:text-[#0F7CB8]">Legal notice</a></li>
                <li><a href={buildPath(lang, userEmail ? 'account' : 'login')} onClick={linkClick(buildPath(lang, userEmail ? 'account' : 'login'))} className="hover:text-[#1B8755]">{userEmail ? c.nav.account : c.nav.login}</a></li>
                <li><a href={buildPath(lang, 'admin')} onClick={linkClick(buildPath(lang, 'admin'))} className="hover:text-[#6E48B8]">{c.nav.admin}</a></li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-[#CBD5E1]/70 space-y-2 text-xs text-[#334155]">
            <p className="font-medium">{c.complianceBadge}</p>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
              <span>{c.footer.copyright}</span>
              <span>{c.footer.bwNotice} · Ad-free · Browser-local names</span>
            </div>
          </div>
        </div>
        <div className="h-2 w-full garden-rainbow-bar" aria-hidden="true" />
      </footer>
    </div>
  );
};
