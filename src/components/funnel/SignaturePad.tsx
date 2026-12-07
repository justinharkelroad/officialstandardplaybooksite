import { useEffect, useRef } from 'react';

interface SignaturePadProps {
  /** The drawn signature as a PNG data URL, or null once cleared. */
  onChange: (signature: string | null) => void;
  label: string;
  height?: number;
}

/**
 * A box to sign in with a finger, pen or mouse (the prep video sign-offs, Justin 2026-12-07).
 * Pointer events cover touch and mouse; touch-action: none stops the page scrolling while signing.
 */
const SignaturePad = ({ onChange, label, height = 180 }: SignaturePadProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const drawn = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  // Size the drawing surface to the box (at most 2x for sharp lines and a small PNG).
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const fit = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      const { width } = canvas.getBoundingClientRect();
      if (!width) return;
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.scale(scale, scale);
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#0A0A0B';
      }
      // Resizing wipes the drawing.
      if (drawn.current) { drawn.current = false; onChangeRef.current(null); }
    };
    fit();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(fit);
    observer?.observe(canvas);
    return () => observer?.disconnect();
  }, [height]);

  const point = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };

  const start = (event: React.PointerEvent<HTMLCanvasElement>) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    drawing.current = true;
    const p = point(event);
    last.current = p;
    const ctx = event.currentTarget.getContext('2d');
    if (ctx) { ctx.beginPath(); ctx.arc(p.x, p.y, 1.2, 0, Math.PI * 2); ctx.fillStyle = '#0A0A0B'; ctx.fill(); }
  };

  const move = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current || !last.current) return;
    event.preventDefault();
    const p = point(event);
    const ctx = event.currentTarget.getContext('2d');
    if (ctx) { ctx.beginPath(); ctx.moveTo(last.current.x, last.current.y); ctx.lineTo(p.x, p.y); ctx.stroke(); }
    last.current = p;
  };

  const end = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    drawing.current = false;
    last.current = null;
    drawn.current = true;
    onChangeRef.current(event.currentTarget.toDataURL('image/png'));
  };

  const clear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.restore(); }
    drawn.current = false;
    onChangeRef.current(null);
  };

  return (
    <div>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={label}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        style={{ display: 'block', width: '100%', height, background: '#fff', border: '1.5px solid #0A0A0B', touchAction: 'none', cursor: 'crosshair' }}
      />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
        <span style={{ fontSize: 11, fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase', opacity: 0.55 }}>Sign with your finger or mouse</span>
        <button type="button" onClick={clear} style={{ background: 'none', border: 'none', padding: 4, fontSize: 12, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', textDecoration: 'underline', cursor: 'pointer', color: '#0A0A0B' }}>Clear</button>
      </div>
    </div>
  );
};

export default SignaturePad;
