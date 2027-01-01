import { useCallback, useEffect, useMemo, useState } from 'react';
import { AccountView, AdminView, PackDetailView, PacksAndPricingView } from './components/AccountAndAdmin';
import { CompliancePages } from './components/CompliancePages';
import { GeneratorsView } from './components/GeneratorsView';
import { HomeView } from './components/HomeView';
import { Layout } from './components/Layout';
import { GuideDetailView, GuidesIndexView, LibraryView, SheetDetailView } from './components/LibraryAndHubs';
import { PARENT_GUIDES, PRINTABLE_PACKS } from './data/guidesAndPacks';
import { SheetAge, SheetLevel, SHEETS_CATALOG } from './data/sheetsCatalog';
import { applySeoHead, buildPath, matchRoute } from './lib/routes';

interface UserState {
  id: string;
  email: string;
  plan: string;
  children: Array<{ id: string; firstName: string; age: number }>;
  books: Array<{ id: string; childName: string; age: number; theme: string; code: string }>;
  downloads: Array<{ id: string; title: string; createdAt: string }>;
}

const LOCAL_NAME_KEY = 'bloomtrace_local_child_name';
const LOCAL_DYSLEXIA_KEY = 'bloomtrace_dyslexia_mode';

export default function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname);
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

  const [authToken, setAuthToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserState | null>(null);
  const [checkoutNotice, setCheckoutNotice] = useState<string | null>(null);

  const route = useMemo(() => matchRoute(pathname, search), [pathname, search]);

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
      // ignore storage errors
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
    async (itemId: string) => {
      setCheckoutNotice(null);
      trackEvent('checkout_attempt');
      try {
        const resp = await fetch('/api/checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ itemId, currency: 'USD' }),
        });
        const data = await resp.json();
        if (resp.ok && data.url) {
          window.location.assign(data.url);
          return;
        }
        setCheckoutNotice(
          data.message || data.error || 'Stripe checkout is not enabled yet. No card has been charged.'
        );
      } catch {
        setCheckoutNotice('Checkout service temporarily unavailable. No card has been charged.');
      }
    },
    [trackEvent]
  );

  useEffect(() => {
    applySeoHead({
      title: 'BloomTrace – Free Printable Kids Worksheets & Name Tracing',
      description: 'Create colorful personalized kids worksheets with your child’s name, flowers, and butterflies. 120 free printables for ages 3–8.',
      canonicalPath: pathname,
      schema: {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'BloomTrace', item: `${window.location.origin}/` },
          { '@type': 'ListItem', position: 2, name: route.key, item: `${window.location.origin}${pathname}` },
        ],
      },
    });
  }, [pathname, route.key]);

  const renderContent = () => {
    if (route.key === 'home') {
      return (
        <HomeView
          lang="en"
          childName={childName}
          onNameChange={handleNameChange}
          onNavigate={navigate}
          onTrackEvent={trackEvent}
        />
      );
    }

    if (
      route.key === 'gen-name' ||
      route.key === 'gen-letters' ||
      route.key === 'gen-numbers' ||
      route.key === 'gen-maths' ||
      route.key === 'gen-mazes' ||
      route.key === 'gen-logic' ||
      route.key === 'name-book'
    ) {
      return (
        <GeneratorsView
          lang="en"
          mode={route.key}
          initialName={childName}
          onNameChange={handleNameChange}
          onNavigate={navigate}
          onTrackEvent={trackEvent}
          authToken={authToken}
          onStartCheckout={handleStartCheckout}
          checkoutNotice={checkoutNotice}
        />
      );
    }

    if (route.key === 'library') {
      return <LibraryView lang="en" query={route.query} onNavigate={navigate} />;
    }

    if (route.key === 'age-hub') {
      const num = parseInt(route.param || '4', 10);
      const validAge = ([3, 4, 5, 6, 7].includes(num) ? num : 4) as SheetAge;
      return <LibraryView lang="en" query={route.query} fixedAge={validAge} onNavigate={navigate} />;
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

    return <CompliancePages lang="en" page={route.key} onNavigate={navigate} />;
  };

  return (
    <Layout
      lang="en"
      routeKey={route.key}
      dyslexiaMode={dyslexiaMode}
      onToggleDyslexia={handleToggleDyslexia}
      onNavigate={navigate}
      userEmail={user?.email}
    >
      {renderContent()}
    </Layout>
  );
}
