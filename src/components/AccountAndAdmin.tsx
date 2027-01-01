import React, { useEffect, useState } from 'react';
import { Download, LogOut, Trash2, UserPlus } from 'lucide-react';
import { KEYWORD_MAP_SUMMARY, PackItem, PRINTABLE_PACKS } from '../data/guidesAndPacks';
import { buildPath, Lang } from '../lib/routes';

interface UserState {
  id: string;
  email: string;
  plan: string;
  children: Array<{ id: string; firstName: string; age: number }>;
  books: Array<{ id: string; childName: string; age: number; theme: string; code: string }>;
  downloads: Array<{ id: string; title: string; createdAt: string }>;
}

interface PricingViewProps {
  lang: Lang;
  onStartCheckout: (itemId: string) => void;
  checkoutNotice: string | null;
  onNavigate: (path: string) => void;
}

export const PacksAndPricingView: React.FC<PricingViewProps & { showPacksOnly?: boolean }> = ({
  lang,
  onStartCheckout,
  checkoutNotice,
  onNavigate,
  showPacksOnly = false,
}) => {
  const fmt = (usd: number) => `$${usd.toFixed(2)}`;

  const planStyles = [
    { bg: '#E3F8EE', border: '#A8E4C7', accent: '#1B8755', btn: 'bg-[#1B8755] text-white hover:bg-[#146C43]' },
    { bg: '#FFEBF0', border: '#F8C1D1', accent: '#D9466A', btn: 'bg-[#D9466A] text-white hover:bg-[#BE3458]' },
    { bg: '#E4F5FF', border: '#A6DCF9', accent: '#0F7CB8', btn: 'bg-[#0F7CB8] text-white hover:bg-[#0B6396]' },
  ];
  const packStyles = [
    { bg: '#E4F5FF', border: '#A6DCF9', accent: '#0F7CB8' },
    { bg: '#F1EBFF', border: '#D0BDF9', accent: '#6E48B8' },
    { bg: '#FFF6D6', border: '#F6D982', accent: '#A86B00' },
    { bg: '#FFEBF0', border: '#F8C1D1', accent: '#D9466A' },
  ];

  return (
    <div className="band-sunny min-h-[calc(100vh-4rem)] py-10">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-14">
        <div className="max-w-3xl">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1E293B]">
            {showPacksOnly ? 'Printable PDF Activity Packs' : 'Simple, honest pricing'}
          </h1>
          <p className="text-base text-[#334155] mt-2">
            All 120 library sheets and core generators stay free. Optional packs and memberships keep BloomTrace 100% ad-free for boys and girls.
          </p>
          {checkoutNotice && (
            <div className="mt-4 p-4 rounded-2xl bg-[#FFF7ED] border-2 border-[#FED7AA] text-sm text-[#9A3412]">
              {checkoutNotice}
            </div>
          )}
        </div>

        {!showPacksOnly && (
          <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                id: 'free',
                name: 'Free',
                price: '$0',
                period: 'forever',
                desc: 'For families getting started.',
                features: [
                  '120 free worksheets (Ages 3–8)',
                  'Name, letters & numbers generators',
                  'Core math & butterfly logic puzzles',
                  'Ad-free US Letter & A4 PDFs',
                ],
                cta: 'Start free',
                action: () => onNavigate(buildPath(lang, 'gen-name')),
                primary: false,
              },
              {
                id: 'plan-premium-monthly',
                name: 'Family Premium',
                price: '$5.49',
                period: '/ month (or $43.99/yr)',
                desc: 'Unlimited access for growing families.',
                features: [
                  'All printable packs included',
                  'Unlimited personalized name books',
                  'Saved child profiles (first name + age)',
                  'Weekly fresh printable packs',
                ],
                cta: 'Choose Premium',
                action: () => onStartCheckout('plan-premium-monthly'),
                primary: true,
              },
              {
                id: 'plan-teacher-monthly',
                name: 'Teacher Plan',
                price: '$8.99',
                period: '/ month',
                desc: 'Built for classrooms up to 60 students.',
                features: [
                  'Batch class lists up to 60 names',
                  'Classroom printing license',
                  'Full answer keys & seasonal kits',
                  'Automatic tax invoices',
                ],
                cta: 'Choose Teacher',
                action: () => onStartCheckout('plan-teacher-monthly'),
                primary: false,
              },
            ].map((plan, idx) => {
              const st = planStyles[idx];
              return (
                <div
                  key={plan.id}
                  className="rounded-2xl p-6 flex flex-col justify-between border-2 shadow-md"
                  style={{ backgroundColor: st.bg, borderColor: st.border }}
                >
                  <div>
                    <h2 className="font-display text-xl font-bold" style={{ color: st.accent }}>{plan.name}</h2>
                    <div className="mt-3 flex items-baseline gap-1.5">
                      <span className="font-display text-3xl font-bold tabular-nums text-[#1E293B]">{plan.price}</span>
                      <span className="text-xs text-[#334155]">{plan.period}</span>
                    </div>
                    <p className="text-sm text-[#334155] mt-2">{plan.desc}</p>
                    <ul className="mt-5 space-y-2.5 text-sm text-[#1E293B]">
                      {plan.features.map((f, i) => (
                        <li key={i}>• {f}</li>
                      ))}
                    </ul>
                  </div>
                  <button
                    type="button"
                    onClick={plan.action}
                    className={`mt-6 w-full py-2.5 px-4 text-sm font-semibold rounded-full transition-colors shadow-sm ${st.btn}`}
                  >
                    {plan.cta}
                  </button>
                </div>
              );
            })}
          </section>
        )}

        <section>
          <h2 className="font-display text-2xl font-bold mb-6 text-[#1E293B]">One-time Printable Packs</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {PRINTABLE_PACKS.map((p, idx) => {
              const href = buildPath(lang, 'pack-detail', p.slugEn);
              const st = packStyles[idx % packStyles.length];
              return (
                <div
                  key={p.id}
                  className="rounded-2xl p-6 flex flex-col justify-between border-2 shadow-sm"
                  style={{ backgroundColor: st.bg, borderColor: st.border }}
                >
                  <div>
                    <div className="text-xs font-semibold mb-1" style={{ color: st.accent }}>
                      {p.levelEn} · <span className="tabular-nums">{p.pages} PDF pages</span>
                    </div>
                    <a href={href} onClick={(e) => { e.preventDefault(); onNavigate(href); }} className="font-display text-xl font-bold text-[#1E293B] hover:underline">
                      {p.titleEn}
                    </a>
                    <p className="text-sm text-[#334155] mt-2">{p.summaryEn}</p>
                    <ul className="mt-4 space-y-1 text-sm text-[#334155]">
                      {p.includesEn.map((line, i) => (
                        <li key={i}>• {line}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-5 pt-4 border-t border-white/80 flex items-center justify-between gap-4">
                    <span className="font-display text-2xl font-bold tabular-nums text-[#1E293B]">{fmt(p.priceUsd)}</span>
                    <button
                      type="button"
                      onClick={() => onStartCheckout(p.id)}
                      className="px-4 py-2 text-sm font-semibold bg-[#1B8755] text-white rounded-full hover:bg-[#146C43] shadow-sm"
                    >
                      Buy pack
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <div className="text-xs text-[#334155] border-t border-[#F6D982] pt-5">
          Refund policy: clear 14-day satisfaction window — read our{' '}
          <a href={buildPath(lang, 'terms')} onClick={(e) => { e.preventDefault(); onNavigate(buildPath(lang, 'terms')); }} className="text-[#0F7CB8] font-semibold underline">
            Terms &amp; Refunds
          </a>{' '}
          before checkout.
        </div>
      </div>
    </div>
  );
};

export const PackDetailView: React.FC<{
  lang: Lang;
  pack: PackItem;
  onStartCheckout: (itemId: string) => void;
  checkoutNotice: string | null;
  onNavigate: (path: string) => void;
}> = ({ lang, pack, onStartCheckout, checkoutNotice, onNavigate }) => (
  <div className="max-w-[900px] mx-auto px-4 sm:px-6 py-10 space-y-6">
    <a href={buildPath(lang, 'packs')} onClick={(e) => { e.preventDefault(); onNavigate(buildPath(lang, 'packs')); }} className="text-sm text-[#526071] hover:text-[#D9466A]">
      ← All packs
    </a>
    <div className="bg-white border border-[#F0E6D8] rounded-2xl p-8 space-y-5">
      <div className="text-xs text-[#526071]">{pack.levelEn} · {pack.pages} PDF pages</div>
      <h1 className="font-display text-3xl font-bold">{pack.titleEn}</h1>
      <p className="text-base text-[#526071] leading-relaxed">{pack.summaryEn}</p>
      <ul className="space-y-2 text-sm text-[#1E293B]">
        {pack.includesEn.map((i, idx) => <li key={idx}>• {i}</li>)}
      </ul>
      <div className="pt-4 border-t border-[#F0E6D8] flex flex-wrap items-center justify-between gap-4">
        <div className="font-display text-3xl font-bold tabular-nums">${pack.priceUsd.toFixed(2)}</div>
        <button type="button" onClick={() => onStartCheckout(pack.id)} className="px-6 py-3 text-sm font-semibold bg-[#1F8A5B] text-white rounded-full hover:bg-[#176E48]">
          Proceed to checkout
        </button>
      </div>
      {checkoutNotice && <p className="text-sm text-[#9A3412] bg-[#FFF7ED] border border-[#FED7AA] p-3 rounded-xl">{checkoutNotice}</p>}
    </div>
  </div>
);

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
  };

  const addChild = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !childFirst.trim()) return;
    const resp = await fetch('/api/account/children', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ firstName: childFirst.trim(), age: childAge }),
    });
    if (resp.ok) {
      setChildFirst('');
      onRefreshAccount();
    }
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
    a.download = 'bloomtrace-my-data.json';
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
        <div className="bg-white border border-[#F0E6D8] rounded-2xl p-7 space-y-5 shadow-sm">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#1E293B]">
              {authMode === 'login' ? 'Parent sign in' : 'Create parent account'}
            </h1>
            <p className="text-xs text-[#526071] mt-1">
              Adult accounts only (no child accounts). Saved profiles store only first name and age.
            </p>
          </div>
          <form onSubmit={handleAuth} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-2 border border-[#E6D5BE] rounded-full" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Password (8+ chars)</label>
              <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-4 py-2 border border-[#E6D5BE] rounded-full" />
            </div>
            {err && <p className="text-xs text-[#B91C1C]">{err}</p>}
            <button type="submit" className="w-full py-2.5 text-sm font-semibold text-white bg-[#D9466A] rounded-full hover:bg-[#BE3458]">
              {authMode === 'login' ? 'Sign in' : 'Sign up'}
            </button>
          </form>
          <button
            type="button"
            onClick={() => setAuthMode((m) => (m === 'login' ? 'signup' : 'login'))}
            className="w-full text-xs text-[#1680B2] hover:underline"
          >
            {authMode === 'login' ? 'No account yet? Create one' : 'Already have an account? Sign in'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[960px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F0E6D8] pb-5">
        <div>
          <h1 className="font-display text-3xl font-bold">Parent account</h1>
          <p className="text-sm text-[#526071]">{user.email} · Plan: {user.plan}</p>
        </div>
        <button type="button" onClick={onLogout} className="inline-flex items-center gap-1.5 text-sm border border-[#E6D5BE] rounded-full px-4 py-2 hover:bg-[#FFF8EE]">
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>

      <section className="bg-white border border-[#F0E6D8] rounded-2xl p-6 space-y-4">
        <h2 className="font-display text-xl font-bold">Child profiles (first name + age only)</h2>
        <form onSubmit={addChild} className="flex flex-wrap gap-3">
          <input
            type="text"
            required
            maxLength={28}
            placeholder="First name"
            value={childFirst}
            onChange={(e) => setChildFirst(e.target.value)}
            className="px-4 py-2 text-sm border border-[#E6D5BE] rounded-full"
          />
          <select value={childAge} onChange={(e) => setChildAge(Number(e.target.value))} className="px-3 py-2 text-sm border border-[#E6D5BE] rounded-full">
            {[3, 4, 5, 6, 7, 8].map((a) => <option key={a} value={a}>Age {a}</option>)}
          </select>
          <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-[#1F8A5B] text-white rounded-full">
            <UserPlus className="w-4 h-4" />
            Add
          </button>
        </form>
        <div className="divide-y divide-[#FDF5EA]">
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

      <section className="bg-white border border-[#F0E6D8] rounded-2xl p-6 space-y-3">
        <h2 className="font-display text-xl font-bold">Saved name books</h2>
        {user.books.length === 0 ? (
          <p className="text-sm text-[#526071]">Build a name book to store its regeneration code here.</p>
        ) : (
          <div className="divide-y divide-[#FDF5EA]">
            {user.books.map((b) => (
              <div key={b.id} className="py-2.5 flex items-center justify-between text-sm">
                <span><strong>{b.childName}</strong> (Age {b.age} · {b.theme})</span>
                <span className="font-mono text-xs text-[#D9466A]">{b.code}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="flex flex-wrap gap-3 pt-2">
        <button type="button" onClick={exportData} className="inline-flex items-center gap-2 px-4 py-2 text-sm border border-[#E6D5BE] rounded-full hover:bg-[#FFF8EE]">
          <Download className="w-4 h-4" />
          Export my data (JSON)
        </button>
        <button type="button" onClick={deleteAccount} className="inline-flex items-center gap-2 px-4 py-2 text-sm text-[#B91C1C] border border-[#FECACA] rounded-full hover:bg-[#FEF2F2]">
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
    const r = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode }),
    });
    const d = await r.json();
    if (!r.ok) {
      setErr(d.error || 'Access denied.');
      return;
    }
    setAdminToken(d.token);
    loadOverview(d.token);
  };

  if (!adminToken || !overview) {
    return (
      <div className="max-w-[460px] mx-auto px-4 py-14">
        <div className="bg-white border border-[#F0E6D8] rounded-2xl p-7 space-y-4">
          <h1 className="font-display text-2xl font-bold">
            {needsSetup ? 'Initial admin password setup' : 'BloomTrace Admin'}
          </h1>
          <p className="text-sm text-[#526071]">
            {needsSetup
              ? 'ADMIN_PASSCODE is unset. Choose an 8+ character password to lock your admin dashboard.'
              : 'Enter your administrator passcode.'}
          </p>
          <form onSubmit={handleSubmit} className="space-y-3">
            <input type="password" required minLength={8} value={passcode} onChange={(e) => setPasscode(e.target.value)} className="w-full px-4 py-2 border border-[#E6D5BE] rounded-full" />
            {err && <p className="text-xs text-[#B91C1C]">{err}</p>}
            <button type="submit" className="w-full py-2.5 text-sm font-semibold text-white bg-[#D9466A] rounded-full">
              {needsSetup ? 'Set passcode' : 'Sign in'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const funnel = overview.funnel as Record<string, number>;
  const subscribers = (overview.subscribers || []) as Array<{ id: string; email: string; childAge: number; confirmed: boolean }>;
  const messages = (overview.messages || []) as Array<{ id: string; name: string; email: string; message: string }>;

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F0E6D8] pb-4">
        <h1 className="font-display text-3xl font-bold">Admin Dashboard</h1>
        <button type="button" onClick={() => setAdminToken(null)} className="text-sm border border-[#E6D5BE] px-4 py-1.5 rounded-full">
          Lock
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Stripe Revenue', val: `$${Number(overview.revenueEur || 0).toFixed(2)}`, bg: '#E3F8EE', border: '#A8E4C7', color: '#1B8755' },
          { label: 'Parent Accounts', val: String(overview.userCount || 0), bg: '#E4F5FF', border: '#A6DCF9', color: '#0F7CB8' },
          { label: 'Newsletter Subscribers', val: `${overview.confirmedSubscriberCount || 0} / ${overview.subscriberCount || 0}`, bg: '#F1EBFF', border: '#D0BDF9', color: '#6E48B8' },
          { label: 'PDF Downloads', val: String(funnel.download || 0), bg: '#FFF6D6', border: '#F6D982', color: '#A86B00' },
        ].map((k) => (
          <div key={k.label} className="rounded-2xl p-5 border-2 shadow-sm" style={{ backgroundColor: k.bg, borderColor: k.border }}>
            <div className="text-xs font-semibold" style={{ color: k.color }}>{k.label}</div>
            <div className="font-display text-2xl font-bold mt-1 tabular-nums text-[#1E293B]">{k.val}</div>
          </div>
        ))}
      </div>

      <section className="bg-white border border-[#F0E6D8] rounded-2xl p-6 space-y-2 text-sm">
        <h2 className="font-display text-xl font-bold mb-2">External Integrations</h2>
        <p>Stripe Checkout: <strong>{overview.stripeConfigured ? 'Active' : 'Waiting for STRIPE_SECRET_KEY'}</strong></p>
        <p>Transactional Email (Resend): <strong>{overview.emailConfigured ? 'Active' : 'Waiting for RESEND_API_KEY'}</strong></p>
      </section>

      <section className="bg-white border border-[#F0E6D8] rounded-2xl p-6 overflow-x-auto">
        <h2 className="font-display text-xl font-bold mb-3">SEO Keyword Map</h2>
        <table className="w-full text-sm text-left">
          <thead className="border-b border-[#F0E6D8] text-[#526071]">
            <tr>
              <th className="py-2 pr-4">Type</th>
              <th className="py-2 pr-4">Target Keyword</th>
              <th className="py-2">URL</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#FDF5EA]">
            {KEYWORD_MAP_SUMMARY.map((k, i) => (
              <tr key={i}>
                <td className="py-2 pr-4 text-[#526071]">{k.type}</td>
                <td className="py-2 pr-4 font-medium">{k.en}</td>
                <td className="py-2 font-mono text-xs text-[#1680B2]">{k.page}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-white border border-[#F0E6D8] rounded-2xl p-6">
          <h2 className="font-display text-xl font-bold mb-3">Recent Newsletter Subscribers</h2>
          {subscribers.length === 0 ? (
            <p className="text-sm text-[#526071]">No subscribers yet.</p>
          ) : (
            <ul className="divide-y divide-[#FDF5EA] text-sm">
              {subscribers.map((s) => (
                <li key={s.id} className="py-2 flex justify-between">
                  <span>{s.email} (Age {s.childAge})</span>
                  <span className="text-xs text-[#526071]">{s.confirmed ? 'Confirmed' : 'Pending'}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="bg-white border border-[#F0E6D8] rounded-2xl p-6">
          <h2 className="font-display text-xl font-bold mb-3">Contact Messages</h2>
          {messages.length === 0 ? (
            <p className="text-sm text-[#526071]">No messages yet.</p>
          ) : (
            <ul className="divide-y divide-[#FDF5EA] text-sm">
              {messages.map((m) => (
                <li key={m.id} className="py-2">
                  <div className="font-semibold">{m.name} · {m.email}</div>
                  <div className="text-[#526071] text-xs mt-0.5">{m.message}</div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};
