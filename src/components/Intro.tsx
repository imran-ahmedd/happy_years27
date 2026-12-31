import { useEffect, useRef } from 'react';
import { content } from '../data/siteContent';

// ওপেনিং: হৃদয় → Happy New Year → 2027 → চাঁদ ও ওর নাম (ধুলো থেকে সোনার স্বাক্ষর)
export default function Intro({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const lastTap = useRef(0); // এক ছোঁয়ায় যেন ওপেনিং কেটে না যায়
  useEffect(() => {
    const canvas = ref.current, ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || matchMedia('(prefers-reduced-motion: reduce)').matches) { onDone(); return; }
    const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, 2), size = Math.min(w, h * 0.7);
    canvas.width = w * d; canvas.height = h * d; ctx.scale(d, d);
    document.fonts.load('80px "Great Vibes"'); document.fonts.load('600 80px "Cormorant Garamond"');
    const off = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d', { willReadFrequently: true })!;
    const text = (c: CanvasRenderingContext2D, s: string, y: number, max: number, family: string) => {
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `600 ${max}px ${family}`;
      const f = max * Math.min(1, (w * 0.86) / c.measureText(s).width);
      c.font = `600 ${f}px ${family}`; c.fillText(s, w / 2, y);
      c.lineWidth = f / 70; c.strokeStyle = c.fillStyle; c.strokeText(s, w / 2, y);
    };
    const paint = (c: CanvasRenderingContext2D, scene: number) => {
      if (scene === 0) {
        const u = size / 40;
        c.beginPath();
        for (let a = 0; a < 6.3; a += 0.05) c.lineTo(w / 2 + 16 * Math.sin(a) ** 3 * u, h / 2 - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * u);
        c.fill();
      } else if (scene === 1) {
        const rows = w < 700 ? ['Happy', 'New Year'] : ['Happy New Year'];
        const f = size * (rows.length > 1 ? 0.24 : 0.2);
        rows.forEach((s, i) => text(c, s, h / 2 + (i - (rows.length - 1) / 2) * f * 1.05, f, '"Cormorant Garamond", serif'));
      } else if (scene === 2) text(c, '2027', h / 2, size * 0.42, '"Cormorant Garamond", serif');
      else {
        const r = size * 0.13, x = w / 2, y = h * 0.23;
        c.beginPath(); c.arc(x, y, r, 1.1, 5.18); c.arc(x + r * 0.65, y, r * 0.912, 4.5, 1.79, true); c.fill();
        const parts = w < 700 ? content.herName.split(' ') : [content.herName];
        const f = size * (parts.length > 1 ? 0.36 : 0.3);
        parts.forEach((s, i) => text(c, s, h * 0.5 + (i - (parts.length - 1) / 2) * f * 0.85, f, '"Great Vibes", cursive'));
      }
    };
    const sample = (scene: number) => {
      off.clearRect(0, 0, w, h); off.fillStyle = '#fff'; paint(off, scene);
      const data = off.getImageData(0, 0, w, h).data, pts: number[][] = [];
      for (let y = 0; y < h; y += 3) for (let x = 0; x < w; x += 3) if (data[(y * w + x) * 4 + 3] > 128) pts.push([x, y]);
      return pts;
    };
    const colors = ['#D6B779', '#ffe9b8', '#f2a7bd', '#D6B779'];
    const dots = Array.from({ length: 2200 }, (_, n) => ({ x: Math.random() * w, y: Math.random() * h, k: 0.04 + Math.random() * 0.06, s: 1 + Math.random() * 1.4, c: colors[n % 4] }));
    let scene = -1, pts: number[][] = [], start = 0, raf = 0;
    const frame = (now: number) => {
      start ||= now;
      const t = now - start, i = t < 2400 ? 0 : t < 4800 ? 1 : t < 7200 ? 2 : t < 13000 ? 3 : 4;
      if (i !== scene) { scene = i; if (i < 4) pts = sample(i); }
      if (t > 13700) return onDone();
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(8,10,18,.35)'; ctx.fillRect(0, 0, w, h);
      const solid = i === 3 ? Math.min(1, Math.max(0, (t - 8600) / 1300)) : 0;
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - solid * 0.7;
      const beat = i === 0 ? 1 + Math.max(0, Math.sin(now / 130)) * 0.035 : 1;
      dots.forEach((p, n) => {
        const q = pts[Math.floor((n * pts.length) / dots.length)];
        if (!q) return;
        const tx = i === 4 ? p.x + (p.x - w / 2) * 1.5 : w / 2 + (q[0] - w / 2) * beat;
        const ty = i === 4 ? p.y + (p.y - h / 2) * 1.5 : h / 2 + (q[1] - h / 2) * beat;
        p.x += (tx - p.x) * p.k; p.y += (ty - p.y) * p.k;
        ctx.fillStyle = p.c; ctx.fillRect(p.x + Math.sin(now / 300 + n), p.y + Math.cos(now / 300 + n), p.s, p.s);
      });
      if (solid) {
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = solid;
        const at = ((now / 2600) % 1.6) - 0.3, g = ctx.createLinearGradient(w * 0.1, 0, w * 0.9, h * 0.15);
        for (const [o, c] of [[at - 0.2, '#caa25c'], [at, '#fff8e2'], [at + 0.2, '#caa25c']] as const) g.addColorStop(Math.min(1, Math.max(0, o)), c);
        ctx.fillStyle = g; ctx.shadowColor = '#D6B779'; ctx.shadowBlur = 22; paint(ctx, 3);
        ctx.shadowBlur = 8; ctx.fillStyle = '#F4E9E5'; text(ctx, content.nameLine, h * 0.72, size * 0.075, '"Hind Siliguri", sans-serif');
        ctx.fillStyle = '#fff8e2';
        for (let k = 0; k < 14; k++) {
          const r = 8 * Math.max(0, Math.sin(now / 350 + k * 2.4)), x = (w * ((k * 37 + 9) % 97)) / 97, y = h * (0.12 + ((k * 53) % 70) / 100);
          ctx.fillRect(x - r, y - 0.6, r * 2, 1.2); ctx.fillRect(x - 0.6, y - r, 1.2, r * 2);
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <button className="intro" onClick={() => { const n = Date.now(); if (n - lastTap.current < 500) onDone(); lastTap.current = n; }} aria-label={`${content.herName}: ওপেনিং এড়িয়ে যাও`}><canvas ref={ref} /></button>;
}
