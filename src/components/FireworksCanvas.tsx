import { useEffect, useRef } from 'react';
type Spark = { x: number; y: number; vx: number; vy: number; life: number; color: string };
type Rocket = { x: number; y: number; top: number; heart: boolean; color: string };
const colors = ['#D6B779', '#F4E9E5', '#B98291', '#ffd98a', '#f2a7bd'];

export default function FireworksCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current, ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    let w = 0, h = 0, raf = 0, next = 0, count = 0, visible = false;
    let rockets: Rocket[] = [], sparks: Spark[] = [];
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dot = (x: number, y: number, a: number, color: string) => {
      ctx.fillStyle = color;
      for (const [r, o] of [[1.7, 1], [5, 0.12]]) { ctx.globalAlpha = a * o; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
    };
    const burst = (x: number, y: number, heart: boolean, color: string) => {
      const ring = Math.random() < 0.35;
      for (let i = 0; i < 70; i++) {
        const t = (i / 70) * Math.PI * 2, s = ring ? 3.4 : Math.random() * 3.8;
        const vx = heart ? 16 * Math.sin(t) ** 3 * 0.22 : Math.cos(t) * s;
        const vy = heart ? -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.22 : Math.sin(t) * s;
        sparks.push({ x, y, vx, vy, life: 1, color });
      }
      sparks = sparks.slice(-700);
    };
    const frame = (time: number) => {
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(0, 0, w, h); ctx.globalCompositeOperation = 'lighter';
      if (time > next) {
        count++; next = time + 800;
        rockets.push({ x: w * (0.15 + Math.random() * 0.7), y: h, top: h * (0.12 + Math.random() * 0.35), heart: count % 3 === 0, color: colors[count % colors.length] });
      }
      rockets = rockets.filter((r) => { r.y -= 7; dot(r.x, r.y, 1, r.color); if (r.y > r.top) return true; burst(r.x, r.y, r.heart, r.color); return false; });
      sparks = sparks.filter((p) => { p.vx *= 0.975; p.vy = p.vy * 0.975 + 0.03; p.x += p.vx; p.y += p.vy; p.life -= 0.012; if (p.life <= 0) return false; dot(p.x, p.y, p.life, p.color); return true; });
      raf = requestAnimationFrame(frame);
    };
    const run = () => { cancelAnimationFrame(raf); if (visible && !document.hidden && !reduced) raf = requestAnimationFrame(frame); };
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight; canvas.width = w * d; canvas.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      if (reduced) { sparks = []; burst(w / 2, h * 0.25, true, '#D6B779'); sparks.forEach((p) => dot(p.x + p.vx * 30, p.y + p.vy * 30, 0.8, p.color)); }
    };
    const tap = (e: PointerEvent) => { const b = canvas.getBoundingClientRect(); if (!reduced) burst(e.clientX - b.left, e.clientY - b.top, true, '#f2a7bd'); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); });
    size(); io.observe(canvas);
    addEventListener('resize', size); document.addEventListener('visibilitychange', run); canvas.addEventListener('pointerdown', tap);
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener('resize', size); document.removeEventListener('visibilitychange', run); canvas.removeEventListener('pointerdown', tap); };
  }, []);
  return <canvas ref={ref} className="fireworks" aria-hidden />;
}
