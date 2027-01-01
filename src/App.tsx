import { useCallback, useEffect, useMemo, useState } from 'react';
import { AccountView, AdminView, PackDetailView, PacksAndPricingView } from './components/AccountAndAdmin';
import { CompliancePageKey, CompliancePages } from './components/CompliancePages';
import { GeneratorMode, GeneratorsView } from './components/GeneratorsView';
import { HomeView } from './components/HomeView';
import { Layout } from './components/Layout';
import {
  GuideDetailView,
  GuidesIndexView,
  LearningCentreView,
  LibraryView,
  SheetDetailView,
  ThemesGalleryView,
} from './components/LibraryAndHubs';
import { PARENT_GUIDES, PRINTABLE_PACKS } from './data/guidesAndPacks';
import { SheetAge, SheetLevel, SHEETS_CATALOG } from './data/sheetsCatalog';
import { applySeoHead, getRouteSeoMeta, matchRoute } from './lib/routes';
import { injectGa4IfConfigured, injectGscVerificationIfConfigured } from './lib/siteConfig';

interface UserState {
  id: string;
  email: string;
  plan: string;
  children: Array<{ id: string; firstName: string; age: number }>;
  books: Array<{ id: string; childName: string; age: number; theme: string; code: string }>;
  downloads: Array<{ id: string; title: string; createdAt: string }>;
}

export type ColorPalette = 'rainbow' | 'blue' | 'pink';

const LOCAL_NAME_KEY = 'bloomkids_local_child_name';
const LOCAL_DYSLEXIA_KEY = 'bloomkids_dyslexia_mode';
const LOCAL_PALETTE_KEY = 'bloomkids_color_palette';

export default function App() {
  const [pathname, setPathname] = useState(() => {
    try {
      const saved = sessionStorage.getItem('bloomkids_spa_redirect');
      if (saved) {
        sessionStorage.removeItem('bloomkids_spa_redirect');
        const url = new URL(saved, window.location.origin);
        window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
        return url.pathname;
      }
    } catch {
      // ignore storage errors
    }
    return window.location.pathname;
  });
  const [search, setSearch] = useState(() => window.location.search);

  const [childName, setChildName] = useState(() => {
    try {
      return localStorage.getItem(LOCAL_NAME_KEY) || '';
    } catch {
      return '';
    }
  });
  const [dyslexiaMode, setDyslexiaMode] = useState(() => {
    try {
      return localStorage.getItem(LOCAL_DYSLEXIA_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [palette, setPalette] = useState<ColorPalette>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_PALETTE_KEY);
      if (saved === 'blue' || saved === 'pink' || saved === 'rainbow') return saved;
    } catch {
      // ignore
    }
    return 'rainbow';
  });
  const [selectedTheme, setSelectedTheme] = useState<string>('flowers');
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserState | null>(null);
  const [checkoutNotice, setCheckoutNotice] = useState<string | null>(null);

  const route = useMemo(() => matchRoute(pathname, search), [pathname, search]);

  useEffect(() => {
    injectGa4IfConfigured();
    injectGscVerificationIfConfigured();
  }, []);

  useEffect(() => {
    const onPop = () => {
      setPathname(window.location.pathname);
      setSearch(window.location.search);
      setCheckoutNotice(null);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'visit' }),
    }).catch(() => {});
  }, []);

  const navigate = useCallback((nextPath: string) => {
    const url = new URL(nextPath, window.location.origin);
    if (url.pathname !== window.location.pathname || url.search !== window.location.search) {
      window.history.pushState({}, '', `${url.pathname}${url.search}`);
    }
    setPathname(url.pathname);
    setSearch(url.search);
    setCheckoutNotice(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleNameChange = useCallback((val: string) => {
    const clean = val.slice(0, 28);
    setChildName(clean);
    try {
      localStorage.setItem(LOCAL_NAME_KEY, clean);
    } catch {
      // ignore
    }
  }, []);

  const handleToggleDyslexia = useCallback(() => {
    setDyslexiaMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(LOCAL_DYSLEXIA_KEY, next ? '1' : '0');
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const handlePaletteChange = useCallback((next: ColorPalette) => {
    setPalette(next);
    try {
      localStorage.setItem(LOCAL_PALETTE_KEY, next);
    } catch {
      // ignore
    }
  }, []);

  const trackEvent = useCallback((type: 'generate' | 'download' | 'email_signup' | 'checkout_attempt', sheetId?: string) => {
    fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, sheetId }),
    }).catch(() => {});
  }, []);

  const refreshAccount = useCallback(async () => {
    if (!authToken) return;
    const resp = await fetch('/api/account', { headers: { Authorization: `Bearer ${authToken}` } });
    if (resp.ok) setUser(await resp.json());
  }, [authToken]);

  const handleStartCheckout = useCallback(
    (itemId: string) => {
      trackEvent('checkout_attempt');
      const targetPack = PRINTABLE_PACKS.find((p) => p.id === itemId);
      if (targetPack) {
        navigate(`/printable-learning-packs/${targetPack.slugEn}`);
        return;
      }
      setCheckoutNotice('Configure your external checkout URL in src/lib/siteConfig.ts to enable live purchases.');
    },
    [navigate, trackEvent]
  );

  // Per-route unique SEO title, description, canonical, and JSON-LD
  useEffect(() => {
    const origin = window.location.origin;
    const baseSeo = getRouteSeoMeta(route);
    let title = baseSeo.title;
    let description = baseSeo.description;
    const extraSchema: Record<string, unknown>[] = [];

    if (route.key === 'guide-detail') {
      const guide = PARENT_GUIDES.find((g) => g.slugEn === route.param || g.slugFr === route.param);
      if (guide) {
        title = `${guide.titleEn} | bloomkids.org`;
        description = guide.excerptEn;
        extraSchema.push({
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: guide.titleEn,
          description: guide.excerptEn,
          datePublished: guide.publishedDate,
          dateModified: guide.reviewedDate,
          author: { '@type': 'Organization', name: guide.author },
          publisher: { '@type': 'Organization', name: 'bloomkids.org' },
        });
      }
    } else if (route.key === 'pack-detail') {
      const pack = PRINTABLE_PACKS.find((p) => p.slugEn === route.param || p.slugFr === route.param);
      if (pack) {
        title = `${pack.titleEn} | bloomkids.org`;
        description = pack.shortDescEn;
        extraSchema.push({
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: pack.titleEn,
          description: pack.summaryEn,
          brand: { '@type': 'Brand', name: 'bloomkids.org' },
          offers: {
            '@type': 'Offer',
            price: pack.priceUsd.toFixed(2),
            priceCurrency: 'USD',
            url: `${origin}${pathname}`,
          },
        });
      }
    } else if (route.key === 'sheet-detail') {
      const sheet = SHEETS_CATALOG.find((s) => s.slugEn === route.param || s.slugFr === route.param);
      if (sheet) {
        title = `${sheet.titleEn} | bloomkids.org`;
        description = sheet.learningGoalEn;
      }
    }

    const breadcrumbSchema = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
        ...(route.key !== 'home'
          ? [{ '@type': 'ListItem', position: 2, name: baseSeo.breadcrumbLabel, item: `${origin}${pathname}` }]
          : []),
      ],
    };

    applySeoHead({
      title,
      description,
      canonicalPath: pathname,
      schema: extraSchema.length > 0 ? [breadcrumbSchema, ...extraSchema] : breadcrumbSchema,
    });
  }, [pathname, route]);

  const generatorModes: GeneratorMode[] = [
    'gen-name',
    'gen-full-name',
    'gen-letters',
    'gen-numbers',
    'gen-shapes',
    'gen-colours',
    'gen-words',
    'gen-handwriting',
    'gen-maths',
    'gen-mazes',
    'gen-logic',
    'name-book',
  ];

  const renderContent = () => {
    if (route.key === 'home') {
      return (
        <HomeView
          lang="en"
          childName={childName}
          palette={palette}
          onPaletteChange={handlePaletteChange}
          onNameChange={handleNameChange}
          onNavigate={navigate}
          onTrackEvent={trackEvent}
        />
      );
    }

    if (generatorModes.includes(route.key as GeneratorMode)) {
      const queryTheme = route.query.get('theme') || selectedTheme;
      return (
        <GeneratorsView
          lang="en"
          mode={route.key as GeneratorMode}
          initialName={childName}
          initialTheme={queryTheme}
          palette={palette}
          onPaletteChange={handlePaletteChange}
          onNameChange={handleNameChange}
          onNavigate={navigate}
          onTrackEvent={trackEvent}
          authToken={authToken}
          onStartCheckout={handleStartCheckout}
          checkoutNotice={checkoutNotice}
        />
      );
    }

    if (route.key === 'learning-centre') {
      return <LearningCentreView lang="en" onNavigate={navigate} />;
    }

    if (route.key === 'themes') {
      return <ThemesGalleryView lang="en" onSelectTheme={setSelectedTheme} onNavigate={navigate} />;
    }

    if (route.key === 'library') {
      return <LibraryView lang="en" query={route.query} onNavigate={navigate} />;
    }

    if (route.key === 'age-hub') {
      const raw = route.param || '4-5-years';
      const firstNum = parseInt(raw, 10);
      const mappedAge = ([3, 4, 5, 6, 7].includes(firstNum) ? firstNum : firstNum === 2 ? 3 : 4) as SheetAge;
      const prettyLabel = raw.replace(/-/g, ' ');
      return <LibraryView lang="en" query={route.query} fixedAge={mappedAge} fixedAgeLabel={`Ages ${prettyLabel}`} onNavigate={navigate} />;
    }

    if (route.key === 'level-hub') {
      const up = (route.param || 'GS').toUpperCase();
      const validLevel = (['PS', 'MS', 'GS', 'CP', 'CE1'].includes(up) ? up : 'GS') as SheetLevel;
      return <LibraryView lang="en" query={route.query} fixedLevel={validLevel} onNavigate={navigate} />;
    }

    if (route.key === 'sheet-detail') {
      const sheet = SHEETS_CATALOG.find((s) => s.slugEn === route.param || s.slugFr === route.param);
      if (!sheet) return <CompliancePages lang="en" page="not-found" onNavigate={navigate} />;
      return (
        <SheetDetailView
          lang="en"
          sheet={sheet}
          childName={childName}
          onNameChange={handleNameChange}
          onNavigate={navigate}
          onTrackDownload={(id) => trackEvent('download', id)}
        />
      );
    }

    if (route.key === 'guides') {
      return <GuidesIndexView lang="en" onNavigate={navigate} />;
    }

    if (route.key === 'guide-detail') {
      const guide = PARENT_GUIDES.find((g) => g.slugEn === route.param || g.slugFr === route.param);
      if (!guide) return <CompliancePages lang="en" page="not-found" onNavigate={navigate} />;
      return <GuideDetailView lang="en" guide={guide} onNavigate={navigate} />;
    }

    if (route.key === 'packs' || route.key === 'pricing') {
      return (
        <PacksAndPricingView
          lang="en"
          showPacksOnly={route.key === 'packs'}
          onStartCheckout={handleStartCheckout}
          checkoutNotice={checkoutNotice}
          onNavigate={navigate}
        />
      );
    }

    if (route.key === 'pack-detail') {
      const pack = PRINTABLE_PACKS.find((p) => p.slugEn === route.param || p.slugFr === route.param);
      if (!pack) return <CompliancePages lang="en" page="not-found" onNavigate={navigate} />;
      return (
        <PackDetailView
          lang="en"
          pack={pack}
          onStartCheckout={handleStartCheckout}
          checkoutNotice={checkoutNotice}
          onNavigate={navigate}
        />
      );
    }

    if (route.key === 'login' || route.key === 'signup' || route.key === 'account') {
      return (
        <AccountView
          lang="en"
          mode={route.key}
          token={authToken}
          user={user}
          onAuthSuccess={(tok, usr) => {
            setAuthToken(tok);
            setUser(usr);
          }}
          onLogout={() => {
            setAuthToken(null);
            setUser(null);
          }}
          onRefreshAccount={refreshAccount}
          onNavigate={navigate}
        />
      );
    }

    if (route.key === 'admin') {
      return <AdminView lang="en" />;
    }

    return <CompliancePages lang="en" page={route.key as CompliancePageKey} onNavigate={navigate} />;
  };

  return (
    <Layout
      lang="en"
      routeKey={route.key}
      dyslexiaMode={dyslexiaMode}
      onToggleDyslexia={handleToggleDyslexia}
      palette={palette}
      onPaletteChange={handlePaletteChange}
      onNavigate={navigate}
      userEmail={user?.email}
    >
      {renderContent()}
    </Layout>
  );
}
