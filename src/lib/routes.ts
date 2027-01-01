export type Lang = 'en';

export type RouteKey =
  | 'home'
  | 'gen-name'
  | 'gen-full-name'
  | 'gen-letters'
  | 'gen-numbers'
  | 'gen-shapes'
  | 'gen-colours'
  | 'gen-words'
  | 'gen-handwriting'
  | 'gen-maths'
  | 'gen-mazes'
  | 'gen-logic'
  | 'name-book'
  | 'learning-centre'
  | 'themes'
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
  | 'cookie-policy'
  | 'disclaimer'
  | 'copyright'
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
  'gen-name': '/name-tracing',
  'gen-full-name': '/first-and-last-name-tracing',
  'gen-letters': '/alphabet-tracing',
  'gen-numbers': '/number-tracing',
  'gen-shapes': '/shape-tracing',
  'gen-colours': '/colour-learning',
  'gen-words': '/word-tracing',
  'gen-handwriting': '/handwriting-practice',
  'gen-maths': '/math-worksheet-generator',
  'gen-mazes': '/maze-generator',
  'gen-logic': '/logic-puzzles',
  'name-book': '/personalized-name-book',
  'learning-centre': '/learning-centre',
  themes: '/themes',
  packs: '/printable-learning-packs',
  pricing: '/pricing',
  library: '/worksheets',
  guides: '/blog',
  account: '/account',
  login: '/login',
  signup: '/signup',
  admin: '/admin',
  about: '/about',
  contact: '/contact',
  faq: '/faq',
  privacy: '/privacy-policy',
  terms: '/terms-and-conditions',
  'cookie-policy': '/cookie-policy',
  disclaimer: '/disclaimer',
  copyright: '/copyright-notice',
  legal: '/legal-notice',
};

// Preserve GitHub Pages subpath deployment support
const BASE_PATH = import.meta.env.BASE_URL.replace(/\/$/, '');

export function buildPath(_lang: Lang, key: RouteKey, param?: string, query?: string): string {
  let path = '/';
  if (key === 'pack-detail') path = `/printable-learning-packs/${param || ''}`;
  else if (key === 'sheet-detail') path = `/worksheets/${param || ''}`;
  else if (key === 'age-hub') path = `/worksheets-by-age/${param || '4-5-years'}`;
  else if (key === 'level-hub') path = `/levels/${param || 'gs'}`;
  else if (key === 'guide-detail') path = `/blog/${param || ''}`;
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

  // Legacy route aliases so existing links & bookmarks keep working
  const aliases: Record<string, RouteKey> = {
    '/name-tracing-generator': 'gen-name',
    '/letter-tracing-generator': 'gen-letters',
    '/number-tracing-generator': 'gen-numbers',
    '/personalized-name-tracing-worksheet-free': 'gen-name',
    '/preschool-name-practice-printable': 'gen-name',
    '/kindergarten-addition-worksheets-printable': 'gen-maths',
    '/maze-for-5-year-old-printable': 'gen-mazes',
    '/color-by-number-kindergarten': 'gen-logic',
    '/packs': 'packs',
    '/guides': 'guides',
    '/privacy': 'privacy',
    '/terms': 'terms',
  };
  if (aliases[clean]) return { lang: 'en', key: aliases[clean], query };

  if (clean.startsWith('/printable-learning-packs/')) {
    return { lang: 'en', key: 'pack-detail', param: clean.slice('/printable-learning-packs/'.length), query };
  }
  if (clean.startsWith('/packs/')) {
    return { lang: 'en', key: 'pack-detail', param: clean.slice('/packs/'.length), query };
  }
  if (clean.startsWith('/worksheets/')) {
    return { lang: 'en', key: 'sheet-detail', param: clean.slice('/worksheets/'.length), query };
  }
  if (clean.startsWith('/worksheets-by-age/')) {
    return { lang: 'en', key: 'age-hub', param: clean.slice('/worksheets-by-age/'.length), query };
  }
  if (clean.startsWith('/levels/')) {
    return { lang: 'en', key: 'level-hub', param: clean.slice('/levels/'.length), query };
  }
  if (clean.startsWith('/blog/')) {
    return { lang: 'en', key: 'guide-detail', param: clean.slice('/blog/'.length), query };
  }
  if (clean.startsWith('/guides/')) {
    return { lang: 'en', key: 'guide-detail', param: clean.slice('/guides/'.length), query };
  }

  return { lang: 'en', key: 'not-found', query };
}

export interface RouteSeoMeta {
  title: string;
  description: string;
  breadcrumbLabel: string;
}

export function getRouteSeoMeta(route: RouteMatch): RouteSeoMeta {
  const map: Record<RouteKey, RouteSeoMeta> = {
    home: {
      title: 'bloomkids.org — Free Personalised Worksheets & Creative Learning Tools',
      description:
        'Create bright, personalised name tracing sheets, alphabet practice, numbers, shapes, colours, math, and puzzles for children aged 2–8. Free US Letter & A4 PDFs.',
      breadcrumbLabel: 'Home',
    },
    'gen-name': {
      title: 'Free Name Tracing Worksheet Generator | bloomkids.org',
      description: 'Personalise dotted, dashed, grey, solid, or blank name tracing worksheets with fun flower & adventure themes and batch up to 60 student names.',
      breadcrumbLabel: 'Name Tracing Generator',
    },
    'gen-full-name': {
      title: 'First & Last Name Tracing Generator | bloomkids.org',
      description: 'Practise spacing between first and last names on clear three-line handwriting guides. Export US Letter or A4 PDFs instantly.',
      breadcrumbLabel: 'First & Last Name Tracing',
    },
    'gen-letters': {
      title: 'Alphabet Tracing Worksheets A–Z | bloomkids.org',
      description: 'Generate colourful uppercase, lowercase, paired cases, or cursive alphabet tracing sheets with picture word guides.',
      breadcrumbLabel: 'Alphabet Tracing',
    },
    'gen-numbers': {
      title: 'Number Tracing Worksheets (0–100) | bloomkids.org',
      description: 'Free counting dots and numeral tracing worksheets covering 0–5, 0–10, 11–20, 0–50, and 0–100 in US Letter & A4 PDF.',
      breadcrumbLabel: 'Number Tracing',
    },
    'gen-shapes': {
      title: 'Shape Tracing Worksheets for Kids | bloomkids.org',
      description: 'Print dashed circle, square, triangle, rectangle, star, heart, and oval tracing sheets for joyful pencil control practice.',
      breadcrumbLabel: 'Shape Tracing',
    },
    'gen-colours': {
      title: 'Colour Learning Worksheets for Preschool | bloomkids.org',
      description: 'Create colour recognition, word matching, and simple outline colouring pages for toddlers and preschoolers.',
      breadcrumbLabel: 'Colour Learning',
    },
    'gen-words': {
      title: 'Custom Word Tracing Worksheet Generator | bloomkids.org',
      description: 'Type sight words, family names, or spelling lists to make instant tracing pages with adjustable repetitions.',
      breadcrumbLabel: 'Word Tracing',
    },
    'gen-handwriting': {
      title: 'Handwriting Sentence Practice Generator | bloomkids.org',
      description: 'Turn custom sentences into clean three-line copywriting worksheets with guided tracing and independent blank rows.',
      breadcrumbLabel: 'Handwriting Practice',
    },
    'gen-maths': {
      title: 'Visual Math Worksheet Generator | bloomkids.org',
      description: 'Fresh counting, comparing, number bonds, addition, subtraction, and multiplication sheets with printable answer keys.',
      breadcrumbLabel: 'Math Worksheets',
    },
    'gen-mazes': {
      title: 'Free Printable Maze Generator | bloomkids.org',
      description: 'Create easy, medium, or challenge printable mazes for kids aged 4–8 with optional solution keys.',
      breadcrumbLabel: 'Maze Generator',
    },
    'gen-logic': {
      title: 'Kids Logic Puzzles & Brain Games | bloomkids.org',
      description: 'Generate Kid Sudoku, arrow coding, odd-one-out, matching pairs, symmetry grids, colour-by-number, and name puzzles.',
      breadcrumbLabel: 'Logic Puzzles',
    },
    'name-book': {
      title: 'Personalized Name Activity Book | bloomkids.org',
      description: 'Build a multi-page printable PDF booklet featuring your child’s name on the cover, tracing pages, letters, and certificate.',
      breadcrumbLabel: 'Personalized Name Book',
    },
    'learning-centre': {
      title: 'Early Learning Centre (Ages 2–8) | bloomkids.org',
      description: 'Explore gentle early learning guides and recommended free printable tools organised by age from 2 to 8 years.',
      breadcrumbLabel: 'Learning Centre',
    },
    themes: {
      title: '12 Colourful Worksheet Themes | bloomkids.org',
      description: 'Choose from flowers, butterflies, animals, dinosaurs, space, ocean, vehicles, farm, nature, and seasonal worksheet themes.',
      breadcrumbLabel: 'Themes Gallery',
    },
    packs: {
      title: 'Printable Learning Packs & Workbooks | bloomkids.org',
      description: 'Browse curated digital PDF workbooks and bundles for preschool, kindergarten, and early primary learners.',
      breadcrumbLabel: 'Printable Learning Packs',
    },
    'pack-detail': {
      title: 'Printable Learning Pack | bloomkids.org',
      description: 'Detailed learning objectives and printable contents for this bloomkids.org digital PDF pack.',
      breadcrumbLabel: 'Pack Details',
    },
    pricing: {
      title: 'Learning Packs & Pricing | bloomkids.org',
      description: 'All web generators and 120 worksheets are completely free. Explore optional curated digital PDF workbooks.',
      breadcrumbLabel: 'Pricing',
    },
    library: {
      title: '120 Free Printable Worksheets Library | bloomkids.org',
      description: 'Search and filter 120 free kids worksheets by age, stage, skill, and theme. Ready for US Letter & A4 printing.',
      breadcrumbLabel: 'Worksheets Library',
    },
    'sheet-detail': {
      title: 'Free Printable Worksheet | bloomkids.org',
      description: 'Preview, personalise with a child’s name, and download this free printable worksheet as a PDF.',
      breadcrumbLabel: 'Worksheet',
    },
    'age-hub': {
      title: 'Free Worksheets by Age | bloomkids.org',
      description: 'Printable early learning worksheets grouped by age with general guidance for parents and teachers.',
      breadcrumbLabel: 'Worksheets by Age',
    },
    'level-hub': {
      title: 'Free Worksheets by Learning Stage | bloomkids.org',
      description: 'Find age-friendly printable worksheets matched to toddler, preschool, pre-K, kindergarten, and early primary learners.',
      breadcrumbLabel: 'Learning Stage',
    },
    guides: {
      title: 'Early Learning Blog & Guides | bloomkids.org',
      description: 'Practical, honest articles for parents and teachers on name tracing, fine motor skills, letters, numbers, and screen-free play.',
      breadcrumbLabel: 'Blog',
    },
    'guide-detail': {
      title: 'Early Learning Article | bloomkids.org',
      description: 'Practical guide from the bloomkids.org Editorial Team for parents and early educators.',
      breadcrumbLabel: 'Article',
    },
    account: {
      title: 'Parent Account | bloomkids.org',
      description: 'Manage optional saved names and booklet reference codes for adult account holders.',
      breadcrumbLabel: 'Account',
    },
    login: {
      title: 'Parent Sign In | bloomkids.org',
      description: 'Optional adult sign-in for bloomkids.org deployments with server accounts enabled.',
      breadcrumbLabel: 'Sign In',
    },
    signup: {
      title: 'Create Parent Account | bloomkids.org',
      description: 'Optional adult account registration. Free generators never require sign-up.',
      breadcrumbLabel: 'Sign Up',
    },
    admin: {
      title: 'Admin Overview | bloomkids.org',
      description: 'Protected administrator view for bloomkids.org server deployments.',
      breadcrumbLabel: 'Admin',
    },
    about: {
      title: 'About bloomkids.org — Little Steps. Beautiful Learning.',
      description: 'Learn how bloomkids.org builds private, cheerful, browser-local printable worksheets for families and teachers.',
      breadcrumbLabel: 'About',
    },
    contact: {
      title: 'Contact bloomkids.org',
      description: 'Reach out to the bloomkids.org team with questions, classroom printing ideas, or feedback.',
      breadcrumbLabel: 'Contact',
    },
    faq: {
      title: 'Frequently Asked Questions | bloomkids.org',
      description: 'Answers about free downloads, privacy, US Letter & A4 printing, classroom batching, and ink-saving mode.',
      breadcrumbLabel: 'FAQ',
    },
    privacy: {
      title: 'Privacy Policy | bloomkids.org',
      description: 'How bloomkids.org protects children’s privacy with browser-local personalisation and zero child accounts.',
      breadcrumbLabel: 'Privacy Policy',
    },
    terms: {
      title: 'Terms & Conditions | bloomkids.org',
      description: 'Permitted home and classroom use terms for bloomkids.org worksheets and digital products.',
      breadcrumbLabel: 'Terms & Conditions',
    },
    'cookie-policy': {
      title: 'Cookie Policy | bloomkids.org',
      description: 'Plain-language details about browser storage and optional analytics on bloomkids.org.',
      breadcrumbLabel: 'Cookie Policy',
    },
    disclaimer: {
      title: 'Educational Disclaimer | bloomkids.org',
      description: 'General early-learning practice guidance and adult supervision notice for bloomkids.org.',
      breadcrumbLabel: 'Disclaimer',
    },
    copyright: {
      title: 'Copyright & IP Notice | bloomkids.org',
      description: 'Copyright notice and open-license typography acknowledgements for bloomkids.org.',
      breadcrumbLabel: 'Copyright Notice',
    },
    legal: {
      title: 'Legal Notice | bloomkids.org',
      description: 'Publisher details and policy links for bloomkids.org.',
      breadcrumbLabel: 'Legal Notice',
    },
    'not-found': {
      title: 'Page Not Found | bloomkids.org',
      description: 'We could not find that page. Explore our free worksheet generators and printable library.',
      breadcrumbLabel: 'Not Found',
    },
  };
  return map[route.key];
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

  const existing = document.getElementById('bloomkids-dynamic-ld');
  if (existing) existing.remove();
  if (opts.schema) {
    const script = document.createElement('script');
    script.id = 'bloomkids-dynamic-ld';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(opts.schema);
    document.head.appendChild(script);
  }
}
