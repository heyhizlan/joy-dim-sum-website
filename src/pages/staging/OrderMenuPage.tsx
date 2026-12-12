import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CalendarCheck, Minus, Plus, X } from 'lucide-react';
import Breadcrumbs from '../../components/Breadcrumbs';
import OrderChit from '../../components/OrderChit';
import Footer from '../../sections/Footer';
import Navigation from '../../sections/Navigation';
import { trackConversion } from '../../lib/analytics';
import { orderCategories, type OrderItem, type OrderOption } from '../../lib/orderMenu';
import { OrderProvider, useOrder } from '../../lib/orderStore';
import { DISH_PHOTO_SIZE } from '../../lib/dishPhotos';
import { formatRinggit } from '../../lib/whatsapp';
import { stagingLinks } from './stagingLinks';
import '../../staging.css';

/** Add button that turns into a − 2 + stepper once the dish is on the order. */
function AddControl({
  item,
  option,
  label,
}: {
  item: OrderItem;
  option: OrderOption;
  label: string;
}) {
  const { quantityOf, setQuantity, add } = useOrder();
  const quantity = quantityOf(item.id, option.id);

  if (quantity === 0) {
    return (
      <button
        type="button"
        className="joy-add"
        onClick={() => add(item.id, option.id)}
        aria-label={`Add ${label} to your order`}
      >
        <Plus aria-hidden="true" />
        <span className="joy-add__label">Add</span>
      </button>
    );
  }

  return (
    <div className="joy-stepper" role="group" aria-label={`${label} quantity`}>
      <button
        type="button"
        onClick={() => setQuantity(item.id, option.id, quantity - 1)}
        aria-label={`One less ${label}`}
      >
        <Minus aria-hidden="true" />
      </button>
      <output aria-live="polite">{quantity}</output>
      <button
        type="button"
        onClick={() => add(item.id, option.id)}
        aria-label={`One more ${label}`}
      >
        <Plus aria-hidden="true" />
      </button>
    </div>
  );
}

/** A size pill (Small RM3.80 +) that becomes a stepper once it is on the order. */
function VariantControl({ item, option }: { item: OrderItem; option: OrderOption }) {
  const { quantityOf, setQuantity, add } = useOrder();
  const quantity = quantityOf(item.id, option.id);
  const label = `${item.name} (${option.label})`;

  if (quantity === 0) {
    return (
      <button
        type="button"
        className="joy-variant"
        onClick={() => add(item.id, option.id)}
        aria-label={`Add ${label}, ${formatRinggit(option.price)}`}
      >
        <span>{option.label}</span>
        <strong>{formatRinggit(option.price)}</strong>
      </button>
    );
  }

  return (
    <div className="joy-stepper joy-variant-stepper" role="group" aria-label={`${label} quantity`}>
      <button
        type="button"
        onClick={() => setQuantity(item.id, option.id, quantity - 1)}
        aria-label={`One less ${label}`}
      >
        <Minus aria-hidden="true" />
      </button>
      <span className="joy-variant-stepper__label">
        {option.label}
        <output aria-live="polite">{quantity}</output>
      </span>
      <button type="button" onClick={() => add(item.id, option.id)} aria-label={`One more ${label}`}>
        <Plus aria-hidden="true" />
      </button>
    </div>
  );
}

function Price({ item }: { item: OrderItem }) {
  const [option] = item.options;
  return (
    <p className="joy-dish__price">
      {formatRinggit(option.price)}
      {item.portion && <span className="joy-dish__portion">{item.portion}</span>}
    </p>
  );
}

const orderSteps = [
  'Add the baskets, bowls and drinks you want.',
  'Pick takeaway or dine-in, and a time.',
  'Send the list to Kiara Bay on WhatsApp. We reply to confirm.',
] as const;

/**
 * The three steps as a timeline: a thin line with a numbered stop for each
 * step, and the step itself in a chunky box centred on its stop. Each stop
 * pops in, then the line draws on to the next. Plays once, the first time
 * the list scrolls into view.
 */
function RouteSteps() {
  const listRef = useRef<HTMLOListElement>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const list = listRef.current;
    if (!list || drawn) return;
    if (typeof IntersectionObserver === 'undefined') {
      setDrawn(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setDrawn(true);
        observer.disconnect();
      },
      { threshold: 0.4 },
    );
    observer.observe(list);
    return () => observer.disconnect();
  }, [drawn]);

  return (
    <div className="joy-order-route-card">
      <ol ref={listRef} className={`joy-order-route${drawn ? ' is-drawn' : ''}`}>
        {orderSteps.map((step, index) => (
          <li
            key={step}
            className="joy-order-route__step"
            style={{ '--step': index } as CSSProperties}
          >
            <span className="joy-order-route__rail" aria-hidden="true">
              <span className="joy-order-route__stop">{index + 1}</span>
            </span>
            <span className="joy-order-route__text">{step}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** One dish: a square picture slot (grey until there is a photo), words, then Add. */
function DishCard({ item }: { item: OrderItem }) {
  const hasVariants = item.options.length > 1;
  const [option] = item.options;

  // Drinks have no photos, so their cards skip the picture slot entirely.
  const showImage = item.categoryId !== 'beverages';
  const modifier = !showImage ? ' joy-dish-card--text' : item.photo ? '' : ' joy-dish-card--empty';

  return (
    <li className={`joy-dish-card${modifier}`}>
      {showImage && (
        <div className="joy-dish-card__image">
          {item.photo && (
            <img
              src={item.photo}
              alt={`${item.name} at JOY Dim Sum`}
              width={DISH_PHOTO_SIZE}
              height={DISH_PHOTO_SIZE}
              loading="lazy"
            />
          )}
        </div>
      )}
      <div className="joy-dish-card__copy">
        <h4>{item.name}</h4>
        {item.description && <p className="joy-dish__description">{item.description}</p>}
        {hasVariants ? (
          <ul className="joy-dish-card__variants" aria-label={`${item.name} sizes`}>
            {item.options.map((variant) => (
              <li key={variant.id}>
                <VariantControl item={item} option={variant} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="joy-dish-card__buy">
            <Price item={item} />
            <AddControl item={item} option={option} label={item.name} />
          </div>
        )}
      </div>
    </li>
  );
}

function CategoryNav({ activeId }: { activeId: string }) {
  const listRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ x: number; scrollLeft: number; moved: boolean } | null>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  // Keep the active chip in view as the reader scrolls through the menu.
  useEffect(() => {
    const list = listRef.current;
    const chip = list?.querySelector<HTMLAnchorElement>(`[data-category="${activeId}"]`);
    if (!list || !chip) return;
    const target = chip.offsetLeft - list.clientWidth / 2 + chip.clientWidth / 2;
    list.scrollTo({ left: target, behavior: 'smooth' });
  }, [activeId]);

  // Grey out an arrow once the row can't scroll further that way.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const update = () =>
      setEdges({
        start: list.scrollLeft <= 2,
        end: list.scrollLeft + list.clientWidth >= list.scrollWidth - 2,
      });
    update();
    list.addEventListener('scroll', update, { passive: true });
    const resizeObserver = new ResizeObserver(update);
    resizeObserver.observe(list);
    return () => {
      list.removeEventListener('scroll', update);
      resizeObserver.disconnect();
    };
  }, []);

  const scrollRow = (direction: -1 | 1) => {
    const list = listRef.current;
    list?.scrollBy({ left: direction * list.clientWidth * 0.7, behavior: 'smooth' });
  };

  // Touch scrolls the row natively. A mouse can drag it too.
  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || event.button !== 0 || !listRef.current) return;
    dragRef.current = { x: event.clientX, scrollLeft: listRef.current.scrollLeft, moved: false };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const list = listRef.current;
    if (!drag || !list) return;
    const distance = event.clientX - drag.x;
    if (!drag.moved && Math.abs(distance) < 6) return;
    if (!drag.moved) list.setPointerCapture(event.pointerId);
    drag.moved = true;
    list.scrollLeft = drag.scrollLeft - distance;
  };

  const endDrag = () => {
    // Leave the flag set until the click that follows a drag is swallowed.
    window.setTimeout(() => {
      dragRef.current = null;
    }, 0);
  };

  return (
    <nav className="joy-order-cats" aria-label="Menu categories">
      <button
        type="button"
        className="joy-order-cats__arrow"
        onClick={() => scrollRow(-1)}
        disabled={edges.start}
        aria-label="Show earlier categories"
      >
        <ArrowLeft aria-hidden="true" />
      </button>
      <div
        ref={listRef}
        className="joy-order-cats__list"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={(event) => {
          if (dragRef.current?.moved) {
            event.preventDefault();
            event.stopPropagation();
          }
        }}
      >
        {orderCategories.map((category) => (
          <a
            key={category.id}
            href={`#${category.id}`}
            data-category={category.id}
            aria-current={activeId === category.id ? 'true' : undefined}
            draggable={false}
          >
            {category.label}
          </a>
        ))}
      </div>
      <button
        type="button"
        className="joy-order-cats__arrow"
        onClick={() => scrollRow(1)}
        disabled={edges.end}
        aria-label="Show more categories"
      >
        <ArrowRight aria-hidden="true" />
      </button>
    </nav>
  );
}

function useActiveCategory() {
  const [activeId, setActiveId] = useState(orderCategories[0].id);

  // The active category is the last one whose heading has passed a line just
  // under the sticky nav and category bar (sections scroll to 165-180px).
  // Measured on scroll rather than from IntersectionObserver entries, which
  // only report sections that changed and can leave the previous one active
  // after a jump from the category bar.
  useEffect(() => {
    const sections = orderCategories
      .map((category) => document.getElementById(category.id))
      .filter((section): section is HTMLElement => Boolean(section));
    if (!sections.length) return;

    const LINE = 200;
    let frame = 0;
    const update = () => {
      frame = 0;
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let current = sections[0];
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= LINE) current = section;
      }
      // At the very end of the page the last section may never reach the line.
      const last = sections[sections.length - 1];
      if (atBottom && last.getBoundingClientRect().top < window.innerHeight) current = last;
      setActiveId(current.id);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return activeId;
}

/** Phone and tablet: a bar that shows the running total and opens the chit. */
function OrderSheet() {
  const { itemCount, subtotal, addedTick } = useOrder();
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const openerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    const opener = openerRef.current;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
      opener?.focus();
    };
  }, [open]);

  // Close the sheet if the last item is removed from inside it.
  useEffect(() => {
    if (itemCount === 0) setOpen(false);
  }, [itemCount]);

  return (
    <>
      {itemCount > 0 && (
        <motion.button
          ref={openerRef}
          type="button"
          className="joy-order-bar"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={open}
          key={reduceMotion ? 'bar' : `bar-${addedTick}`}
          initial={reduceMotion ? false : { scale: 0.94 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 520, damping: 18 }}
        >
          <span className="joy-order-bar__count" aria-hidden="true">
            {itemCount}
          </span>
          <span className="joy-order-bar__label">View your order</span>
          <strong>{formatRinggit(subtotal)}</strong>
          <span className="sr-only">
            , {itemCount} {itemCount === 1 ? 'item' : 'items'}
          </span>
        </motion.button>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            className="joy-order-sheet"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            onClick={(event) => {
              if (event.target === event.currentTarget) setOpen(false);
            }}
          >
            <motion.div
              className="joy-order-sheet__panel"
              role="dialog"
              aria-modal="true"
              aria-labelledby="order-sheet-title"
              initial={reduceMotion ? false : { y: '100%' }}
              animate={{ y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { y: '100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 38 }}
            >
              <button
                ref={closeRef}
                type="button"
                className="joy-order-sheet__close"
                onClick={() => setOpen(false)}
                aria-label="Close your order and keep browsing"
              >
                <X aria-hidden="true" />
              </button>
              <OrderChit headingId="order-sheet-title" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function OrderBoard() {
  const activeId = useActiveCategory();

  return (
    <section id="order-menu" className="joy-order-board" aria-label="Menu and your order">
      <div className="joy-section-shell joy-order-board__grid">
        <div className="joy-order-board__menu">
          <CategoryNav activeId={activeId} />

          {orderCategories.map((category) => {
            return (
              <section
                key={category.id}
                id={category.id}
                className="joy-order-category"
                aria-labelledby={`${category.id}-title`}
              >
                <header className="joy-order-category__head">
                  <h3 id={`${category.id}-title`}>{category.label}</h3>
                  {category.note && <p>{category.note}</p>}
                </header>

                <ul className="joy-order-category__dishes">
                  {category.items.map((item) => (
                    <DishCard key={item.id} item={item} />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>

        <aside className="joy-order-board__chit" aria-labelledby="order-aside-title">
          <OrderChit headingId="order-aside-title" />
        </aside>
      </div>
      <OrderSheet />
    </section>
  );
}

export default function OrderMenuPage() {
  useEffect(() => {
    trackConversion('menu_page_view', {
      page_path: stagingLinks.menu,
      page_title: 'JOY Dim Sum Menu (order online, staging)',
    });
  }, []);

  return (
    <OrderProvider>
      <div className="min-h-screen bg-joy-cream joy-order-page">
        <Navigation
          linkOverrides={{ Menu: stagingLinks.menu }}
          cta={{ label: 'Book a Table', href: stagingLinks.reservations }}
        />
        <main>
          <section className="joy-page-hero" aria-labelledby="menu-page-title">
            <div className="joy-page-hero__pattern" aria-hidden="true" />
            <div className="joy-section-shell">
              <Breadcrumbs light items={[{ label: 'Home', href: '/' }, { label: 'Menu' }]} />
              <div className="joy-page-hero__grid">
                <div className="joy-page-hero__copy">
                  <p className="joy-section-kicker">Order online</p>
                  <h1 id="menu-page-title">
                    How to Order Online
                    <br />
                    with JOY Dim Sum
                  </h1>
                  <RouteSteps />
                  <div className="joy-page-hero__actions">
                    <a className="joy-button joy-button--primary" href="#order-menu">
                      Start your order
                    </a>
                    <a className="joy-button joy-button--secondary" href={stagingLinks.reservations}>
                      Book a table
                      <CalendarCheck aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <OrderBoard />

          <section className="joy-page-links" aria-labelledby="menu-next-title">
            <div className="joy-section-shell joy-page-links__inner">
              <div>
                <p className="joy-section-kicker">Eating in?</p>
                <h2 id="menu-next-title">Save the table too</h2>
                <p>
                  Coming with the makan gang? Book your table on WhatsApp so there is
                  space waiting when you arrive.
                </p>
              </div>
              <div className="joy-page-links__actions">
                <a href={stagingLinks.reservations}>Book a table</a>
              </div>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    </OrderProvider>
  );
}
