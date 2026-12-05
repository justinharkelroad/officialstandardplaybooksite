import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
import SEOHead from '@/components/SEOHead';
import BoldNav from '@/components/BoldNav';
import './funnel/Funnel.css';
import './ScrollStory.css';

/**
 * Scroll-scrubbed "mess becomes the playbook" story. Preview route only.
 *
 * The section is pinned for SCROLL_SCREENS viewport heights. Scroll progress
 * picks a frame from a pre-rendered image sequence and draws it on a canvas
 * (reliable on iOS Safari, where scrubbing an mp4 stutters). The frames sit
 * on the page's own paper color, so the canvas reads as part of the page.
 *
 * To swap in final art: replace the files in public/scroll/playbook/{d,m}
 * and update FRAMES below if the count, size, or extension changes.
 */
const FRAMES = {
  base: '/scroll/playbook',
  count: 151,
  ext: 'webp',
  width: 1600,
  height: 900,
  /** Share of the frame width the subject can occupy; portrait screens zoom to this. */
  subjectZone: 0.52,
  /** Share of the frame height the subject (with its shadow) can occupy. */
  subjectHeight: 0.84,
};

/** Portrait screens: the art lives in this vertical band (fractions of the stage), below the copy. */
const PORTRAIT_BAND = { center: 0.7, height: 0.5 };
/** Landscape screens: art offset to the right, as a fraction of the stage width. */
const LANDSCAPE_SHIFT = 0.07;

const SCROLL_SCREENS = 6;
const PAPER = '#f4f2ee';

/** Placeholder stage names and copy. One keyframe per stage, evenly spaced through the sequence. */
const STAGES = [
  { name: 'Mess', headline: ['Every agency', 'starts here.'], body: 'Call notes, sticky notes, good intentions. Nothing your team can run twice.' },
  { name: 'Mirror', headline: ['See what is', 'really happening.'], body: 'We pull the mess apart and look at every piece honestly.' },
  { name: 'Standard', headline: ['Set the', 'standard.'], body: 'One way to do it. Written down. The same for everyone.' },
  { name: 'Playbook', headline: ['Write it', 'down once.'], body: 'The standard becomes a playbook your team can open on day one.' },
  { name: 'Reps', headline: ['Run it', 'every day.'], body: 'Coaching, scorecards, and reps until the playbook is how you work.' },
  { name: 'Raised', headline: ['Raise your', 'standard.'], body: 'An agency that runs on a standard, not on you.' },
] as const;

const SEGMENTS = STAGES.length - 1;
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const pad = (n: number) => String(n).padStart(2, '0');
const framePath = (set: 'd' | 'm', index: number) =>
  `${FRAMES.base}/${set}/${String(index + 1).padStart(4, '0')}.${FRAMES.ext}`;
const keyframeIndex = (stage: number) => Math.round((stage / SEGMENTS) * (FRAMES.count - 1));

/**
 * Scroll progress (0..1) to frame index. Each stage-to-stage segment is
 * smoothstepped, so the animation settles on every keyframe before moving on.
 */
const progressToFrame = (progress: number) => {
  const x = clamp01(progress) * SEGMENTS;
  const seg = Math.min(Math.floor(x), SEGMENTS - 1);
  const f = x - seg;
  const eased = f * f * (3 - 2 * f);
  return Math.round(((seg + eased) / SEGMENTS) * (FRAMES.count - 1));
};

const pickSet = (): 'd' | 'm' =>
  typeof window !== 'undefined' && window.innerWidth < 768 ? 'm' : 'd';

/** Loads the sequence (first frame, then keyframes, then the rest) and draws frames on demand. */
function useFrameCanvas(enabled: boolean) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const images = useRef<(HTMLImageElement | null)[]>([]);
  const wanted = useRef(0);
  const raf = useRef(0);

  const paint = useCallback(() => {
    raf.current = 0;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    // Nearest loaded frame to the one we want, so early scrolling never shows a blank.
    let img: HTMLImageElement | null = null;
    for (let d = 0; d < FRAMES.count && !img; d += 1) {
      img = images.current[wanted.current - d] ?? images.current[wanted.current + d] ?? null;
    }

    const { width: cw, height: ch } = canvas;
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, cw, ch);
    if (!img) return;

    const portrait = cw < ch;
    const cover = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
    // Portrait: fit the subject zone into the band below the copy; the paper fill covers the rest.
    const scale = portrait
      ? Math.min(
          cw / (img.naturalWidth * FRAMES.subjectZone),
          (ch * PORTRAIT_BAND.height) / (img.naturalHeight * FRAMES.subjectHeight),
        )
      : cover;
    const w = img.naturalWidth * scale;
    const h = img.naturalHeight * scale;
    const centerY = portrait ? ch * PORTRAIT_BAND.center : ch / 2;
    ctx.imageSmoothingQuality = 'high';
    // Landscape: nudge the art right so it clears the headline. The frame edges are exact paper color,
    // so the strip this exposes on the left is invisible.
    const shiftX = portrait ? 0 : cw * LANDSCAPE_SHIFT;
    ctx.drawImage(img, (cw - w) / 2 + shiftX, centerY - h / 2, w, h);

    if (portrait) {
      // The frame's top and bottom edges land inside the stage here; fade them into the paper.
      const fade = Math.min(h * 0.12, 80);
      [[centerY - h / 2, 1], [centerY + h / 2, -1]].forEach(([edge, dir]) => {
        const g = ctx.createLinearGradient(0, edge, 0, edge + dir * fade);
        g.addColorStop(0, PAPER);
        g.addColorStop(1, 'rgba(244, 242, 238, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, Math.min(edge, edge + dir * fade), cw, fade);
      });
    }
  }, []);

  const draw = useCallback((frame: number) => {
    wanted.current = frame;
    if (!raf.current) raf.current = requestAnimationFrame(paint);
  }, [paint]);

  useEffect(() => {
    if (!enabled) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    let cancelled = false;
    const set = pickSet();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      paint();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const load = (index: number) =>
      new Promise<void>((resolve) => {
        if (cancelled || images.current[index]) { resolve(); return; }
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          if (!cancelled) {
            images.current[index] = img;
            if (Math.abs(index - wanted.current) < 3) draw(wanted.current);
          }
          resolve();
        };
        img.onerror = () => resolve();
        img.src = framePath(set, index);
      });

    const order = [
      ...STAGES.map((_, stage) => keyframeIndex(stage)),
      ...Array.from({ length: FRAMES.count }, (_, i) => i),
    ];
    (async () => {
      await load(order[0]);
      const queue = order.slice(1);
      const worker = async () => {
        while (queue.length && !cancelled) await load(queue.shift() as number);
      };
      await Promise.all(Array.from({ length: 6 }, worker));
    })();

    return () => {
      cancelled = true;
      observer.disconnect();
      if (raf.current) cancelAnimationFrame(raf.current);
      raf.current = 0;
      images.current = [];
    };
  }, [enabled, draw, paint]);

  return { canvasRef, draw };
}

const StageText = ({ stage }: { stage: number }) => (
  <>
    <h2 className="fn-display ss-headline">
      {STAGES[stage].headline[0]}
      <br />
      <span className="fn-accent">{STAGES[stage].headline[1]}</span>
    </h2>
    <p className="ss-body">{STAGES[stage].body}</p>
  </>
);

/** Reduced motion: no pinning, no scrubbing. The six keyframes as a plain sequence. */
const StaticStory = () => (
  <ol className="ss-static">
    {STAGES.map((s, stage) => (
      <li key={s.name} className="ss-static-item">
        <img
          src={framePath(pickSet(), keyframeIndex(stage))}
          width={FRAMES.width}
          height={FRAMES.height}
          loading={stage === 0 ? 'eager' : 'lazy'}
          alt=""
        />
        <div className="fn-shell">
          <p className="fn-kicker">{pad(stage + 1)} {s.name}</p>
          <StageText stage={stage} />
        </div>
      </li>
    ))}
  </ol>
);

const PinnedStory = () => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState(0);
  const { canvasRef, draw } = useFrameCanvas(true);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start start', 'end end'] });

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    draw(progressToFrame(p));
    setStage(Math.round(clamp01(p) * SEGMENTS));
  });

  useEffect(() => { draw(progressToFrame(scrollYProgress.get())); }, [draw, scrollYProgress]);

  const goTo = (target: number) => {
    const track = trackRef.current;
    if (!track) return;
    const top = track.getBoundingClientRect().top + window.scrollY;
    const travel = track.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (target / SEGMENTS) * travel, behavior: 'smooth' });
  };

  return (
    <div ref={trackRef} className="ss-track" style={{ height: `${SCROLL_SCREENS * 100}vh` }}>
      <div className="ss-stage">
        <canvas ref={canvasRef} className="ss-canvas" aria-hidden="true" />

        <div className="ss-overlay" aria-hidden="true">
          <p className="fn-kicker ss-kicker">How an agency gets its standard</p>

          <div className="ss-copy">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={stage}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                <StageText stage={stage} />
                {stage === SEGMENTS && (
                  <Link className="ss-cta" to="/start" tabIndex={-1}>See how it works</Link>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <p className="fn-display ss-number">{pad(stage + 1)}</p>

          <ol className="ss-index">
            {STAGES.map((s, i) => (
              <li key={s.name}>
                <button
                  type="button"
                  className={i === stage ? 'is-active' : undefined}
                  onClick={() => goTo(i)}
                  tabIndex={-1}
                >
                  <span>{pad(i + 1)}</span> {s.name}
                </button>
              </li>
            ))}
          </ol>

          <p className={`ss-hint${stage === 0 ? '' : ' is-hidden'}`}>Scroll</p>
        </div>
      </div>

      {/* The same story as plain text, for screen readers and crawlers. */}
      <ol className="ss-sr">
        {STAGES.map((s) => (
          <li key={s.name}>{s.name}: {s.headline.join(' ')} {s.body}</li>
        ))}
      </ol>
    </div>
  );
};

const ScrollStory = () => {
  const reduced = useReducedMotion();

  return (
    <main className="funnel-page ss-page">
      <SEOHead config={{ title: 'Scroll story preview | The Standard Playbook', noindex: true }} />
      <BoldNav />
      {reduced ? <StaticStory /> : <PinnedStory />}

      <section className="fn-section">
        <div className="fn-shell">
          <p className="fn-kicker">Next</p>
          <h2 className="fn-display fn-h2">Your agency doesn't have a sales problem. <span className="fn-accent">It has a standard problem.</span></h2>
          <p className="fn-lede"><Link className="fn-link" to="/start">Watch the video</Link></p>
        </div>
      </section>
    </main>
  );
};

export default ScrollStory;
