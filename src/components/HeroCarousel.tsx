import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

// Drop pictures into src/assets/cny-hero/ and they become slides, in file name
// order. See "Homepage hero carousel" in the README. With no pictures the box
// stays empty.
const files = import.meta.glob<string>('../assets/cny-hero/*.{webp,jpg,jpeg,png}', {
  eager: true,
  import: 'default',
});

/** "01-tutti-frutti-yee-sang.webp" becomes "tutti frutti yee sang". */
function altFromPath(path: string) {
  const name = path.split('/').at(-1) ?? '';
  return name.replace(/\.\w+$/, '').replace(/^\d+-/, '').replaceAll('-', ' ');
}

const slides = Object.entries(files)
  .sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true }))
  .map(([path, src]) => ({ src, alt: altFromPath(path) }));

export default function HeroCarousel() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const updateActive = () => {
      if (track.clientWidth) setActive(Math.round(track.scrollLeft / track.clientWidth));
    };
    track.addEventListener('scroll', updateActive, { passive: true });
    return () => track.removeEventListener('scroll', updateActive);
  }, []);

  if (slides.length === 0) {
    return <div className="joy-hero-carousel__frame" aria-hidden="true" />;
  }

  const goTo = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const target = (index + slides.length) % slides.length;
    track.scrollTo({
      left: target * track.clientWidth,
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <section
      className="joy-hero-carousel"
      aria-roledescription="carousel"
      aria-label="Chinese New Year Reunion Feast pictures"
    >
      <div className="joy-hero-carousel__frame">
        <div className="joy-hero-carousel__track" ref={trackRef} tabIndex={0}>
          {slides.map((slide, index) => (
            <img
              key={slide.src}
              src={slide.src}
              alt={slide.alt}
              width="1800"
              height="1200"
              loading={index === 0 ? 'eager' : 'lazy'}
              fetchPriority={index === 0 ? 'high' : 'auto'}
              draggable="false"
            />
          ))}
        </div>
      </div>

      {slides.length > 1 && (
        <div className="joy-hero-carousel__controls">
          <button type="button" onClick={() => goTo(active - 1)} aria-label="Previous picture">
            <ArrowLeft aria-hidden="true" size={20} strokeWidth={2.4} />
          </button>
          <p aria-live="polite">
            <span className="sr-only">Picture </span>
            {active + 1} / {slides.length}
          </p>
          <button type="button" onClick={() => goTo(active + 1)} aria-label="Next picture">
            <ArrowRight aria-hidden="true" size={20} strokeWidth={2.4} />
          </button>
        </div>
      )}
    </section>
  );
}
