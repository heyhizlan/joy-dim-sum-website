import { useEffect, useRef, useState } from 'react';
import {
  answerConsent,
  onOpenPrivacyChoices,
  readConsent,
  type ConsentAnswer,
} from '../lib/consent';
import { pageLinks } from '../lib/pageLinks';

/** "Can we count your visit?" Shows until answered, and again from Privacy choices. */
export default function ConsentPrompt() {
  // Closed in the prerendered page: the saved answer is only known in the browser.
  const [open, setOpen] = useState(false);
  const [reopened, setReopened] = useState(false);
  const [current, setCurrent] = useState<ConsentAnswer | null>(null);
  const promptRef = useRef<HTMLElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (readConsent() === null) setOpen(true);
    return onOpenPrivacyChoices(() => {
      returnFocusRef.current = document.activeElement as HTMLElement | null;
      setCurrent(readConsent());
      setReopened(true);
      setOpen(true);
      // Already open: the state above does not change, so move focus here.
      promptRef.current?.focus();
    });
  }, []);

  useEffect(() => {
    if (open && reopened) promptRef.current?.focus();
  }, [open, reopened]);

  if (!open) return null;

  function choose(answer: ConsentAnswer) {
    setOpen(false);
    setReopened(false);
    answerConsent(answer);
    returnFocusRef.current?.focus({ preventScroll: true });
    returnFocusRef.current = null;
  }

  return (
    <section ref={promptRef} className="joy-consent" aria-label="Privacy choices" tabIndex={-1}>
      <p>
        Can we count your visit? We use Google Analytics and TikTok to see what
        works, ads included. <a href={`${pageLinks.privacy}#cookies`}>The details</a>
      </p>
      {current && (
        <p className="joy-consent__current">
          Your answer now: {current === 'yes' ? 'yes' : 'no thanks'}.
        </p>
      )}
      <div className="joy-consent__actions">
        <button type="button" onClick={() => choose('no')}>
          No thanks
        </button>
        <button type="button" onClick={() => choose('yes')}>
          Sure, go ahead
        </button>
      </div>
    </section>
  );
}
