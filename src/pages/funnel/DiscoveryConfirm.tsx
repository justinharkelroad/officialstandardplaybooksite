import { useEffect, useState } from 'react';
import SEOHead from '@/components/SEOHead';
import { FunnelFooter, FunnelHeader } from '@/components/funnel/FunnelChrome';
import { captureMirrorAttribution } from '@/lib/mirrorAttribution';
import { readPrepToken } from '@/lib/funnel/prepWatch';
import { submitDiscoveryConfirm } from '@/lib/funnel/discoveryConfirm';
import './Funnel.css';

const ink = '#0A0A0B';
const label: React.CSSProperties = { fontSize: 11, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', display: 'block', marginBottom: 8 };
const input: React.CSSProperties = {
  fontSize: 16, lineHeight: 1.4, color: ink, background: 'transparent', border: `1.5px solid ${ink}`, borderRadius: 0,
  padding: '14px 16px', width: '100%', boxSizing: 'border-box', WebkitAppearance: 'none', fontFamily: 'inherit',
};

/**
 * /prep/discovery: confirm an Agency Brain discovery call with Justin, and answer four quick
 * questions so he comes in ready (Justin and Mary, 2026-12-08). Linked from the discovery call
 * reminders with the booking's ?p=<token>; the confirm reaches Agency Brain's Today page with or
 * without it. A call nobody confirms 2 hours before it starts is canceled.
 */
const DiscoveryConfirm = () => {
  const [token] = useState(readPrepToken);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [agency, setAgency] = useState('');
  const [team, setTeam] = useState('');
  const [goal, setGoal] = useState('');
  const [notes, setNotes] = useState('');
  const [attending, setAttending] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedAs, setConfirmedAs] = useState<string | null>(null);

  useEffect(() => { captureMirrorAttribution(); }, []);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (sending) return;
    setSending(true);
    setError(null);
    const problem = await submitDiscoveryConfirm(token, { attending, name, email, agency_name: agency, team_size: team, goal, notes });
    setSending(false);
    if (problem) setError(problem);
    else setConfirmedAs(name.trim());
  };

  return (
    <main className="funnel-page">
      <SEOHead config={{
        title: 'Confirm Your Agency Brain Call | The Standard Playbook',
        description: 'Confirm your Agency Brain discovery call with Justin.',
        canonical: 'https://standardplaybook.com/prep/discovery',
        noindex: true,
      }} />
      <FunnelHeader />

      <section className="fn-hero">
        <div className="fn-shell fn-shell--narrow">
          <p className="fn-kicker">Your Agency Brain call</p>
          <h1 className="fn-display fn-h1">Confirm you&rsquo;ll be there.</h1>
          <p className="fn-lede">
            Four quick questions, about 2 minutes. Your answers let Justin come in ready to show you what Agency Brain can do for your agency.
          </p>
          <p className="fn-small" style={{ margin: '12px 0 0' }}>
            Your call must be confirmed at least 2 hours before it starts. If it isn&rsquo;t, it will be canceled and the time given to someone else.
          </p>
        </div>
      </section>

      <section className="fn-section" id="confirm">
        <div className="fn-shell fn-shell--narrow">
          <div style={{ border: `1.5px solid ${ink}`, maxWidth: 560, background: '#F4F2EE', color: ink, padding: '32px 28px 28px' }}>
            {confirmedAs ? (
              <div role="status">
                <p className="fn-kicker">Confirmed</p>
                <h3 className="fn-display fn-h3" style={{ margin: 0 }}>Thanks, {confirmedAs}.</h3>
                <p style={{ margin: '12px 0 0' }}>You&rsquo;re all set. Justin will see your answers before the call. See you then.</p>
              </div>
            ) : (
              <form onSubmit={submit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div>
                  <label style={label} htmlFor="confirm-name">Your name</label>
                  <input id="confirm-name" style={input} type="text" autoComplete="name" maxLength={200} value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div>
                  <label style={label} htmlFor="confirm-email">The email you booked with</label>
                  <input id="confirm-email" style={input} type="email" autoComplete="email" maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div>
                  <label style={label} htmlFor="confirm-agency">Your agency&rsquo;s name</label>
                  <input id="confirm-agency" style={input} type="text" autoComplete="organization" maxLength={200} value={agency} onChange={(e) => setAgency(e.target.value)} />
                </div>
                <div>
                  <label style={label} htmlFor="confirm-team">How many people are on your team?</label>
                  <input id="confirm-team" style={input} type="text" maxLength={100} value={team} onChange={(e) => setTeam(e.target.value)} />
                </div>
                <div>
                  <label style={label} htmlFor="confirm-goal">What do you most want Agency Brain to help with?</label>
                  <textarea id="confirm-goal" style={{ ...input, minHeight: 110, resize: 'vertical' }} maxLength={2000} value={goal} onChange={(e) => setGoal(e.target.value)} />
                </div>
                <div>
                  <label style={label} htmlFor="confirm-notes">Anything Justin should know before the call? (optional)</label>
                  <textarea id="confirm-notes" style={{ ...input, minHeight: 80, resize: 'vertical' }} maxLength={2000} value={notes} onChange={(e) => setNotes(e.target.value)} />
                </div>
                <label style={{ display: 'flex', gap: 12, alignItems: 'flex-start', fontSize: 15, cursor: 'pointer' }}>
                  <input type="checkbox" checked={attending} onChange={(e) => setAttending(e.target.checked)} style={{ width: 20, height: 20, marginTop: 1, accentColor: ink }} />
                  <span>Yes, I&rsquo;ll be on the call.</span>
                </label>
                {error && <p role="alert" style={{ margin: 0, color: '#B42318', fontSize: 14 }}>{error}</p>}
                <button type="submit" className="fn-btn fn-btn--blue fn-btn--block" disabled={sending}>{sending ? 'Sending…' : 'Confirm my call'}</button>
              </form>
            )}
          </div>
          <p className="fn-small" style={{ margin: '20px 0 0' }}>
            Can&rsquo;t make it? Use the &ldquo;Change Appointment&rdquo; link in your Acuity booking email to reschedule.
          </p>
        </div>
      </section>

      <FunnelFooter />
    </main>
  );
};

export default DiscoveryConfirm;
