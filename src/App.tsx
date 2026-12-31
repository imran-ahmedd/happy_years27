import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { MotionConfig, motion, useScroll } from 'motion/react';
import { ChevronLeft, ChevronRight, Gift, Heart, Lock, Music, Pause, Smile, Sparkles, Sun, X } from 'lucide-react';
import { content } from './data/siteContent';
import Envelope from './components/Envelope';
import Fireworks from './components/FireworksCanvas';
import Photo from './components/Photo';
import { Petals, useTapHearts } from './components/Effects';
import Intro from './components/Intro';

const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
const up = { hide: { opacity: 0, y: 34 }, show: { opacity: 1, y: 0, transition: { duration: 1.1 } } };
const Particles = () => (
  <div className="particles" aria-hidden>
    {Array.from({ length: 36 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, top: `${(i * 61) % 100}%`, animationDelay: `${-(i % 9)}s`, animationDuration: `${7 + (i % 6)}s` }} />)}
  </div>
);
const Reveal = ({ children, delay = 0 }: { children: ReactNode; delay?: number }) => (
  <motion.div initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.8, delay }}>{children}</motion.div>
);

function useAudio(src: string) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [state, setState] = useState<'off' | 'on' | 'missing'>('off');
  useEffect(() => {
    const a = new Audio(src);
    a.loop = true; a.volume = 0.6;
    a.onplay = () => setState('on');
    a.onpause = () => setState((s) => (s === 'missing' ? s : 'off'));
    a.onerror = () => setState('missing');
    audio.current = a;
    return () => { a.onpause = a.onerror = null; a.pause(); };
  }, [src]);
  const play = () => { audio.current?.play().catch(() => setState('off')); };
  const toggle = () => { if (audio.current?.paused) play(); else audio.current?.pause(); };
  const resume = useRef(false);
  const duck = useCallback((on: boolean) => {
    const a = audio.current;
    if (!a) return;
    a.volume = on ? 0.12 : 0.6;
    if (on && !a.paused && a.volume > 0.5) { resume.current = true; a.pause(); } // iPhone ভলিউম কমাতে দেয় না
    if (!on && resume.current) { resume.current = false; a.play().catch(() => {}); }
  }, []);
  return { state, play, toggle, duck };
}

function Gate({ onOpen }: { onOpen: () => void }) {
  const [value, setValue] = useState('');
  const [tries, setTries] = useState(0);
  const submit = (e: FormEvent) => { e.preventDefault(); if (value === content.password) onOpen(); else setTries(tries + 1); };
  return (
    <main className="screen">
      <Particles />
      <motion.form key={tries} className="card" onSubmit={submit} initial={tries ? { x: 0 } : { opacity: 0, y: 30 }}
        animate={tries ? { x: [0, -14, 14, -8, 8, 0] } : { opacity: 1, y: 0 }} transition={{ duration: tries ? 0.45 : 1.2 }}>
        <Lock className="mx-auto gold" />
        <p className="signature">For {content.herName}</p>
        <p>{content.gateNote}</p>
        <input type="password" inputMode="numeric" autoFocus maxLength={4} placeholder="••••" aria-label="গল্প শুরুর বছর" aria-invalid={tries > 0} value={value} onChange={(e) => setValue(e.target.value)} />
        <button className="btn">Enter Our Little World</button>
        <p role="alert" className="error">{tries > 0 && content.gateError}</p>
      </motion.form>
    </main>
  );
}

function Hero() {
  return (
    <header className="screen hero">
      <Particles />
      <motion.div className="relative" initial="hide" animate="show" transition={{ staggerChildren: 0.6 }}>
        <motion.div variants={up} className="moon" />
        <motion.div variants={up}><svg className="written" viewBox="0 0 640 190" role="img" aria-label={content.herName}><text x="320" y="130" textAnchor="middle">{content.herName}</text></svg></motion.div>
        <motion.h1 variants={up}>{content.heading}</motion.h1>
        {content.heroLines.map((l) => <motion.p key={l} variants={up} className="script">{l}</motion.p>)}
        <motion.button variants={up} className="btn mt-8" onClick={() => go('letter')}>Discover Your Surprise</motion.button>
      </motion.div>
    </header>
  );
}

function Memories() {
  const [index, setIndex] = useState(0);
  const box = useRef<HTMLDialogElement>(null);
  const n = content.photos.length, current = content.photos[index];
  const step = (d: number) => setIndex((i) => (i + d + n) % n);
  return (
    <section id="memories" className="block">
      <h2>Our Beautiful Little Memories</h2>
      <div className="gallery">
        {content.photos.map((p, i) => (
          <Reveal key={p.src} delay={(i % 3) * 0.15}>
            <button className="polaroid" onClick={() => { setIndex(i); box.current?.showModal(); }}>
              <span className="frame"><Photo {...p} /></span><span className="script">{p.caption}</span>
            </button>
          </Reveal>
        ))}
      </div>
      <dialog ref={box} aria-label="ছবি" onKeyDown={(e) => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); }}>
        <button className="icon close" aria-label="বন্ধ করো" onClick={() => box.current?.close()}><X /></button>
        <Photo key={current.src} {...current} />
        <p className="script">{current.caption} {current.date}</p>
        <div className="flex justify-center gap-6">
          <button className="icon" aria-label="আগের ছবি" onClick={() => step(-1)}><ChevronLeft /></button>
          <button className="icon" aria-label="পরের ছবি" onClick={() => step(1)}><ChevronRight /></button>
        </div>
      </dialog>
    </section>
  );
}

function Countdown() {
  const [now, setNow] = useState(Date.now);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const s = Math.max(0, Math.ceil((Date.parse(content.countdownTarget) - now) / 1000));
  const units = [['Days', Math.floor(s / 86400)], ['Hours', Math.floor(s / 3600) % 24], ['Minutes', Math.floor(s / 60) % 60], ['Seconds', s % 60]] as const;
  return (
    <section id="countdown" className="block text-center">
      {s === 0 ? <h2>A new chapter has begun. Happy New Year 2027, {content.herName}!</h2> : <>
        <h2>Until our new year begins</h2>
        <div className="clock">{units.map(([label, v]) => <div key={label}><b>{String(v).padStart(2, '0')}</b>{label}</div>)}</div>
      </>}
    </section>
  );
}

const icons = [Smile, Heart, Sun, Sparkles, Gift];
function Reasons() {
  return (
    <section className="block">
      <h2>Little Things That Make You Special</h2>
      <div className="reasons">
        {content.reasons.map(([title, text], i) => {
          const Icon = icons[i % icons.length];
          return <Reveal key={title} delay={i * 0.12}><div className="reason"><Icon className="gold shrink-0" /><div><h3>{title}</h3><p>{text}</p></div></div></Reveal>;
        })}
      </div>
    </section>
  );
}

export default function App() {
  const [unlocked, setUnlocked] = useState(() => { try { return sessionStorage.getItem('unlocked') === '1'; } catch { return false; } });
  const [run, setRun] = useState(0);
  const [intro, setIntro] = useState(true);
  useTapHearts();
  const music = useAudio('audio/background.mp3');
  const { scrollYProgress } = useScroll();
  const unlock = () => { try { sessionStorage.setItem('unlocked', '1'); } catch { /* storage বন্ধ থাকলেও চলবে */ } music.play(); setUnlocked(true); scrollTo(0, 0); };
  return (
    <MotionConfig reducedMotion="user">
      {intro ? <Intro onDone={() => setIntro(false)} /> : !unlocked ? <Gate onOpen={unlock} /> : <div key={run}>
        <Petals />
        <motion.div className="progress" style={{ scaleX: scrollYProgress }} />
        <nav>{[['letter', 'চিঠি'], ['memories', 'স্মৃতি'], ['countdown', 'সময়'], ['finale', 'শেষ চমক']].map(([id, label]) => <button key={id} onClick={() => go(id)}>{label}</button>)}</nav>
        <Hero /><Envelope duck={music.duck} /><Memories /><Countdown /><Reasons />
        <section id="finale" className="screen finale">
          <Fireworks />
          <div className="final-text">
            <Reveal>
              <p className="signature gold-name">{content.herName}</p>
              <h2 className="huge">{content.heading}</h2>
              <p className="script">{content.finalWish}</p>
              <p>{content.finalNote}</p>
              <p className="hint">আকাশে ছোঁয়া দাও, তোমার ভালোবাসা ফুটে উঠবে</p>
              <button className="btn" onClick={() => { scrollTo(0, 0); setRun(run + 1); setIntro(true); }}>Experience It Again</button>
            </Reveal>
          </div>
        </section>
      </div>}
      <button className={`music ${music.state}`} onClick={music.toggle} disabled={music.state === 'missing'} aria-pressed={music.state === 'on'}
        aria-label={music.state === 'missing' ? 'গানের ফাইল নেই' : 'গান চালু বা বন্ধ করো'}>
        {music.state === 'on' ? <><Pause size={18} /><span className="eq"><i /><i /><i /></span></> : <Music size={18} />}
      </button>
    </MotionConfig>
  );
}
