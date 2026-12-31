import { useCallback, useEffect, useRef, useState } from 'react';

// আগে নিজের রেকর্ডিং বাজে; ফাইল না থাকলে ফোনের ভয়েস পড়ে
export function useNarration(lines: string[], src: string, duck: (on: boolean) => void) {
  const [line, setLine] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [noVoice, setNoVoice] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  const spoken = useRef<SpeechSynthesisUtterance | null>(null); // Chrome-এ onend হারানো ঠেকায়
  const job = useRef(0);
  const player = () => (audio.current ??= new Audio(src));
  const halt = useCallback(() => { job.current++; audio.current?.pause(); window.speechSynthesis?.cancel(); duck(false); }, [duck]);
  useEffect(() => halt, [halt]);

  const finish = (id: number) => { if (id !== job.current) return; setLine(lines.length); setPlaying(false); duck(false); };
  const speak = (i: number, id: number) => {
    if (id !== job.current) return;
    if (i >= lines.length) return finish(id);
    setLine(i);
    const text = lines[i], code = /[\u0980-\u09FF]/.test(text) ? 'bn' : 'en';
    const skip = () => { setNoVoice(true); setTimeout(() => speak(i + 1, id), 800 + text.length * 70); };
    const synth = window.speechSynthesis;
    if (!synth) return skip();
    const voices = synth.getVoices(), voice = voices.find((v) => v.lang.toLowerCase().startsWith(code));
    if (voices.length && !voice) return skip();
    const u = (spoken.current = new SpeechSynthesisUtterance(text));
    u.lang = code === 'bn' ? 'bn-BD' : 'en-US'; u.rate = 0.88;
    if (voice) u.voice = voice;
    u.onend = () => speak(i + 1, id);
    u.onerror = (e) => { if (e.error !== 'interrupted' && e.error !== 'canceled') skip(); };
    synth.speak(u);
  };
  const start = () => {
    halt();
    const id = job.current, a = player(), total = lines.join('').length;
    setPlaying(true); setLine(0); duck(true);
    a.ontimeupdate = () => {
      if (!a.duration || id !== job.current) return;
      let sum = 0;
      setLine(lines.findIndex((l) => (sum += l.length) >= (a.currentTime / a.duration) * total));
    };
    a.onended = () => finish(id);
    a.currentTime = 0;
    a.play().catch(() => speak(0, id));
  };
  const stop = () => { halt(); setPlaying(false); setLine(-1); };
  // মোবাইলে শব্দ চালুর অনুমতি ট্যাপের মুহূর্তেই নিতে হয়
  const unlock = () => {
    const a = player(); a.play().catch(() => {}); a.pause();
    window.speechSynthesis?.speak(new SpeechSynthesisUtterance(' '));
  };
  return { line, playing, noVoice, start, stop, unlock };
}
