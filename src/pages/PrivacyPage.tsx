import Breadcrumbs from '../components/Breadcrumbs';
import { openPrivacyChoices } from '../lib/consent';
import { privacyNotices, type PrivacyNotice } from '../lib/privacyContent';
import Footer from '../sections/Footer';
import Navigation from '../sections/Navigation';
import '../privacy.css';

function Notice({ notice }: { notice: PrivacyNotice }) {
  const isMalay = notice.lang === 'ms-MY';
  const anchor = (id: string) => (isMalay ? `${id}-bm` : id);
  // The page's one h1 is the English title, at the top.
  const Heading = isMalay ? 'h2' : 'h1';
  const SectionHeading = isMalay ? 'h3' : 'h2';

  return (
    <article id={isMalay ? 'bm' : 'en'} className="joy-privacy__notice" lang={notice.lang}>
      <Heading className="joy-privacy__title">{notice.heading}</Heading>
      <p className="joy-privacy__updated">{notice.updated}</p>
      {!isMalay && (
        <p>
          <a href="#bm" lang="ms-MY">
            Baca dalam Bahasa Melayu
          </a>
        </p>
      )}
      <p className="joy-privacy__intro">{notice.intro}</p>

      {notice.sections.map((section) => (
        <section key={section.id} aria-labelledby={anchor(section.id)}>
          <SectionHeading id={anchor(section.id)} className="joy-privacy__heading">
            {section.heading}
          </SectionHeading>
          {section.items && (
            <ul>
              {section.items.map((item) => (
                <li key={item.text}>
                  {item.lead && <strong>{item.lead} </strong>}
                  {item.text}
                </li>
              ))}
            </ul>
          )}
          {section.paragraphs?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          {section.choices && (
            <button
              type="button"
              className="joy-button joy-button--green"
              onClick={openPrivacyChoices}
            >
              {notice.choicesLabel}
            </button>
          )}
        </section>
      ))}
    </article>
  );
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-joy-cream">
      <Navigation lightOnLoad />
      <main className="joy-privacy">
        <div className="joy-section-shell">
          <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Privacy' }]} />
          {privacyNotices.map((notice) => (
            <Notice key={notice.lang} notice={notice} />
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
