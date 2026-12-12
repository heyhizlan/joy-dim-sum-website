// Standalone entry for reviewing a staging page outside the live site, e.g.
// as a hosted preview link. Built by scripts/build-preview.mjs; the live site
// never loads this file.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import './multipage.css';
import FloatingWhatsApp from './components/FloatingWhatsApp';
import OrderMenuPage from './pages/staging/OrderMenuPage';
import ReservationPage from './pages/staging/ReservationPage';

const route = import.meta.env.VITE_PREVIEW_ROUTE ?? '/staging/menu/';
const links = JSON.parse(import.meta.env.VITE_PREVIEW_LINKS || '{}') as Record<string, string>;
const LIVE_SITE = 'https://joydimsum.com';

// Site links are root-relative ("/menu/"). In a preview there is no site
// around the page, so send them to the other preview or to the live site.
document.addEventListener(
  'click',
  (event) => {
    const anchor = (event.target as Element | null)?.closest?.('a');
    const href = anchor?.getAttribute('href');
    if (!anchor || !href?.startsWith('/') || href.startsWith('//')) return;

    const [path, hash] = href.split('#');
    if (path === route) {
      event.preventDefault();
      const target = hash ? document.getElementById(hash) : null;
      if (target) target.scrollIntoView({ behavior: 'smooth' });
      else window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    anchor.setAttribute('href', links[path] ?? `${LIVE_SITE}${href}`);
    anchor.setAttribute('target', '_blank');
    anchor.setAttribute('rel', 'noreferrer');
  },
  true,
);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {route === '/staging/reservations/' ? <ReservationPage /> : <OrderMenuPage />}
    <FloatingWhatsApp />
  </StrictMode>,
);
