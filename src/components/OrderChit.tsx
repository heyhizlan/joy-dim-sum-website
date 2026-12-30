import { useEffect, useId, useState } from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { openWhatsApp } from '../lib/openWhatsApp';
import { pageLinks } from '../lib/pageLinks';
import { outlets } from '../lib/siteData';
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
  }, [lines.length, subtotal]);

  const isTakeaway = details.mode === 'takeaway';
  const time = pickupTimes(
    now,
    lines.map((line) => line.item),
    details.time,
  );
  const message = buildOrderMessage(lines, subtotal, details, time.selected.label);
  const href = kiaraBayWhatsAppUrl(message);
  const isEmpty = lines.length === 0;

  return (
    <div className="joy-chit">
      <header className="joy-chit__head">
        <h2 id={headingId}>Your order</h2>
        <p aria-live="polite">
          {isEmpty ? 'Empty' : `${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
        </p>
      </header>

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
          <label htmlFor={`${fieldId}-time`}>{isTakeaway ? 'Pickup time' : 'Arriving at'}</label>
          <select
            id={`${fieldId}-time`}
            value={time.selected.value}
            aria-describedby={`${fieldId}-time-hint`}
            onChange={(event) => updateDetails({ time: event.target.value })}
          >
            {time.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <p id={`${fieldId}-time-hint`} className="joy-field__hint" aria-live="polite">
            {time.hint}
          </p>
        </div>

        <div className="joy-field">
          <label htmlFor={`${fieldId}-name`}>Your name</label>
          <input
            id={`${fieldId}-name`}
            type="text"
            autoComplete="given-name"
            value={details.name}
            onChange={(event) => updateDetails({ name: event.target.value })}
            placeholder="So we know whose basket it is"
          />
        </div>

        <div className="joy-field">
          <label htmlFor={`${fieldId}-notes`}>Notes for the kitchen</label>
          <textarea
            id={`${fieldId}-notes`}
            rows={2}
            value={details.notes}
            onChange={(event) => updateDetails({ notes: event.target.value })}
            placeholder="Less spicy, no spring onion, extra chilli sauce"
          />
        </div>
      </div>

      <footer className="joy-chit__foot">
        <div className="joy-chit__total">
          <span>Estimated total</span>
          <strong>{formatRinggit(subtotal)}</strong>
        </div>

        {isEmpty ? (
          <button type="button" className="joy-button joy-button--green joy-chit__send" disabled>
            <WhatsAppIcon />
            Send order on WhatsApp
          </button>
        ) : (
          <a
            className="joy-button joy-button--green joy-chit__send"
            href={outlets.kiaraBay.whatsappUrl}
            target="_blank"
            rel="noreferrer"
            onClick={(event) => {
              event.preventDefault();
              openWhatsApp(href);
              setSent(true);
              trackConversion('order_whatsapp_click', {
                link_text: 'Send order on WhatsApp',
                item_count: String(itemCount),
                value: subtotal.toFixed(2),
                order_type: details.mode,
              });
            }}
          >
            <WhatsAppIcon />
            Send order on WhatsApp
          </a>
        )}

        {sent ? (
          <div className="joy-chit__sent" role="status">
            <p>
              WhatsApp is open with your order. Hit send there, and the Kiara Bay team
              replies to confirm.
            </p>
            <button type="button" onClick={() => { clear(); setSent(false); }}>
              Start a new order
            </button>
          </div>
        ) : (
          <p className="joy-chit__fine">
            Prices are from the menu. The team confirms availability and your final
            total on WhatsApp. <a href={pageLinks.privacy}>Privacy</a>
          </p>
        )}
      </footer>
    </div>
  );
}
