import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Heart } from 'lucide-react';
import { content } from '../data/siteContent';
import Photo from './Photo';
import { useNarration } from '../hooks/useNarration';

const groups = content.letter.map((p) => p.match(/[^।.!?…]+[।.!?…]*\s*/g) ?? [p]);
const lines = [content.letterTitle, ...groups.flat(), content.signature];

const spots = [[2, 6, -8], [80, 3, 7], [6, 42, 5], [77, 46, -6], [3, 74, -3]];
const Ink = ({ delay, children }: { delay: number; children: ReactNode }) => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay }}>{children}</motion.div>
);

export default function Envelope({ duck }: { duck: (on: boolean) => void }) {
  const voice = useNarration(lines, content.letterAudio, duck);
  const [stage, setStage] = useState(0); // 0 sealed, 1 seal, 2 flap, 3 rise, 4 unfold
  const reduced = useReducedMotion();
  useEffect(() => {
    if (stage < 1 || stage > 3) return;
    const t = setTimeout(() => setStage(stage + 1), [0, 650, 900, 1300][stage]);
    return () => clearTimeout(t);
  }, [stage]);
  const open = () => { if (stage === 0) { voice.unlock(); setStage(reduced ? 4 : 1); } };
  useEffect(() => {
    if (stage !== 4) return;
    const t = setTimeout(voice.start, 1800);
    return () => clearTimeout(t);
  }, [stage]);
  const tone = (k: number) => (voice.line === k ? 'now' : voice.line >= 0 && k > voice.line ? 'later' : '');
  const cls = ['env', stage > 0 && 'cracked', stage > 1 && 'open', stage > 2 && 'rise'].filter(Boolean).join(' ');

  return (
    <section id="letter" className="letter-room">
      <AnimatePresence mode="wait">
        {stage < 4 ? (
          <motion.div key="env" className="text-center" exit={{ opacity: 0, y: 90, scale: 0.9 }}>
            <div className={cls} onClick={open}>
              <div className="env-back" />
              <div className="env-paper">{content.letterTitle}</div>
              <div className="env-front"><i className="l" /><i className="r" /><i className="b" /><span className="signature to">For {content.herName}</span></div>
              <div className="env-flap"><div className="face out" /><div className="face in" /></div>
              <button className="seal" aria-label="সিল ভেঙে চিঠি খোলো"><Heart fill="currentColor" /></button>
            </div>
            <p className="script mb-4">There’s something I wrote for you…</p>
            <button className="btn" onClick={open} disabled={stage > 0}>Read My Letter</button>
          </motion.div>
        ) : (
          <motion.div key="letter" className="relative w-full max-w-[1100px] mx-auto" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }}>
            <article className="letter">
              <motion.div className="panel top" style={{ originY: 1 }} initial={{ rotateX: -178 }} animate={{ rotateX: 0 }} transition={{ delay: 0.4, duration: 1 }}>
                <Ink delay={1}><h2 className={tone(0)}>{content.letterTitle}</h2></Ink>
              </motion.div>
              <div className="panel mid">{groups.map((g, i) => {
                const base = 1 + groups.slice(0, i).flat().length;
                return <Ink key={i} delay={1.2 + i * 0.2}><p>{g.map((s, j) => <span key={j} className={tone(base + j)}>{s}</span>)}</p></Ink>;
              })}</div>
              <motion.div className="panel bot" style={{ originY: 0 }} initial={{ rotateX: 178 }} animate={{ rotateX: 0 }} transition={{ delay: 1.1, duration: 1 }}>
                <Ink delay={3.6}><p className={`script text-right ${tone(lines.length - 1)}`}>{content.signature} ♥</p></Ink>
              </motion.div>
            </article>
            <div className="text-center mt-5">
              <button className="btn" onClick={voice.playing ? voice.stop : voice.start}>{voice.playing ? 'পড়া থামাও' : 'চিঠিটা আবার শোনো'}</button>
              {voice.noVoice && <p className="hint">এই ব্রাউজারে পড়ার ভয়েস পাওয়া যায়নি।</p>}
            </div>
            <div className="floaters">
              {content.photos.map((p, i) => (
                <motion.figure key={p.src} className="float" style={{ '--x': `${spots[i % 5][0]}%`, '--y': `${spots[i % 5][1]}%` } as CSSProperties}
                  initial={{ opacity: 0, y: 90, scale: 0.4 }} animate={{ opacity: 1, y: 0, scale: 1, rotate: spots[i % 5][2] }} transition={{ delay: 2.4 + i * 0.55, duration: 1.1 }}>
                  <div className="bob" style={{ animationDelay: `${-i}s` }}><Photo {...p} /></div>
                </motion.figure>
              ))}
            </div>
            <motion.div className="text-center mt-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 5.5 }}>
              <button className="btn" onClick={() => document.getElementById('memories')?.scrollIntoView({ behavior: 'smooth' })}>আমাদের স্মৃতিগুলো দেখো</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
