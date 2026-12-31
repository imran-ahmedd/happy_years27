import { useEffect, useRef } from 'react';
import { content } from '../data/siteContent';

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// ওপেনিং: সোনালি ধুলো → স্পন্দিত হৃদয় → ওর নাম → 2027
export function Intro({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current, ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || still()) { onDone(); return; }
    const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, 2), size = Math.min(w, h * 0.7);
    canvas.width = w * d; canvas.height = h * d; ctx.scale(d, d);
    const sample = (word: string) => {
      const c = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d', { willReadFrequently: true })!;
      if (word) {
        let f = size * 0.34;
        const font = () => `600 ${f}px "Cormorant Garamond","Hind Siliguri",serif`;
        c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = font();
        f *= Math.min(1, (w * 0.9) / c.measureText(word).width); c.font = font(); c.fillText(word, w / 2, h / 2);
      } else {
        const u = size / 40;
        for (let a = 0; a < 6.3; a += 0.05) c.lineTo(w / 2 + 16 * Math.sin(a) ** 3 * u, h / 2 - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * u);
        c.fill();
      }
      const data = c.getImageData(0, 0, w, h).data, pts: number[][] = [];
      for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) if (data[(y * w + x) * 4 + 3] > 128) pts.push([x, y]);
      return pts;
    };
    const words = ['', content.herName, '2027'].filter((word, i) => i === 0 || word);
    const dots = Array.from({ length: 1300 }, () => ({ x: Math.random() * w, y: Math.random() * h, k: 0.03 + Math.random() * 0.05 }));
    let step = -1, pts: number[][] = [], start = 0, raf = 0;
    const frame = (now: number) => {
      start ||= now;
      const i = Math.floor((now - start) / 2400);
      if (i !== step && i < words.length) { step = i; pts = sample(words[i]); }
      if (now - start > words.length * 2400 + 700) return onDone();
      const burst = i >= words.length, beat = step === 0 ? 1 + Math.max(0, Math.sin(now / 130)) * 0.035 : 1;
      ctx.fillStyle = 'rgba(8,10,18,.3)'; ctx.fillRect(0, 0, w, h);
      dots.forEach((p, n) => {
        const t = pts[Math.floor((n * pts.length) / dots.length)];
        if (!t) return;
        const tx = burst ? p.x + (p.x - w / 2) * 1.5 : w / 2 + (t[0] - w / 2) * beat;
        const ty = burst ? p.y + (p.y - h / 2) * 1.5 : h / 2 + (t[1] - h / 2) * beat;
        p.x += (tx - p.x) * p.k; p.y += (ty - p.y) * p.k;
        ctx.fillStyle = n % 5 ? '#D6B779' : '#f2a7bd';
        ctx.fillRect(p.x + Math.sin(now / 300 + n), p.y + Math.cos(now / 300 + n), 2, 2);
      });
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <button className="intro" onClick={onDone} aria-label="ওপেনিং এড়িয়ে যাও"><canvas ref={ref} /></button>;
}

export const Petals = () => (
  <div className="petals" aria-hidden>
    {Array.from({ length: 14 }, (_, i) => <i key={i} style={{ left: `${(i * 43) % 100}%`, animationDelay: `${-(i * 1.7) % 14}s`, animationDuration: `${10 + (i % 5) * 2}s` }} />)}
  </div>
);

export function useTapHearts() {
  useEffect(() => {
    const tap = (e: MouseEvent) => {
      if (!e.detail || still()) return;
      for (let i = 0; i < 5; i++) {
        const el = document.createElement('span');
        el.className = 'tap-heart'; el.textContent = '♥';
        el.style.left = `${e.clientX}px`; el.style.top = `${e.clientY}px`;
        el.style.setProperty('--dx', `${Math.random() * 90 - 45}px`);
        el.style.animationDelay = `${i * 60}ms`;
        el.onanimationend = () => el.remove();
        document.body.appendChild(el);
      }
    };
    addEventListener('click', tap, true);
    return () => removeEventListener('click', tap, true);
  }, []);
}
