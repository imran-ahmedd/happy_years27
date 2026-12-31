import { useEffect } from 'react';

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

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
