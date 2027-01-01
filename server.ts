import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { z } from 'zod';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, fs.existsSync(path.resolve(__dirname, 'index.html')) ? '.' : '..');
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'app-store.json');

// Security: keep session signing secret in env with ephemeral random fallback (never hardcoded)
const SESSION_SECRET = process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
  ? process.env.SESSION_SECRET
  : crypto.randomBytes(32).toString('hex');

interface ChildProfile {
  id: string;
  firstName: string;
  age: number;
  createdAt: string;
}

interface DownloadEntry {
  id: string;
  sheetId: string;
  title: string;
  kind: string;
  createdAt: string;
}

interface SavedBook {
  id: string;
  childName: string;
  age: number;
  theme: string;
  cursive: boolean;
  code: string;
  createdAt: string;
}

interface UserRecord {
  id: string;
  email: string;
  passwordHash: string;
  passwordSalt: string;
  plan: 'free' | 'premium' | 'teacher';
  createdAt: string;
  children: ChildProfile[];
  downloads: DownloadEntry[];
  books: SavedBook[];
}

interface NewsletterSubscriber {
  id: string;
  email: string;
  childAge: number;
  lang: 'fr' | 'en';
  confirmed: boolean;
  token: string;
  createdAt: string;
}

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
}

interface OrderRecord {
  id: string;
  userId: string | null;
  itemId: string;
  amountCents: number;
  currency: 'EUR' | 'USD';
  status: 'paid' | 'refunded' | 'pending';
  stripeSessionId: string;
  createdAt: string;
}

interface AppStore {
  adminHash: string | null;
  adminSalt: string | null;
  users: UserRecord[];
  subscribers: NewsletterSubscriber[];
  messages: ContactMessage[];
  orders: OrderRecord[];
  errors: Array<{ id: string; message: string; at: string }>;
  funnel: {
    visit: number;
    generate: number;
    download: number;
    email_signup: number;
    checkout_attempt: number;
  };
  topSheets: Record<string, number>;
}

const DEFAULT_STORE: AppStore = {
  adminHash: null,
  adminSalt: null,
  users: [],
  subscribers: [],
  messages: [],
  orders: [],
  errors: [],
  funnel: {
    visit: 0,
    generate: 0,
    download: 0,
    email_signup: 0,
    checkout_attempt: 0,
  },
  topSheets: {},
};

function ensureStore(): AppStore {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) return { ...DEFAULT_STORE };
    if (!fs.existsSync(STORE_PATH)) {
      fs.writeFileSync(STORE_PATH, JSON.stringify(DEFAULT_STORE, null, 2), 'utf8');
      return JSON.parse(JSON.stringify(DEFAULT_STORE));
    }
    const parsed = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
    return {
      ...DEFAULT_STORE,
      ...parsed,
      funnel: { ...DEFAULT_STORE.funnel, ...(parsed.funnel || {}) },
    };
  } catch {
    return JSON.parse(JSON.stringify(DEFAULT_STORE));
  }
}

function saveStore(store: AppStore) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) return;
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const s = salt || crypto.randomBytes(16).toString('hex');
  const h = crypto.scryptSync(password, s, 64).toString('hex');
  return { hash: h, salt: s };
}

function verifyPassword(password: string, storedHash: string, storedSalt: string): boolean {
  const check = crypto.scryptSync(password, storedSalt, 64);
  const target = Buffer.from(storedHash, 'hex');
  if (check.length !== target.length) return false;
  return crypto.timingSafeEqual(check, target);
}

function signToken(payload: { sub: string; role: 'user' | 'admin'; exp: number }): string {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifyToken(token: string | undefined): { sub: string; role: 'user' | 'admin'; exp: number } | null {
  if (!token || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function extractBearer(req: Request): string | undefined {
  const h = req.headers.authorization;
  if (!h || !h.startsWith('Bearer ')) return undefined;
  return h.slice(7).trim();
}

// Lightweight rate limiter per IP
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function rateLimit(maxPerMin: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || 'anon';
    const key = `${req.path}:${ip}`;
    const now = Date.now();
    const bucket = rateBuckets.get(key);
    if (!bucket || now > bucket.resetAt) {
      rateBuckets.set(key, { count: 1, resetAt: now + 60_000 });
      return next();
    }
    if (bucket.count >= maxPerMin) {
      return res.status(429).json({ error: 'Too many requests. Please try again in a minute.' });
    }
    bucket.count += 1;
    return next();
  };
}

// Optional transactional email via Resend API when env vars exist
async function sendEmailIfConfigured(to: string, subject: string, text: string): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) return false;
  try {
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from, to, subject, text }),
    });
    return resp.ok;
  } catch {
    return false;
  }
}

const CATALOG_PRICES: Record<string, { label: string; amountUsd: number; mode: 'payment' | 'subscription'; envKey: string }> = {
  'name-book': { label: 'Personalized Name Book (PDF)', amountUsd: 5.99, mode: 'payment', envKey: 'STRIPE_PRICE_NAME_BOOK' },
  'pack-rentree-ps-ms': { label: 'Preschool Starter Pack (Ages 3–5)', amountUsd: 5.49, mode: 'payment', envKey: 'STRIPE_PRICE_PACK_RENTREE' },
  'pack-cursive-gs-cp': { label: 'Complete Cursive Handwriting Pack', amountUsd: 7.49, mode: 'payment', envKey: 'STRIPE_PRICE_PACK_CURSIVE' },
  'pack-logique-defis': { label: 'Screen-Free Logic & Brain Pack', amountUsd: 6.49, mode: 'payment', envKey: 'STRIPE_PRICE_PACK_LOGIQUE' },
  'pack-super-cahier': { label: 'Complete Family Printable Bundle', amountUsd: 10.99, mode: 'payment', envKey: 'STRIPE_PRICE_PACK_BUNDLE' },
  'plan-premium-monthly': { label: 'Family Premium (monthly)', amountUsd: 5.49, mode: 'subscription', envKey: 'STRIPE_PRICE_PREMIUM_MONTHLY' },
  'plan-premium-yearly': { label: 'Family Premium (yearly)', amountUsd: 43.99, mode: 'subscription', envKey: 'STRIPE_PRICE_PREMIUM_YEARLY' },
  'plan-teacher-monthly': { label: 'Teacher Classroom Plan (monthly)', amountUsd: 8.99, mode: 'subscription', envKey: 'STRIPE_PRICE_TEACHER_MONTHLY' },
};

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  // Security headers compatible with iframe preview
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Stripe webhook endpoint receives raw body before json middleware
  app.post('/api/stripe/webhook', express.raw({ type: 'application/json' }), (req, res) => {
    const secret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!secret) {
      return res.status(503).json({ error: 'STRIPE_WEBHOOK_NOT_CONFIGURED' });
    }
    const sig = req.headers['stripe-signature'];
    if (typeof sig !== 'string') {
      return res.status(400).json({ error: 'Missing stripe-signature header' });
    }
    // Verify HMAC-SHA256 Stripe webhook timestamp + payload signature
    const parts = Object.fromEntries(sig.split(',').map((kv) => kv.split('=')));
    if (!parts.t || !parts.v1) {
      return res.status(400).json({ error: 'Invalid signature format' });
    }
    const signedPayload = `${parts.t}.${req.body.toString('utf8')}`;
    const expected = crypto.createHmac('sha256', secret).update(signedPayload).digest('hex');
    if (parts.v1.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(parts.v1), Buffer.from(expected))) {
      return res.status(400).json({ error: 'Invalid webhook signature' });
    }
    try {
      const evt = JSON.parse(req.body.toString('utf8'));
      if (evt.type === 'checkout.session.completed' && evt.data?.object) {
        const s = evt.data.object;
        const store = ensureStore();
        store.orders.push({
          id: `ord-${crypto.randomUUID().slice(0, 8)}`,
          userId: s.client_reference_id || null,
          itemId: s.metadata?.itemId || 'pack',
          amountCents: Number(s.amount_total || 0),
          currency: String(s.currency || 'eur').toUpperCase() === 'USD' ? 'USD' : 'EUR',
          status: 'paid',
          stripeSessionId: String(s.id || ''),
          createdAt: new Date().toISOString(),
        });
        saveStore(store);
      }
    } catch {
      return res.status(400).json({ error: 'Malformed payload' });
    }
    return res.json({ received: true });
  });

  app.use(express.json({ limit: '1mb' }));

  // Public health & capability flags (no secrets leaked)
  app.get('/api/config/public', (_req, res) => {
    res.json({
      stripeConfigured: Boolean(process.env.STRIPE_SECRET_KEY),
      emailConfigured: Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM),
      contactEmail: process.env.CONTACT_EMAIL || 'hello@bloomkids.org',
    });
  });

  // --- Privacy-friendly aggregate funnel analytics (NO child names, NO IP logs) ---
  const eventSchema = z.object({
    type: z.enum(['visit', 'generate', 'download', 'email_signup', 'checkout_attempt']),
    sheetId: z.string().max(64).optional(),
  });
  app.post('/api/events', rateLimit(120), (req, res) => {
    const parsed = eventSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid event' });
    const store = ensureStore();
    store.funnel[parsed.data.type] += 1;
    if (parsed.data.sheetId) {
      store.topSheets[parsed.data.sheetId] = (store.topSheets[parsed.data.sheetId] || 0) + 1;
    }
    saveStore(store);
    return res.json({ ok: true });
  });

  // --- Auth (Parent accounts ONLY; never child accounts) ---
  const authSchema = z.object({
    email: z.string().email().max(120),
    password: z.string().min(8).max(128),
  });

  app.post('/api/auth/signup', rateLimit(20), async (req, res) => {
    const parsed = authSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Valid email and password (8+ characters) are required.' });
    const email = parsed.data.email.toLowerCase().trim();
    const store = ensureStore();
    if (store.users.some((u) => u.email === email)) {
      return res.status(409).json({ error: 'An account already exists with this email address.' });
    }
    const { hash, salt } = hashPassword(parsed.data.password);
    const user: UserRecord = {
      id: `usr-${crypto.randomUUID().slice(0, 10)}`,
      email,
      passwordHash: hash,
      passwordSalt: salt,
      plan: 'free',
      createdAt: new Date().toISOString(),
      children: [],
      downloads: [],
      books: [],
    };
    store.users.push(user);
    saveStore(store);

    await sendEmailIfConfigured(
      email,
      'Welcome to bloomkids.org',
      'Your parent account is ready. Children names remain protected and you can export or delete your data anytime.'
    );

    const token = signToken({ sub: user.id, role: 'user', exp: Date.now() + 1000 * 60 * 60 * 24 * 7 });
    return res.status(201).json({
      token,
      user: { id: user.id, email: user.email, plan: user.plan, children: user.children, downloads: user.downloads, books: user.books },
    });
  });

  app.post('/api/auth/login', rateLimit(25), (req, res) => {
    const parsed = authSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid credentials.' });
    const email = parsed.data.email.toLowerCase().trim();
    const store = ensureStore();
    const user = store.users.find((u) => u.email === email);
    if (!user || !verifyPassword(parsed.data.password, user.passwordHash, user.passwordSalt)) {
      return res.status(401).json({ error: 'Incorrect email address or password.' });
    }
    const token = signToken({ sub: user.id, role: 'user', exp: Date.now() + 1000 * 60 * 60 * 24 * 7 });
    return res.json({
      token,
      user: { id: user.id, email: user.email, plan: user.plan, children: user.children, downloads: user.downloads, books: user.books },
    });
  });

  function requireUser(req: Request, res: Response, next: NextFunction) {
    const claims = verifyToken(extractBearer(req));
    if (!claims || claims.role !== 'user') return res.status(401).json({ error: 'Authentication required.' });
    (req as Request & { userId?: string }).userId = claims.sub;
    return next();
  }

  app.get('/api/account', requireUser, (req, res) => {
    const userId = (req as Request & { userId?: string }).userId;
    const store = ensureStore();
    const user = store.users.find((u) => u.id === userId);
    if (!user) return res.status(404).json({ error: 'Account not found.' });
    return res.json({
      id: user.id,
      email: user.email,
      plan: user.plan,
      createdAt: user.createdAt,
      children: user.children,
      downloads: user.downloads.slice(-50).reverse(),
      books: user.books.slice(-30).reverse(),
    });
  });

  // Child profiles: FIRST NAME + AGE ONLY (strict GDPR-K / COPPA minimalism)
  const childSchema = z.object({
    firstName: z.string().trim().min(1).max(28),
    age: z.number().int().min(3).max(8),
  });
  app.post('/api/account/children', requireUser, (req, res) => {
    const parsed = childSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'First name (1–28 chars) and age (3–8) only.' });
    const userId = (req as Request & { userId?: string }).userId;
    const store = ensureStore();
    const user = store.users.find((u) => u.id === userId);
    if (!user) return res.status(404).json({ error: 'Account not found.' });
    if (user.children.length >= 12) return res.status(400).json({ error: 'Maximum 12 profiles per parent account.' });
    const profile: ChildProfile = {
      id: `ch-${crypto.randomUUID().slice(0, 8)}`,
      firstName: parsed.data.firstName.replace(/[<>{}]/g, ''),
      age: parsed.data.age,
      createdAt: new Date().toISOString(),
    };
    user.children.push(profile);
    saveStore(store);
    return res.status(201).json(profile);
  });

  app.delete('/api/account/children/:id', requireUser, (req, res) => {
    const userId = (req as Request & { userId?: string }).userId;
    const store = ensureStore();
    const user = store.users.find((u) => u.id === userId);
    if (!user) return res.status(404).json({ error: 'Account not found.' });
    user.children = user.children.filter((c) => c.id !== req.params.id);
    saveStore(store);
    return res.json({ ok: true });
  });

  const bookSchema = z.object({
    childName: z.string().trim().min(1).max(28),
    age: z.number().int().min(3).max(8),
    theme: z.string().max(32),
    cursive: z.boolean(),
    code: z.string().max(32),
  });
  app.post('/api/account/books', requireUser, (req, res) => {
    const parsed = bookSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid book parameters.' });
    const userId = (req as Request & { userId?: string }).userId;
    const store = ensureStore();
    const user = store.users.find((u) => u.id === userId);
    if (!user) return res.status(404).json({ error: 'Account not found.' });
    const entry: SavedBook = {
      id: `bk-${crypto.randomUUID().slice(0, 8)}`,
      ...parsed.data,
      createdAt: new Date().toISOString(),
    };
    user.books.push(entry);
    saveStore(store);
    return res.status(201).json(entry);
  });

  // GDPR Data Export & Delete Account
  app.get('/api/account/export', requireUser, (req, res) => {
    const userId = (req as Request & { userId?: string }).userId;
    const store = ensureStore();
    const user = store.users.find((u) => u.id === userId);
    if (!user) return res.status(404).json({ error: 'Account not found.' });
    const exportPayload = {
      email: user.email,
      plan: user.plan,
      createdAt: user.createdAt,
      children: user.children,
      books: user.books,
      downloads: user.downloads,
      exportedAt: new Date().toISOString(),
    };
    res.setHeader('Content-Disposition', 'attachment; filename="bloomkids-my-data.json"');
    return res.json(exportPayload);
  });

  app.delete('/api/account', requireUser, (req, res) => {
    const userId = (req as Request & { userId?: string }).userId;
    const store = ensureStore();
    store.users = store.users.filter((u) => u.id !== userId);
    saveStore(store);
    return res.json({ ok: true });
  });

  // --- Newsletter double opt-in ---
  const newsletterSchema = z.object({
    email: z.string().email().max(120),
    childAge: z.number().int().min(3).max(8),
    lang: z.enum(['en']).default('en'),
  });
  app.post('/api/newsletter', rateLimit(15), async (req, res) => {
    const parsed = newsletterSchema.safeParse({ ...req.body, lang: 'en' });
    if (!parsed.success) return res.status(400).json({ error: 'Please enter a valid email address.' });
    const email = parsed.data.email.toLowerCase().trim();
    const store = ensureStore();
    const token = crypto.randomBytes(16).toString('hex');
    if (!store.subscribers.some((s) => s.email === email)) {
      store.subscribers.push({
        id: `sub-${crypto.randomUUID().slice(0, 8)}`,
        email,
        childAge: parsed.data.childAge,
        lang: 'en',
        confirmed: false,
        token,
        createdAt: new Date().toISOString(),
      });
      store.funnel.email_signup += 1;
      saveStore(store);
    }
    const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    const confirmUrl = `${baseUrl}/api/newsletter/confirm?token=${encodeURIComponent(token)}`;
    const sent = await sendEmailIfConfigured(
      email,
      'Confirm your free weekly printable pack',
      `Hello, click here to confirm your bloomkids.org weekly pack subscription: ${confirmUrl}`
    );
    return res.status(201).json({ ok: true, emailSent: sent });
  });

  app.get('/api/newsletter/confirm', (req, res) => {
    const token = String(req.query.token || '');
    const store = ensureStore();
    const sub = store.subscribers.find((s) => s.token === token);
    if (!sub) return res.status(404).send('Confirmation link not found.');
    sub.confirmed = true;
    saveStore(store);
    return res.redirect('/?newsletter=confirmed');
  });

  // --- Contact form ---
  const contactSchema = z.object({
    name: z.string().trim().min(2).max(80),
    email: z.string().email().max(120),
    message: z.string().trim().min(10).max(2000),
  });
  app.post('/api/contact', rateLimit(10), async (req, res) => {
    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Please complete all fields (message must be at least 10 characters).' });
    const store = ensureStore();
    store.messages.push({
      id: `msg-${crypto.randomUUID().slice(0, 8)}`,
      ...parsed.data,
      createdAt: new Date().toISOString(),
    });
    saveStore(store);
    await sendEmailIfConfigured(
      process.env.CONTACT_EMAIL || 'hello@bloomkids.org',
      `bloomkids.org Contact — ${parsed.data.name}`,
      `${parsed.data.email}\n\n${parsed.data.message}`
    );
    return res.status(201).json({ ok: true });
  });

  // --- Real Stripe Checkout (never fakes a payment when keys aren't set yet) ---
  const checkoutSchema = z.object({
    itemId: z.string().max(64),
    currency: z.enum(['EUR', 'USD']).default('USD'),
  });
  app.post('/api/checkout', rateLimit(20), async (req, res) => {
    const parsed = checkoutSchema.safeParse(req.body);
    if (!parsed.success || !CATALOG_PRICES[parsed.data.itemId]) {
      return res.status(400).json({ error: 'Invalid item.' });
    }
    const store = ensureStore();
    store.funnel.checkout_attempt += 1;
    saveStore(store);

    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (!stripeKey) {
      return res.status(503).json({
        code: 'STRIPE_NOT_CONFIGURED',
        message: 'Online Stripe checkout is not connected yet on this environment. No card has been charged. Add STRIPE_SECRET_KEY in your environment variables when you are ready to accept live payments.',
      });
    }

    const item = CATALOG_PRICES[parsed.data.itemId];
    const priceId = process.env[item.envKey];
    const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    const form = new URLSearchParams();
    form.set('mode', item.mode);
    form.set('success_url', `${baseUrl}/account?checkout=success`);
    form.set('cancel_url', `${baseUrl}/pricing?checkout=cancel`);
    form.set('automatic_tax[enabled]', 'true');
    form.set('metadata[itemId]', parsed.data.itemId);
    if (priceId) {
      form.set('line_items[0][price]', priceId);
    } else {
      form.set('line_items[0][price_data][currency]', parsed.data.currency.toLowerCase());
      form.set('line_items[0][price_data][unit_amount]', String(Math.round(item.amountUsd * 100)));
      form.set('line_items[0][price_data][product_data][name]', item.label);
      if (item.mode === 'subscription') {
        form.set('line_items[0][price_data][recurring][interval]', parsed.data.itemId.includes('yearly') ? 'year' : 'month');
      }
    }
    form.set('line_items[0][quantity]', '1');

    try {
      const resp = await fetch('https://api.stripe.com/v1/checkout/sessions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${stripeKey}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: form.toString(),
      });
      const data = await resp.json();
      if (!resp.ok || !data.url) {
        return res.status(502).json({ error: data.error?.message || 'Stripe Checkout error.' });
      }
      return res.json({ url: data.url });
    } catch {
      return res.status(502).json({ error: 'Unable to contact Stripe.' });
    }
  });

  // --- Admin Auth (ENV passcode OR secure one-time first-run claim) ---
  app.get('/api/admin/status', (_req, res) => {
    const store = ensureStore();
    const envConfigured = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.length >= 6);
    const claimed = Boolean(store.adminHash && store.adminSalt);
    res.json({ envConfigured, needsSetup: !envConfigured && !claimed });
  });

  const adminPassSchema = z.object({ passcode: z.string().min(8).max(128) });

  app.post('/api/admin/claim', rateLimit(10), (req, res) => {
    if (process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.length >= 6) {
      return res.status(403).json({ error: 'ADMIN_PASSCODE is already configured.' });
    }
    const store = ensureStore();
    if (store.adminHash) return res.status(409).json({ error: 'Admin access is already initialized.' });
    const parsed = adminPassSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Password must be at least 8 characters.' });
    const { hash, salt } = hashPassword(parsed.data.passcode);
    store.adminHash = hash;
    store.adminSalt = salt;
    saveStore(store);
    const token = signToken({ sub: 'admin', role: 'admin', exp: Date.now() + 1000 * 60 * 60 * 6 });
    return res.status(201).json({ token });
  });

  app.post('/api/admin/login', rateLimit(15), (req, res) => {
    const parsed = z.object({ passcode: z.string().min(1).max(128) }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Passcode is required.' });
    const envPass = process.env.ADMIN_PASSCODE;
    if (envPass && envPass.length >= 6) {
      const a = Buffer.from(parsed.data.passcode);
      const b = Buffer.from(envPass);
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        return res.status(401).json({ error: 'Incorrect administrator passcode.' });
      }
      const token = signToken({ sub: 'admin', role: 'admin', exp: Date.now() + 1000 * 60 * 60 * 6 });
      return res.json({ token });
    }
    const store = ensureStore();
    if (!store.adminHash || !store.adminSalt || !verifyPassword(parsed.data.passcode, store.adminHash, store.adminSalt)) {
      return res.status(401).json({ error: 'Incorrect administrator passcode.' });
    }
    const token = signToken({ sub: 'admin', role: 'admin', exp: Date.now() + 1000 * 60 * 60 * 6 });
    return res.json({ token });
  });

  app.get('/api/admin/overview', (req, res) => {
    const claims = verifyToken(extractBearer(req));
    if (!claims || claims.role !== 'admin') return res.status(403).json({ error: 'Access denied.' });
    const store = ensureStore();
    const paidOrders = store.orders.filter((o) => o.status === 'paid');
    const revenueEur = paidOrders.reduce((acc, o) => acc + o.amountCents, 0) / 100;
    const topSheets = Object.entries(store.topSheets)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([sheetId, count]) => ({ sheetId, count }));
    return res.json({
      stripeConfigured: Boolean(process.env.STRIPE_SECRET_KEY),
      emailConfigured: Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM),
      funnel: store.funnel,
      userCount: store.users.length,
      subscriberCount: store.subscribers.length,
      confirmedSubscriberCount: store.subscribers.filter((s) => s.confirmed).length,
      subscribers: store.subscribers.slice(-50).reverse(),
      orders: store.orders.slice(-50).reverse(),
      revenueEur,
      messages: store.messages.slice(-30).reverse(),
      topSheets,
      errors: store.errors.slice(-20).reverse(),
    });
  });

  // --- SEO: robots.txt & sitemap.xml ---
  app.get('/robots.txt', (req, res) => {
    const base = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /account\nDisallow: /api/\nSitemap: ${base}/sitemap.xml\n`);
  });

  app.get('/sitemap.xml', (req, res) => {
    const base = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    const paths = [
      '/',
      '/name-tracing',
      '/first-last-name',
      '/alphabet-tracing',
      '/number-tracing',
      '/shape-tracing',
      '/colour-learning',
      '/word-tracing',
      '/handwriting-practice',
      '/math-worksheets',
      '/logic-puzzles',
      '/personalized-name-book',
      '/worksheets',
      '/free-preschool-worksheets',
      '/preschool-worksheets',
      '/kindergarten-worksheets',
      '/learning-centre',
      '/themes',
      '/printable-learning-packs',
      '/printable-learning-packs/complete-preschool-learning-bundle',
      '/printable-learning-packs/kindergarten-handwriting-workbook',
      '/printable-learning-packs/alphabet-and-phonics-starter-pack',
      '/printable-learning-packs/numbers-and-counting-workbook',
      '/printable-learning-packs/my-first-writing-workbook',
      '/printable-learning-packs/30-day-handwriting-practice-pack',
      '/printable-learning-packs/preschool-summer-activity-bundle',
      '/printable-learning-packs/complete-name-tracing-collection',
      '/blog',
      '/blog/how-to-teach-a-child-to-write-their-name',
      '/blog/best-preschool-name-tracing-activities',
      '/blog/fun-ways-to-teach-the-alphabet-at-home',
      '/blog/when-should-children-start-tracing-letters',
      '/blog/handwriting-practice-tips-for-kindergarten',
      '/blog/fine-motor-skills-activities-for-toddlers',
      '/blog/how-to-make-learning-numbers-fun',
      '/blog/printable-screen-free-activities-for-kids',
      '/blog/teaching-shapes-and-colours-to-preschoolers',
      '/blog/building-early-learning-confidence-at-home',
      '/about',
      '/contact',
      '/faq',
      '/privacy-policy',
      '/terms',
      '/cookie-policy',
      '/disclaimer',
      '/copyright',
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${base}${p}</loc><changefreq>weekly</changefreq></url>`).join('\n')}
</urlset>`;
    res.type('application/xml').send(xml);
  });

  // --- Vite dev middleware OR static production assets ---
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.resolve(ROOT_DIR, 'dist/index.html'));
  if (isProd) {
    app.use('/src/assets', express.static(path.resolve(ROOT_DIR, 'dist/src/assets')));
    app.use(express.static(path.resolve(ROOT_DIR, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(ROOT_DIR, 'dist/index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const PORT = Number(process.env.PORT || 3000);
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`bloomkids.org server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
