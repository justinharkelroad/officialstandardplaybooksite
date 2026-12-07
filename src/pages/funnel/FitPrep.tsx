import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '@/components/SEOHead';
import VslPlayer from '@/components/vsl/VslPlayer';
import BookingOnboardingForm from '@/components/BookingOnboardingForm';
import { FunnelFooter, FunnelHeader } from '@/components/funnel/FunnelChrome';
import { VSL_VIDEOS } from '@/config/vsl';
import { OFFERS, RESULTS_DISCLAIMER } from '@/config/offers';
import { AgencyBrainBox, AgencyBrainIncluded } from '@/components/funnel/AgencyBrain';
import { START_PRICING_ORDER } from '@/config/startPage';
import { captureMirrorAttribution } from '@/lib/mirrorAttribution';
import { trackVslEvent } from '@/lib/funnel/track';
import type { VslEvent } from '@/components/vsl/VslPlayer';
import { readPrepToken, reportBookingReason, reportPrepWatch, type BookingReason } from '@/lib/funnel/prepWatch';
import './Funnel.css';

const INTRO = VSL_VIDEOS['prep-intro'];
const COACHING = VSL_VIDEOS['prep-coaching'];
const AGENCY_BRAIN = VSL_VIDEOS['prep-agency-brain'];

/** "Why are you booking?" The answer goes to Agency Brain with the person's own link. */
const REASONS: { key: BookingReason; label: string }[] = [
  { key: 'coaching', label: 'Coaching for me and my team' },
  { key: 'agency_brain', label: 'Agency Brain, the software' },
  { key: 'both', label: 'Both' },
];

/** Coaching list: everything on /start except the Agency Brain software rows. */
const COACHING_ORDER = START_PRICING_ORDER.filter((key) => !key.startsWith('agencyBrain'));

/** The program /prep steers most people toward: shown open with every benefit (Justin, 2026-11-12). */
const FEATURED_KEY = 'boardroom';

/** Booking source for leads from this page, so they're distinguishable from the /fit modal. */
const PREP_SOURCE = 'standard-fit-prep';

/**
 * /prep: the link in every fit-call reminder email and text. Justin's intro
 * video, then the coaching or the Agency Brain video, whichever matches why
 * they booked (Justin, 2026-12-07: unwatched means the first 10 minutes of the
 * call are spent watching it). Then the same onboarding form (saved to
 * booking_leads with its own source, no redirect to the calendar since they
 * already booked), then the program list. Opened from a reminder (?p=<token>),
 * it tells Agency Brain which videos they watched and why they booked.
 */
const FitPrep = () => {
  const [submitted, setSubmitted] = useState(false);
  const [token] = useState(readPrepToken);
  const [reason, setReason] = useState<BookingReason | null>(null);

  useEffect(() => {
    captureMirrorAttribution();
    // The page loads after the browser looks for #intro / #coaching / #agency-brain.
    const id = window.location.hash.slice(1);
    if (id) window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }), 50);
  }, []);

  const onVideoEvent = (event: VslEvent) => {
    trackVslEvent(event);
    reportPrepWatch(token, event);
  };

  const choose = (next: BookingReason) => {
    setReason(next);
    reportBookingReason(token, next);
  };

  const picked = (key: 'coaching' | 'agency_brain') => reason === key || reason === 'both';

  return (
    <main className="funnel-page">
      <SEOHead
        config={{
          title: 'Prep For Your Call | The Standard Playbook',
          description: 'Watch the video and fill out your background form before your call.',
          canonical: 'https://standardplaybook.com/prep',
          noindex: true,
        }}
      />
      <FunnelHeader />

      <section className="fn-hero">
        <div className="fn-shell">
          <p className="fn-kicker">Before your call</p>
          <h1 className="fn-display fn-h1">Two things <span className="fn-accent">before we talk.</span></h1>
          <p className="fn-lede">Watch the videos. Then fill out the form below so the call goes to your agency, not background questions.</p>
          <div className="fn-player" id="intro" style={{ scrollMarginTop: 24 }}>
            <p className="fn-kicker">1. Start here</p>
            <VslPlayer video={INTRO} onEvent={onVideoEvent} />
            <p className="fn-disclaimer">{RESULTS_DISCLAIMER}</p>
          </div>
        </div>
      </section>

      <section className="fn-section" id="why">
        <div className="fn-shell">
          <div className="fn-section-head">
            <p className="fn-kicker">2. Then watch the one that matches why you booked</p>
            <h2 className="fn-display fn-h2">Why are you booking?</h2>
            <p className="fn-small" style={{ margin: '8px 0 0' }}>
              If you haven&rsquo;t watched the video, the first 10 minutes of the call will be spent watching it.
            </p>
          </div>
          <div role="group" aria-label="Why are you booking?" style={{ display: 'flex', flexWrap: 'wrap', gap: 12, margin: '0 0 32px' }}>
            {REASONS.map(({ key, label }) => (
              <button type="button" key={key} aria-pressed={reason === key} onClick={() => choose(key)}
                className={`fn-btn ${reason === key ? 'fn-btn--blue' : 'fn-btn--ghost'}`}>{label}</button>
            ))}
          </div>
          <div className="fn-player" id="coaching" style={{ scrollMarginTop: 24, marginBottom: 40 }}>
            <p className="fn-kicker">{picked('coaching') ? 'Your video · ' : ''}Coaching</p>
            <h3 className="fn-display fn-h3" style={{ margin: '0 0 12px' }}>Talk about your team and coaching.</h3>
            <VslPlayer video={COACHING} onEvent={onVideoEvent} autoplay={false} />
          </div>
          <div className="fn-player" id="agency-brain" style={{ scrollMarginTop: 24 }}>
            <p className="fn-kicker">{picked('agency_brain') ? 'Your video · ' : ''}Agency Brain</p>
            <h3 className="fn-display fn-h3" style={{ margin: '0 0 12px' }}>Technology and software to run your agency more efficiently.</h3>
            <VslPlayer video={AGENCY_BRAIN} onEvent={onVideoEvent} autoplay={false} />
          </div>
        </div>
      </section>

      <section className="fn-section" id="form">
        <div className="fn-shell fn-shell--narrow">
          <div className="fn-section-head">
            <p className="fn-kicker">Required</p>
            <h2 className="fn-display fn-h2">Your background form.</h2>
            <p className="fn-small" style={{ margin: '8px 0 0' }}>Required before your call. Two steps, about three minutes.</p>
          </div>
          <div style={{ border: '1.5px solid #0A0A0B', maxWidth: 560 }}>
            {submitted ? (
              <div style={{ background: '#F4F2EE', padding: '40px 28px' }}>
                <p className="fn-kicker">Received</p>
                <h3 className="fn-display fn-h3" style={{ margin: 0 }}>You're all set.</h3>
                <p style={{ margin: '12px 0 0' }}>
                  Justin will review this before your call. Keep the calendar invite, and come ready to decide.
                </p>
              </div>
            ) : (
              <BookingOnboardingForm source={PREP_SOURCE} onComplete={() => setSubmitted(true)} />
            )}
          </div>
        </div>
      </section>

      <AgencyBrainBox id="agency-brain-plans" />

      <section className="fn-section">
        <div className="fn-shell">
          <div className="fn-section-head">
            <p className="fn-kicker">Coaching</p>
            <h2 className="fn-display fn-h2">The coaching programs.</h2>
            <p className="fn-small" style={{ margin: '8px 0 0' }}>Look these over before the call so we can talk about the one that fits.</p>
          </div>
          <ul className="fn-pricing">
            {COACHING_ORDER.map((key, i) => {
              const offer = OFFERS[key];
              const external = /^https?:\/\//.test(offer.page);
              const featured = key === FEATURED_KEY;
              return (
                <li className={`fn-price-row${featured ? ' fn-price-row--featured' : ''}`} key={key}>
                  <span className="fn-price-row__num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  <div className="fn-price-row__body">
                    <div className="fn-price-row__head">
                      <h3 className="fn-price-row__name">
                        {external ? (
                          <a className="fn-price-row__name-link" href={offer.page} target="_blank" rel="noreferrer">
                            <span>{offer.name}</span>
                            <span className="fn-price-row__name-arrow" aria-hidden="true">↗</span>
                          </a>
                        ) : (
                          <Link className="fn-price-row__name-link" to={offer.page} target="_blank">
                            <span>{offer.name}</span>
                            <span className="fn-price-row__name-arrow" aria-hidden="true">↗</span>
                          </Link>
                        )}
                      </h3>
                      {featured && (
                        <span className="fn-price-row__badge fn-price-row__badge--scarce">Recommended</span>
                      )}
                      {offer.route === 'waitlist' && (
                        <span className="fn-price-row__badge fn-price-row__badge--muted">Waitlist Only</span>
                      )}
                    </div>
                    <p className="fn-price-row__summary">{offer.summary}</p>
                    {featured && (
                      <>
                        <AgencyBrainIncluded />
                        <ul className="fn-featured-list">
                          {offer.includes
                            .filter((item) => item !== 'Agency Brain Core')
                            .map((item) => <li key={item}>{item}</li>)}
                        </ul>
                      </>
                    )}
                  </div>
                  <p className="fn-price-row__price">
                    {offer.price ? (
                      <>
                        <span className="fn-price-row__amount">{offer.price}</span>
                        <span className="fn-price-row__cadence">{offer.cadence}</span>
                      </>
                    ) : (
                      <span className="fn-price-row__amount fn-price-row__amount--text">{offer.cadence}</span>
                    )}
                  </p>
                  {featured ? (
                    <Link className="fn-btn fn-btn--blue fn-price-row__cta" to={offer.page} target="_blank">See the Boardroom</Link>
                  ) : external ? (
                    <a className="fn-btn fn-btn--ghost fn-price-row__cta" href={offer.page} target="_blank" rel="noreferrer">Details</a>
                  ) : (
                    <Link className="fn-btn fn-btn--ghost fn-price-row__cta" to={offer.page} target="_blank">Details</Link>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <FunnelFooter />
    </main>
  );
};

export default FitPrep;
