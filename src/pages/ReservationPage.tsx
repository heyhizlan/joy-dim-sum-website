import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  CalendarDays,
  Clock,
  Coffee,
  MapPin,
  Minus,
  Moon,
  Plus,
  Sun,
  Sunrise,
  UtensilsCrossed,
} from 'lucide-react';
import Breadcrumbs from '../components/Breadcrumbs';
import Footer from '../sections/Footer';
import Navigation from '../sections/Navigation';
import { WhatsAppIcon } from '../lib/SocialIcons';
import { trackConversion } from '../lib/analytics';
import { outlets } from '../lib/siteData';
import {
  CLOSES_AT,
  OPENS_AT,
  dateFromKey,
  formatClock,
  formatDayMonth,
  formatLongDate,
  isClosedDate,
  kiaraBayWhatsAppUrl,
  localDateKey,
  malaysiaNow,
} from '../lib/whatsapp';
import { pageLinks } from '../lib/pageLinks';
import '../order.css';
import '../reserve.css';

const outlet = outlets.kiaraBay;
const LAST_SEATING = CLOSES_AT - 60; // An hour before closing.
const DAYS_SHOWN = 4;
const MIN_GUESTS = 1;
const MAX_GUESTS = 40;

const periods = [
  { id: 'morning', label: 'Morning', Icon: Sunrise, from: OPENS_AT, to: 11 * 60 },
  { id: 'lunch', label: 'Lunch', Icon: Sun, from: 11 * 60, to: 14 * 60 + 30 },
  { id: 'tea', label: 'Tea time', Icon: Coffee, from: 14 * 60 + 30, to: 17 * 60 + 30 },
  { id: 'dinner', label: 'Dinner', Icon: Moon, from: 17 * 60 + 30, to: LAST_SEATING + 1 },
] as const;

type PeriodId = (typeof periods)[number]['id'];

const allSlots = Array.from(
  { length: (LAST_SEATING - OPENS_AT) / 30 + 1 },
  (_, index) => OPENS_AT + index * 30,
);

function periodOf(minutes: number): PeriodId {
  return (periods.find((period) => minutes >= period.from && minutes < period.to) ?? periods[0]).id;
}

/** Earliest bookable minute for a day: 30 minutes from now if it is today, never if closed. */
function earliestFor(dateKey: string, now: Date) {
  if (isClosedDate(dateKey)) return Infinity;
  if (dateKey !== localDateKey(now)) return OPENS_AT;
  return now.getHours() * 60 + now.getMinutes() + 30;
}

function hasSlots(dateKey: string, now: Date) {
  return allSlots.some((slot) => slot >= earliestFor(dateKey, now));
}

const occasions = [
  'Casual meal',
  'Birthday',
  'Anniversary',
  'Family dinner',
  'Date',
  'Catching up with friends',
  'Work lunch or meeting',
  'Graduation or promotion',
  'Farewell',
  'Something else',
] as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function buildMessage(booking: {
  date: Date;
  time: number;
  guests: number;
  name: string;
  email: string;
  occasion: string;
  notes: string;
}) {
  const rows = [
    'Hi JOY Dim Sum Kiara Bay! I would like to book a table.',
    '',
    `*Date:* ${formatLongDate(booking.date)}`,
    `*Time:* ${formatClock(booking.time)}`,
    `*Guests:* ${booking.guests}`,
    `*Name:* ${booking.name.trim()}`,
    `*Occasion:* ${booking.occasion}`,
  ];
  if (booking.email.trim()) rows.push(`*Email:* ${booking.email.trim()}`);
  if (booking.notes.trim()) rows.push(`*Notes:* ${booking.notes.trim()}`);
  rows.push('', 'Please let me know if the table is available. Thank you!');
  return rows.join('\n');
}

/** One numbered step on the left-hand route. The stop turns yellow once it is done. */
function Step({
  number,
  title,
  titleId,
  done,
  children,
}: {
  number: number;
  title: string;
  titleId: string;
  done: boolean;
  children: ReactNode;
}) {
  return (
    <section className={`joy-rsv-step${done ? ' is-done' : ''}`} aria-labelledby={titleId}>
      <span className="joy-rsv-step__stop" aria-hidden="true">
        {number}
      </span>
      <h2 id={titleId} className="joy-rsv-step__title">
        {title}
      </h2>
      <div className="joy-rsv-step__body">{children}</div>
    </section>
  );
}

function Booking() {
  const fieldId = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const occasionRef = useRef<HTMLSelectElement>(null);
  const dayStepRef = useRef<HTMLDivElement>(null);
  const timeStepRef = useRef<HTMLDivElement>(null);

  // Dates and times depend on the clock at the outlet, so they are set after hydration.
  const [now, setNow] = useState<Date | null>(null);
  const [dateKey, setDateKey] = useState<string | null>(null);
  const [period, setPeriod] = useState<PeriodId>('lunch');
  const [time, setTime] = useState<number | null>(null);
  const [guests, setGuests] = useState(2);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [occasion, setOccasion] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<'time' | 'name' | 'email' | 'occasion' | null>(null);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    setNow(malaysiaNow());
  }, []);

  // The next seven days that still have a time to book.
  const days = useMemo(() => {
    if (!now) return [];
    const list: { key: string; date: Date; label: string }[] = [];
    for (let offset = 0; list.length < DAYS_SHOWN && offset < DAYS_SHOWN + 2 + outlet.closure.dates.length; offset += 1) {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
      const key = localDateKey(date);
      if (!hasSlots(key, now)) continue;
      const label =
        offset === 0
          ? 'Today'
          : offset === 1
            ? 'Tomorrow'
            : date.toLocaleDateString('en-MY', { weekday: 'short' });
      list.push({ key, date, label });
    }
    return list;
  }, [now]);

  const earliest = now && dateKey ? earliestFor(dateKey, now) : OPENS_AT;
  const openPeriods = periods.filter((candidate) =>
    allSlots.some((slot) => slot >= candidate.from && slot < candidate.to && slot >= earliest),
  );

  // First visit: the first open day, and the first part of it with a time left.
  useEffect(() => {
    if (!now || dateKey || !days[0]) return;
    const firstKey = days[0].key;
    setDateKey(firstKey);
    const firstSlot = allSlots.find((slot) => slot >= earliestFor(firstKey, now));
    setPeriod(periodOf(firstSlot ?? OPENS_AT));
  }, [now, days, dateKey]);

  // A picked time that a new day no longer allows is cleared, and so is a
  // part of the day that has no times left.
  useEffect(() => {
    if (time !== null && time < earliest) setTime(null);
    if (openPeriods.length && !openPeriods.some((candidate) => candidate.id === period)) {
      setPeriod(openPeriods[0].id);
    }
  }, [earliest, time, period, openPeriods]);

  useEffect(() => {
    setSent(false);
  }, [dateKey, time, guests, name, email, occasion, notes]);

  const selectedDate = dateKey ? dateFromKey(dateKey) : null;
  const activePeriod = periods.find((candidate) => candidate.id === period) ?? periods[0];
  const slots = allSlots.filter(
    (slot) => slot >= activePeriod.from && slot < activePeriod.to && slot >= earliest,
  );
  const isOtherDate = Boolean(dateKey && !days.some((day) => day.key === dateKey));
  const isClosed = Boolean(dateKey && isClosedDate(dateKey));
  const minDate = days[0]?.key;

  const message =
    selectedDate && time !== null
      ? buildMessage({ date: selectedDate, time, guests, name, email, occasion, notes })
      : '';
  const emailOk = !email.trim() || EMAIL_PATTERN.test(email.trim());
  const detailsDone = Boolean(name.trim()) && Boolean(occasion) && emailOk;
  const href = message ? kiaraBayWhatsAppUrl(message) : outlet.whatsappUrl;

  function pickDate(key: string) {
    setDateKey(key);
    setError(null);
  }

  function changeGuests(next: number) {
    setGuests(Math.max(MIN_GUESTS, Math.min(MAX_GUESTS, next)));
  }

  return (
    <div className="joy-section-shell joy-rsv__grid">
      <form
        className="joy-rsv__steps"
        onSubmit={(event) => event.preventDefault()}
        noValidate
      >
        <Step number={1} title="Pick a day" titleId={`${fieldId}-day-title`} done={Boolean(dateKey) && !isClosed}>
          <div ref={dayStepRef} className="joy-rsv-days" role="radiogroup" aria-labelledby={`${fieldId}-day-title`}>
            {days.map(({ key, date, label }) => (
              <label key={key} className={`joy-rsv-tile joy-rsv-day${dateKey === key ? ' is-active' : ''}`}>
                <input
                  type="radio"
                  name={`${fieldId}-day`}
                  value={key}
                  checked={dateKey === key}
                  onChange={() => pickDate(key)}
                />
                <span className="joy-rsv-day__name">{label}</span>
                <span className="joy-rsv-day__number">{date.getDate()}</span>
                <span className="joy-rsv-day__month">
                  {date.toLocaleDateString('en-MY', { month: 'short' })}
                </span>
              </label>
            ))}
            <label className={`joy-rsv-tile joy-rsv-day joy-rsv-day--other${isOtherDate ? ' is-active' : ''}`}>
              <CalendarDays aria-hidden="true" />
              <span className="joy-rsv-day__name">
                {isOtherDate && selectedDate ? formatDayMonth(selectedDate) : 'Other date'}
              </span>
              <input
                type="date"
                aria-label="Pick another date"
                min={minDate}
                value={isOtherDate && dateKey ? dateKey : ''}
                onClick={(event) => {
                  try {
                    event.currentTarget.showPicker();
                  } catch {
                    // Browsers without showPicker open their own picker on tap.
                  }
                }}
                onChange={(event) => {
                  if (event.target.value) pickDate(event.target.value);
                }}
              />
            </label>
          </div>
          {isClosed && (
            <p className="joy-rsv-error" role="alert">
              We're closed on {outlet.closure.days} for Chinese New Year. Pick another day.
            </p>
          )}
        </Step>

        <Step number={2} title="Pick a time" titleId={`${fieldId}-time-title`} done={time !== null}>
          <div ref={timeStepRef}>
            <div className="joy-rsv-periods" role="group" aria-label="Part of the day">
              {periods.map((candidate) => {
                const open = openPeriods.some((item) => item.id === candidate.id);
                return (
                  <button
                    key={candidate.id}
                    type="button"
                    aria-pressed={period === candidate.id}
                    onClick={() => setPeriod(candidate.id)}
                    disabled={!open}
                  >
                    <candidate.Icon aria-hidden="true" />
                    <span>{candidate.label}</span>
                  </button>
                );
              })}
            </div>
            <div
              className="joy-rsv-slots"
              role="radiogroup"
              aria-label={`${activePeriod.label} times`}
              aria-describedby={error === 'time' ? `${fieldId}-time-error` : undefined}
            >
              {slots.map((slot) => (
                <label key={slot} className={`joy-rsv-tile joy-rsv-slot${time === slot ? ' is-active' : ''}`}>
                  <input
                    type="radio"
                    name={`${fieldId}-time`}
                    value={slot}
                    checked={time === slot}
                    onChange={() => {
                      setTime(slot);
                      setError(null);
                    }}
                  />
                  {formatClock(slot)}
                </label>
              ))}
            </div>
            <p className="joy-rsv-step__hint">Last seating is {formatClock(LAST_SEATING).replace(':00 ', '')}.</p>
            {error === 'time' && (
              <p id={`${fieldId}-time-error`} className="joy-rsv-error" role="alert">
                Pick a time so the team knows when to expect you.
              </p>
            )}
          </div>
        </Step>

        <Step number={3} title="How many of you?" titleId={`${fieldId}-guests-title`} done>
          <div className="joy-rsv-guests">
            <div
              className="joy-stepper joy-stepper--large"
              role="group"
              aria-labelledby={`${fieldId}-guests-title`}
            >
              <button
                type="button"
                onClick={() => changeGuests(guests - 1)}
                disabled={guests <= MIN_GUESTS}
                aria-label="One less guest"
              >
                <Minus aria-hidden="true" />
              </button>
              <output aria-live="polite">{guests}</output>
              <button
                type="button"
                onClick={() => changeGuests(guests + 1)}
                disabled={guests >= MAX_GUESTS}
                aria-label="One more guest"
              >
                <Plus aria-hidden="true" />
              </button>
            </div>
            <p className="joy-rsv-step__hint">
              Big group or need a baby chair? Say so in the notes.
            </p>
          </div>
        </Step>

        <Step
          number={4}
          title="Whose table is it?"
          titleId={`${fieldId}-name-title`}
          done={detailsDone}
        >
          <div className="joy-rsv-fields">
            <div className="joy-field">
              <label htmlFor={`${fieldId}-name`}>
                Name for the booking <span>(required)</span>
              </label>
              <input
                ref={nameRef}
                id={`${fieldId}-name`}
                type="text"
                autoComplete="name"
                value={name}
                required
                aria-invalid={error === 'name' ? true : undefined}
                aria-describedby={error === 'name' ? `${fieldId}-name-error` : undefined}
                onChange={(event) => {
                  setName(event.target.value);
                  setError(null);
                }}
              />
              {error === 'name' && (
                <p id={`${fieldId}-name-error`} className="joy-rsv-error" role="alert">
                  Add a name so the team knows whose table it is.
                </p>
              )}
            </div>
            <div className="joy-field">
              <label htmlFor={`${fieldId}-email`}>
                Email <span>(optional)</span>
              </label>
              <input
                ref={emailRef}
                id={`${fieldId}-email`}
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                placeholder="you@example.com"
                aria-invalid={error === 'email' ? true : undefined}
                aria-describedby={error === 'email' ? `${fieldId}-email-error` : undefined}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError(null);
                }}
              />
              {error === 'email' && (
                <p id={`${fieldId}-email-error`} className="joy-rsv-error" role="alert">
                  That email looks off. Check it or leave it empty.
                </p>
              )}
            </div>
            <div className="joy-field">
              <label htmlFor={`${fieldId}-occasion`}>
                What's the occasion? <span>(required)</span>
              </label>
              <select
                ref={occasionRef}
                id={`${fieldId}-occasion`}
                className="joy-rsv-select"
                value={occasion}
                required
                aria-invalid={error === 'occasion' ? true : undefined}
                aria-describedby={error === 'occasion' ? `${fieldId}-occasion-error` : undefined}
                onChange={(event) => {
                  setOccasion(event.target.value);
                  setError(null);
                }}
              >
                <option value="" disabled>
                  Pick one
                </option>
                {occasions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              {error === 'occasion' && (
                <p id={`${fieldId}-occasion-error`} className="joy-rsv-error" role="alert">
                  Pick an occasion so the team can set the table right.
                </p>
              )}
            </div>
            <div className="joy-field">
              <label htmlFor={`${fieldId}-notes`}>
                Notes <span>(optional)</span>
              </label>
              <textarea
                id={`${fieldId}-notes`}
                rows={2}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Baby chair, bringing a cake, a quieter corner"
              />
            </div>
          </div>
        </Step>
      </form>

      <aside className="joy-rsv__aside" aria-labelledby={`${fieldId}-tent-title`}>
        <div className="joy-tent">
          <div className="joy-tent__front" aria-live="polite">
            <h2 id={`${fieldId}-tent-title`} className="joy-tent__title">
              Reserved
            </h2>
            <dl className="joy-tent__details">
              <div>
                <dt>Day</dt>
                <dd>{selectedDate ? formatLongDate(selectedDate) : 'Pick a day'}</dd>
              </div>
              <div>
                <dt>Time</dt>
                <dd className={time === null ? 'is-empty' : undefined}>
                  {time !== null ? formatClock(time) : 'Pick a time'}
                </dd>
              </div>
              <div>
                <dt>Guests</dt>
                <dd>
                  {guests} {guests === 1 ? 'person' : 'people'}
                </dd>
              </div>
              <div>
                <dt>Occasion</dt>
                <dd className={occasion ? undefined : 'is-empty'}>{occasion || 'Pick one'}</dd>
              </div>
            </dl>
          </div>

          <div className="joy-tent__foot">
            <a
              className="joy-button joy-button--green joy-tent__send"
              href={href}
              target="_blank"
              rel="noreferrer"
              onClick={(event) => {
                if (isClosed) {
                  event.preventDefault();
                  dayStepRef.current?.scrollIntoView({ block: 'center' });
                  dayStepRef.current?.querySelector('input')?.focus();
                  return;
                }
                if (time === null) {
                  event.preventDefault();
                  setError('time');
                  timeStepRef.current?.scrollIntoView({ block: 'center' });
                  timeStepRef.current
                    ?.querySelector<HTMLElement>('input, button:not(:disabled)')
                    ?.focus();
                  return;
                }
                if (!name.trim()) {
                  event.preventDefault();
                  setError('name');
                  nameRef.current?.focus();
                  return;
                }
                if (!emailOk) {
                  event.preventDefault();
                  setError('email');
                  emailRef.current?.focus();
                  return;
                }
                if (!occasion) {
                  event.preventDefault();
                  setError('occasion');
                  occasionRef.current?.focus();
                  return;
                }
                setSent(true);
                trackConversion('reservation_whatsapp_click', {
                  link_text: 'Send booking on WhatsApp',
                  guests: String(guests),
                  occasion,
                  booking_date: dateKey ?? '',
                  booking_time: time !== null ? formatClock(time) : '',
                });
              }}
            >
              <WhatsAppIcon />
              Send booking on WhatsApp
            </a>
            {sent ? (
              <p className="joy-tent__sent" role="status">
                WhatsApp is open with your booking. Hit send there. Your table is
                confirmed once the Kiara Bay team replies.
              </p>
            ) : (
              <p className="joy-tent__fine">
                Opens WhatsApp to {outlet.phone}. Nothing is booked until the team
                replies.
              </p>
            )}
          </div>
        </div>

        <ul className="joy-rsv-facts">
          <li>
            <Clock aria-hidden="true" />
            <p>Open everyday, 8AM to 10PM. Rice, bubur and ramen from 10AM. {outlet.closure.label}.</p>
          </li>
          <li>
            <MapPin aria-hidden="true" />
            <p>
              G-27, Karya Bayu Metropolitan, Kiara Bay, Kepong.{' '}
              <a
                href={outlet.mapsUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() =>
                  trackConversion('get_directions_click', {
                    link_url: outlet.mapsUrl,
                    link_text: 'Reservation page directions',
                  })
                }
              >
                Get directions
              </a>
            </p>
          </li>
          <li>
            <UtensilsCrossed aria-hidden="true" />
            <p>
              Know what you want already?{' '}
              <a href={pageLinks.menu}>Send your order ahead</a>
            </p>
          </li>
        </ul>
      </aside>
    </div>
  );
}

export default function ReservationPage() {
  return (
    <div className="min-h-screen bg-joy-cream joy-reserve-page">
      <Navigation />
      <main>
        <section className="joy-page-hero joy-rsv-hero" aria-labelledby="reserve-title">
          <div className="joy-page-hero__pattern" aria-hidden="true" />
          <div className="joy-section-shell">
            <Breadcrumbs light items={[{ label: 'Home', href: '/' }, { label: 'Book a table' }]} />
            <div className="joy-page-hero__copy">
              <h1 id="reserve-title">Book a table</h1>
              <p>
                Choose a day, a time and how many of you are coming. WhatsApp opens with
                it all written out, and the Kiara Bay team replies to confirm your table.
              </p>
            </div>
          </div>
        </section>

        <section className="joy-rsv" aria-label="Your booking">
          <Booking />
        </section>
      </main>
      <Footer />
    </div>
  );
}
