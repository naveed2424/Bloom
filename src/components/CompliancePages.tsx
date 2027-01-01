import React, { useState } from 'react';
import { SHEETS_CATALOG } from '../data/sheetsCatalog';
import { LEVEL_ENGLISH_LABELS } from '../lib/i18n';
import { buildPath, Lang } from '../lib/routes';
import { SITE_CONFIG } from '../lib/siteConfig';

export type CompliancePageKey =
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

export const CompliancePages: React.FC<{
  lang: Lang;
  page: CompliancePageKey;
  onNavigate: (path: string) => void;
}> = ({ lang, page, onNavigate }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sent' | 'static-notice' | 'err'>('idle');
  const [err, setErr] = useState<string | null>(null);
  const [searchQ, setSearchQ] = useState('');

  const handleContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    const endpoint = SITE_CONFIG.contactEndpoint || '/api/contact';
    try {
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      });
      if (resp.ok) {
        setStatus('sent');
        setName('');
        setEmail('');
        setMessage('');
        return;
      }
      if (resp.status === 404 || resp.status === 405) {
        setStatus('static-notice');
        return;
      }
      const d = await resp.json().catch(() => ({}));
      setStatus('err');
      setErr(d.error || 'Unable to send message right now.');
    } catch {
      setStatus('static-notice');
    }
  };

  if (page === 'not-found') {
    return (
      <div className="max-w-[720px] mx-auto px-4 py-20 text-center space-y-6">
        <p className="text-sm font-semibold text-[#6B5BD2]">404 — Page not found</p>
        <h1 className="font-display text-4xl font-bold text-[#1F2937]">We couldn’t find that page</h1>
        <p className="text-base text-[#526071]">
          Try searching our free printable library or jump straight to a popular generator.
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
            placeholder="Name, alphabet, numbers, shapes..."
            className="flex-1 px-4 py-2.5 text-sm border border-[#D5CDC0] rounded-xl bg-white"
          />
          <button type="submit" className="px-5 py-2.5 text-sm font-semibold bg-[#6B5BD2] text-white rounded-xl">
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
              className="soft-card soft-card-hover rounded-xl p-4"
            >
              <div className="text-xs text-[#526071]">{LEVEL_ENGLISH_LABELS[s.level]}</div>
              <div className="font-semibold text-sm text-[#1F2937] mt-1">{s.titleEn}</div>
            </a>
          ))}
        </div>
      </div>
    );
  }

  if (page === 'contact') {
    return (
      <div className="band-sky-sun min-h-[calc(100vh-4rem)]">
      <div className="max-w-[700px] mx-auto px-4 sm:px-6 py-14 space-y-6">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#6B5BD2]">Contact</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1F2937]">Get in touch with bloomkids.org</h1>
          <p className="text-base text-[#526071] leading-relaxed">
            Questions about printable worksheets, classroom printing, feedback, or digital learning packs? Email us at{' '}
            <a href={`mailto:${SITE_CONFIG.contactEmail}`} className="text-[#2F7DA5] underline font-medium">
              {SITE_CONFIG.contactEmail}
            </a>{' '}
            or use the message form below.
          </p>
        </div>

        {status === 'sent' ? (
          <div className="p-5 bg-[#ECF6F2] border border-[#C9E6DC] rounded-2xl text-sm text-[#1F2937]">
            Thank you for reaching out. Your message has been received.
          </div>
        ) : (
          <form onSubmit={handleContact} className="soft-card rounded-2xl p-6 sm:p-8 space-y-4">
            {status === 'static-notice' && (
              <div className="p-4 rounded-xl bg-[#FBF6E8] border border-[#EBDEC0] text-sm text-[#374151]">
                This static preview does not have a live form endpoint connected yet. Please email{' '}
                <strong>{SITE_CONFIG.contactEmail}</strong> directly, or configure <code>VITE_CONTACT_ENDPOINT</code> when deploying.
              </div>
            )}
            <div>
              <label htmlFor="contact-name" className="block text-sm font-medium text-[#1F2937] mb-1">Your name</label>
              <input id="contact-name" required minLength={2} value={name} onChange={(e) => setName(e.target.value)} className="w-full px-4 py-2.5 text-sm border border-[#D5CDC0] rounded-xl bg-[#FCFAF6]" />
            </div>
            <div>
              <label htmlFor="contact-email" className="block text-sm font-medium text-[#1F2937] mb-1">Email address</label>
              <input id="contact-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-2.5 text-sm border border-[#D5CDC0] rounded-xl bg-[#FCFAF6]" />
            </div>
            <div>
              <label htmlFor="contact-msg" className="block text-sm font-medium text-[#1F2937] mb-1">Message</label>
              <textarea id="contact-msg" required minLength={10} rows={5} value={message} onChange={(e) => setMessage(e.target.value)} className="w-full px-4 py-2.5 text-sm border border-[#D5CDC0] rounded-xl bg-[#FCFAF6]" />
            </div>
            {err && <p className="text-xs text-[#B91C1C]">{err}</p>}
            <button type="submit" className="px-6 py-2.5 text-sm font-semibold text-white bg-[#6B5BD2] rounded-xl hover:bg-[#5848BC] transition-colors">
              Send message
            </button>
          </form>
        )}
      </div>
      </div>
    );
  }

  const docs: Record<Exclude<CompliancePageKey, 'contact' | 'not-found'>, { eyebrow: string; title: string; updated?: string; sections: Array<{ heading: string; body: string }> }> = {
    about: {
      eyebrow: 'About bloomkids.org',
      title: 'Little Steps. Beautiful Learning.',
      sections: [
        {
          heading: 'Our mission',
          body: 'bloomkids.org helps parents, preschool teachers, kindergarten educators, and homeschooling families create calm, personalised printable worksheets in seconds—without visual clutter, forced sign-ups, or complicated software.',
        },
        {
          heading: 'How our tools are built',
          body: 'Every worksheet generator runs directly inside your web browser. When you enter a child’s name, words, or sentences, the preview and downloadable PDF are created locally on your device in both US Letter and A4 formats.',
        },
        {
          heading: 'Honest, family-first standards',
          body: 'We publish clear early-learning guidance written for adults to use alongside printed paper. We do not invent endorsements, fake ratings, or medical claims—every child learns and grows at their own pace.',
        },
      ],
    },
    faq: {
      eyebrow: 'Help Centre',
      title: 'Frequently Asked Questions',
      sections: [
        {
          heading: 'Are the free worksheet generators really free?',
          body: 'Yes. All core generators—Name Tracing, First & Last Name, Alphabet, Numbers, Shapes, Colours, Words, Handwriting Sentences, Math, Logic Puzzles, and the 120-sheet library—are free with no account required.',
        },
        {
          heading: 'Are children’s names stored on a server?',
          body: 'No. Names, custom words, and sentences entered into the free generators stay strictly inside your own browser to build your preview and PDF file.',
        },
        {
          heading: 'Do bloomkids.org worksheets print properly in my country?',
          body: 'Yes. Every generator supports both US Letter (8.5 × 11 in, ideal for the US and Canada) and A4 (210 × 297 mm, ideal for the UK, Australia, and international printers).',
        },
        {
          heading: 'Can teachers print for a classroom?',
          body: 'Yes. You may print free worksheets for your own students, and the Name Tracing Generator supports batching up to 60 student names into a single downloadable PDF.',
        },
        {
          heading: 'Can I save ink when printing?',
          body: 'Every worksheet includes a Black & White ink-saver mode that removes coloured fills while keeping lines crisp and readable.',
        },
      ],
    },
    privacy: {
      eyebrow: 'Privacy',
      title: 'Privacy Policy',
      updated: SITE_CONFIG.lastPolicyUpdate,
      sections: [
        {
          heading: 'Adult-facing platform & data minimisation',
          body: 'bloomkids.org is designed for parents, guardians, and educators to prepare printable activities on paper. We do not offer child accounts, public user profiles, chat features, or photo uploads.',
        },
        {
          heading: 'Browser-local worksheet personalisation',
          body: 'Text typed into free generators (such as a child’s first name, custom words, or sentences) is processed locally in your browser to render previews and generate PDF downloads. Your last typed name and font preference may be saved in your browser’s localStorage strictly for your convenience.',
        },
        {
          heading: 'Analytics & optional services',
          body: 'Google Analytics 4 is only activated if the site operator configures a Measurement ID (VITE_GA4_MEASUREMENT_ID). If you contact us or subscribe to an optional newsletter endpoint, your email address is used solely to reply or send requested updates.',
        },
        {
          heading: 'Your choices & contact',
          body: `You may clear local browser storage anytime via your browser settings. For privacy questions, contact ${SITE_CONFIG.contactEmail}.`,
        },
      ],
    },
    terms: {
      eyebrow: 'Terms',
      title: 'Terms & Conditions',
      updated: SITE_CONFIG.lastPolicyUpdate,
      sections: [
        {
          heading: 'Permitted use',
          body: 'You are welcome to generate, download, and print bloomkids.org free worksheets for personal home use, homeschooling, or your own classroom.',
        },
        {
          heading: 'Restrictions',
          body: 'You may not resell, redistribute, sublicense, claim ownership of, or upload bloomkids.org PDF files or source templates to competing marketplaces.',
        },
        {
          heading: 'Optional digital products',
          body: 'Paid printable learning packs are delivered through third-party checkout providers configured by the publisher (such as Gumroad or Stripe). Exact terms, taxes, and receipt delivery are handled by that checkout provider.',
        },
        {
          heading: 'Service updates',
          body: 'We may refine generators, add new templates, or update these terms periodically. Continued use of the website indicates acceptance of the latest published terms.',
        },
      ],
    },
    'cookie-policy': {
      eyebrow: 'Cookies',
      title: 'Cookie Policy',
      updated: SITE_CONFIG.lastPolicyUpdate,
      sections: [
        {
          heading: 'Essential browser storage',
          body: 'bloomkids.org uses lightweight localStorage entries only to remember optional conveniences on your device, such as your dyslexia-friendly font toggle and the name you typed into the worksheet preview.',
        },
        {
          heading: 'Optional analytics',
          body: 'When enabled by the site administrator, anonymous aggregate analytics (such as Google Analytics 4 with IP anonymisation) may be used to understand which worksheet pages are most helpful.',
        },
        {
          heading: 'Future advertising disclosure',
          body: 'If non-intrusive display advertising (such as Google AdSense) is introduced in the future, this policy will be updated with full consent controls before any advertising cookies load.',
        },
        {
          heading: 'Managing cookies',
          body: 'You can block or delete cookies and site storage anytime directly inside your web browser settings.',
        },
      ],
    },
    disclaimer: {
      eyebrow: 'Disclaimer',
      title: 'Educational Disclaimer',
      updated: SITE_CONFIG.lastPolicyUpdate,
      sections: [
        {
          heading: 'General educational guidance only',
          body: 'All worksheets, age-range groupings (ages 2–8), and blog articles on bloomkids.org offer general early-learning practice and ideas for parents and educators.',
        },
        {
          heading: 'Not medical or clinical advice',
          body: 'bloomkids.org materials are never intended as medical, psychological, occupational therapy, or developmental diagnostic advice. Every child develops at their own pace.',
        },
        {
          heading: 'Adult supervision',
          body: 'Please supervise young children during cutting, gluing, and colouring activities using age-appropriate safety tools.',
        },
      ],
    },
    copyright: {
      eyebrow: 'Copyright & IP',
      title: 'Copyright & Intellectual Property Notice',
      updated: SITE_CONFIG.lastPolicyUpdate,
      sections: [
        {
          heading: 'Original content',
          body: `© ${SITE_CONFIG.copyrightYear} bloomkids.org. All original worksheet generators, layout templates, copy, and visual designs are protected by copyright.`,
        },
        {
          heading: 'Typography & libraries',
          body: 'bloomkids.org uses open-licensed web fonts (Plus Jakarta Sans, Bricolage Grotesque, Lexend, Playwrite FR Moderne, and JetBrains Mono) alongside open-source rendering libraries such as jsPDF.',
        },
        {
          heading: 'Permissions',
          body: `For licensing requests or copyright inquiries, please email ${SITE_CONFIG.contactEmail}.`,
        },
      ],
    },
    legal: {
      eyebrow: 'Legal Notice',
      title: 'Publisher & Legal Information',
      updated: SITE_CONFIG.lastPolicyUpdate,
      sections: [
        {
          heading: 'Publisher',
          body: 'bloomkids.org — Independent educational worksheet platform.',
        },
        {
          heading: 'Contact',
          body: `Email: ${SITE_CONFIG.contactEmail}`,
        },
        {
          heading: 'Policies',
          body: 'Please also review our Privacy Policy, Terms & Conditions, Cookie Policy, Disclaimer, and Copyright Notice linked in the footer.',
        },
      ],
    },
  };

  const doc = docs[page];
  return (
    <div className="band-lavender min-h-[calc(100vh-4rem)]">
    <div className="max-w-[820px] mx-auto px-4 sm:px-6 py-14 space-y-8">
      <div className="space-y-2 pb-6 border-b-2 border-white/80">
        <p className="text-xs font-bold text-[#0284C7]">{doc.eyebrow}</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1E293B]">{doc.title}</h1>
        {doc.updated && <p className="text-xs text-[#475569]">Last updated: {doc.updated}</p>}
      </div>
      <div className="space-y-6">
        {doc.sections.map((s, idx) => (
          <section
            key={s.heading}
            className="soft-card rounded-3xl p-6 space-y-2"
            style={{ borderColor: idx % 2 === 0 ? '#7DD3FC' : '#F9A8D4' }}
          >
            <h2 className="font-display text-xl font-bold text-[#1E293B]">{s.heading}</h2>
            <p className="text-sm sm:text-base text-[#334155] leading-relaxed">{s.body}</p>
          </section>
        ))}
      </div>
    </div>
    </div>
  );
};
