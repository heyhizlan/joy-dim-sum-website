import { cnyFaqs, cnyFeast, cnySets } from './cnyFeast';
import { outlets, SITE_URL, socialLinks } from './siteData';

export const prerenderRoutes = [
  '/',
  '/locations/',
  '/locations/kiara-bay-kepong/',
  '/menu/',
  '/reservations/',
  '/chinese-new-year-feast/',
  '/faqs/',
  '/careers/',
  '/privacy/',
] as const;

/**
 * Old addresses that now forward to a live page. Each gets a small static
 * page (noindex, meta refresh) so shared links keep working.
 */
export const legacyRedirects: Record<string, string> = {
  '/locations/sentul/': '/locations/kiara-bay-kepong/',
  '/full-menu/': '/menu/',
  '/staging/menu/': '/menu/',
  '/staging/reservations/': '/reservations/',
};

export type SiteRoute = (typeof prerenderRoutes)[number];

export type RouteMeta = {
  path: SiteRoute;
  title: string;
  description: string;
  canonical: string;
  ogImage: string;
  /** Only when the share image is not the usual 1200x630. */
  ogImageHeight?: number;
  ogImageAlt: string;
};

const shareImage = `${SITE_URL}/og/joydimsum-ogshare-web.jpg`;
const shareImageAlt =
  'JOY Dim Sum siew mai held with chopsticks on a yellow brand background';

const routeMeta: Record<SiteRoute, RouteMeta> = {
  '/': {
    path: '/',
    title: 'JOY Dim Sum | Dim Sum Restaurant in Kepong',
    description:
      'Enjoy dim sum, steamed dumplings, pau and casual dining at JOY Dim Sum, Kiara Bay, Kepong. View our menu, hours and location.',
    canonical: `${SITE_URL}/`,
    ogImage: shareImage,
    ogImageAlt: shareImageAlt,
  },
  '/locations/': {
    path: '/locations/',
    title: 'JOY Dim Sum Kiara Bay, Kepong',
    description:
      'Find JOY Dim Sum and dumplings at Kiara Bay, Kepong. View the address, daily opening hours, outlet gallery and Google Maps directions.',
    canonical: `${SITE_URL}/locations/`,
    ogImage: shareImage,
    ogImageAlt: shareImageAlt,
  },
  '/locations/kiara-bay-kepong/': {
    path: '/locations/kiara-bay-kepong/',
    title: 'Dim Sum in Kepong at Kiara Bay | JOY Dim Sum',
    description:
      'Visit JOY Dim Sum at Kiara Bay, Kepong for dim sum, steamed dumplings and pau. See menu highlights, daily hours and directions.',
    canonical: `${SITE_URL}/locations/kiara-bay-kepong/`,
    ogImage: shareImage,
    ogImageAlt: 'JOY Dim Sum food and brand artwork for the Kiara Bay outlet',
  },
  '/menu/': {
    path: '/menu/',
    title: 'JOY Dim Sum Menu | Order Dim Sum & Pau Online, Kepong',
    description:
      'The full JOY Dim Sum menu: dim sum, pau, rice, ramen, tong shui and drinks. Add what you fancy and send your order to Kiara Bay on WhatsApp for takeaway or dine-in.',
    canonical: `${SITE_URL}/menu/`,
    ogImage: shareImage,
    ogImageAlt: 'JOY Dim Sum siew mai menu highlight on a yellow brand background',
  },
  '/reservations/': {
    path: '/reservations/',
    title: 'Book a Table | JOY Dim Sum Kiara Bay, Kepong',
    description:
      'Book a table at JOY Dim Sum Kiara Bay. Pick a day, time and party size and send your booking on WhatsApp. Open everyday, 8AM to 10PM.',
    canonical: `${SITE_URL}/reservations/`,
    ogImage: shareImage,
    ogImageAlt: shareImageAlt,
  },
  '/chinese-new-year-feast/': {
    path: '/chinese-new-year-feast/',
    title: 'CNY 2027 Reunion Dinner Set Menu in Kepong | JOY Dim Sum',
    description:
      'Chinese New Year reunion feast at JOY Dim Sum, Kiara Bay, Kepong. 8 courses from RM238 or 9 from RM358, min. 4 pax, both with yee sang. Book on WhatsApp.',
    canonical: `${SITE_URL}/chinese-new-year-feast/`,
    ogImage: `${SITE_URL}/og/joydimsum-cny-2027-reunion-feast-ad.jpg`,
    ogImageHeight: 628,
    ogImageAlt:
      'JOY Dim Sum Reunion Feast, CNY 2027 special menu: yee sang, glutinous rice and golden fried prawns, starting from RM59.90 per pax',
  },
  '/faqs/': {
    path: '/faqs/',
    title: 'JOY Dim Sum FAQs | Kiara Bay, Menu & Visits',
    description:
      'Find answers about JOY Dim Sum Kiara Bay, dim sum and dumpling choices, opening hours, reservations, directions and visits.',
    canonical: `${SITE_URL}/faqs/`,
    ogImage: shareImage,
    ogImageAlt: 'JOY Dim Sum food and brand artwork for frequently asked questions',
  },
  '/careers/': {
    path: '/careers/',
    title: 'Careers at JOY Dim Sum | Jobs in Kepong, Kuala Lumpur',
    description:
      'JOY Dim Sum Kiara Bay is hiring kitchen crew, service crew and baristas. Full-time from RM2,000 a month, part-time RM10 to RM12 an hour. Apply on WhatsApp.',
    canonical: `${SITE_URL}/careers/`,
    ogImage: shareImage,
    ogImageAlt: shareImageAlt,
  },
  '/privacy/': {
    path: '/privacy/',
    title: 'Privacy Notice | JOY Dim Sum',
    description:
      'What JOY Dim Sum collects when you book, order, apply for a job or visit this website, and your choices. In English and Bahasa Melayu.',
    canonical: `${SITE_URL}/privacy/`,
    ogImage: shareImage,
    ogImageAlt: shareImageAlt,
  },
};

export function normalizePathname(pathname: string): string {
  const withoutBase = pathname.replace(/^\/joy-dim-sum-website(?=\/|$)/, '');
  if (!withoutBase || withoutBase === '/') return '/';
  return `/${withoutBase.split('/').filter(Boolean).join('/')}/`;
}

export function isSiteRoute(pathname: string): pathname is SiteRoute {
  return (prerenderRoutes as readonly string[]).includes(pathname);
}

export function getRouteMeta(pathname: string): RouteMeta {
  const normalized = normalizePathname(pathname);
  return routeMeta[isSiteRoute(normalized) ? normalized : '/'];
}

function breadcrumbs(items: Array<{ name: string; url: string }>) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

function webPage(meta: RouteMeta, name: string) {
  return {
    '@type': 'WebPage',
    '@id': `${meta.canonical}#webpage`,
    url: meta.canonical,
    name,
    description: meta.description,
    isPartOf: { '@id': `${SITE_URL}/#website` },
    about: { '@id': `${SITE_URL}/#organization` },
  };
}

function restaurant() {
  const outlet = outlets.kiaraBay;
  return {
    '@type': 'Restaurant',
    '@id': `${SITE_URL}${outlet.path}#restaurant`,
    name: outlet.schemaName,
    description: outlet.pageIntroduction,
    url: `${SITE_URL}${outlet.path}`,
    image: shareImage,
    logo: `${SITE_URL}/apple-touch-icon.png`,
    priceRange: '$$',
    servesCuisine: ['Dim Sum', 'Chinese Dumplings', 'Chinese', 'Pau'],
    keywords: 'dim sum, dimsum, dumplings, Chinese dumplings, Kiara Bay, Kepong',
    telephone: outlet.phoneInternational,
    address: {
      '@type': 'PostalAddress',
      streetAddress: outlet.streetAddress,
      addressLocality: outlet.addressLocality,
      addressRegion: outlet.addressRegion,
      postalCode: outlet.postcode,
      addressCountry: outlet.country,
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: outlet.latitude,
      longitude: outlet.longitude,
    },
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: outlet.openingHours.opens,
      closes: outlet.openingHours.closes,
    },
    // Opening and closing at 00:00 is how Google reads closed all day.
    specialOpeningHoursSpecification: outlet.closure.dates.map((date) => ({
      '@type': 'OpeningHoursSpecification',
      validFrom: date,
      validThrough: date,
      opens: '00:00',
      closes: '00:00',
    })),
    hasMenu: `${SITE_URL}/menu/`,
    parentOrganization: { '@id': `${SITE_URL}/#organization` },
  };
}

export function getStructuredData(pathname: string) {
  const normalized = normalizePathname(pathname);
  const path = isSiteRoute(normalized) ? normalized : '/';
  const meta = routeMeta[path];

  if (path === '/') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          '@id': `${SITE_URL}/#organization`,
          name: 'JOY Dim Sum',
          url: `${SITE_URL}/`,
          logo: `${SITE_URL}/apple-touch-icon.png`,
          knowsAbout: ['Dim sum', 'Dimsum', 'Chinese dumplings', 'Pau'],
          sameAs: [socialLinks.facebook, socialLinks.instagram],
        },
        {
          '@type': 'WebSite',
          '@id': `${SITE_URL}/#website`,
          url: `${SITE_URL}/`,
          name: 'JOY Dim Sum',
          publisher: { '@id': `${SITE_URL}/#organization` },
          inLanguage: 'en-MY',
        },
        restaurant(),
      ],
    };
  }

  if (path === '/locations/' || path === '/locations/kiara-bay-kepong/') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        webPage(meta, 'JOY Dim Sum at Kiara Bay, Kepong'),
        breadcrumbs([
          { name: 'Home', url: `${SITE_URL}/` },
          ...(path === '/locations/kiara-bay-kepong/'
            ? [{ name: 'Outlet', url: `${SITE_URL}/locations/` }]
            : []),
          { name: 'Kiara Bay, Kepong', url: meta.canonical },
        ]),
        restaurant(),
      ],
    };
  }

  if (path === '/faqs/') {
    const faqItems = [
      ['What does JOY Dim Sum serve?', 'JOY serves dim sum favourites, steamed dumplings, fluffy pau, savoury dishes, mains and more.'],
      ['Does JOY Dim Sum serve dumplings?', 'Yes. Dumplings are part of the JOY Dim Sum menu, including steamed dim sum favourites with different fillings.'],
      ['Where can I find JOY Dim Sum?', 'Visit JOY Dim Sum at Kiara Bay in Kepong, Kuala Lumpur.'],
      ['What are the Kiara Bay opening hours?', `JOY Dim Sum Kiara Bay is open Monday to Sunday, from 8am to 10pm. ${outlets.kiaraBay.closure.label}.`],
      ['Can I reserve a table?', 'Yes. Book on the reservations page: pick a day, time and party size, and the booking goes to the Kiara Bay team on WhatsApp.'],
      ['Can I get directions from this website?', 'Yes. Use a Get Directions button to open the Kiara Bay outlet in Google Maps.'],
      ['Does JOY Dim Sum offer takeaway?', 'Takeaway availability can vary by item. Please check with the team before ordering.'],
      ['Can I see the full menu online?', 'The website shows the full menu and curated highlights. Ask the outlet team for current availability.'],
      ['What should I do if I have a food allergy?', 'Tell the outlet team about any allergy or dietary requirement before ordering.'],
    ];

    return {
      '@context': 'https://schema.org',
      '@graph': [
        webPage(meta, 'JOY Dim Sum Frequently Asked Questions'),
        breadcrumbs([
          { name: 'Home', url: `${SITE_URL}/` },
          { name: 'FAQs', url: meta.canonical },
        ]),
        {
          '@type': 'FAQPage',
          '@id': `${meta.canonical}#faq`,
          mainEntity: faqItems.map(([name, text]) => ({
            '@type': 'Question',
            name,
            acceptedAnswer: { '@type': 'Answer', text },
          })),
        },
      ],
    };
  }

  if (path === '/reservations/') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        webPage(meta, 'Book a table at JOY Dim Sum'),
        breadcrumbs([
          { name: 'Home', url: `${SITE_URL}/` },
          { name: 'Book a table', url: meta.canonical },
        ]),
        restaurant(),
      ],
    };
  }

  if (path === '/chinese-new-year-feast/') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          ...webPage(meta, `${cnyFeast.name} ${cnyFeast.year}`),
          primaryImageOfPage: { '@type': 'ImageObject', url: meta.ogImage },
          mainEntity: { '@id': `${meta.canonical}#menu` },
        },
        breadcrumbs([
          { name: 'Home', url: `${SITE_URL}/` },
          { name: 'CNY Feast', url: meta.canonical },
        ]),
        {
          '@type': 'Menu',
          '@id': `${meta.canonical}#menu`,
          name: `${cnyFeast.name} ${cnyFeast.year}`,
          alternateName: cnyFeast.nameZh,
          url: meta.canonical,
          inLanguage: ['en-MY', 'ms', 'zh-Hans'],
          provider: { '@id': `${SITE_URL}${outlets.kiaraBay.path}#restaurant` },
          hasMenuItem: cnySets.map((set) => ({
            '@type': 'MenuItem',
            name: `${set.name} ${set.nameZh}`,
            description: `${set.courses}-course ${set.tier}: ${set.dishes.map((dish) => dish.en).join(', ')}.`,
            offers: [
              {
                '@type': 'Offer',
                name: `Starting price per table, minimum ${cnyFeast.minPax} pax`,
                priceSpecification: {
                  '@type': 'PriceSpecification',
                  minPrice: set.fromPrice,
                  priceCurrency: 'MYR',
                },
              },
              {
                '@type': 'Offer',
                name: 'Table of 10 pax',
                price: set.tableOfTenPrice,
                priceCurrency: 'MYR',
              },
            ],
          })),
        },
        {
          '@type': 'FAQPage',
          '@id': `${meta.canonical}#faq`,
          mainEntity: cnyFaqs.map(({ question, answer }) => ({
            '@type': 'Question',
            name: question,
            acceptedAnswer: { '@type': 'Answer', text: answer },
          })),
        },
        restaurant(),
      ],
    };
  }

  if (path === '/privacy/') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        webPage(meta, 'JOY Dim Sum Privacy Notice'),
        breadcrumbs([
          { name: 'Home', url: `${SITE_URL}/` },
          { name: 'Privacy', url: meta.canonical },
        ]),
      ],
    };
  }

  if (path === '/careers/') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        webPage(meta, 'Careers at JOY Dim Sum'),
        breadcrumbs([
          { name: 'Home', url: `${SITE_URL}/` },
          { name: 'Careers', url: meta.canonical },
        ]),
      ],
    };
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [
      webPage(meta, 'JOY Dim Sum Menu'),
      breadcrumbs([
        { name: 'Home', url: `${SITE_URL}/` },
        { name: 'Menu', url: meta.canonical },
      ]),
    ],
  };
}
