import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '@/components/SEOHead';
import VslPlayer, { type VslEvent, type VslVideo } from '@/components/vsl/VslPlayer';
import SignaturePad from '@/components/funnel/SignaturePad';
import { FunnelFooter, FunnelHeader } from '@/components/funnel/FunnelChrome';
import { VSL_VIDEOS } from '@/config/vsl';
import { captureMirrorAttribution } from '@/lib/mirrorAttribution';
import { trackVslEvent } from '@/lib/funnel/track';
import { readPrepToken, reportPrepWatch, submitPrepSignoff, type SignoffVideo } from '@/lib/funnel/prepWatch';
import './Funnel.css';

const PAGES: Record<SignoffVideo, { video: VslVideo; path: string; title: string; heading: string; lede: string }> = {
  coaching: {
    video: VSL_VIDEOS['prep-coaching'], path: '/prep/coaching', title: 'The Coaching Video',
    heading: 'The coaching video.', lede: 'Your team, and how coaching works. Watch it all the way through, then sign off below.',
  },
  agency_brain: {
    video: VSL_VIDEOS['prep-agency-brain'], path: '/prep/agency-brain', title: 'The Agency Brain Video',
    heading: 'The Agency Brain video.', lede: 'The technology and software to run your agency more efficiently. Watch it all the way through, then sign off below.',
  },
};

const ink = '#0A0A0B';
const label: React.CSSProperties = { fontSize: 11, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', display: 'block', marginBottom: 8 };
const input: React.CSSProperties = {
  fontSize: 16, lineHeight: 1.4, color: ink, background: 'transparent', border: `1.5px solid ${ink}`, borderRadius: 0,
  padding: '14px 16px', width: '100%', boxSizing: 'border-box', WebkitAppearance: 'none',
};

/**
 * /prep/coaching and /prep/agency-brain: one video each, nothing else, then a sign-off that they
 * watched it (Justin, 2026-12-07: "a checkbox that it's completed" and a signature drawn with a
 * finger or mouse). Linked from the fit-call reminders with the booking's ?p=<token>; the sign-off
 * goes to Agency Brain's Today page with or without it.
 */
const PrepVideo = ({ which }: { which: SignoffVideo }) => {
  const page = PAGES[which];
  const [token] = useState(readPrepToken);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [watched, setWatched] = useState(false);
  const [signature, setSignature] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [signedAs, setSignedAs] = useState<string | null>(null);

  useEffect(() => { captureMirrorAttribution(); }, []);

  const onVideoEvent = (event: VslEvent) => {
    trackVslEvent(event);
    reportPrepWatch(token, event);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (sending) return;
    setSending(true);
    setError(null);
    const problem = await submitPrepSignoff(token, { video: which, watched, name, email, signature });
    setSending(false);
    if (problem) setError(problem);
    else setSignedAs(name.trim());
  };

  const formLink = token ? `/prep?p=${token}#form` : '/prep#form';

  return (
    <main className="funnel-page">
      <SEOHead config={{
        title: `${page.title} | The Standard Playbook`,
        description: 'Watch the video before your call, then sign off that you watched it.',
        canonical: `https://standardplaybook.com${page.path}`,
        noindex: true,
      }} />
      <FunnelHeader />

      <section className="fn-hero">
        <div className="fn-shell">
          <p className="fn-kicker">Before your call</p>
          <h1 className="fn-display fn-h1">{page.heading}</h1>
          <p className="fn-lede">{page.lede}</p>
          <div className="fn-player">
            <VslPlayer video={page.video} onEvent={onVideoEvent} autoplay={false} />
          </div>
        </div>
      </section>

      <section className="fn-section" id="sign-off">
        <div className="fn-shell fn-shell--narrow">
          <div className="fn-section-head">
            <p className="fn-kicker">After the video</p>
            <h2 className="fn-display fn-h2">Sign off that you watched it.</h2>
            <p className="fn-small" style={{ margin: '8px 0 0' }}>
              If you haven&rsquo;t watched the video, the first 10 minutes of the call will be spent watching it.
            </p>
          </div>
          <div style={{ border: `1.5px solid ${ink}`, maxWidth: 560, background: '#F4F2EE', color: ink, padding: '32px 28px 28px' }}>
            {signedAs ? (
              <div role="status">
                <p className="fn-kicker">Signed</p>
                <h3 className="fn-display fn-h3" style={{ margin: 0 }}>Thanks, {signedAs}.</h3>
                <p style={{ margin: '12px 0 20px' }}>Justin will see that you watched it before your call.</p>
                <Link className="fn-btn fn-btn--blue" to={formLink}>Next: your prep form</Link>
              </div>
            ) : (
              <form onSubmit={submit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div>
                  <label style={label} htmlFor="signoff-name">Your name</label>
                  <input id="signoff-name" style={input} type="text" autoComplete="name" maxLength={200} value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div>
                  <label style={label} htmlFor="signoff-email">The email you booked with</label>
                  <input id="signoff-email" style={input} type="email" autoComplete="email" maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div>
                  <span style={label}>Your signature</span>
                  <SignaturePad label="Signature box" onChange={setSignature} />
                </div>
                <label style={{ display: 'flex', gap: 12, alignItems: 'flex-start', fontSize: 15, cursor: 'pointer' }}>
                  <input type="checkbox" checked={watched} onChange={(e) => setWatched(e.target.checked)} style={{ width: 20, height: 20, marginTop: 1, accentColor: ink }} />
                  <span>I watched the whole video.</span>
                </label>
                {error && <p role="alert" style={{ margin: 0, color: '#B42318', fontSize: 14 }}>{error}</p>}
                <button type="submit" className="fn-btn fn-btn--blue fn-btn--block" disabled={sending}>{sending ? 'Sending…' : 'Sign off'}</button>
              </form>
            )}
          </div>
          <p className="fn-small" style={{ margin: '20px 0 0' }}>
            Haven&rsquo;t filled out your prep form yet? <Link to={formLink} style={{ textDecoration: 'underline', fontWeight: 600 }}>It&rsquo;s here</Link>. It&rsquo;s required before your call.
          </p>
        </div>
      </section>

      <FunnelFooter />
    </main>
  );
};

export default PrepVideo;
