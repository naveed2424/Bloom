# PetitTracé — Personalized Kids Worksheet Website (FR / EN)

Complete React + Vite + Express + TypeScript + Tailwind v4 web application for parents and teachers of children aged 3–8 (PS, MS, GS, CP, CE1).

## GitHub Pages

The `Deploy GitHub Pages` workflow builds the Vite frontend and publishes `dist/`. In the repository's **Settings → Pages**, set **Build and deployment → Source** to **GitHub Actions**. The project-site base path and SPA fallback are configured for Pages. GitHub Pages only hosts the frontend; account, newsletter, contact, admin, and checkout API features require deploying `server.ts` to a Node.js host.

## What is included and working right now
- **French-first + English mirror** (`/en/...`) with translated slugs, canonical links, `hreflang` alternates, and dynamic JSON-LD structured data (`WebApplication`, `FAQPage`, `BreadcrumbList`, `HowTo`).
- **G1 Name Tracing Generator**: Accents/hyphens/apostrophes (`é è ê ë à â ç œ - '`), French school cursive (`Playwrite FR Moderne`) & script, dotted/hollow/grey fading lines, 3-line school ruling, exact mm height presets (6–18 mm), start dots, **class list PDF up to 60 students in 1 file**, A4 & US Letter, portrait/landscape, B/W ink-saver mode.
- **G2 Letters & Numbers Generator**: Any A–Z / 0–20 range, uppercase/lowercase/cursive, original words & counting dots.
- **G3 Maths by Level Generator**: PS/MS counting & comparing; GS/CP +/- to 10 & 20 and complements to 10; CE1 +/- to 100 and tables 2/3/4/5/10, visual counters, and answer key page.
- **G4 Logic & Brain Suite**: Real solvable Mazes, Kid Sudoku 4×4 & 6×6, Unplugged Arrow Coding, Odd-One-Out, Matching, Sequencing, Spot-the-Difference, Color-by-Number, Cut-and-Paste Name Puzzle, Mirror Symmetry, and Memory Pairs — each with solution toggle/page.
- **G5 Personalized Name Book**: Multi-page printable PDF booklet (cover, name tracing, one page per letter, completion certificate) + deterministic book code to regenerate the exact same book.
- **G6 120 Free Printable Sheets Library**: Search, filter by age (3–7), level (PS–CE1), skill (6), season (8), individual SEO pages, learning goals, parent tips, FAQ, and **1000×1500 Pinterest Pin PNG generator**.
- **6 E-E-A-T Parent Guides** with named authors, review dates, and official Éducation nationale / CNIL sources.
- **Parent Accounts, Newsletter Double Opt-In & Admin Dashboard**: `scrypt` password hashing, HMAC Bearer session tokens in memory, child profiles restricted to **first name + age only**, GDPR JSON export & account deletion, first-run Admin setup/claim screen.

## Connecting Stripe & Transactional Email (5-minute setup when ready)
Copy `.env.example` to `.env` (or add secrets in your hosting environment):
1. **Stripe Payments & Subscriptions**
   - Create a Stripe account and copy your secret key into `STRIPE_SECRET_KEY`.
   - Create prices for Premium (4.99€/mo, 39.99€/yr) and Teacher (7.99€/mo) and add `STRIPE_PRICE_PREMIUM_MONTHLY`, `STRIPE_PRICE_PREMIUM_YEARLY`, `STRIPE_PRICE_TEACHER_MONTHLY`.
   - Add a webhook pointing to `https://your-domain.fr/api/stripe/webhook` for `checkout.session.completed` and paste the signing secret into `STRIPE_WEBHOOK_SECRET`.
   - Until `STRIPE_SECRET_KEY` is set, `/api/checkout` returns an honest `503 STRIPE_NOT_CONFIGURED` notice — zero fake charges.
2. **Email Delivery (Resend)**
   - Verify your sending domain in Resend, set `RESEND_API_KEY` and `EMAIL_FROM` (e.g. `PetitTracé <bonjour@votre-domaine.fr>`).
3. **Admin Passcode**
   - Set `ADMIN_PASSCODE` (recommended before public launch). If unset, `/admin` lets you claim a one-time hashed password securely on first visit.
