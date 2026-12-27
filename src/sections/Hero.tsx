import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDownRight, Heart, MapPin } from 'lucide-react';
import HeroCarousel from '../components/HeroCarousel';
import { trackConversion } from '../lib/analytics';
import { cnyFeast, cnySets, cnyWhatsAppUrl } from '../lib/cnyFeast';
import { pageLinks } from '../lib/pageLinks';
import { kiaraBayMapsUrl, outlets } from '../lib/siteData';

const bookingUrl = cnyWhatsAppUrl();

export default function Hero() {
  const reduceMotion = useReducedMotion();

  return (
    <section id="top" className="joy-hero" aria-labelledby="joy-hero-title">
      <div className="joy-hero__pattern" aria-hidden="true" />

      <div className="joy-hero__inner">
        <motion.div
          className="joy-hero__content"
          initial={reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* One h1 carrying both the keyword line and the visual headline, so the
              page's main heading is not just the small kicker. Styling stays on the
              inner elements, so nothing moves. */}
          <h1 id="joy-hero-title" className="joy-hero__title">
            <span className="joy-hero__eyebrow">
              <Heart aria-hidden="true" size={17} strokeWidth={2.6} fill="currentColor" />
              Dim Sum Restaurant in Kuala Lumpur
            </span>

            <span className="joy-hero__headline">
              <span className="joy-hero__occasion">Chinese New Year</span>
              <span>Reunion</span>
              <span className="joy-hero__feast">Feast</span>
            </span>
          </h1>

          <p className="joy-hero__lede">
            Gather your loved ones and leave the feast to us. Both sets start
            with Tutti Frutti Yee Sang, so everyone can lo hei together.
            Minimum {cnyFeast.minPax} pax per table.
          </p>

          <ul className="joy-hero__sets">
            {cnySets.map((set) => (
              <li key={set.id}>
                <strong>{set.name}</strong>
                <span>{set.courses} courses from <b>RM{set.fromPrice}</b></span>
              </li>
            ))}
          </ul>

          <a className="joy-hero__menus-link" href={`${pageLinks.cnyFeast}#cny-menus`}>
            See the full CNY menus
          </a>

          <a className="joy-hero__price-anchor" href="#instagram-b4f1">
            Buy 4, Free 1 for Any Pau &amp; Selected Dim Sum
          </a>

          <div className="joy-hero__actions">
            <a
              className="joy-button joy-button--primary"
              href={bookingUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() =>
                // The message in the link stays out of Analytics.
                trackConversion('whatsapp_click', {
                  link_url: outlets.kiaraBay.whatsappUrl,
                  link_text: 'Hero CNY booking',
                })
              }
            >
              Book Your CNY Table
              <ArrowDownRight aria-hidden="true" size={19} strokeWidth={2.4} />
            </a>
            <a className="joy-button joy-button--secondary" href={pageLinks.menu}>
              View Our Menu
            </a>
            <a
              className="joy-button joy-button--secondary"
              href={kiaraBayMapsUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() =>
                trackConversion('get_directions_click', {
                  link_url: kiaraBayMapsUrl,
                  link_text: 'Get Directions',
                })
              }
            >
              <MapPin aria-hidden="true" size={18} strokeWidth={2.4} />
              Get Directions
            </a>
          </div>

          <p className="joy-hero__advantages">
            <span>Air-Conditioned Comfort</span>
            <span aria-hidden="true">|</span>
            <span>Cozy Kopitiam</span>
            <span aria-hidden="true">|</span>
            <span>Daily, 8AM-11PM</span>
          </p>
        </motion.div>

        <motion.div
          className="joy-hero__visual"
          initial={reduceMotion ? { opacity: 1, x: 0 } : { opacity: 0, x: 42 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.85, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        >
          <HeroCarousel />
        </motion.div>
      </div>

      <a className="joy-hero__scroll" href="#menu">
        See what&apos;s steaming
        <span aria-hidden="true">↓</span>
      </a>
    </section>
  );
}
