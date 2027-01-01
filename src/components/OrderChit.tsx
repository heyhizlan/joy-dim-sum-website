import { useEffect, useId, useRef, useState } from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { openWhatsApp } from '../lib/openWhatsApp';
import { pageLinks } from '../lib/pageLinks';
import { WhatsAppIcon } from '../lib/SocialIcons';
import { trackConversion } from '../lib/analytics';
import { buildOrderMessage, useOrder, type OrderMode } from '../lib/orderStore';
import { pickupTimes } from '../lib/pickupTimes';
import { formatRinggit, kiaraBayWhatsAppUrl, malaysiaNow } from '../lib/whatsapp';

const modes: { id: OrderMode; label: string }[] = [
  { id: 'takeaway', label: 'Takeaway' },
  { id: 'dine-in', label: 'Dine-in' },
];

export default function OrderChit({ headingId }: { headingId: string }) {
  const { lines, itemCount, subtotal, details, setQuantity, clear, updateDetails } = useOrder();
  const [now, setNow] = useState<Date | null>(null);
  const [sent, setSent] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const timeField = useRef<HTMLSelectElement>(null);
  const nameField = useRef<HTMLInputElement>(null);
  const status = useRef<HTMLDivElement>(null);
  const fieldId = useId();

  // Times depend on the clock, so they are set after hydration. They keep up
  // while the page stays open, and catch up when someone returns to the tab.
  useEffect(() => {
    const update = () => setNow(malaysiaNow());
    update();
    const timer = window.setInterval(update, 30_000);
    document.addEventListener('visibilitychange', update);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  // A changed order means the WhatsApp message they sent is out of date.
  useEffect(() => {
    setSent(false);
    if (!lines.length) setAttempted(false);
  }, [lines.length, subtotal, details]);

  useEffect(() => {
    if (sent) status.current?.scrollIntoView({ block: 'nearest' });
  }, [sent]);

  const isTakeaway = details.mode === 'takeaway';
  const items = lines.map((line) => line.item);
  const time = pickupTimes(now, items, details.time);
  const isEmpty = lines.length === 0;
  const needsName = !details.name.trim();
  const timeLabel = isTakeaway ? 'pickup' : 'arrival';
  const incomplete = !time.selected || needsName;

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isEmpty) return;

    // Recheck at handoff, even if the tab's timer was suspended.
    const current = malaysiaNow();
    const { selected } = pickupTimes(current, items, details.time);
    setNow(current);
    if (!selected || needsName) {
      setAttempted(true);
      const field = selected ? nameField.current : timeField.current;
      field?.focus({ preventScroll: true });
      field?.closest('.joy-field')?.scrollIntoView({ block: 'center' });
      return;
    }

    openWhatsApp(kiaraBayWhatsAppUrl(buildOrderMessage(lines, subtotal, details, selected.label)));
    setSent(true);
    trackConversion('order_whatsapp_click', {
      link_text: 'Send order on WhatsApp',
      item_count: String(itemCount),
      value: subtotal.toFixed(2),
      order_type: details.mode,
    });
  }

  return (
    <form className="joy-chit" onSubmit={submit} noValidate>
      <header className="joy-chit__head">
        <h2 id={headingId}>Your order</h2>
        <p aria-live="polite">
          {isEmpty ? 'Empty' : `${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
        </p>
      </header>

      <div className="joy-chit__body">
        {isEmpty ? (
          <div className="joy-chit__empty">
            <p>Nothing on the chit yet.</p>
            <p>Tap Add on anything you fancy and it lands here.</p>
          </div>
        ) : (
          <ul className="joy-chit__lines" aria-label="Items in your order">
            {lines.map((line) => (
              <li key={line.key} className="joy-chit__line">
                <div className="joy-stepper joy-stepper--small" role="group" aria-label={`${line.label} quantity`}>
                  <button
                    type="button"
                    onClick={() => setQuantity(line.item.id, line.option.id, line.quantity - 1)}
                    aria-label={line.quantity === 1 ? `Remove ${line.label}` : `One less ${line.label}`}
                  >
                    {line.quantity === 1 ? <Trash2 aria-hidden="true" /> : <Minus aria-hidden="true" />}
                  </button>
                  <output aria-live="polite">{line.quantity}</output>
                  <button
                    type="button"
                    onClick={() => setQuantity(line.item.id, line.option.id, line.quantity + 1)}
                    aria-label={`One more ${line.label}`}
                  >
                    <Plus aria-hidden="true" />
                  </button>
                </div>
                <div className="joy-chit__line-copy">
                  <span className="joy-chit__line-name">{line.label}</span>
                  {line.quantity > 1 && (
                    <span className="joy-chit__each">{formatRinggit(line.option.price)} each</span>
                  )}
                </div>
                <span className="joy-chit__line-price">{formatRinggit(line.total)}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="joy-chit__details">
          <fieldset className="joy-segment">
            <legend>How are you eating?</legend>
            <div>
              {modes.map((mode) => (
                <label key={mode.id} className={details.mode === mode.id ? 'is-active' : ''}>
                  <input
                    type="radio"
                    name={`${fieldId}-mode`}
                    value={mode.id}
                    checked={details.mode === mode.id}
                    onChange={() => updateDetails({ mode: mode.id })}
                  />
                  {mode.label}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="joy-field">
            <label htmlFor={`${fieldId}-time`}>{isTakeaway ? 'Pickup time' : 'Arrival time'} (required)</label>
            <select
              id={`${fieldId}-time`}
              ref={timeField}
              required
              aria-invalid={attempted && !time.selected}
              value={time.selected?.value ?? ''}
              aria-describedby={`${fieldId}-time-hint`}
              onChange={(event) => updateDetails({ time: event.target.value })}
            >
              <option value="" disabled>Select {timeLabel} time</option>
              {time.options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <p id={`${fieldId}-time-hint`} className="joy-field__hint" aria-live="polite">
              {attempted && !time.selected && !details.time && (
                <span className="joy-chit__error">Choose {isTakeaway ? 'a pickup' : 'an arrival'} time. </span>
              )}
              {time.hint}
            </p>
          </div>

          <div className="joy-field">
            <label htmlFor={`${fieldId}-name`}>Your name (required)</label>
            <input
              id={`${fieldId}-name`}
              type="text"
              required
              ref={nameField}
              aria-invalid={attempted && needsName}
              aria-describedby={`${fieldId}-name-error`}
              autoComplete="given-name"
              value={details.name}
              onChange={(event) => updateDetails({ name: event.target.value })}
              placeholder="Enter your name"
            />
            <p className="joy-chit__error" id={`${fieldId}-name-error`} aria-live="polite">
              {attempted && needsName && 'Enter your name to continue.'}
            </p>
          </div>

          <div className="joy-field">
            <label htmlFor={`${fieldId}-notes`}>Kitchen notes (optional)</label>
            <textarea
              id={`${fieldId}-notes`}
              rows={2}
              value={details.notes}
              onChange={(event) => updateDetails({ notes: event.target.value })}
              placeholder="Less spicy, no spring onion, extra chilli sauce"
            />
          </div>
        </div>

        {sent ? (
          <div ref={status} className="joy-chit__sent" role="status">
            <p>
              Tap Send in WhatsApp to complete your request. The Kiara Bay team will confirm your order.
            </p>
            <button type="button" onClick={clear}>
              Start a new order
            </button>
          </div>
        ) : (
          <p className="joy-chit__fine">
            Prices are from the menu. The team confirms availability and your final
            total on WhatsApp. <a href={pageLinks.privacy}>Privacy</a>
          </p>
        )}
      </div>

      <footer className="joy-chit__foot">
        <div className="joy-chit__total">
          <span>Estimated total</span>
          <strong>{formatRinggit(subtotal)}</strong>
        </div>

        <button type="submit" className="joy-button joy-button--green joy-chit__send" disabled={isEmpty}>
          {incomplete && !isEmpty ? (
            'Complete order details'
          ) : (
            <><WhatsAppIcon /> Send order on WhatsApp</>
          )}
        </button>
      </footer>
    </form>
  );
}
