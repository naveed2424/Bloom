// Central site configuration for bloomkids.org.
// All values are public client-side settings. Never place private secrets or API keys here.

export const SITE_CONFIG = {
  name: 'bloomkids.org',
  tagline: 'Little Steps. Beautiful Learning.',
  primaryDescription: 'Free Personalised Worksheets & Creative Learning Tools for Children.',
  domain: (import.meta.env.VITE_SITE_URL as string | undefined) || 'https://bloomkids.org',
  contactEmail: (import.meta.env.VITE_CONTACT_EMAIL as string | undefined) || 'hello@bloomkids.org',
  publisherName: 'bloomkids.org Editorial Team',
  copyrightYear: 2027,
  lastPolicyUpdate: 'January 1, 2027',
  ga4MeasurementId: (import.meta.env.VITE_GA4_MEASUREMENT_ID as string | undefined) || '',
  gscVerification: (import.meta.env.VITE_GSC_VERIFICATION as string | undefined) || '',
  newsletterEndpoint: (import.meta.env.VITE_NEWSLETTER_ENDPOINT as string | undefined) || '',
  contactEndpoint: (import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined) || '',
  pinterestHandle: '',
};

// Configure real external checkout links (e.g. Gumroad, Lemon Squeezy, Payhip, or Stripe Payment Links).
// Leave empty while setting up your store — bloomkids.org shows an honest notice instead of a fake checkout.
export const EXTERNAL_CHECKOUT_URLS: Record<string, string> = {
  'complete-preschool-learning-bundle': '',
  'kindergarten-handwriting-workbook': '',
  'alphabet-and-phonics-starter-pack': '',
  'numbers-and-counting-workbook': '',
  'my-first-writing-workbook': '',
  '30-day-handwriting-practice-pack': '',
  'preschool-summer-activity-bundle': '',
  'complete-name-tracing-collection': '',
};

export function getCheckoutUrl(productId: string): string | null {
  const url = EXTERNAL_CHECKOUT_URLS[productId]?.trim();
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}

export function injectGa4IfConfigured() {
  const id = SITE_CONFIG.ga4MeasurementId.trim();
  if (!id || !/^G-[A-Z0-9]+$/i.test(id)) return;
  if (document.getElementById('bloomkids-ga4-script')) return;

  const s = document.createElement('script');
  s.id = 'bloomkids-ga4-script';
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(s);

  const inline = document.createElement('script');
  inline.id = 'bloomkids-ga4-init';
  inline.textContent = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${id}',{anonymize_ip:true});`;
  document.head.appendChild(inline);
}

export function injectGscVerificationIfConfigured() {
  const token = SITE_CONFIG.gscVerification.trim();
  if (!token) return;
  if (document.querySelector('meta[name="google-site-verification"]')) return;
  const meta = document.createElement('meta');
  meta.name = 'google-site-verification';
  meta.content = token;
  document.head.appendChild(meta);
}
