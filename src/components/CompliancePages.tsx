import React, { useState } from 'react';
import { SHEETS_CATALOG } from '../data/sheetsCatalog';
import { LEVEL_ENGLISH_LABELS } from '../lib/i18n';
import { buildPath, Lang } from '../lib/routes';

export const CompliancePages: React.FC<{
  lang: Lang;
  page: 'about' | 'contact' | 'faq' | 'privacy' | 'terms' | 'legal' | 'not-found';
  onNavigate: (path: string) => void;
}> = ({ lang, page, onNavigate }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [searchQ, setSearchQ] = useState('');

  const handleContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    const resp = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, message }),
    });
    const d = await resp.json();
    if (!resp.ok) {
      setErr(d.error || 'Could not send message.');
      return;
    }
    setSent(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  if (page === 'not-found') {
    return (
      <div className="max-w-[760px] mx-auto px-4 py-16 text-center space-y-6">
        <h1 className="font-display text-4xl font-bold text-[#1E293B]">Page not found</h1>
        <p className="text-base text-[#526071]">
          Search for a worksheet or explore our most popular free garden printables.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onNavigate(`${buildPath(lang, 'library')}?q=${encodeURIComponent(searchQ)}`);
          }}
          className="flex gap-2 max-w-md mx-auto"
        >
          <input
            type="search"
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
            placeholder="Name, flower, maze, math..."
            className="flex-1 px-4 py-2.5 text-sm border border-[#E6D5BE] rounded-full bg-white"
          />
          <button type="submit" className="px-5 py-2.5 text-sm font-semibold bg-[#D9466A] text-white rounded-full">
            Search
          </button>
        </form>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-left">
          {SHEETS_CATALOG.slice(0, 3).map((s) => (
            <a
              key={s.id}
              href={buildPath(lang, 'sheet-detail', s.slugEn)}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(buildPath(lang, 'sheet-detail', s.slugEn));
              }}
              className="bg-white border border-[#F0E6D8] rounded-2xl p-4 hover:border-[#D9466A]"
            >
              <div className="text-xs text-[#526071]">{LEVEL_ENGLISH_LABELS[s.level]}</div>
              <div className="font-semibold text-sm mt-1">{s.titleEn}</div>
            </a>
          ))}
        </div>
      </div>
    );
  }

  if (page === 'contact') {
    return (
      <div className="max-w-[680px] mx-auto px-4 sm:px-6 py-12 space-y-6">
        <h1 className="font-display text-3xl font-bold">Contact</h1>
        <p className="text-base text-[#526071]">
          Questions about a worksheet, refunds, or classroom licenses? Reach us at hello@bloomtrace.com or via the form below.
        </p>
        {sent ? (
          <div className="p-5 bg-[#EFFBF5] border border-[#BBF7D0] rounded-2xl text-sm text-[#166534]">
            Thank you! Your message has been received.
          </div>
        ) : (
          <form onSubmit={handleContact} className="bg-white border border-[#F0E6D8] rounded-2xl p-6 space-y-4 shadow-sm">
            <div>
              <label className="block text-sm font-medium mb-1">Your name</label>
              <input required minLength={2} value={name} onChange={(e) => setName(e.target.value)} className="w-full px-4 py-2 border border-[#E6D5BE] rounded-xl" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-2 border border-[#E6D5BE] rounded-xl" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Message</label>
              <textarea required minLength={10} rows={4} value={message} onChange={(e) => setMessage(e.target.value)} className="w-full px-4 py-2 border border-[#E6D5BE] rounded-xl" />
            </div>
            {err && <p className="text-xs text-[#B91C1C]">{err}</p>}
            <button type="submit" className="px-5 py-2.5 text-sm font-semibold text-white bg-[#D9466A] rounded-full">
              Send message
            </button>
          </form>
        )}
      </div>
    );
  }

  const contentMap: Record<'about' | 'faq' | 'privacy' | 'terms' | 'legal', { title: string; body: string[] }> = {
    about: {
      title: 'About BloomTrace & our authors',
      body: [
        'BloomTrace was founded by Naveed Afzal to give parents and teachers joyful, flower-and-butterfly printable worksheets that remain 100% ad-free and respectful of children’s privacy.',
        'Every worksheet progression is reviewed by early-years educators referencing official preschool and primary school frameworks. We never make medical or diagnostic claims—every child blossoms at their own pace.',
        'Our smiling daisy and butterfly mascots, flower coloring art, and SVG worksheet templates are original creations. All bundled fonts carry open commercial and print licenses.',
      ],
    },
    faq: {
      title: 'Frequently Asked Questions',
      body: [
        'Are children’s names sent to a server? No. All free generators create previews and vector PDFs directly inside your browser.',
        'Do I need an account for the 120 free worksheets? No account is required.',
        'Can I print in black and white? Yes, every sheet includes a one-click B/W ink-saving toggle.',
        'Can teachers generate sheets for a full class? Yes—batch up to 60 students into a single PDF file.',
      ],
    },
    privacy: {
      title: 'Privacy Policy (GDPR-K / COPPA-aware)',
      body: [
        'Data minimization: adults use the website; children use printed paper. We do not offer child accounts, chat, comments, or photo uploads.',
        'Browser-local free tools: names typed into free generators are rendered locally in your browser.',
        'Optional parent accounts store only the parent email and optional child first name + age (3–8). Export or delete all data anytime from your Account page.',
        'Zero behavioral advertising or third-party child tracking.',
      ],
    },
    terms: {
      title: 'Terms of Service & Refund Policy',
      body: [
        'Transparent pricing: one-time printable packs $5.49–$10.99, Family Premium $5.49/mo ($43.99/yr), Teacher plan $8.99/mo.',
        'License: print freely for home or your own classroom. Reselling or redistributing PDF files is prohibited.',
        'Refunds: 14-day refund request window via hello@bloomtrace.com.',
        'Payments are processed securely via Stripe when enabled. No card details ever touch our servers.',
      ],
    },
    legal: {
      title: 'Legal Notice',
      body: [
        'Publisher: BloomTrace — Managing editor: Naveed Afzal.',
        'Contact: hello@bloomtrace.com.',
        'Intellectual property: all original worksheets, vector templates, flower and butterfly illustrations are original works.',
        'Security: served over HTTPS with strict privacy-by-design defaults.',
      ],
    },
  };

  const doc = contentMap[page];
  const cardTones = [
    { bg: '#E4F5FF', border: '#A6DCF9' },
    { bg: '#E3F8EE', border: '#A8E4C7' },
    { bg: '#F1EBFF', border: '#D0BDF9' },
    { bg: '#FFEBF0', border: '#F8C1D1' },
  ];
  return (
    <div className="band-trust min-h-[calc(100vh-4rem)] py-12">
      <article className="max-w-[820px] mx-auto px-4 sm:px-6 space-y-6">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0F7CB8]">{doc.title}</h1>
        <div className="space-y-4 text-base text-[#1E293B] leading-relaxed">
          {doc.body.map((p, i) => {
            const tone = cardTones[i % cardTones.length];
            return (
              <p
                key={i}
                className="p-5 rounded-2xl border-2 shadow-sm"
                style={{ backgroundColor: tone.bg, borderColor: tone.border }}
              >
                {p}
              </p>
            );
          })}
        </div>
      </article>
    </div>
  );
};
