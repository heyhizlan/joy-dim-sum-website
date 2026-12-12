import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Clock, MapPin, Minus, Plus, UtensilsCrossed } from 'lucide-react';
import Breadcrumbs from '../../components/Breadcrumbs';
import Footer from '../../sections/Footer';
import Navigation from '../../sections/Navigation';
import { WhatsAppIcon } from '../../lib/SocialIcons';
import { trackConversion } from '../../lib/analytics';
import { outlets } from '../../lib/siteData';
import {
  OPENS_AT,
  dateFromKey,
  formatClock,
  formatLongDate,
  kiaraBayWhatsAppUrl,
  localDateKey,
} from '../../lib/whatsapp';
import { stagingLinks } from './stagingLinks';
import '../../staging.css';

const outlet = outlets.kiaraBay;
const LAST_SEATING = 22 * 60; // 10:00 PM, an hour before closing.
const DAYS_SHOWN = 14;
const MIN_GUESTS = 1;
const MAX_GUESTS = 40;

const periods = [
  { id: 'morning', label: 'Morning', from: OPENS_AT, to: 11 * 60 },
  { id: 'lunch', label: 'Lunch', from: 11 * 60, to: 14 * 60 + 30 },
  { id: 'tea', label: 'Tea time', from: 14 * 60 + 30, to: 17 * 60 + 30 },
  { id: 'dinner', label: 'Dinner', from: 17 * 60 + 30, to: LAST_SEATING + 1 },
] as const;

type PeriodId = (typeof periods)[number]['id'];

const allSlots = Array.from(
  { length: (LAST_SEATING - OPENS_AT) / 30 + 1 },
  (_, index) => OPENS_AT + index * 30,
);

function periodOf(minutes: number): PeriodId {
  return (periods.find((period) => minutes >= period.from && minutes < period.to) ?? periods[0]).id;
}

/** Earliest bookable minute for a day: 30 minutes from now if it is today. */
function earliestFor(dateKey: string, now: Date) {
  if (dateKey !== localDateKey(now)) return OPENS_AT;
  return now.getHours() * 60 + now.getMinutes() + 30;
}

function dayLabel(date: Date, index: number) {
  if (index === 0) return 'Today';
  if (index === 1) return 'Tomorrow';
  return date.toLocaleDateString('en-MY', { weekday: 'short' });
}

function buildMessage(booking: {
  date: Date;
  time: number;
  guests: number;
  name: string;
  notes: string;
}) {
  const rows = [
    'Hi JOY Dim Sum Kiara Bay! I would like to book a table.',
    '',
    `*Date:* ${formatLongDate(booking.date)}`,
    `*Time:* ${formatClock(booking.time)}`,
    `*Guests:* ${booking.guests}`,
    `*Name:* ${booking.name.trim()}`,
  ];
  if (booking.notes.trim()) rows.push(`*Notes:* ${booking.notes.trim()}`);
  rows.push('', 'Please let me know if the table is available. Thank you!');
  return rows.join('\n');
}

function BookingCard() {
  const fieldId = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const timeGroupRef = useRef<HTMLFieldSetElement>(null);

  // Dates and times come from the visitor's clock, so they are set after hydration.
  const [now, setNow] = useState<Date | null>(null);
  const [dateKey, setDateKey] = useState<string | null>(null);
  const [period, setPeriod] = useState<PeriodId>('lunch');
  const [time, setTime] = useState<number | null>(null);
  const [guests, setGuests] = useState(2);
  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<'time' | 'name' | null>(null);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const current = new Date();
    const todayKey = localDateKey(current);
    const todayOpen = allSlots.some((slot) => slot >= earliestFor(todayKey, current));
    const start = new Date(current);
    if (!todayOpen) start.setDate(start.getDate() + 1);
    const firstKey = localDateKey(start);
    const firstSlot = allSlots.find((slot) => slot >= earliestFor(firstKey, current));
    setNow(current);
    setDateKey(firstKey);
    setPeriod(periodOf(firstSlot ?? OPENS_AT));
  }, []);

  const days = useMemo(() => {
    if (!now) return [];
    return Array.from({ length: DAYS_SHOWN }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + index);
      return { key: localDateKey(date), date, index };
    }).filter(({ key }) => allSlots.some((slot) => slot >= earliestFor(key, now)));
  }, [now]);

  const selectedDate = dateKey ? dateFromKey(dateKey) : null;
  const earliest = now && dateKey ? earliestFor(dateKey, now) : OPENS_AT;
  const activePeriod = periods.find((candidate) => candidate.id === period) ?? periods[0];
  const periodSlots = allSlots.filter(
    (slot) => slot >= activePeriod.from && slot < activePeriod.to,
  );
  const minDate = days[0]?.key;
  const isCustomDate = Boolean(dateKey && !days.some((day) => day.key === dateKey));

  // A time that is no longer bookable (a new day was picked) is cleared.
  useEffect(() => {
    if (time !== null && time < earliest) setTime(null);
  }, [earliest, time]);

  useEffect(() => {
    setSent(false);
  }, [dateKey, time, guests, name, notes]);

  const message =
    selectedDate && time !== null
      ? buildMessage({ date: selectedDate, time, guests, name, notes })
      : '';

  const href = message ? kiaraBayWhatsAppUrl(message) : outlet.whatsappUrl;

  function pickDate(key: string) {
    setDateKey(key);
    setError(null);
  }

  function changeGuests(next: number) {
    setGuests(Math.max(MIN_GUESTS, Math.min(MAX_GUESTS, next)));
  }

  return (
    <div className="joy-booking" aria-labelledby="booking-title">
      <div className="joy-booking__stub" aria-live="polite">
        <h2 id="booking-title" className="sr-only">Your booking</h2>
        <p className="joy-booking__party">Table for {guests}</p>
        <p className="joy-booking__when">
          <span>{selectedDate ? formatLongDate(selectedDate) : 'Pick a day'}</span>
          <span>{time !== null ? formatClock(time) : 'Pick a time'}</span>
        </p>
      </div>

      <form
        className="joy-booking__form"
        onSubmit={(event) => event.preventDefault()}
        noValidate
      >
        <fieldset className="joy-booking__group">
          <legend>Day</legend>
          <div className="joy-days" role="radiogroup" aria-label="Day">
            {days.map(({ key, date, index }) => (
              <label key={key} className={`joy-day${dateKey === key ? ' is-active' : ''}`}>
                <input
                  type="radio"
                  name={`${fieldId}-day`}
                  value={key}
                  checked={dateKey === key}
                  onChange={() => pickDate(key)}
                />
                <span className="joy-day__name">{dayLabel(date, index)}</span>
                <span className="joy-day__number">{date.getDate()}</span>
                <span className="joy-day__month">
                  {date.toLocaleDateString('en-MY', { month: 'short' })}
                </span>
              </label>
            ))}
          </div>
          <div className="joy-field joy-field--inline">
            <label htmlFor={`${fieldId}-date`}>Booking further ahead?</label>
            <input
              id={`${fieldId}-date`}
              type="date"
              min={minDate}
              value={isCustomDate && dateKey ? dateKey : ''}
              onChange={(event) => {
                if (event.target.value) pickDate(event.target.value);
              }}
            />
          </div>
        </fieldset>

        <fieldset
          ref={timeGroupRef}
          className="joy-booking__group"
          aria-describedby={error === 'time' ? `${fieldId}-time-error` : undefined}
        >
          <legend>Time</legend>
          <div className="joy-periods" role="group" aria-label="Time of day">
            {periods.map((candidate) => {
              const open = allSlots.some(
                (slot) => slot >= candidate.from && slot < candidate.to && slot >= earliest,
              );
              return (
                <button
                  key={candidate.id}
                  type="button"
                  aria-pressed={period === candidate.id}
                  className={period === candidate.id ? 'is-active' : ''}
                  onClick={() => setPeriod(candidate.id)}
                  disabled={!open}
                >
                  {candidate.label}
                </button>
              );
            })}
          </div>
          <div className="joy-slots" role="radiogroup" aria-label={`${activePeriod.label} times`}>
            {periodSlots.map((slot) => {
              const unavailable = slot < earliest;
              return (
                <label
                  key={slot}
                  className={`joy-slot${time === slot ? ' is-active' : ''}${unavailable ? ' is-disabled' : ''}`}
                >
                  <input
                    type="radio"
                    name={`${fieldId}-time`}
                    value={slot}
                    checked={time === slot}
                    disabled={unavailable}
                    onChange={() => {
                      setTime(slot);
                      setError(null);
                    }}
                  />
                  {formatClock(slot)}
                </label>
              );
            })}
          </div>
          {error === 'time' && (
            <p id={`${fieldId}-time-error`} className="joy-booking__error" role="alert">
              Pick a time so the team knows when to expect you.
            </p>
          )}
        </fieldset>

        <fieldset className="joy-booking__group joy-booking__group--row">
          <legend>Guests</legend>
          <div className="joy-stepper joy-stepper--large" role="group" aria-label="Number of guests">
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
          <p className="joy-booking__hint">
            Bigger group or need a baby chair? Mention it in the notes.
          </p>
        </fieldset>

        <div className="joy-booking__fields">
          <div className="joy-field">
            <label htmlFor={`${fieldId}-name`}>Name for the booking</label>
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
              <p id={`${fieldId}-name-error`} className="joy-booking__error" role="alert">
                Add a name so the team knows whose table it is.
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
              placeholder="Birthday, baby chair, a quieter corner"
            />
          </div>
        </div>

        {message && (
          <figure className="joy-booking__preview">
            <figcaption>The message we open in WhatsApp</figcaption>
            <p>{message.replaceAll('*', '')}</p>
          </figure>
        )}

        <a
          className="joy-button joy-button--green joy-booking__send"
          href={href}
          target="_blank"
          rel="noreferrer"
          onClick={(event) => {
            if (time === null) {
              event.preventDefault();
              setError('time');
              timeGroupRef.current?.scrollIntoView({ block: 'center' });
              timeGroupRef.current?.querySelector<HTMLElement>('input:not(:disabled)')?.focus();
              return;
            }
            if (!name.trim()) {
              event.preventDefault();
              setError('name');
              nameRef.current?.focus();
              return;
            }
            setSent(true);
            trackConversion('reservation_whatsapp_click', {
              link_text: 'Send booking on WhatsApp',
              guests: String(guests),
              booking_date: dateKey ?? '',
              booking_time: time !== null ? formatClock(time) : '',
            });
          }}
        >
          <WhatsAppIcon />
          Send booking on WhatsApp
        </a>

        {sent ? (
          <p className="joy-booking__sent" role="status">
            WhatsApp is open with your booking. Hit send there. Your table is confirmed
            once the Kiara Bay team replies.
          </p>
        ) : (
          <p className="joy-booking__fine">
            Opens WhatsApp to {outlet.phone}. Nothing is booked until the team replies.
          </p>
        )}
      </form>
    </div>
  );
}

export default function ReservationPage() {
  return (
    <div className="min-h-screen bg-joy-cream joy-reserve-page">
      <Navigation
        linkOverrides={{ Menu: stagingLinks.menu }}
        cta={{ label: 'Order Online', href: stagingLinks.menu }}
      />
      <main>
        <section className="joy-page-hero joy-reserve-hero" aria-labelledby="reserve-title">
          <div className="joy-page-hero__pattern" aria-hidden="true" />
          <div className="joy-section-shell">
            <Breadcrumbs light items={[{ label: 'Home', href: '/' }, { label: 'Book a table' }]} />
            <div className="joy-reserve-hero__grid">
              <div className="joy-page-hero__copy joy-reserve-hero__copy">
                <p className="joy-section-kicker">Kiara Bay, Kepong</p>
                <h1 id="reserve-title">Book a table</h1>
                <p>
                  Choose a day, a time and how many of you are coming. We open WhatsApp
                  with everything written out, and the Kiara Bay team replies to confirm
                  your table.
                </p>
                <dl className="joy-reserve-facts">
                  <div>
                    <dt>Open</dt>
                    <dd>Everyday, 8AM to 11PM</dd>
                  </div>
                  <div>
                    <dt>Where</dt>
                    <dd>G-27, Karya Bayu Metropolitan, Kiara Bay, Kepong</dd>
                  </div>
                  <div>
                    <dt>WhatsApp</dt>
                    <dd>
                      <a href={outlet.whatsappUrl} target="_blank" rel="noreferrer">
                        {outlet.phone}
                      </a>
                    </dd>
                  </div>
                </dl>
              </div>
              <BookingCard />
            </div>
          </div>
        </section>

        <section className="joy-reserve-info" aria-labelledby="reserve-info-title">
          <div className="joy-section-shell">
            <h2 id="reserve-info-title">Before you come</h2>
            <div className="joy-reserve-info__grid">
              <article className="joy-reserve-note joy-reserve-note--yellow">
                <Clock aria-hidden="true" />
                <h3>Open everyday</h3>
                <p>
                  8AM to 11PM, seven days a week. Dim sum from opening, with rice,
                  bubur and ramen from 10AM.
                </p>
              </article>
              <article className="joy-reserve-note joy-reserve-note--pink">
                <MapPin aria-hidden="true" />
                <h3>Finding us</h3>
                <p>{outlet.addressLines.join(' ')}</p>
                <a
                  className="joy-button joy-button--secondary"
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
              </article>
              <article className="joy-reserve-note joy-reserve-note--green">
                <UtensilsCrossed aria-hidden="true" />
                <h3>Order ahead</h3>
                <p>
                  Know what you want already? Put your baskets on an order and send it on
                  WhatsApp too.
                </p>
                <a className="joy-button joy-button--primary" href={stagingLinks.menu}>
                  Open the menu
                </a>
              </article>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
