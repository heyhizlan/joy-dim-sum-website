import type { CSSProperties } from 'react';
import { ArrowDown, MapPin } from 'lucide-react';
import Breadcrumbs from '../components/Breadcrumbs';
import SectionReveal from '../components/SectionReveal';
import FAQSection from '../sections/FAQSection';
import Footer from '../sections/Footer';
import Navigation from '../sections/Navigation';
import { WhatsAppIcon } from '../lib/SocialIcons';
import { trackConversion } from '../lib/analytics';
import { cnyFaqs, cnyFeast, cnySets, cnyWhatsAppUrl, type CnySet } from '../lib/cnyFeast';
import { cnyPhoto } from '../lib/cnyPhotos';
import { outlets, socialLinks } from '../lib/siteData';
import '../cny.css';

const outlet = outlets.kiaraBay;
const [, premiumSet] = cnySets;

// The shoot covers the premium table, so every photo here is matched to its
// course in HENG ONG HUAT. `course` is the course number on that menu.
const tablePhotos = [
  { photo: 'kung-pao-fish-golden-yam-basket', course: 5, shape: 'big', width: 1475, height: 1540, alt: 'Kung Pao fish in a golden yam basket on crispy noodles, with a yellow dragon garnish' },
  { photo: 'braised-seafood-soup-dried-scallop', course: 2, shape: 'wide', width: 1519, height: 760, alt: 'White bowl of braised seafood soup with dried scallop, lid resting on the side' },
  { photo: 'golden-fried-prawn-butter-milk', course: 4, shape: 'single', width: 1075, height: 860, alt: 'Golden fried prawns with butter milk sauce in a crispy noodle nest' },
  { photo: 'baby-abalone-shiitake-beancurd', course: 6, shape: 'single', width: 1085, height: 868, alt: 'Baby abalone with shiitake mushroom, beancurd and broccoli on a red plate' },
  { photo: 'steamed-chicken-lotus-leaf', course: 3, shape: 'single', width: 1225, height: 980, alt: 'Steamed chicken wrapped in lotus leaf, served in a bamboo basket' },
  { photo: 'steamed-seafood-glutinous-rice', course: 7, shape: 'single', width: 1185, height: 948, alt: 'Steamed seafood glutinous rice in a bamboo steamer' },
  { photo: 'sea-coconut-white-fungus-longan', course: 8, shape: 'single', width: 1020, height: 816, alt: 'Chilled sea coconut, white fungus and longan dessert in a white cup' },
  { photo: 'coconut-gold-cake', course: 9, shape: 'single', width: 940, height: 752, alt: 'Coconut gold cake rolled in shredded coconut, framed by a pink ring' },
] as const;

const photoSizes = {
  big: '(max-width: 900px) 92vw, 640px',
  wide: '(max-width: 900px) 92vw, 640px',
  single: '(max-width: 900px) 46vw, 320px',
} as const;

function trackWhatsApp(linkText: string) {
  trackConversion('whatsapp_click', {
    link_url: outlet.whatsappUrl,
    link_text: linkText,
  });
}

function SetMenu({ set }: { set: CnySet }) {
  const titleId = `cny-${set.id}`;

  return (
    <article className={`joy-cny-set joy-cny-set--${set.id}`} aria-labelledby={titleId}>
      <header className="joy-cny-set__header">
        <p className="joy-cny-set__tier">
          {set.courses}-course {set.tier}
        </p>
        <h3 id={titleId}>
          {set.name} <span lang="zh-Hans">{set.nameZh}</span>
        </h3>
        <dl className="joy-cny-set__prices">
          <div>
            <dt>Minimum {cnyFeast.minPax} pax</dt>
            <dd>
              <small>From</small> RM{set.fromPrice}
            </dd>
          </div>
          <div>
            <dt>Table of 10 pax</dt>
            <dd>RM{set.tableOfTenPrice}</dd>
          </div>
        </dl>
      </header>

      <ol className="joy-cny-set__courses">
        {set.dishes.map((dish) => (
          <li key={dish.en}>
            <div>
              <p className="joy-cny-set__dish">{dish.en}</p>
              <p className="joy-cny-set__translation">
                <span lang="zh-Hans">{dish.zh}</span>
                <span lang="ms">{dish.ms}</span>
              </p>
            </div>
          </li>
        ))}
      </ol>

      <a
        className="joy-button joy-button--cny joy-cny-set__book"
        href={cnyWhatsAppUrl(set)}
        target="_blank"
        rel="noreferrer"
        onClick={() => trackWhatsApp(`CNY page ${set.name}`)}
      >
        <WhatsAppIcon />
        Book {set.name}
      </a>
    </article>
  );
}

export default function CnyFeastPage() {
  const heroPhoto = cnyPhoto('yee-sang');

  return (
    <div className="min-h-screen bg-joy-cream joy-cny-page">
      <Navigation />
      <main>
        <section className="joy-page-hero joy-cny-hero" aria-labelledby="cny-title">
          <div className="joy-page-hero__pattern" aria-hidden="true" />
          <div className="joy-section-shell">
            <Breadcrumbs light items={[{ label: 'Home', href: '/' }, { label: 'CNY Feast' }]} />
            <div className="joy-cny-hero__grid">
              <div className="joy-page-hero__copy joy-cny-hero__copy">
                <h1 id="cny-title">
                  Chinese New Year <span>Reunion Feast</span>
                </h1>
                <p className="joy-cny-hero__chinese" lang="zh-Hans">
                  {cnyFeast.nameZh}
                </p>
                <p>
                  Family group chat still deciding where to eat? Send them this. Two CNY{' '}
                  {cnyFeast.year} set menus at JOY Dim Sum, Kiara Bay, Kepong: 8 courses from
                  RM238 or 9 courses from RM358, minimum 4 pax per table.
                </p>
                <div className="joy-page-hero__actions">
                  <a
                    className="joy-button joy-button--primary"
                    href={cnyWhatsAppUrl()}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => trackWhatsApp('CNY page hero')}
                  >
                    <WhatsAppIcon />
                    Book on WhatsApp
                  </a>
                  <a className="joy-button joy-button--secondary" href="#cny-menus">
                    See both menus
                    <ArrowDown aria-hidden="true" size={19} strokeWidth={2.4} />
                  </a>
                </div>
              </div>

              <figure className="joy-cny-hero__photo">
                <img
                  src={heroPhoto.src}
                  srcSet={heroPhoto.srcSet}
                  sizes="(max-width: 900px) 92vw, 720px"
                  width="1440"
                  height="960"
                  alt="Tutti Frutti Yee Sang on a large round plate with mandarins, crackers, sesame and spice packets on a gold tablecloth"
                  fetchPriority="high"
                />
                <figcaption className="joy-cny-card">
                  <strong>Tutti Frutti Yee Sang</strong>
                  <span lang="zh-Hans">什锦水果捞生</span>
                  <span>First dish in both sets</span>
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        <section id="cny-menus" className="joy-cny-menus" aria-labelledby="cny-menus-title">
          <div className="joy-section-shell">
            <div className="joy-cny-heading">
              <h2 id="cny-menus-title">Pick your feast</h2>
              <p>
                Both start with yee sang for the lo hei and end with something cold and
                Coconut Gold Cake. Most of what comes in between is different.
              </p>
            </div>
            <div className="joy-cny-menus__grid">
              {cnySets.map((set) => (
                <SetMenu key={set.id} set={set} />
              ))}
            </div>
          </div>
        </section>

        <section className="joy-cny-table" aria-labelledby="cny-table-title">
          <SectionReveal>
            <div className="joy-section-shell">
              <div className="joy-cny-heading">
                <h2 id="cny-table-title">What lands on the table</h2>
                <p>
                  These are from the {premiumSet.name} table. The Coconut Gold Cake comes
                  with both sets.
                </p>
              </div>
              <div className="joy-cny-table__grid">
                {tablePhotos.map(({ photo, course, shape, width, height, alt }) => {
                  const dish = premiumSet.dishes[course - 1];
                  const image = cnyPhoto(photo);
                  return (
                    <figure key={photo} className={`joy-cny-tile joy-cny-tile--${shape}`}>
                      <div
                        className="joy-cny-tile__photo"
                        style={{ '--photo-ratio': `${width} / ${height}` } as CSSProperties}
                      >
                        <img
                          src={image.src}
                          srcSet={image.srcSet}
                          sizes={photoSizes[shape]}
                          width={width}
                          height={height}
                          alt={alt}
                          loading="lazy"
                          decoding="async"
                        />
                      </div>
                      <figcaption className="joy-cny-card">
                        <strong>{dish.en}</strong>
                        <span lang="zh-Hans">{dish.zh}</span>
                      </figcaption>
                    </figure>
                  );
                })}
              </div>
            </div>
          </SectionReveal>
        </section>

        <section className="joy-cny-book" aria-labelledby="cny-book-title">
          <div className="joy-page-hero__pattern" aria-hidden="true" />
          <div className="joy-section-shell joy-cny-book__inner">
            <div>
              <h2 id="cny-book-title">Book your reunion feast now!</h2>
              <p>
                Tell us your date, time, how many pax and which set. We'll check the table
                and reply to confirm.
              </p>
            </div>
            <div className="joy-cny-book__contact">
              <a
                className="joy-cny-book__number"
                href={cnyWhatsAppUrl()}
                target="_blank"
                rel="noreferrer"
                aria-label={`Book the CNY feast on WhatsApp at ${outlet.phone}`}
                onClick={() => trackWhatsApp('CNY page booking')}
              >
                <WhatsAppIcon />
                {outlet.phone}
              </a>
              <p>
                Or DM @joydimsum.my on{' '}
                <a href={socialLinks.instagram} target="_blank" rel="noreferrer">
                  Instagram
                </a>{' '}
                or{' '}
                <a href={socialLinks.facebook} target="_blank" rel="noreferrer">
                  Facebook
                </a>
                .
              </p>
              <p className="joy-cny-book__place">
                <MapPin aria-hidden="true" />
                <span>
                  G-27, The Beat @ Kiara Bay, Kepong, Kuala Lumpur.{' '}
                  <a
                    href={outlet.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() =>
                      trackConversion('get_directions_click', {
                        link_url: outlet.mapsUrl,
                        link_text: 'CNY page directions',
                      })
                    }
                  >
                    Get directions
                  </a>
                </span>
              </p>
            </div>
          </div>
        </section>

        <FAQSection
          items={cnyFaqs}
          sectionId="cny-faq"
          kicker="CNY feast questions"
          title="Before you book"
        />
      </main>
      <Footer />
    </div>
  );
}
