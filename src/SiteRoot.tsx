import { useState } from 'react';
import './multipage.css';
import { normalizePathname } from './lib/seo';
import { outlets } from './lib/siteData';
import LandingPage from './pages/LandingPage';
import FaqPage from './pages/FaqPage';
import CareersPage from './pages/CareersPage';
import CnyFeastPage from './pages/CnyFeastPage';
import LocationsIndexPage from './pages/LocationsIndexPage';
import MenuPage from './pages/MenuPage';
import NotFoundPage from './pages/NotFoundPage';
import OutletPage from './pages/OutletPage';
import PrivacyPage from './pages/PrivacyPage';
import ReservationPage from './pages/ReservationPage';
import MaintenancePage from './MaintenancePage';
import { MAINTENANCE_MODE } from './siteMode';
import ConsentPrompt from './components/ConsentPrompt';
import FloatingWhatsApp from './components/FloatingWhatsApp';

// ?preview=landing and ?preview=maintenance force either page regardless of the
// build-time flag, so both can be reviewed whichever way MAINTENANCE_MODE is set.
function previewOverride() {
  if (typeof window === 'undefined') return null;

  const preview = new URLSearchParams(window.location.search).get('preview');
  if (preview === 'landing') return false;
  if (preview === 'maintenance') return true;

  return null;
}

export default function SiteRoot({
  pathname,
}: {
  pathname?: string;
}) {
  // Resolve the preview override in the initial state so ?preview=landing
  // renders the landing page immediately instead of flashing maintenance first.
  const [showMaintenance] = useState(() => previewOverride() ?? MAINTENANCE_MODE);

  if (showMaintenance) return <MaintenancePage />;

  const browserPath =
    typeof window === 'undefined' ? '/' : window.location.pathname;
  const routePath = normalizePathname(pathname ?? browserPath);

  let page;

  switch (routePath) {
    case '/':
      page = <LandingPage />;
      break;
    case '/locations/':
      page = <LocationsIndexPage />;
      break;
    case '/locations/kiara-bay-kepong/':
      page = <OutletPage outlet={outlets.kiaraBay} />;
      break;
    case '/menu/':
      page = <MenuPage />;
      break;
    case '/reservations/':
      page = <ReservationPage />;
      break;
    case '/chinese-new-year-feast/':
      page = <CnyFeastPage />;
      break;
    case '/faqs/':
      page = <FaqPage />;
      break;
    case '/careers/':
      page = <CareersPage />;
      break;
    case '/privacy/':
      page = <PrivacyPage />;
      break;
    default:
      page = <NotFoundPage />;
  }

  return (
    <>
      <ConsentPrompt />
      {page}
      <FloatingWhatsApp />
    </>
  );
}
