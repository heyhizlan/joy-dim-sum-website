/**
 * Visit counting: Google Analytics, plus the TikTok pixel that lives inside
 * Google Tag Manager. Nothing here is requested until the visitor says yes, so
 * never add these tags (or a GTM <noscript> frame) back to index.html.
 */
const GA_ID = 'G-N644GDSP1K'; // GA4 property 550830226
const GTM_ID = 'GTM-W9XQJS82';

const STORAGE_KEY = 'joy-visit-consent';
/** Ask again after a year. */
const ANSWER_LASTS_MS = 365 * 24 * 60 * 60 * 1000;

export type ConsentAnswer = 'yes' | 'no';

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

/** Kept for this page only when the browser refuses to store anything. */
let unsavedAnswer: ConsentAnswer | null = null;
let trackingLoaded = false;

export function readConsent(): ConsentAnswer | null {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null');
    const fresh = typeof saved?.at === 'number' && Date.now() - saved.at < ANSWER_LASTS_MS;
    if (fresh && (saved.answer === 'yes' || saved.answer === 'no')) return saved.answer;
  } catch {
    // Storage blocked or unreadable: treat it as not answered.
  }
  return unsavedAnswer;
}

function loadScript(src: string) {
  const script = document.createElement('script');
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

/** Starts Google Analytics and Tag Manager, once, and only after a yes. */
export function startTrackingIfAllowed() {
  if (trackingLoaded || readConsent() !== 'yes') return;
  trackingLoaded = true;

  const dataLayer = (window.dataLayer = window.dataLayer ?? []);
  // Google's tag reads the arguments object itself, so this can't push an array.
  window.gtag = function gtag() {
    dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', GA_ID);
  loadScript(`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`);

  dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  loadScript(`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`);
}

const TRACKING_NAMES = /^(_ga|_gid|_gat|_gcl|_gac|_tt|tt_|ttcsid)/;

function clearTrackingData() {
  const host = window.location.hostname;
  // A cookie is only removed by naming the domain it was set on.
  const domains = ['', ...host.split('.').map((_, index, parts) => parts.slice(index).join('.'))];
  for (const cookie of document.cookie.split(';')) {
    const name = cookie.split('=')[0].trim();
    if (!TRACKING_NAMES.test(name)) continue;
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; Path=/${domain ? `; Domain=${domain}` : ''}`;
    }
  }
  for (const getStorage of [() => window.localStorage, () => window.sessionStorage]) {
    try {
      const storage = getStorage();
      Object.keys(storage)
        .filter((key) => TRACKING_NAMES.test(key))
        .forEach((key) => storage.removeItem(key));
    } catch {
      // Storage blocked: nothing was saved there.
    }
  }
}

export function answerConsent(answer: ConsentAnswer) {
  unsavedAnswer = answer;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ answer, at: Date.now() }));
  } catch {
    // Private mode or storage disabled: the answer still counts for this page.
  }

  if (answer === 'yes') {
    startTrackingIfAllowed();
    return;
  }

  clearTrackingData();
  // Scripts that already ran can't be unloaded, so a changed mind needs a fresh page.
  if (trackingLoaded) window.location.reload();
}

const OPEN_EVENT = 'joy:privacy-choices';

/** Opens the prompt again, from "Privacy choices" in the footer and privacy page. */
export function openPrivacyChoices() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

export function onOpenPrivacyChoices(listener: () => void) {
  window.addEventListener(OPEN_EVENT, listener);
  return () => window.removeEventListener(OPEN_EVENT, listener);
}
