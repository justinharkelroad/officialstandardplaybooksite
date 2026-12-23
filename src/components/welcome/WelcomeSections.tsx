import { useState, type ReactNode } from 'react';
import { motion, MotionConfig } from 'framer-motion';
import BoldNav from '@/components/BoldNav';
import VideoPlayer from '@/components/VideoPlayer';
import { BoldFooter } from '@/pages/BoldMockup';

/* Shared sections for the client welcome pages (/welcomeboardroom, /welcometocoaching). */

const display = '"Anton", "Archivo Black", "Oswald", Impact, sans-serif';
const editorial = '"Archivo Black", "Anton", Impact, sans-serif';
const body = 'Inter, -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';
const ink = '#0A0A0B';
const paper = '#F4F2EE';
const blue = '#2997FF';

const focusRing = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2997FF]';

const newTab = { target: '_blank', rel: 'noopener noreferrer' } as const;

export interface WelcomeLink {
  label: string;
  href: string;
}

const Reveal = ({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-80px' }}
    transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    className={className}
  >
    {children}
  </motion.div>
);

const Eyebrow = ({ children }: { children: ReactNode }) => (
  <p style={{
    fontFamily: body, fontSize: 12, fontWeight: 600, letterSpacing: '0.18em',
    textTransform: 'uppercase', margin: '0 0 24px',
  }}>
    {children}
  </p>
);

const SectionTitle = ({ children }: { children: ReactNode }) => (
  <h2 style={{
    fontFamily: display, fontSize: 'clamp(44px, 7vw, 100px)', lineHeight: 0.95,
    letterSpacing: '-0.01em', textTransform: 'uppercase', fontWeight: 400, margin: 0,
  }}>
    {children}
  </h2>
);

/* Inline link for use inside step copy. Inherits the section's text color. */
export const StepLink = ({ href, children }: { href: string; children: ReactNode }) => (
  <a
    href={href}
    {...newTab}
    className={`underline decoration-[#2997FF] decoration-2 underline-offset-4 hover:opacity-70 transition-opacity ${focusRing}`}
    style={{ color: 'inherit', fontWeight: 600, overflowWrap: 'anywhere' }}
  >
    {children}
  </a>
);

const VideoFrame = ({ videoId, title, onInk = false }: { videoId: string; title: string; onInk?: boolean }) => (
  <div style={{
    background: onInk ? paper : ink, padding: 8,
    boxShadow: onInk ? 'none' : '0 36px 70px -18px rgba(0,0,0,0.55)',
  }}>
    <div style={{ aspectRatio: '16 / 9', background: '#000' }}>
      <VideoPlayer videoId={videoId} title={title} className="block w-full h-full" />
    </div>
  </div>
);

export const WelcomeHero = ({ accent, actions, video }: {
  accent: string;
  actions: WelcomeLink[];
  video?: { id: string; title: string };
}) => (
  <section style={{ background: paper, paddingTop: 56 + 40, paddingBottom: 72 }}>
    <div className="px-6 md:px-10 max-w-[1440px] mx-auto">
      <Reveal>
        <Eyebrow>This is your welcome page</Eyebrow>
        <h1 style={{
          fontFamily: display, fontSize: 'clamp(52px, 12vw, 190px)', lineHeight: 0.9,
          letterSpacing: '-0.02em', textTransform: 'uppercase', fontWeight: 400, margin: 0,
        }}>
          Welcome to<br />
          <span style={{ color: blue }}>{accent}</span>
        </h1>
      </Reveal>

      <div className={video ? 'grid lg:grid-cols-12 gap-10 mt-12 items-center' : 'mt-12'}>
        {video && (
          <Reveal delay={0.1} className="lg:col-span-8">
            <VideoFrame videoId={video.id} title={video.title} />
          </Reveal>
        )}
        <Reveal
          delay={0.15}
          className={video ? 'lg:col-span-4 flex flex-col gap-3' : 'flex flex-col sm:flex-row gap-3'}
        >
          {actions.map((action, i) => (
            <a
              key={action.label}
              href={action.href}
              {...newTab}
              className={`flex items-center justify-between gap-6 hover:bg-[#2997FF] hover:border-[#2997FF] hover:text-[#0A0A0B] ${
                i === 0 ? 'bg-[#0A0A0B] text-[#F4F2EE]' : 'bg-transparent text-[#0A0A0B]'
              } ${focusRing}`}
              style={{
                fontFamily: body, fontSize: 14, fontWeight: 700, letterSpacing: '0.12em',
                textTransform: 'uppercase', textDecoration: 'none',
                padding: '19px 28px', border: `1.5px solid ${ink}`, transition: 'all .25s',
              }}
            >
              {action.label}
              <span aria-hidden>→</span>
            </a>
          ))}
        </Reveal>
      </div>
    </div>
  </section>
);

const Marquee = ({ phrase, rotate, onInk }: { phrase: string; rotate: number; onInk: boolean }) => (
  <div style={{
    background: onInk ? ink : paper, color: onInk ? paper : ink, transform: `rotate(${rotate}deg)`,
    padding: '14px 0', whiteSpace: 'nowrap', overflow: 'hidden', width: '120%', marginLeft: '-10%',
    borderTop: `1px solid ${onInk ? paper : ink}33`, borderBottom: `1px solid ${onInk ? paper : ink}33`,
  }}>
    <div className="welcome-marquee" style={{ display: 'inline-flex', alignItems: 'center' }}>
      {Array.from({ length: 20 }).map((_, i) => (
        <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 28, paddingRight: 28 }}>
          <span style={{ fontFamily: editorial, fontSize: 'clamp(22px, 3.4vw, 44px)', letterSpacing: '0.04em' }}>{phrase}</span>
          <span style={{ width: 18, height: 18, borderRadius: 999, background: onInk ? blue : ink, flexShrink: 0 }} />
        </span>
      ))}
    </div>
  </div>
);

export const WelcomeMarquee = ({ top, bottom }: { top: string; bottom: string }) => (
  <div aria-hidden style={{ background: paper, padding: '40px 0', overflow: 'hidden' }}>
    <style>{`
      @keyframes welcome-marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
      .welcome-marquee { animation: welcome-marquee 28s linear infinite; }
      @media (prefers-reduced-motion: reduce) { .welcome-marquee { animation: none; } }
    `}</style>
    <Marquee phrase={top} rotate={-3} onInk />
    <div style={{ marginTop: -24 }}>
      <Marquee phrase={bottom} rotate={2.5} onInk={false} />
    </div>
  </div>
);

const BulletList = ({ items }: { items: ReactNode[] }) => (
  <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 14 }}>
    {items.map((item, i) => (
      <li key={i} style={{ display: 'grid', gridTemplateColumns: '8px 1fr', gap: 16, fontFamily: body, fontSize: 17, lineHeight: 1.55 }}>
        <span aria-hidden style={{ width: 8, height: 8, background: blue, marginTop: 9 }} />
        <span style={{ minWidth: 0 }}>{item}</span>
      </li>
    ))}
  </ul>
);

/* Numbered rows with a title and its points, no cards. */
export const WelcomeIndex = ({ title, items }: { title: ReactNode; items: { title: string; points: string[] }[] }) => (
  <section style={{ background: ink, color: paper }} className="px-6 py-20 md:py-[120px]">
    <div className="max-w-[1280px] mx-auto">
      <Reveal className="mb-12 md:mb-16">
        <SectionTitle>{title}</SectionTitle>
      </Reveal>
      {items.map((item, i) => (
        <Reveal key={item.title}>
          <div
            className="grid grid-cols-[44px_1fr] md:grid-cols-[80px_1fr_1fr] gap-x-4 gap-y-6 py-9 md:py-12"
            style={{ borderTop: `1px solid ${paper}40` }}
          >
            <span style={{ fontFamily: editorial, fontSize: 22, lineHeight: 1.3, color: blue }}>
              {String(i + 1).padStart(2, '0')}
            </span>
            <h3 style={{
              fontFamily: display, fontSize: 'clamp(30px, 4vw, 54px)', lineHeight: 1,
              letterSpacing: '-0.01em', textTransform: 'uppercase', fontWeight: 400, margin: 0,
            }}>
              {item.title}
            </h3>
            <div className="col-start-2 md:col-start-3">
              <BulletList items={item.points} />
            </div>
          </div>
        </Reveal>
      ))}
    </div>
  </section>
);

/* One tool: its video beside the setup points. Sections alternate canvas and side. */
export const WelcomeVideoSection = ({ index, title, video, points }: {
  index: number;
  title: string;
  video: { id: string; title: string };
  points: ReactNode[];
}) => {
  const onInk = index % 2 === 0;
  return (
    <section
      style={{ background: onInk ? ink : paper, color: onInk ? paper : ink }}
      className="px-6 py-20 md:py-[120px]"
    >
      <div className="max-w-[1280px] mx-auto grid lg:grid-cols-12 gap-10 lg:gap-16 items-center">
        <Reveal className={`lg:col-span-7 ${onInk ? '' : 'lg:order-2'}`}>
          <VideoFrame videoId={video.id} title={video.title} onInk={onInk} />
        </Reveal>
        <Reveal delay={0.1} className="lg:col-span-5">
          <p style={{ fontFamily: editorial, fontSize: 22, color: blue, margin: '0 0 14px' }}>
            {String(index + 1).padStart(2, '0')}
          </p>
          <h2 style={{
            fontFamily: display, fontSize: 'clamp(40px, 5vw, 72px)', lineHeight: 0.95,
            letterSpacing: '-0.01em', textTransform: 'uppercase', fontWeight: 400, margin: '0 0 28px',
          }}>
            {title}
          </h2>
          <BulletList items={points} />
        </Reveal>
      </div>
    </section>
  );
};

export const WelcomeLinks = ({ links }: { links: WelcomeLink[] }) => (
  <section style={{ background: paper, borderTop: `1px solid ${ink}` }} className="px-6 py-20 md:py-[120px]">
    <div className="max-w-[1280px] mx-auto">
      <Reveal className="mb-12 md:mb-16">
        <SectionTitle>Other relevant<br /><span style={{ color: blue }}>links.</span></SectionTitle>
      </Reveal>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, borderTop: `1px solid ${ink}` }}>
        {links.map((link, i) => (
          <li key={link.label} style={{ borderBottom: `1px solid ${ink}` }}>
            <a
              href={link.href}
              {...newTab}
              className={`group grid grid-cols-[44px_1fr_auto] md:grid-cols-[80px_1fr_auto] gap-4 items-center py-7 md:py-8 hover:bg-black/[0.03] transition-colors ${focusRing}`}
              style={{ color: ink, textDecoration: 'none' }}
            >
              <span style={{ fontFamily: editorial, fontSize: 22, opacity: 0.6 }}>{String(i + 1).padStart(2, '0')}</span>
              <span style={{ fontFamily: display, fontSize: 'clamp(24px, 3.4vw, 42px)', lineHeight: 1, textTransform: 'uppercase' }}>
                {link.label}
              </span>
              <span
                aria-hidden
                className="inline-flex items-center justify-center w-9 h-9 group-hover:bg-[#0A0A0B] group-hover:text-[#F4F2EE] transition-colors"
                style={{ border: `1.5px solid ${ink}`, fontFamily: body, fontSize: 18 }}
              >
                →
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export const WelcomeFAQ = ({ items }: { items: { question: string; answer: string }[] }) => {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section style={{ background: paper, borderTop: `1px solid ${ink}` }} className="px-6 py-20 md:py-[120px]">
      <div className="max-w-[1280px] mx-auto">
        <Reveal className="mb-12 md:mb-14">
          <SectionTitle>The<br /><span style={{ color: blue }}>questions.</span></SectionTitle>
        </Reveal>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, borderTop: `1px solid ${ink}` }}>
          {items.map((item, i) => {
            const isOpen = open === i;
            return (
              <li key={item.question} style={{ borderBottom: `1px solid ${ink}` }}>
                <h3 style={{ margin: 0 }}>
                  <button
                    type="button"
                    id={`welcome-question-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`welcome-answer-${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className={`w-full grid grid-cols-[44px_1fr_auto] md:grid-cols-[80px_1fr_auto] gap-4 items-center py-7 text-left hover:bg-black/[0.03] transition-colors ${focusRing}`}
                    style={{ color: ink }}
                  >
                    <span style={{ fontFamily: editorial, fontSize: 22, opacity: isOpen ? 1 : 0.6 }}>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span style={{ fontFamily: display, fontSize: 'clamp(22px, 2.6vw, 34px)', lineHeight: 1.08, fontWeight: 400, textTransform: 'uppercase' }}>
                      {item.question}
                    </span>
                    <span
                      aria-hidden
                      className="inline-flex items-center justify-center w-9 h-9"
                      style={{
                        border: `1.5px solid ${ink}`, fontFamily: body, fontSize: 16, fontWeight: 400,
                        transform: isOpen ? 'rotate(45deg)' : 'none',
                        background: isOpen ? ink : 'transparent', color: isOpen ? paper : ink,
                        transition: 'all .35s ease',
                      }}
                    >
                      +
                    </span>
                  </button>
                </h3>
                <div
                  id={`welcome-answer-${i}`}
                  role="region"
                  aria-labelledby={`welcome-question-${i}`}
                  hidden={!isOpen}
                  className="pl-[60px] md:pl-24 pr-4 pb-9"
                >
                  <p style={{ fontFamily: body, fontSize: 17, lineHeight: 1.6, opacity: 0.85, maxWidth: 760, margin: 0 }}>
                    {item.answer}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

/* One-word page closer. The whole block is the link. */
export const WelcomeCloser = ({ word, action }: { word: string; action: WelcomeLink }) => (
  <a
    href={action.href}
    {...newTab}
    className="block group focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-8 focus-visible:outline-[#0A0A0B]"
    style={{ background: blue, color: ink, padding: '100px 24px 80px', textAlign: 'center', textDecoration: 'none' }}
  >
    <Reveal>
      <span style={{
        display: 'block', fontFamily: display, fontSize: 'clamp(84px, 24vw, 360px)', lineHeight: 0.9,
        letterSpacing: '-0.03em', textTransform: 'uppercase',
      }}>
        {word}
      </span>
      <span
        className="block mt-8 group-hover:underline underline-offset-8"
        style={{ fontFamily: body, fontSize: 14, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' }}
      >
        {action.label} <span aria-hidden>→</span>
      </span>
    </Reveal>
  </a>
);

export const WelcomeShell = ({ children }: { children: ReactNode }) => (
  <MotionConfig reducedMotion="user">
    <div style={{ background: paper, color: ink, fontFamily: body, minHeight: '100vh' }}>
      <BoldNav />
      <main>{children}</main>
      <BoldFooter />
    </div>
  </MotionConfig>
);
