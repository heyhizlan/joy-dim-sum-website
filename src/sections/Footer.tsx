import { Clock, MapPin } from 'lucide-react';
import { openPrivacyChoices } from '../lib/consent';
import footerHeart from '../assets/seo/joy-dim-sum-yellow-half-heart-footer.svg';
import logoYellow from '../../assets/Logo Masterfile/joydimsum-nt-primary-yellow--rgb.svg';
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from '../lib/SocialIcons';
import { trackConversion } from '../lib/analytics';
import { pageLinks } from '../lib/pageLinks';
import { outlets, socialLinks } from '../lib/siteData';

const footerNavigation = [
  { label: 'Menu', href: pageLinks.menu },
  { label: 'Reservations', href: pageLinks.reservations },
  { label: 'Location', href: pageLinks.location },
  { label: 'CNY Feast', href: pageLinks.cnyFeast },
  { label: 'News', href: '/#instagram' },
];

export default function Footer() {
  return (
    <footer className="joy-footer">
      <img
        className="joy-footer__heart"
        src={footerHeart}
        alt=""
        width="1167"
        height="567"
        aria-hidden="true"
      />

      <div className="joy-section-shell joy-footer__content">
        <div className="joy-footer__grid">
          <div className="joy-footer__brand">
            <a className="joy-footer__brand-logo" href="/" aria-label="Back to JOY Dim Sum home">
              <img
                src={logoYellow}
                alt="JOY Dim Sum Kiara Bay, Kepong"
                width="1080"
                height="148"
              />
            </a>
            <p>
              Dim sum, pau and more in Kiara Bay, Kepong. Come
              hungry, bring your makan gang and stay a bit longer, lah.
            </p>
          </div>

          <div className="joy-footer__right">
            <nav className="joy-footer__navigation" aria-label="Footer navigation">
              <h3>Explore</h3>
              {footerNavigation.map((link) => (
                <a key={link.href} className="joy-footer__detail" href={link.href}>
                  {link.label}
                </a>
              ))}
              <a className="joy-footer__detail joy-footer__hiring" href="/careers/">
                Careers
                <span className="joy-hiring-badge">We're hiring</span>
              </a>
              <a className="joy-footer__detail" href={pageLinks.privacy}>
                Privacy
              </a>
              <button
                type="button"
                className="joy-footer__detail joy-footer__choices"
                onClick={openPrivacyChoices}
              >
                Privacy choices
              </button>
            </nav>

            <div className="joy-footer__outlets">
              <div>
                <h3><a href={outlets.kiaraBay.path}>Kiara Bay</a></h3>
                <a
                  className="joy-footer__detail joy-footer__location"
                  href={outlets.kiaraBay.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Open ${outlets.kiaraBay.schemaName} in Google Maps`}
                  onClick={() =>
                    trackConversion('get_directions_click', {
                      link_url: outlets.kiaraBay.mapsUrl,
                      link_text: 'Footer address',
                    })
                  }
                >
                  <MapPin aria-hidden="true" />
                  <span>The Beats @ Kiara Bay, Kepong</span>
                </a>
                <p className="joy-footer__detail">
                  <Clock aria-hidden="true" />
                  <span>{outlets.kiaraBay.hoursLabel}</span>
                </p>
                <a
                  className="joy-footer__detail joy-footer__social"
                  href={outlets.kiaraBay.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`WhatsApp JOY Dim Sum at ${outlets.kiaraBay.phone}`}
                  onClick={() =>
                    trackConversion('whatsapp_click', {
                      link_url: outlets.kiaraBay.whatsappUrl,
                      link_text: 'Footer WhatsApp',
                    })
                  }
                >
                  <WhatsAppIcon />
                  <span>{outlets.kiaraBay.phone}</span>
                </a>
              </div>
            </div>

            <div>
              <h3>Social media</h3>
              <a
                className="joy-footer__detail joy-footer__social"
                href={socialLinks.facebook}
                target="_blank"
                rel="noreferrer"
              >
                <FacebookIcon />
                <span>@joydimsum.my</span>
              </a>
              <a
                className="joy-footer__detail joy-footer__social"
                href={socialLinks.instagram}
                target="_blank"
                rel="noreferrer"
              >
                <InstagramIcon />
                <span>@joydimsum.my</span>
              </a>
            </div>
          </div>
        </div>

        <div className="joy-footer__bottom">
          <p suppressHydrationWarning>&copy; {new Date().getFullYear()} <a href="https://joydimsum.com/">JOY Dim Sum</a>. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
