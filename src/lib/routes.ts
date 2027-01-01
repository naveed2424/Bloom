export type Lang = 'en';

export type RouteKey =
  | 'home'
  | 'gen-name'
  | 'gen-letters'
  | 'gen-numbers'
  | 'gen-maths'
  | 'gen-mazes'
  | 'gen-logic'
  | 'name-book'
  | 'packs'
  | 'pack-detail'
  | 'pricing'
  | 'library'
  | 'sheet-detail'
  | 'age-hub'
  | 'level-hub'
  | 'guides'
  | 'guide-detail'
  | 'account'
  | 'login'
  | 'signup'
  | 'admin'
  | 'about'
  | 'contact'
  | 'faq'
  | 'privacy'
  | 'terms'
  | 'legal'
  | 'not-found';

export interface RouteMatch {
  lang: Lang;
  key: RouteKey;
  param?: string;
  query: URLSearchParams;
}

const PATHS: Record<
  Exclude<RouteKey, 'pack-detail' | 'sheet-detail' | 'age-hub' | 'level-hub' | 'guide-detail' | 'not-found'>,
  string
> = {
  home: '/',
  'gen-name': '/name-tracing-generator',
  'gen-letters': '/letter-tracing-generator',
  'gen-numbers': '/number-tracing-generator',
  'gen-maths': '/math-worksheet-generator',
  'gen-mazes': '/maze-generator',
  'gen-logic': '/logic-puzzles',
  'name-book': '/personalized-name-book',
  packs: '/packs',
  pricing: '/pricing',
  library: '/worksheets',
  guides: '/guides',
  account: '/account',
  login: '/login',
  signup: '/signup',
  admin: '/admin',
  about: '/about',
  contact: '/contact',
  faq: '/faq',
  privacy: '/privacy',
  terms: '/terms',
  legal: '/legal-notice',
};

const BASE_PATH = import.meta.env.BASE_URL.replace(/\/$/, '');

export function buildPath(_lang: Lang, key: RouteKey, param?: string, query?: string): string {
  let path = '/';
  if (key === 'pack-detail') path = `/packs/${param || ''}`;
  else if (key === 'sheet-detail') path = `/worksheets/${param || ''}`;
  else if (key === 'age-hub') path = `/worksheets-by-age/${param || '4-years'}`;
  else if (key === 'level-hub') path = `/levels/${param || 'gs'}`;
  else if (key === 'guide-detail') path = `/guides/${param || ''}`;
  else if (key === 'not-found') path = '/404';
  else path = PATHS[key];
  const basePath = `${BASE_PATH}${path}`;
  return query ? `${basePath}?${query}` : basePath;
}

export function matchRoute(rawPathname: string, rawSearch = ''): RouteMatch {
  let clean = rawPathname || '/';
  if (BASE_PATH && (clean === BASE_PATH || clean.startsWith(`${BASE_PATH}/`))) {
    clean = clean.slice(BASE_PATH.length) || '/';
  }
  clean = clean.length > 1 ? clean.replace(/\/+$/, '') : clean;
  // Gracefully map any legacy /en prefix back to clean root English URLs
  if (clean === '/en') clean = '/';
  else if (clean.startsWith('/en/')) clean = clean.slice(3);

  const query = new URLSearchParams(rawSearch.startsWith('?') ? rawSearch.slice(1) : rawSearch);

  for (const [k, p] of Object.entries(PATHS)) {
    if (clean === p) return { lang: 'en', key: k as RouteKey, query };
  }
  if (clean.startsWith('/packs/')) return { lang: 'en', key: 'pack-detail', param: clean.slice('/packs/'.length), query };
  if (clean.startsWith('/worksheets/')) return { lang: 'en', key: 'sheet-detail', param: clean.slice('/worksheets/'.length), query };
  if (clean.startsWith('/worksheets-by-age/')) return { lang: 'en', key: 'age-hub', param: clean.slice('/worksheets-by-age/'.length), query };
  if (clean.startsWith('/levels/')) return { lang: 'en', key: 'level-hub', param: clean.slice('/levels/'.length), query };
  if (clean.startsWith('/guides/')) return { lang: 'en', key: 'guide-detail', param: clean.slice('/guides/'.length), query };

  // Friendly long-tail SEO landing paths
  if (clean === '/personalized-name-tracing-worksheet-free' || clean === '/preschool-name-practice-printable') {
    return { lang: 'en', key: 'gen-name', query };
  }
  if (clean === '/kindergarten-addition-worksheets-printable') return { lang: 'en', key: 'gen-maths', query };
  if (clean === '/maze-for-5-year-old-printable') return { lang: 'en', key: 'gen-mazes', query };
  if (clean === '/color-by-number-kindergarten') return { lang: 'en', key: 'gen-logic', query };

  return { lang: 'en', key: 'not-found', query };
}

export function applySeoHead(opts: {
  title: string;
  description: string;
  canonicalPath: string;
  schema?: Record<string, unknown> | Record<string, unknown>[];
}) {
  document.documentElement.lang = 'en';
  document.title = opts.title;

  const setMeta = (selector: string, attr: string, value: string) => {
    let el = document.querySelector(selector);
    if (!el) {
      el = document.createElement('meta');
      if (selector.includes('property=')) {
        const match = selector.match(/property="([^"]+)"/);
        if (match) el.setAttribute('property', match[1]);
      } else {
        const match = selector.match(/name="([^"]+)"/);
        if (match) el.setAttribute('name', match[1]);
      }
      document.head.appendChild(el);
    }
    el.setAttribute(attr, value);
  };

  setMeta('meta[name="description"]', 'content', opts.description);
  setMeta('meta[property="og:title"]', 'content', opts.title);
  setMeta('meta[property="og:description"]', 'content', opts.description);
  setMeta('meta[name="twitter:title"]', 'content', opts.title);
  setMeta('meta[name="twitter:description"]', 'content', opts.description);

  const origin = window.location.origin;
  let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.appendChild(link);
  }
  link.href = `${origin}${opts.canonicalPath}`;

  const existing = document.getElementById('bloomtrace-dynamic-ld');
  if (existing) existing.remove();
  if (opts.schema) {
    const script = document.createElement('script');
    script.id = 'bloomtrace-dynamic-ld';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(opts.schema);
    document.head.appendChild(script);
  }
}
