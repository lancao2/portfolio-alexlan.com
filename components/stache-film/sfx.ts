// Efeitos sonoros sintetizados (Web Audio) — sem arquivos externos.
let ctx: AudioContext | null = null;

/** O filme sempre começa em silêncio; o usuário liga o som (e ajusta o volume) no controle do canto da tela. */
let muted = true;
let level = 0.8; // 0 a 1; multiplica o volume de todos os sons

function ac(): AudioContext | null {
  try {
    const Ctx = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    if (!ctx) ctx = new Ctx();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch { return null; }
}

const SFX_GAIN = 2;
function tone(f0: number, f1: number, dur: number, type: OscillatorType, vol: number, delay = 0) {
  if (muted || level <= 0) return;
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const osc = c.createOscillator(); const g = c.createGain();
  osc.type = type; osc.frequency.setValueAtTime(f0, t); osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * SFX_GAIN * level, t + Math.min(0.02, dur / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g); g.connect(c.destination); osc.start(t); osc.stop(t + dur + 0.02);
}

function sweep(f0: number, f1: number, dur: number, vol: number, delay = 0, q = 4) {
  if (muted || level <= 0) return;
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const buf = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate);
  const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = "bandpass"; f.Q.value = q;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * SFX_GAIN * level, t + dur * 0.55); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f); f.connect(g); g.connect(c.destination); src.start(t); src.stop(t + dur);
}

const chime = (notes: number[], vol = 0.1, gap = 0.09) => notes.forEach((n, i) => { tone(n, n, 0.9, "sine", vol, i * gap); tone(n * 2, n * 2, 0.5, "sine", vol * 0.25, i * gap); });

let song: HTMLAudioElement | null = null;
let theme: HTMLAudioElement | null = null;
const timers = new Set<number>();

/** Volume "de projeto" de cada faixa (o fade mexe nele); o volume real é esse valor × o nível escolhido pelo usuário. */
const base = new WeakMap<HTMLAudioElement, number>();
function apply(a: HTMLAudioElement) {
  try { a.muted = muted; a.volume = Math.max(0, Math.min(1, (base.get(a) ?? 0) * level)); } catch { /* nada */ }
}

/** Muda o volume de um áudio aos poucos (fade). */
function fade(a: HTMLAudioElement, to: number, ms: number, done?: () => void) {
  const from = base.get(a) ?? 0; const t0 = performance.now();
  const id = window.setInterval(() => {
    const k = Math.min(1, (performance.now() - t0) / ms);
    base.set(a, Math.max(0, Math.min(1, from + (to - from) * k))); apply(a);
    if (k >= 1) { window.clearInterval(id); timers.delete(id); done?.(); }
  }, 40);
  timers.add(id);
}

export const getAudio = () => ({ muted, level });
/** Liga/desliga o som e ajusta o volume (0 a 1). Vale na hora para as faixas que já estão tocando. */
export function setAudio(nextMuted: boolean, nextLevel: number) {
  muted = nextMuted; level = Math.max(0, Math.min(1, nextLevel));
  if (theme) apply(theme);
  if (song) apply(song);
  if (!muted) ac(); // libera o áudio do navegador (a chamada vem de um clique)
}
/** Toca public/eoo.mp3 se o arquivo existir (opcional); caso contrário, só um "start" curto. */
export function stopMusic() {
  timers.forEach(id => window.clearInterval(id)); timers.clear();
  try { song?.pause(); song = null; } catch { /* nada */ }
  try { theme?.pause(); theme = null; } catch { /* nada */ }
}

export const SFX = {
  ach() { tone(1000, 1700, 0.1, "sine", 0.07); tone(1700, 2300, 0.12, "sine", 0.04, 0.05); },
  fanfare() { chime([523.25, 659.25, 783.99, 1046.5, 1318.5], 0.1, 0.09); tone(130, 65, 0.7, "sine", 0.3); },
  /** Pausa a segunda música (Snooze) sem descartá-la. */
  pauseSong() { try { song?.pause(); } catch { /* nada */ } },
  pop() { tone(500, 900, 0.1, "sine", 0.1); tone(900, 1400, 0.12, "sine", 0.07, 0.07); },
  plane() { sweep(250, 2600, 1.1, 0.12, 0, 1.2); sweep(2600, 500, 0.9, 0.08, 0.9, 1.2); tone(300, 900, 0.8, "triangle", 0.04); },
  play() { tone(520, 1040, 0.18, "triangle", 0.09); tone(1040, 1560, 0.22, "sine", 0.06, 0.08); },
  /** Trilha da animação (public/trilha.mp3): entra suave no começo e sai em fade quando EoO começa. */
  theme() {
    stopMusic();
    try { theme = new Audio("/stache-film/trilha.mp3"); base.set(theme, 0); apply(theme); void theme.play().catch(() => undefined); fade(theme, 0.2, 1200); } catch { /* sem arquivo */ }
  },
  /** EoO (public/eoo.mp3): a trilha sai em fade enquanto EoO entra. */
  music() {
    const old = theme; theme = null;
    if (old) fade(old, 0, 1400, () => { try { old.pause(); } catch { /* nada */ } });
    try { song?.pause(); song = new Audio("/stache-film/snooze.mp3"); base.set(song, 0); apply(song); void song.play().catch(() => undefined); fade(song, 0.55, 800); } catch { /* sem arquivo */ }
  },
  /** Subida de tensão que antecede a chegada do Stache. */
  riser() { sweep(180, 3200, 1.1, 0.16, 0, 2.5); tone(70, 140, 1.1, "sawtooth", 0.05); },
  /** Impacto + acorde cristalino: a revelação do Stache. */
  intro() { tone(140, 38, 0.9, "sine", 0.5); sweep(2400, 300, 0.5, 0.1, 0, 1.5); chime([523.25, 659.25, 783.99, 1046.5], 0.11, 0.11); },
  open() { sweep(300, 2200, 0.5, 0.1); tone(480, 760, 0.28, "sine", 0.07, 0.05); },
  close() { sweep(2000, 260, 0.45, 0.09); tone(700, 400, 0.22, "sine", 0.06); },
  click() { tone(1300, 520, 0.06, "square", 0.045); tone(300, 200, 0.05, "sine", 0.07); },
  tab() { tone(880, 1180, 0.09, "sine", 0.08); },
  key() { tone(1700 + Math.random() * 500, 900, 0.025, "square", 0.012); },
  nati() { tone(760, 1100, 0.12, "sine", 0.08); tone(1100, 1500, 0.14, "sine", 0.08, 0.1); },
  found() { chime([659.25, 987.77, 1318.5], 0.09, 0.1); },
  mail() { sweep(500, 1600, 0.35, 0.07); tone(420, 640, 0.2, "triangle", 0.06); },
  send() { sweep(400, 3000, 0.4, 0.12); tone(600, 1400, 0.25, "sine", 0.07, 0.05); },
  alert() { tone(740, 1040, 0.18, "sine", 0.14); tone(1040, 1040, 0.5, "sine", 0.1, 0.16); tone(1560, 1560, 0.5, "sine", 0.05, 0.16); },
};
export type SfxName = keyof typeof SFX;
/** Chamado no clique do usuário/tecla para liberar o áudio do navegador. */
export const unlockAudio = () => { ac(); };

/** Andamento de EoO (segundos) ou null se a faixa não está tocando. */
export const songTime = (): number | null => (song && !song.paused ? song.currentTime : null);
/** Batida de EoO: 102 BPM, com a primeira batida em ~0,03 s (medido na faixa). */
export const BEAT = { bpm: 143, offset: 0.345 };
/** Trilha inicial (my hair, instrumental): 92 BPM, primeira batida em ~0,34 s. */
export const THEME_BEAT = { bpm: 92, offset: 0.34 };
/** Andamento da trilha inicial (segundos) ou null se não está tocando. */
export const themeTime = (): number | null => (theme && !theme.paused ? theme.currentTime : null);
