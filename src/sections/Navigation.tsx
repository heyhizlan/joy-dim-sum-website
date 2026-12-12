import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import logoYellowBeige from '../../assets/Logo Masterfile/joydimsum-duotone-yellow--rgb.svg';
import logoGreen from '../../assets/Logo Masterfile/joydimsum-primary-green--rgb.svg';

const navLinks = [
  { label: 'Menu', href: '/menu/' },
  { label: 'Reviews', href: '/#reviews' },
  { label: 'Kiara Bay', href: '/locations/kiara-bay-kepong/' },
  { label: 'Story', href: '/#about' },
  { label: 'News', href: '/#instagram' },
  { label: 'Careers', href: '/careers/', hiring: true },
];

export default function Navigation({
  lightOnLoad = false,
  linkOverrides,
  cta = { label: 'Find Location', href: '/locations/kiara-bay-kepong/' },
}: {
  lightOnLoad?: boolean;
  /** Point a nav label somewhere else, e.g. Menu to a staging route. */
  linkOverrides?: Partial<Record<string, string>>;
  cta?: { label: string; href: string };
}) {
  const links = navLinks.map((link) => ({
    ...link,
    href: linkOverrides?.[link.label] ?? link.href,
  }));
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [mobileOpen]);

  const onLightSurface = lightOnLoad || scrolled || mobileOpen;
  const navClassName = [
    'joy-nav',
    scrolled ? 'joy-nav--scrolled' : '',
    mobileOpen ? 'joy-nav--open' : '',
    // Pages that open on a light section need the dark link colour straight
    // away; cream links on the yellow outlets header were unreadable.
    lightOnLoad ? 'joy-nav--light' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <motion.nav
        className={navClassName}
        aria-label="Primary navigation"
        initial={reduceMotion ? { y: 0 } : { y: -90 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="joy-nav__shell">
          <div className="joy-nav__bar">
            <a className="joy-nav__brand" href="/" aria-label="JOY Dim Sum home">
              <img
                src={onLightSurface ? logoGreen : logoYellowBeige}
                alt="JOY Dim Sum Kiara Bay, Kepong"
                width="1080"
                height="190"
              />
            </a>

            <div className="joy-nav__links">
              {links.map((link) => (
                <a
                  key={link.label}
                  className={`joy-nav__link${link.hiring ? ' joy-nav__link--hiring' : ''}`}
                  href={link.href}
                >
                  {link.label}
                  {link.hiring && <span className="joy-hiring-badge">Hiring</span>}
                </a>
              ))}
            </div>

            <a className="joy-nav__cta" href={cta.href}>
              {cta.label}
            </a>

            <button
              type="button"
              className="joy-nav__menu-button"
              onClick={() => setMobileOpen((open) => !open)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-controls="mobile-navigation"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </button>
          </div>
        </div>
      </motion.nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-navigation"
            className="joy-mobile-nav"
            initial={reduceMotion ? false : { opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -24 }}
            transition={{ duration: 0.28 }}
          >
            <div className="joy-mobile-nav__links">
              {links.map((link, index) => (
                <motion.a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: reduceMotion ? 0 : 0.05 * index }}
                >
                  <span>0{index + 1}</span>
                  {link.label}
                  {link.hiring && <span className="joy-hiring-badge">Hiring</span>}
                </motion.a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
