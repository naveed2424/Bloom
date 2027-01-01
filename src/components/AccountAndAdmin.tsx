import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, Download, ExternalLink, LogOut, Trash2, UserPlus } from 'lucide-react';
import { KEYWORD_MAP_SUMMARY, PackItem, PRINTABLE_PACKS } from '../data/guidesAndPacks';
import { buildPath, Lang } from '../lib/routes';
import { getCheckoutUrl } from '../lib/siteConfig';

interface UserState {
  id: string;
  email: string;
  plan: string;
  children: Array<{ id: string; firstName: string; age: number }>;
  books: Array<{ id: string; childName: string; age: number; theme: string; code: string }>;
  downloads: Array<{ id: string; title: string; createdAt: string }>;
}

function PackCoverSvg({ pack }: { pack: PackItem }) {
  return (
    <div className="aspect-[4/3] rounded-t-2xl p-6 flex flex-col justify-between border-b" style={{ backgroundColor: pack.tint, borderColor: pack.border }}>
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: pack.accent }}>
          bloomkids.org PDF
        </span>
        <span className="text-[11px] text-[#526071]">{pack.ageRange.replace('Suggested ', '')}</span>
      </div>
      <div className="bg-white rounded-xl border p-4 shadow-xs space-y-2.5" style={{ borderColor: pack.border }}>
        <div className="h-1.5 w-16 rounded-full" style={{ backgroundColor: pack.accent }} />
        <div className="font-display text-sm font-bold text-[#1F2937] leading-snug">{pack.titleEn}</div>
        <div className="space-y-1.5 pt-1">
          <div className="h-px bg-[#CBD5E1]" />
          <div className="h-px border-t border-dashed border-[#CBD5E1]" />
          <div className="h-0.5" style={{ backgroundColor: pack.accent, opacity: 0.45 }} />
        </div>
      </div>
    </div>
  );
}

interface PricingViewProps {
  lang: Lang;
  onStartCheckout: (itemId: string) => void;
  checkoutNotice: string | null;
  onNavigate: (path: string) => void;
}

export const PacksAndPricingView: React.FC<PricingViewProps & { showPacksOnly?: boolean }> = ({
  lang,
  onNavigate,
}) => (
  <div className="band-lavender min-h-[calc(100vh-4rem)] py-12">
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-10">
      <div className="max-w-3xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#6B5BD2]">Printable Learning Packs</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1F2937]">
          Curated PDF workbooks &amp; bundles
        </h1>
        <p className="text-base text-[#526071] leading-relaxed">
          All bloomkids.org web generators and 120 library worksheets stay completely free. These optional digital PDF collections offer cohesive, binder-ready learning sets for home or classroom printing.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {PRINTABLE_PACKS.map((pack) => {
          const href = buildPath(lang, 'pack-detail', pack.slugEn);
          return (
            <a
              key={pack.id}
              href={href}
              onClick={(e) => { e.preventDefault(); onNavigate(href); }}
              className="group soft-card soft-card-hover rounded-2xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                <PackCoverSvg pack={pack} />
                <div className="p-5 space-y-2.5">
                  <h2 className="font-display text-lg font-bold text-[#1F2937] group-hover:text-[#6B5BD2] transition-colors leading-snug">
                    {pack.titleEn}
                  </h2>
                  <p className="text-xs text-[#526071] leading-relaxed">{pack.shortDescEn}</p>
                </div>
              </div>
              <div className="px-5 pb-5 pt-3 border-t border-[#ECE6DC] flex items-center justify-between">
                <span className="font-display text-xl font-bold tabular-nums text-[#1F2937]">${pack.priceUsd.toFixed(2)}</span>
                <span className="text-xs font-semibold" style={{ color: pack.accent }}>View details →</span>
              </div>
            </a>
          );
        })}
      </div>

      <div className="p-5 rounded-2xl bg-[#F6F2EA] border border-[#E6E0D6] text-xs text-[#526071] leading-relaxed">
        Digital PDF delivery and payment processing are handled via configured external checkout links (such as Gumroad, Lemon Squeezy, or Stripe Payment Links). Exact page counts are confirmed upon uploading each final bundle PDF.
      </div>
    </div>
  </div>
);

export const PackDetailView: React.FC<{
  lang: Lang;
  pack: PackItem;
  onStartCheckout: (itemId: string) => void;
  checkoutNotice: string | null;
  onNavigate: (path: string) => void;
}> = ({ lang, pack, onNavigate }) => {
  const [showSetupNotice, setShowSetupNotice] = useState(false);
  const externalUrl = getCheckoutUrl(pack.id);

  return (
    <div className="band-berry-peach min-h-[calc(100vh-4rem)] py-12">
      <div className="max-w-[1040px] mx-auto px-4 sm:px-6 space-y-8">
        <a
          href={buildPath(lang, 'packs')}
          onClick={(e) => { e.preventDefault(); onNavigate(buildPath(lang, 'packs')); }}
          className="inline-flex items-center gap-1.5 text-sm text-[#526071] hover:text-[#6B5BD2]"
        >
          <ArrowLeft className="w-4 h-4" />
          All printable learning packs
        </a>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 soft-card rounded-2xl overflow-hidden">
            <PackCoverSvg pack={pack} />
            <div className="p-5 grid grid-cols-3 gap-2">
              {pack.previewLabels.map((lbl) => (
                <div key={lbl} className="rounded-lg bg-[#FCFAF6] border border-[#E6E0D6] p-2.5 text-center text-[11px] font-medium text-[#374151]">
                  {lbl}
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 soft-card rounded-2xl p-7 space-y-6">
            <div className="space-y-2">
              <div className="text-xs font-semibold" style={{ color: pack.accent }}>
                {pack.ageRange} · {pack.fileFormat}
              </div>
              <h1 className="font-display text-3xl font-bold text-[#1F2937]">{pack.titleEn}</h1>
              <p className="text-sm sm:text-base text-[#526071] leading-relaxed">{pack.summaryEn}</p>
            </div>

            <div className="space-y-2">
              <h2 className="font-display text-lg font-bold text-[#1F2937]">Learning objectives</h2>
              <ul className="space-y-1.5 text-sm text-[#374151]">
                {pack.objectivesEn.map((obj) => (
                  <li key={obj} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#2C7F65] shrink-0 mt-0.5" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <h2 className="font-display text-lg font-bold text-[#1F2937]">What’s included</h2>
              <ul className="space-y-1.5 text-sm text-[#374151]">
                {pack.includesEn.map((inc) => (
                  <li key={inc}>• {inc}</li>
                ))}
              </ul>
            </div>

            <div className="pt-5 border-t border-[#ECE6DC] flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="font-display text-3xl font-bold tabular-nums text-[#1F2937]">${pack.priceUsd.toFixed(2)}</div>
                <div className="text-xs text-[#526071]">One-time digital download (USD)</div>
              </div>

              {externalUrl ? (
                <a
                  href={externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#6B5BD2] rounded-xl hover:bg-[#5848BC]"
                >
                  Buy Pack
                  <ExternalLink className="w-4 h-4" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowSetupNotice(true)}
                  className="px-6 py-3 text-sm font-semibold text-white bg-[#6B5BD2] rounded-xl hover:bg-[#5848BC]"
                >
                  Buy Pack
                </button>
              )}
            </div>

            {showSetupNotice && !externalUrl && (
              <div className="p-4 rounded-xl bg-[#FBF6E8] border border-[#EBDEC0] text-sm text-[#374151] leading-relaxed">
                <strong>Checkout link not configured yet.</strong> No payment has been taken and no paid file is being distributed. To activate sales for this bundle, add your live Gumroad, Lemon Squeezy, or Stripe checkout URL inside <code>src/lib/siteConfig.ts</code> under <code>EXTERNAL_CHECKOUT_URLS[&quot;{pack.id}&quot;]</code>.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

interface AccountViewProps {
  lang: Lang;
  mode: 'login' | 'signup' | 'account';
  token: string | null;
  user: UserState | null;
  onAuthSuccess: (token: string, user: UserState) => void;
  onLogout: () => void;
  onRefreshAccount: () => void;
  onNavigate: (path: string) => void;
}

export const AccountView: React.FC<AccountViewProps> = ({
  lang,
  mode,
  token,
  user,
  onAuthSuccess,
  onLogout,
  onRefreshAccount,
  onNavigate,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMode, setAuthMode] = useState<'login' | 'signup'>(mode === 'signup' ? 'signup' : 'login');
  const [err, setErr] = useState<string | null>(null);
  const [childFirst, setChildFirst] = useState('');
  const [childAge, setChildAge] = useState(5);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    try {
      const resp = await fetch(`/api/auth/${authMode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setErr(data.error || 'Unable to sign in.');
        return;
      }
      onAuthSuccess(data.token, data.user);
      onNavigate(buildPath(lang, 'account'));
    } catch {
      setErr('Accounts require backend hosting and are unavailable on a static-only host.');
    }
  };

  const addChild = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !childFirst.trim()) return;
    const resp = await fetch('/api/account/children', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ firstName: childFirst.trim(), age: childAge }),
    });
    if (resp.ok) { setChildFirst(''); onRefreshAccount(); }
  };

  const deleteChild = async (id: string) => {
    if (!token) return;
    await fetch(`/api/account/children/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    onRefreshAccount();
  };

  const exportData = async () => {
    if (!token) return;
    const resp = await fetch('/api/account/export', { headers: { Authorization: `Bearer ${token}` } });
    if (!resp.ok) return;
    const blob = await resp.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bloomkids-my-data.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const deleteAccount = async () => {
    if (!token) return;
    await fetch('/api/account', { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    onLogout();
    onNavigate(buildPath(lang, 'home'));
  };

  if (!token || !user) {
    return (
      <div className="max-w-[440px] mx-auto px-4 py-14">
        <div className="soft-card rounded-2xl p-7 space-y-5">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#1F2937]">
              {authMode === 'login' ? 'Parent sign in' : 'Create parent account'}
            </h1>
            <p className="text-xs text-[#526071] mt-1">
              Adult accounts only. Free worksheet generators never require sign-in.
            </p>
          </div>
          <form onSubmit={handleAuth} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-2 border border-[#D5CDC0] rounded-xl bg-[#FCFAF6]" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Password (8+ chars)</label>
              <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-4 py-2 border border-[#D5CDC0] rounded-xl bg-[#FCFAF6]" />
            </div>
            {err && <p className="text-xs text-[#B91C1C]">{err}</p>}
            <button type="submit" className="w-full py-2.5 text-sm font-semibold text-white bg-[#6B5BD2] rounded-xl hover:bg-[#5848BC]">
              {authMode === 'login' ? 'Sign in' : 'Sign up'}
            </button>
          </form>
          <button type="button" onClick={() => setAuthMode((m) => (m === 'login' ? 'signup' : 'login'))} className="w-full text-xs text-[#2F7DA5] hover:underline">
            {authMode === 'login' ? 'No account yet? Create one' : 'Already have an account? Sign in'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[960px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6E0D6] pb-5">
        <div>
          <h1 className="font-display text-3xl font-bold">Parent account</h1>
          <p className="text-sm text-[#526071]">{user.email} · Plan: {user.plan}</p>
        </div>
        <button type="button" onClick={onLogout} className="inline-flex items-center gap-1.5 text-sm border border-[#D5CDC0] rounded-xl px-4 py-2 hover:bg-[#F6F2EA]">
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>

      <section className="soft-card rounded-2xl p-6 space-y-4">
        <h2 className="font-display text-xl font-bold">Saved first names (first name + age only)</h2>
        <form onSubmit={addChild} className="flex flex-wrap gap-3">
          <input type="text" required maxLength={28} placeholder="First name" value={childFirst} onChange={(e) => setChildFirst(e.target.value)} className="px-4 py-2 text-sm border border-[#D5CDC0] rounded-xl bg-[#FCFAF6]" />
          <select value={childAge} onChange={(e) => setChildAge(Number(e.target.value))} className="px-3 py-2 text-sm border border-[#D5CDC0] rounded-xl bg-[#FCFAF6]">
            {[3, 4, 5, 6, 7, 8].map((a) => <option key={a} value={a}>Age {a}</option>)}
          </select>
          <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-[#2C7F65] text-white rounded-xl">
            <UserPlus className="w-4 h-4" />
            Add
          </button>
        </form>
        <div className="divide-y divide-[#ECE6DC]">
          {user.children.length === 0 ? (
            <p className="text-sm text-[#526071] py-2">No saved profiles yet.</p>
          ) : (
            user.children.map((ch) => (
              <div key={ch.id} className="py-2.5 flex items-center justify-between text-sm">
                <span><strong>{ch.firstName}</strong> · Age {ch.age}</span>
                <button type="button" onClick={() => deleteChild(ch.id)} className="text-[#B91C1C] hover:underline text-xs inline-flex items-center gap-1">
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove
                </button>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="flex flex-wrap gap-3">
        <button type="button" onClick={exportData} className="inline-flex items-center gap-2 px-4 py-2 text-sm border border-[#D5CDC0] rounded-xl hover:bg-[#F6F2EA]">
          <Download className="w-4 h-4" />
          Export my data (JSON)
        </button>
        <button type="button" onClick={deleteAccount} className="inline-flex items-center gap-2 px-4 py-2 text-sm text-[#B91C1C] border border-[#FECACA] rounded-xl hover:bg-[#FEF2F2]">
          <Trash2 className="w-4 h-4" />
          Delete my account
        </button>
      </section>
    </div>
  );
};

export const AdminView: React.FC<{ lang: Lang }> = () => {
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [needsSetup, setNeedsSetup] = useState<boolean | null>(null);
  const [passcode, setPasscode] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [overview, setOverview] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    fetch('/api/admin/status')
      .then((r) => r.json())
      .then((d) => setNeedsSetup(Boolean(d.needsSetup)))
      .catch(() => setNeedsSetup(false));
  }, []);

  const loadOverview = async (tok: string) => {
    const r = await fetch('/api/admin/overview', { headers: { Authorization: `Bearer ${tok}` } });
    if (r.ok) setOverview(await r.json());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    const endpoint = needsSetup ? '/api/admin/claim' : '/api/admin/login';
    try {
      const r = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ passcode }) });
      const d = await r.json();
      if (!r.ok) { setErr(d.error || 'Access denied.'); return; }
      setAdminToken(d.token);
      loadOverview(d.token);
    } catch {
      setErr('Admin panel requires Node.js backend hosting.');
    }
  };

  if (!adminToken || !overview) {
    return (
      <div className="max-w-[460px] mx-auto px-4 py-14">
        <div className="soft-card rounded-2xl p-7 space-y-4">
          <h1 className="font-display text-2xl font-bold">{needsSetup ? 'Initial admin setup' : 'bloomkids.org Admin'}</h1>
          <p className="text-sm text-[#526071]">Enter your administrator passcode (requires Node.js server mode).</p>
          <form onSubmit={handleSubmit} className="space-y-3">
            <input type="password" required minLength={8} value={passcode} onChange={(e) => setPasscode(e.target.value)} className="w-full px-4 py-2 border border-[#D5CDC0] rounded-xl bg-[#FCFAF6]" />
            {err && <p className="text-xs text-[#B91C1C]">{err}</p>}
            <button type="submit" className="w-full py-2.5 text-sm font-semibold text-white bg-[#6B5BD2] rounded-xl">
              {needsSetup ? 'Set passcode' : 'Sign in'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const funnel = overview.funnel as Record<string, number>;
  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex items-center justify-between border-b border-[#E6E0D6] pb-4">
        <h1 className="font-display text-3xl font-bold">Admin Overview</h1>
        <button type="button" onClick={() => setAdminToken(null)} className="text-sm border border-[#D5CDC0] px-4 py-1.5 rounded-xl">Lock</button>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="soft-card rounded-2xl p-5"><div className="text-xs text-[#526071]">PDF Downloads</div><div className="font-display text-2xl font-bold mt-1">{String(funnel.download || 0)}</div></div>
        <div className="soft-card rounded-2xl p-5"><div className="text-xs text-[#526071]">Parent Accounts</div><div className="font-display text-2xl font-bold mt-1">{String(overview.userCount || 0)}</div></div>
        <div className="soft-card rounded-2xl p-5"><div className="text-xs text-[#526071]">Subscribers</div><div className="font-display text-2xl font-bold mt-1">{String(overview.subscriberCount || 0)}</div></div>
        <div className="soft-card rounded-2xl p-5"><div className="text-xs text-[#526071]">Revenue</div><div className="font-display text-2xl font-bold mt-1">${Number(overview.revenueEur || 0).toFixed(2)}</div></div>
      </div>
      <section className="soft-card rounded-2xl p-6 overflow-x-auto">
        <h2 className="font-display text-xl font-bold mb-3">SEO Target Keyword Map</h2>
        <table className="w-full text-sm text-left">
          <thead className="border-b border-[#E6E0D6] text-[#526071]">
            <tr><th className="py-2 pr-4">Type</th><th className="py-2 pr-4">Target Keyword</th><th className="py-2">URL</th></tr>
          </thead>
          <tbody className="divide-y divide-[#ECE6DC]">
            {KEYWORD_MAP_SUMMARY.map((k, i) => (
              <tr key={i}><td className="py-2 pr-4 text-[#526071]">{k.type}</td><td className="py-2 pr-4 font-medium">{k.en}</td><td className="py-2 font-mono text-xs text-[#2F7DA5]">{k.page}</td></tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
};
