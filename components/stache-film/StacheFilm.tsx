"use client";

import "./stache.css";
import { AchievementsPanel, CalendarPanel, EVENT_TITLE, Splash } from "./parts2";
import { AgentsPanel, DEMOS, Hermes, Pierre, type Demo, FileChip, FileSource, PdfWindow, Plane, PlaneTrail, TransferCapsule, TransferPanel } from "./parts";
import { BEAT, SFX, THEME_BEAT, getAudio, setAudio, songTime, stopMusic, themeTime, unlockAudio, type SfxName } from "./sfx";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  RotateCw, Volume2, VolumeX, AlertCircle, AlertTriangle, ArrowRightLeft, Bell, BellRing, CalendarDays, Check, CheckCheck, CheckCircle2, ChevronDown, ClipboardList, Clock, CloudSun, Boxes, ExternalLink,
  FileText, Home, Info, KeyRound, LifeBuoy, Mail, Megaphone, MessageCircle, Navigation, Package, PackageSearch, Phone, Plus, RefreshCw, Search, Send, ShieldCheck,
  Sparkles, Star, Trash2, Globe, Phone as PhoneIcon, Music2, Minus, Square, Pause, Play, SkipBack, SkipForward, TrendingUp, Truck, Unplug, X, type LucideIcon,
} from "lucide-react";

/* ───────────────────────── Estado da linha do tempo ───────────────────────── */

type Filter = "Todos" | "Trabalho";
type Film = {
  stage: "white" | "capsule" | "live";
  open: boolean; tab: number; filter: Filter; hoverRow: boolean;
  query: string; searching: boolean; noteOpen: boolean;
  mail: "none" | "read" | "reply" | "sent"; reply: number;
  notice: boolean; nati: boolean; ticketOpen: boolean;
  spotify: boolean; playing: boolean; music: boolean; elapsed: number; tagline: 0 | 1 | 2 | 3 | 4 | 5; rq: string; copied: boolean; min: boolean; favs: string[];
  fileShown: boolean; carry: boolean; drag: boolean; hover: boolean; sent: boolean; plane: number; cap: "none" | "offer" | "accepting" | "receiving" | "flash"; pct: number; view: "send" | "history"; pdf: boolean; pdfMin: boolean; agents: boolean;
  wall: boolean; ach: number; achView: "conquistas" | "wallpapers"; wpScroll: number; wpApplied: boolean; achNotice: boolean; calDone: boolean; calMenu: boolean; calEditor: boolean; calTitle: string; calFill: number; calCreated: boolean; splash: 0 | 1 | 2; replay: boolean;
  cursor: string | null; click: number;
};
const INITIAL: Film = { stage: "white", open: false, tab: 0, filter: "Todos", hoverRow: false, query: "", searching: false, noteOpen: false, mail: "none", reply: 0, notice: false, nati: false, ticketOpen: false, spotify: false, playing: false, music: false, elapsed: 0, tagline: 0, rq: "", copied: false, fileShown: false, carry: false, drag: false, hover: false, sent: false, plane: 0, cap: "none", pct: 0, view: "send", pdf: false, pdfMin: false, agents: false, wall: false, ach: 0, achView: "conquistas", wpScroll: 0, wpApplied: false, achNotice: false, calDone: false, calMenu: false, calEditor: false, calTitle: "", calFill: 0, calCreated: false, splash: 0, replay: false, min: false, favs: ["Yan Ferreira", "Camila Andrade", "Carlos Reis"], cursor: null, click: 0 };

const TAB = { home: 0, agenda: 1, achievements: 10, agents: 3, transfer: 7, email: 2, search: 4, requests: 5, ramais: 6, notifications: 9, media: 11 } as const;
const TRACK = { title: "Snooze", artist: "SZA", album: "SOS", duration: 203 };
const TAGLINES: Record<number, [string, string]> = { 1: ["Achar o ramal de alguém", "é tão fácil quanto digitar o nome."], 2: ["Enviar um arquivo", "é só arrastar e soltar."], 3: ["+30 conquistas", "valendo prêmios."], 4: ["Troque o wallpaper", "do seu computador."], 5: ["O NatuHair Connect", "no topo da sua tela."] };
const REPLY = "Olá, Rafael! A nota 120984 está em rota de entrega, com previsão para amanhã, 13/11.";
const NATI_SAYS = "Estou organizando o acompanhamento dos chamados de TI.";

type Step = [number, (s: Film) => Partial<Film>];

type Timeline = { steps: Step[]; sounds: [number, SfxName][]; themeSteps: Step[]; themeSounds: [number, SfxName][]; songSteps: Step[]; songSounds: [number, SfxName][] };
/**
 * Tudo antes do play da EoO usa o relógio normal. Tudo depois (songSteps/songSounds) usa o tempo REAL da música:
 * os instantes são "encaixados" na batida (102 BPM) e disparados quando song.currentTime os alcança.
 */
function buildTimeline(): Timeline {
  const steps: Step[] = []; const sounds: [number, SfxName][] = [];
  const songSteps: Step[] = []; const songSounds: [number, SfxName][] = [];
  const themeSteps: Step[] = []; const themeSounds: [number, SfxName][] = [];
  // Antes do play: após a abertura (3,6 s) os eventos seguem a trilha e encaixam em meia batida dela.
  const tgrid = 60000 / THEME_BEAT.bpm / 2; const toff = THEME_BEAT.offset * 1000;
  const snapT = (m: number) => Math.max(3600, Math.round((m - toff) / tgrid) * tgrid + toff);
  // Antes da música o ritmo é acelerado (a abertura de 3,6 s fica como está).
  let scaled = true; let playV = Infinity;
  const T = (ms: number) => scaled ? (ms <= 3600 ? ms : Math.round(3600 + (ms - 3600) * 0.5)) : ms;
  const beat = 60000 / BEAT.bpm; const off = BEAT.offset * 1000;
  const FAST = 0.6; // depois do play, a linha do tempo corre a 60% do tempo original
  const grid = beat / 2; // e encaixa em meia batida
  const snap = (rel: number) => Math.max(0, Math.round((rel * FAST - off) / grid) * grid + off);
  const put = (ms: number, fn: Step[1], sfx?: SfxName) => {
    if (ms > playV) { const m = snap(ms - playV); songSteps.push([m, fn]); if (sfx) songSounds.push([m, sfx]); }
    else { const m0 = T(ms); if (m0 > 3600) { const m = snapT(m0); themeSteps.push([m, fn]); if (sfx) themeSounds.push([m, sfx]); } else { steps.push([m0, fn]); if (sfx) sounds.push([m0, sfx]); } }
  };
  const at = (ms: number, patch: Partial<Film>, sfx?: SfxName) => put(ms, () => patch, sfx);
  const click = (ms: number, patch: Partial<Film> = {}, sfx: SfxName = "click") => put(ms, s => ({ ...patch, click: s.click + 1 }), sfx);
  const snd = (ms: number, name: SfxName) => { if (ms > playV) songSounds.push([snap(ms - playV), name]); else { const m0 = T(ms); if (m0 > 3600) themeSounds.push([snapT(m0), name]); else sounds.push([m0, name]); } };
  const typing = (start: number, text: string, per: number, apply: (n: number) => Partial<Film>) => {
    const inSong = start > playV; const t0 = T(start); const inTheme = !inSong && t0 > 3600; const base = inSong ? snap(start - playV) : inTheme ? snapT(t0) : t0; const p = scaled ? Math.max(30, per * 0.5) : Math.max(60, per * FAST);
    text.split("").forEach((_, n) => { const m = base + Math.round(n * p); (inSong ? songSteps : inTheme ? themeSteps : steps).push([m, () => apply(n + 1)]); if (n % 2 === 0) (inSong ? songSounds : inTheme ? themeSounds : sounds).push([m, "key"]); });
  };

  // Abertura: silêncio, subida de tensão e a revelação do Stache.
  sounds.push([0, "theme"]);
  sounds.push([300, "riser"]);
  at(1300, { stage: "capsule" }, "intro");
  at(3600, { cursor: "start" });
  at(3700, { cursor: "notch" });
  at(5000, { open: true, tab: TAB.home }, "open");
  at(6800, { nati: true }, "nati");
  at(10600, { cursor: "stat-email" });
  click(12000, { tab: TAB.email, nati: false }, "tab");
  at(13200, { cursor: "chip-Trabalho" });
  click(14400, { filter: "Trabalho" });
  // Pesquisa a nota fiscal na aba Buscar.
  at(15800, { cursor: "tab-search" });
  click(17000, { tab: TAB.search }, "tab");
  at(17900, { cursor: "search-input" });
  click(18900, { searching: true });
  typing(19200, "120984", 220, n => ({ query: "120984".slice(0, n) }));
  at(20700, { searching: false, noteOpen: true }, "found");
  // Volta à aba E-mail e abre o e-mail do Rafael.
  at(24200, { cursor: "tab-email" });
  click(25400, { tab: TAB.email, noteOpen: false, query: "" }, "tab");
  at(26600, { cursor: "mail-row" });
  at(27500, { hoverRow: true });
  click(28400, { hoverRow: true });
  at(29200, { cursor: "away" });
  at(29700, { open: false }, "close");
  at(30600, { mail: "read" }, "mail");
  // Responde no Outlook.
  at(32600, { cursor: "compose" });
  at(33400, { mail: "reply" });
  typing(33600, REPLY, 38, n => ({ reply: n }));
  at(37200, { cursor: "send-btn" });
  click(38400, { mail: "sent" }, "send");
  // Aviso na cápsula e volta ao Stache para ver o chamado.
  at(39800, { notice: true, cursor: "away" }, "alert");
  at(43600, { mail: "none" });
  at(44000, { cursor: "notch" });
  at(45300, { open: true, tab: TAB.notifications, notice: false, hoverRow: false }, "open");
  at(47100, { cursor: "tab-requests" });
  click(48300, { tab: TAB.requests }, "tab");
  at(50100, { cursor: "ticket-card" });
  click(51200, { ticketOpen: true });
  // Busca o Spotify e abre.
  at(53600, { cursor: "tab-search" });
  click(54800, { tab: TAB.search, noteOpen: false, query: "" }, "tab");
  at(55700, { cursor: "search-input" });
  click(56600, { searching: true });
  typing(56900, "spotify", 200, n => ({ query: "spotify".slice(0, n) }));
  at(58400, { searching: false });
  at(59000, { cursor: "app-spotify" });
  click(60200, { open: false, spotify: true, query: "" }, "tab");
  snd(60200, "close"); snd(61000, "mail");
  // Play na música: a faixa começa e, no mesmo instante, o cursor vai ao Stache.
  at(62200, { cursor: "play-btn" });
  const PLAY = T(63400); scaled = false; playV = PLAY;
  click(PLAY, { playing: true, music: true, elapsed: 0 }, "play");
  snd(PLAY, "music");
  // O usuário minimiza o Spotify; a música continua tocando.
  at(PLAY + 1800, { cursor: "min-btn" });
  click(PLAY + 3000, { min: true, spotify: false }, "close");
  at(PLAY + 4000, { cursor: "notch" });
  at(PLAY + 5200, { open: true, tab: TAB.media }, "open");
  at(PLAY + 7000, { cursor: "tab-ramais" });
  click(PLAY + 8000, { tab: TAB.ramais }, "tab");
  at(PLAY + 8700, { cursor: "ramais-input" });
  click(PLAY + 9500, {});
  typing(PLAY + 9800, "marina", 260, n => ({ rq: "marina".slice(0, n) }));
  at(PLAY + 11600, { cursor: "ramal-row" });
  // Texto no centro da tela, com o fundo desfocado.
  at(PLAY + 12000, { tagline: 1 }, "found");
  at(PLAY + 16800, { tagline: 0 });
  // Volta ao Stache para favoritar as pessoas.
  at(PLAY + 17400, { cursor: "ramal-star" });
  click(PLAY + 18600, { favs: ["Yan Ferreira", "Camila Andrade", "Carlos Reis", "Marina Lopes"] }, "found");
  at(PLAY + 19800, { rq: "" });
  at(PLAY + 20000, { cursor: "ramais-input" });
  click(PLAY + 20700, {});
  typing(PLAY + 21000, "ana", 280, n => ({ rq: "ana".slice(0, n) }));
  at(PLAY + 22300, { cursor: "ramal-star" });
  click(PLAY + 23500, { favs: ["Yan Ferreira", "Camila Andrade", "Carlos Reis", "Marina Lopes", "Ana Souza"] }, "found");
  // Envio de arquivo
  const E = PLAY + 25000;
  at(E, { cursor: "away", open: false }, "close");
  at(E + 800, { tagline: 2 }, "found");
  at(E + 5200, { tagline: 0 });
  at(E + 5800, { fileShown: true }, "pop");
  at(E + 6800, { cursor: "file-src" });
  click(E + 8000, { carry: true, fileShown: false }, "click");
  at(E + 8600, { cursor: "notch" });
  at(E + 9800, { open: true, tab: TAB.transfer, drag: true, view: "send" }, "open");
  at(E + 11000, { cursor: "tile-marina" });
  at(E + 11900, { hover: true });
  click(E + 13000, { carry: false, drag: false, hover: false, sent: true }, "send");
  // Aviao de papel: do monitor 1 para o monitor 2
  at(E + 14800, { cursor: "away" });
  at(E + 15200, { plane: 1 }, "plane");
  at(E + 16150, { open: false, sent: false, tab: TAB.media, cursor: null }, "close");
  at(E + 17200, { cap: "offer" }, "alert");
  at(E + 18400, { cursor: "accept-btn" });
  click(E + 19700, { cap: "accepting" });
  at(E + 20500, { cap: "receiving", pct: 12 });
  [35, 58, 80, 100].forEach((p, i) => at(E + 21000 + i * 400, { pct: p }));
  at(E + 22800, { cap: "flash" }, "found");
  at(E + 24000, { cursor: "notch" });
  at(E + 25400, { open: true, tab: TAB.transfer, view: "history", cap: "none" }, "open");
  at(E + 27000, { cursor: "recv-row" });
  click(E + 28000, {});
  click(E + 28450, { open: false, pdf: true, view: "send" }, "mail");
  snd(E + 28450, "close");
  at(E + 31500, { cursor: "pdf-min" });
  click(E + 32800, { pdf: false, pdfMin: true }, "close");
  at(E + 33800, { cursor: "notch" });
  at(E + 35000, { open: true, tab: TAB.media }, "open");
  at(E + 36800, { cursor: "tab-agents" });
  click(E + 37900, { tab: TAB.agents }, "tab");
  at(E + 39600, { agents: true });
  return { steps, sounds, themeSteps, themeSounds, songSteps, songSounds };
}

/* ───────────────────────── Personagens ───────────────────────── */

function NatiAvatar({ size = 36, active = false }: { size?: number; active?: boolean }) {
  const id = useId().replace(/:/g, "");
  return <span className={`nati ${active ? "on" : ""}`} style={{ width: size, height: size }} role="img" aria-label="Nati, secretária virtual">
    <span className="nati-halo" aria-hidden="true" />
    <svg className="nati-face" viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id={`f${id}`} x1="9" y1="8" x2="56" y2="58" gradientUnits="userSpaceOnUse"><stop stopColor="#ff72ba" /><stop offset=".48" stopColor="#ff2194" /><stop offset="1" stopColor="#8b5cf6" /></linearGradient>
        <linearGradient id={`s${id}`} x1="17" y1="12" x2="42" y2="49" gradientUnits="userSpaceOnUse"><stop stopColor="white" stopOpacity=".62" /><stop offset="1" stopColor="white" stopOpacity="0" /></linearGradient>
        <linearGradient id={`h${id}`} x1="15" y1="8" x2="54" y2="48" gradientUnits="userSpaceOnUse"><stop stopColor="#6d28d9" /><stop offset=".55" stopColor="#86198f" /><stop offset="1" stopColor="#4c1d95" /></linearGradient>
      </defs>
      <path d="M20.2 5.8c5.3-4.1 12.4-3.6 16.8.2l3.7 3.1c8.7-1.2 16.9 4.5 18.2 13.2.5 3.5-.4 6.4-1.5 9.1 2.7 7.7-.7 16.8-8.2 20.6-3.2 1.6-6.5 2-9.6 1.6l-5.8 7.1c-1.8 2.2-5.4 1.1-5.7-1.7l-.5-5.2c-9.3.9-18.1-4.5-20.7-13-1.3-4.1-.7-8.2 1-11.6-2.2-9.1 2.6-18.4 12.3-23.4Z" fill={`url(#f${id})`} />
      <path d="M20.2 5.8c5.3-4.1 12.4-3.6 16.8.2l3.7 3.1-8.4 12.7-19.4 4.6-5-7.2c2.3-5.7 6.4-10.3 12.3-13.4Z" fill={`url(#s${id})`} opacity=".62" />
      <path d="m40.7 9.1 8.5 42.9c7.5-3.8 10.9-12.9 8.2-20.6 1.1-2.7 2-5.6 1.5-9.1-1.3-8.7-9.5-14.4-18.2-13.2Z" fill="#5b21b6" opacity=".18" />
      <path d="m27.6 53.8.5 5.2c.3 2.8 3.9 3.9 5.7 1.7l5.8-7.1-5.7-5.1-6.3 5.3Z" fill="#a855f7" opacity=".92" />
      <path d="M14.2 18.3c3.1-5.2 8.1-8.2 14-9.1" fill="none" stroke="white" strokeWidth="2.1" strokeLinecap="round" opacity=".48" />
      <path d="M11.1 26.6c.3-10 6.2-18.1 15.1-21.4 5.2-1.9 10.2-.7 14.5 3.9 5.6-.8 11.1 1.4 14.6 5.7-8.2-3.7-16.1-2.4-21.1 2.3-4.3 4-9.2 6.7-15 7.8-3.5.7-6.2 1.2-8.1 1.7Z" fill={`url(#h${id})`} opacity=".88" />
      <path d="M52.6 15.2c5.7 6.4 4.6 13.1 2.6 18.5-1.8 4.9-1.2 9.7 1.6 13.8-7.9-2.5-11-8.8-8.4-16.8 2.2-6.5 2.4-10.5-1.2-15.7l5.4.2Z" fill={`url(#h${id})`} opacity=".76" />
      <path d="M17.1 20.9c5.2-7 13.6-10 22.2-8.3" fill="none" stroke="#f5d0fe" strokeWidth="1.7" strokeLinecap="round" opacity=".5" />
      <path d="M17.6 24.4c3-2.1 6.5-2.5 9.6-.8M36.9 23.6c3.2-1.6 6.8-1.2 9.5 1" fill="none" stroke="#4a163f" strokeWidth="1.7" strokeLinecap="round" opacity=".75" />
      <g className="nati-eye"><ellipse cx="23" cy="30" rx="6.1" ry="7.2" fill="white" /><circle className="nati-pupil" cx="24" cy="31" r="2.8" fill="#33102a" /><circle cx="25" cy="29.8" r=".9" fill="white" /><path d="m17.5 26-2.1-1.3m2.6 3.5-2.5-.2" fill="none" stroke="#4a163f" strokeWidth="1.3" strokeLinecap="round" /></g>
      <g className="nati-eye r"><ellipse cx="42" cy="30" rx="6.1" ry="7.2" fill="white" /><circle className="nati-pupil" cx="43" cy="31" r="2.8" fill="#33102a" /><circle cx="44" cy="29.8" r=".9" fill="white" /><path d="m47.4 26 2.2-1.3m-1.7 3.5 2.5-.2" fill="none" stroke="#4a163f" strokeWidth="1.3" strokeLinecap="round" /></g>
      <ellipse cx="18.5" cy="39.5" rx="4.2" ry="2.1" fill="#ffd1e8" opacity=".34" /><ellipse cx="46.5" cy="39.5" rx="4.2" ry="2.1" fill="#ffd1e8" opacity=".34" />
      <path d="M25.8 42.4c2.4 3.6 9.8 3.7 12.4 0-3.7 1.1-8.3 1.1-12.4 0Z" fill="#fff1f7" opacity=".96" />
      <path d="M27.8 44.1c2.8 1.6 6.2 1.6 8.7 0" fill="none" stroke="#d9468f" strokeWidth="1" strokeLinecap="round" opacity=".65" />
      <path className="nati-spark" d="m53.1 7.2 1.2 3.1 3.2 1.2-3.2 1.2-1.2 3.2-1.2-3.2-3.1-1.2 3.1-1.2 1.2-3.1Z" fill="#ffd6eb" />
      <path className="nati-spark" d="m9.9 45.6.8 2.1 2.1.8-2.1.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.1Z" fill="#e9d5ff" />
    </svg>
  </span>;
}

function AtlasAvatar({ size = 36, active = false }: { size?: number; active?: boolean }) {
  const id = useId().replace(/:/g, "");
  return <span className={`atlas ${active ? "on" : ""}`} style={{ width: size, height: size }} role="img" aria-label="Atlas, pesquisador">
    <svg className="nati-face" viewBox="0 0 64 64" aria-hidden="true">
      <defs><linearGradient id={`w${id}`} x1="10" y1="7" x2="56" y2="58" gradientUnits="userSpaceOnUse"><stop stopColor="#22d3ee" /><stop offset=".5" stopColor="#06b6d4" /><stop offset="1" stopColor="#10b981" /></linearGradient></defs>
      <path d="M18 5.8c8.4-4.9 20.5-3.4 27.1 3.8 9.2 1.1 15.2 9.5 13.5 18.2 3.2 8.7-1.5 18.6-10.2 21.8-5 7.8-15.7 10.4-23.4 5.6-9.2.6-17-6.4-17.5-15.3C1.8 32.4 4.1 21.7 12 17.2c.5-4.6 2.5-8.5 6-11.4Z" fill={`url(#w${id})`} />
      <g className="atlas-orbit" fill="none" stroke="#cffafe" strokeWidth="1.2" opacity=".45"><ellipse cx="32" cy="31" rx="25" ry="10" /><ellipse cx="32" cy="31" rx="11" ry="25" /></g>
      <path d="M12.5 18.5c6.6-8.4 17.7-11.2 27.7-7.4-8.4 2.1-13.8 7.3-17.2 14.8-4.3-.4-7.7-2.8-10.5-7.4Z" fill="#164e63" opacity=".8" />
      <path d="M17.4 25.5c3.1-2.3 6.8-2.5 9.8-.7M37 24.8c3.3-1.8 7-1.3 9.5 1.1" fill="none" stroke="#083344" strokeWidth="2" strokeLinecap="round" />
      <g className="atlas-eye"><ellipse cx="23" cy="31" rx="5.5" ry="6.5" fill="#ecfeff" /><circle className="atlas-pupil" cx="24" cy="32" r="2.6" fill="#083344" /><circle cx="25" cy="30.8" r=".8" fill="white" /></g>
      <g className="atlas-eye"><ellipse cx="42" cy="31" rx="5.5" ry="6.5" fill="#ecfeff" /><circle className="atlas-pupil" cx="43" cy="32" r="2.6" fill="#083344" /><circle cx="44" cy="30.8" r=".8" fill="white" /></g>
      <path d="M22 42.5c2.2 8.4 17.8 8.7 21-.1-2.8 1.7-6.3 2.7-10.6 2.7-4.1 0-7.6-.9-10.4-2.6Z" fill="#064e3b" opacity=".86" />
      <path d="M27.1 41.8c2.6 2.1 7.9 2.2 10.7-.1" fill="none" stroke="#d1fae5" strokeWidth="1.8" strokeLinecap="round" />
      <path d="m52 8.5 1.2 3.1 3.1 1.2-3.1 1.2-1.2 3.2-1.2-3.2-3.1-1.2 3.1-1.2L52 8.5Z" fill="#d1fae5" />
    </svg>
  </span>;
}

function WeatherCloud({ className }: { className: string }) {
  return <svg viewBox="0 0 48 48" className={className} aria-hidden><path d="M15 36a7 7 0 0 1-.5-14 10 10 0 0 1 19.3 2.4A6 6 0 0 1 33 36z" fill="#d8dee9" /></svg>;
}

/* ───────────────────────── Painéis (mesmo markup do app) ───────────────────────── */

const Ai = () => <Sparkles size={10} aria-label="Resumo por IA" className="inline shrink-0 text-[#ff72ba]" />;
const titleCase = (value: string) => value.replace(/(^|\s|-)\S/g, letter => letter.toUpperCase());

function Stat({ icon, value, label, target }: { icon: React.ReactNode; value: number | string; label: string; target?: string }) {
  return <button type="button" data-t={target} className="flex min-w-0 flex-1 items-center gap-2 rounded-2xl bg-white/[.06] px-3 py-2 text-left transition-colors">
    <span className="text-[#ff72ba]">{icon}</span>
    <span className="min-w-0"><span className="block text-base font-semibold leading-none tabular-nums">{value}</span><span className="mt-0.5 block truncate text-[10px] text-white/45">{label}</span></span>
  </button>;
}
function Heading({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return <p className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[.12em] text-white/40"><span className="text-[#ff72ba]">{icon}</span>{children}</p>;
}

function HomePanel({ now, nati }: { now: Date; nati: boolean }) {
  const h = now.getHours();
  const greeting = h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
  return <section aria-label="Resumo do dia" className="mx-4 mb-4 rounded-[22px] bg-[#1c1c1e] p-4 text-white sm:mx-5">
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-end gap-2">
        <div className={`nati-companion ${nati ? "speaking" : ""}`}>
          {nati && <button type="button" className="nati-bubble" aria-live="polite"><span className="text-[11px] leading-relaxed">{NATI_SAYS}</span></button>}
          <button type="button" className="nati-avatar-btn" aria-label="Conversar com a Nati"><NatiAvatar size={42} active={nati} /></button>
        </div>
        <div className="min-w-0 pb-1.5"><h2 className="truncate text-base font-semibold">{greeting}, Alex!</h2><p className="text-[11px] text-white/45">{titleCase(now.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" }))}</p></div>
      </div>
      <div className="flex min-w-0 shrink-0 flex-col items-end gap-1.5 self-start">
        <button type="button" className="flex max-w-full items-center gap-1.5 rounded-full bg-white/[.06] py-0.5 pl-1.5 pr-2.5 text-left text-[11px]">
          <WeatherCloud className="h-5 w-5 shrink-0" /><strong className="shrink-0 font-semibold tabular-nums text-white">30°</strong><span className="min-w-0 truncate text-white/55">Nublado · Nova Iguaçu</span>
        </button>
      </div>
    </div>
    <div className="mt-3 flex gap-2">
      <Stat icon={<CalendarDays size={16} />} value={0} label="reuniões hoje" />
      <Stat icon={<CheckCircle2 size={16} />} value={2} label="tarefas pendentes" />
      <Stat icon={<Mail size={16} />} value={4} label="e-mails não lidos" target="stat-email" />
      <Stat icon={<Bell size={16} />} value={3} label="notificações" />
    </div>
    <button type="button" className="mt-2.5 flex w-full items-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#ff2194]/25 to-[#ff2194]/5 px-3 py-2 text-left">
      <Clock size={15} className="shrink-0 text-[#ff72ba]" />
      <span className="min-w-0 flex-1 truncate text-xs"><span className="font-semibold">Próxima tarefa</span> · Conferir entregas previstas</span><span className="shrink-0 text-[11px] tabular-nums text-[#ff8cc8]">12:00 · agora</span>
    </button>
    <div className="mt-3 grid gap-3 sm:grid-cols-2">
      <div className="min-w-0">
        <Heading icon={<Megaphone size={12} />}>Comunicados</Heading>
        <ul className="space-y-2">
          <li className="cursor-pointer border-l-2 border-[#ff2194]/60 pl-2.5"><p className="truncate text-xs font-semibold">COMUNICADO ENTREGA CESTA BÁSICA</p><p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-white/55"><Ai /> Retire sua cesta básica nos dias 11, 12 e 13/11/2026, das 11h às 14h, apresentando documento com foto.</p></li>
          <li className="cursor-pointer border-l-2 border-[#ff2194]/60 pl-2.5"><p className="truncate text-xs font-semibold">AVRO na Professional Fair 2026!</p><p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-white/55"><Ai /> A AVRO participará da Professional Fair de 17 a 20 de outubro com lançamentos e novidades.</p></li>
        </ul>
      </div>
      <div className="min-w-0">
        <Heading icon={<Mail size={12} />}>E-mails</Heading>
        <ul className="space-y-2">
          <li className="border-l-2 border-sky-400/60 pl-2.5"><p className="truncate text-xs font-semibold">Rafael Martins</p><p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-white/55"><Ai /> Pergunta o status da nota fiscal 120984 e precisa atualizar a previsão de recebimento.</p></li>
          <li className="border-l-2 border-sky-400/60 pl-2.5"><p className="truncate text-xs font-semibold">Ana Souza</p><p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-white/55"><Ai /> Resume os próximos passos comerciais da semana.</p></li>
        </ul>
      </div>
    </div>
    <button type="button" className="mt-3 flex w-full items-center gap-2 rounded-xl bg-white/[.05] px-3 py-1.5 text-left">
      <Bell size={12} className="shrink-0 text-violet-300" />
      <span className="min-w-0 flex-1 truncate text-[11px]"><span className="font-semibold">Novo Chamado de Suporte 🚀</span><span className="text-white/45"> · O chamado #710 (Carregador de notebook não carrega) foi aberto e requer atenção.</span></span>
    </button>
  </section>;
}

type Msg = { sender: string; date: string; subject: string; cat: "Trabalho" | "Financeiro" | "Sistemas"; summary: string; target?: string };
const MESSAGES: Msg[] = [
  { sender: "Rafael Martins", date: "12/11", subject: "Status da nota fiscal 120984", cat: "Trabalho", summary: "Pergunta o status da nota fiscal 120984 e precisa atualizar a previsão de recebimento.", target: "mail-row" },
  { sender: "Ana Souza", date: "12/11", subject: "Resumo comercial", cat: "Trabalho", summary: "Resume os próximos passos comerciais da semana." },
  { sender: "Financeiro Natuhair", date: "11/11", subject: "Fechamento do mês — conferência", cat: "Financeiro", summary: "Solicita a conferência dos lançamentos antes do fechamento mensal." },
  { sender: "noreplay@natuhair.ind.br", date: "11/11", subject: "Novo Chamado de Suporte 🚀", cat: "Sistemas", summary: "Um novo chamado foi aberto no portal e requer atenção." },
];

function EmailPanel({ filter, hoverRow }: { filter: Filter; hoverRow: boolean }) {
  const counts = { Trabalho: 2, Financeiro: 1, Sistemas: 1 };
  const cats = ["Todos", "Trabalho", "Financeiro", "Sistemas"] as const;
  const visible = MESSAGES.filter(m => filter === "Todos" || m.cat === filter);
  return <div className="mx-4 mb-4 rounded-[22px] bg-[#1c1c1e] px-4 py-4 text-white sm:mx-5 sm:px-5">
    <div className="mb-3 flex items-center justify-between gap-3">
      <div><p className="text-[10px] font-semibold uppercase tracking-[.14em] text-white/40">E-mail corporativo</p><h2 className="mt-0.5 text-sm font-semibold">Caixa de entrada <span className="ml-1 text-white/40">· 4 não lidos</span></h2></div>
      <div className="flex gap-1"><span className="rounded-full p-2 text-white/50"><RefreshCw size={15} /></span><span className="rounded-full p-2 text-white/50"><KeyRound size={15} /></span><span className="rounded-full p-2 text-white/50"><Unplug size={15} /></span></div>
    </div>
    <div aria-label="Filtrar e-mails por categoria" className="mb-3 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]">
      {cats.map(value => <button key={value} type="button" data-t={`chip-${value}`} className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-medium transition-colors ${filter === value ? "bg-white/15 text-white" : "bg-white/[.05] text-white/45"}`}>{value}{value !== "Todos" && <span className="ml-1 tabular-nums opacity-60">{counts[value]}</span>}</button>)}
    </div>
    <div className="max-h-[310px] space-y-1 overflow-y-auto [scrollbar-width:thin]">
      {visible.map(m => <div key={m.subject} data-t={m.target} className={`flex items-center gap-1 rounded-2xl px-3 py-2.5 transition-colors ${m.target && hoverRow ? "bg-white/[.11]" : "bg-white/[.06]"}`}>
        <div className="block min-w-0 flex-1">
          <div className="flex items-center gap-2"><span className="min-w-0 flex-1 truncate text-xs font-semibold text-white">{m.sender}</span><span className="shrink-0 text-[10px] text-white/40">{m.date}</span><span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#ff2194]" /></div>
          <p className="mt-1 truncate text-xs font-medium">{m.subject}</p>
          <div className="mt-1 flex items-start gap-1.5"><span className="shrink-0 rounded-full bg-[#ff2194]/15 px-1.5 py-0.5 text-[9px] text-[#ff7dc0]">{m.cat}</span><p className="min-w-0 flex-1 truncate text-[11px] text-white/45">{m.summary}</p></div>
        </div>
        <span className="ml-1 shrink-0 rounded-full p-2 text-white/40"><Check size={14} /></span>
      </div>)}
    </div>
  </div>;
}

type Step2 = { label: string; date: string | null; done: boolean; current: boolean; icon: LucideIcon; color: string };
const JOURNEY: Step2[] = [
  { label: "Venda Emitida", date: "09/11/2026", done: true, current: false, icon: FileText, color: "bg-slate-400" },
  { label: "Coleta Realizada", date: "10/11/2026", done: true, current: false, icon: Package, color: "bg-slate-900 ring-1 ring-white/30" },
  { label: "Transferência", date: "11/11/2026", done: true, current: false, icon: Truck, color: "bg-amber-400" },
  { label: "Em Rota", date: "12/11/2026", done: true, current: true, icon: Navigation, color: "bg-violet-500" },
  { label: "Entregue", date: null, done: false, current: false, icon: ShieldCheck, color: "bg-emerald-500" },
];

function TrackingCard() {
  return <section className="rounded-2xl bg-white/[.05] px-4 py-3">
    <div className="mb-3 flex items-baseline justify-between gap-3">
      <div className="min-w-0"><h3 className="text-sm font-black italic tracking-tight">NF 120984</h3><p className="truncate text-[11px] text-white/50">Distribuidora Sol · Nova Iguaçu - RJ</p></div>
      <span className="shrink-0 rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/60">NatuHair</span>
    </div>
    <ol className="flex items-start" aria-label="Jornada da mercadoria">
      {JOURNEY.map((step, index) => {
        const Icon = step.icon; const last = index === JOURNEY.length - 1;
        return <li key={step.label} className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center">
            <span className={`relative grid h-9 w-9 shrink-0 place-items-center rounded-xl transition-all ${step.done ? `${step.color} text-white shadow-lg` : "bg-white/[.07] text-white/25"}`}><Icon size={16} />{step.current && <span aria-hidden className="absolute -inset-1 animate-pulse rounded-2xl ring-2 ring-white/40" />}</span>
            {!last && <span aria-hidden className="relative mx-1.5 h-[2px] min-w-2 flex-1 overflow-hidden rounded bg-white/10"><span className={`absolute inset-0 ${step.done ? step.color.split(" ")[0] : ""}`} /></span>}
          </div>
          <p className={`mt-1.5 pr-1 text-[9.5px] font-black uppercase leading-tight tracking-wider ${step.done ? "text-white" : "text-white/30"}`}>{step.label}</p>
          <p className="font-mono text-[10.5px] text-white/45">{step.date ?? "Pendente"}</p>
        </li>;
      })}
    </ol>
    <dl className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/[.07] pt-3 text-[11px]">
      <div><dt className="flex items-center gap-1 text-[9px] font-black uppercase tracking-widest text-[#ff2194]/70"><TrendingUp size={10} aria-hidden />Previsão de entrega</dt><dd className="font-semibold tabular-nums text-[#ff2194]">13/11/2026</dd></div>
      <div><dt className="text-[9px] font-black uppercase tracking-widest text-white/40">Coleta programada</dt><dd className="font-semibold tabular-nums">10/11/2026</dd></div>
      <div className="min-w-0"><dt className="text-[9px] font-black uppercase tracking-widest text-white/40">Transportadora</dt><dd className="truncate font-semibold">Jadlog</dd></div>
      <span className="ml-auto flex items-center gap-1.5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-emerald-400"><Check size={12} />Coleta realizada no prazo</span>
    </dl>
  </section>;
}

function SearchPanel({ query, searching, noteOpen }: { query: string; searching: boolean; noteOpen: boolean }) {
  const hasQuery = query.length > 0;
  const showNota = noteOpen && query === "120984";
  return <>
    <div role="tablist" aria-label="Tipo de busca" className="relative mx-5 mb-1 mt-0.5 grid w-fit grid-cols-2 rounded-full bg-white/[.06] p-0.5 text-xs font-semibold">
      <span aria-hidden className="absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] rounded-full bg-white/15" />
      <button type="button" role="tab" className="relative z-10 rounded-full px-4 py-1 text-white">Computador</button>
      <button type="button" role="tab" className="relative z-10 rounded-full px-4 py-1 text-white/50">Pesquisa</button>
    </div>
    <div className="px-5 pb-4 pt-1 text-white">
      <div className="flex items-center gap-3">
        <span className="block h-[42px] w-[42px] shrink-0"><AtlasAvatar size={42} active={searching} /></span>
        <label data-t="search-input" className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-white/10 bg-white/[.06] px-3 focus-within:border-[#ff2194]" style={{ borderColor: hasQuery || searching ? "#ff2194" : undefined }}>
          <Search size={15} aria-hidden className="shrink-0 text-white/45" />
          <span className="flex h-10 min-w-0 flex-1 items-center text-sm text-white">{hasQuery ? <>{query}<i className="film-caret" /></> : <span className="text-white/35">Buscar apps, arquivos, pessoas ou nota fiscal…</span>}</span>
          {searching && <span className="shrink-0 text-[11px] text-white/45">buscando…</span>}
        </label>
      </div>
      {!hasQuery && <p className="mt-3 text-[11px] leading-relaxed text-white/45">Digite para buscar; um número de nota fiscal lista as notas. ↑↓ escolher · Enter abrir · Ctrl+Enter mostrar no Explorador · Esc fechar. Use %termo% para incluir AppData e pastas ocultas.</p>}
      {query === "spotify" && <div role="listbox" aria-label="Resultados" className="mt-2 pr-1">
        <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-white/35">Sugestões</p>
        <div role="group" aria-label="Aplicativos" className="mb-1 flex flex-wrap gap-1">
          <button type="button" data-t="app-spotify" className="flex w-[104px] flex-col items-center gap-1 rounded-xl bg-white/15 px-1.5 py-2">
            <SpotifyIcon className="h-8 w-8" /><span className="w-full truncate text-center text-[11px]">Spotify</span>
          </button>
        </div>
        <div className="flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left"><Globe size={15} aria-hidden className="shrink-0 text-white/50" /><span className="min-w-0 flex-1 truncate text-[13px]">Pesquisar “spotify” na web</span><small className="shrink-0 text-[10.5px] text-white/35">navegador padrão</small></div>
      </div>}
      {showNota && <div className="custom-scrollbar mt-2 max-h-[300px] overflow-y-auto pr-1" aria-label="Notas fiscais">
        <div role="group" aria-label="Nota 120984" className="mb-1">
          <p className="px-2.5 pb-1 pt-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/35">Nota 120984</p>
          <button type="button" className="flex w-full items-center gap-2.5 rounded-lg bg-white/15 px-2.5 py-1.5 text-left transition-colors">
            <PackageSearch size={15} aria-hidden className="shrink-0 text-[#ff8cc8]" />
            <span className="shrink-0 font-mono text-[13px] font-semibold tabular-nums"><mark className="rounded bg-[#ff2194]/25 px-px text-white">120984</mark></span>
            <span className="min-w-0 flex-1 truncate text-[12px] text-white/70">Distribuidora Sol · Nova Iguaçu - RJ</span>
            <span className="shrink-0 text-[10.5px] font-semibold text-sky-300">Em rota</span>
            <ChevronDown size={13} aria-hidden className="shrink-0 rotate-180 text-white/35" />
          </button>
          <div className="mb-1 mt-1"><TrackingCard /></div>
        </div>
      </div>}
    </div>
  </>;
}

type Req = { kind: "ticket" | "material"; title: string; status: string; stage: number; stages: string[]; tone: "open" | "attention"; extra?: string; detail?: string; target?: string };
const REQS: Req[] = [
  { kind: "ticket", title: "#710 · Carregador de notebook não carrega", status: "Em atendimento", stage: 1, stages: ["Aberto", "Em atendimento", "Resolvido"], tone: "open", extra: "Hardware", detail: "O carregador não reconhece o notebook. Yan assumiu o chamado e fará a troca do equipamento.", target: "ticket-card" },
  { kind: "material", title: "2× Caneta azul, 1× Bloco de notas", status: "Aprovado", stage: 1, stages: ["Pedido", "Aprovado", "Entregue"], tone: "open", extra: "Previsão de entrega: sex., 13/11" },
];
const DOT = "bg-[#ff2194]";

function Journey({ item }: { item: Req }) {
  return <ol aria-label="Progresso" className="mt-2.5 flex items-start">
    {item.stages.map((label, index) => {
      const reached = index <= item.stage; const current = index === item.stage; const last = index === item.stages.length - 1;
      return <li key={label} className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center">
          <span className={`relative grid h-4 w-4 shrink-0 place-items-center rounded-full ${reached ? DOT : "bg-white/10"}`}>
            {reached && !current ? <Check size={10} strokeWidth={3} className="text-[#1c1c1e]" aria-hidden /> : null}
            {current && <span aria-hidden className="absolute -inset-1 animate-pulse rounded-full ring-2 ring-white/30" />}
          </span>
          {!last && <span aria-hidden className={`mx-1 h-[2px] flex-1 rounded ${index < item.stage ? DOT : "bg-white/10"}`} />}
        </div>
        <span className={`mt-1 pr-1 text-[9.5px] font-semibold leading-tight ${reached ? "text-white/80" : "text-white/30"}`}>{label}</span>
      </li>;
    })}
  </ol>;
}

function RequestsPanel({ ticketOpen }: { ticketOpen: boolean }) {
  const heading = "mb-1.5 mt-3 px-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/35 first:mt-0";
  return <div className="px-5 pb-5 pt-1 text-white">
    <div className="mb-3 flex items-center gap-2">
      <h2 className="text-sm font-semibold">Solicitações</h2>
      <span className="ml-auto grid h-7 w-7 place-items-center rounded-full bg-white/[.08] text-white/70"><RefreshCw size={13} /></span>
      <span className="grid h-7 w-7 place-items-center rounded-full bg-[#ff2194] text-white"><Plus size={15} /></span>
    </div>
    <div className="custom-scrollbar max-h-[320px] overflow-y-auto pr-1">
      <section aria-label="Hoje"><p className={heading}>Hoje</p>
        <ul className="flex flex-col gap-1.5">
          {REQS.map(item => {
            const open = item.kind === "ticket" && ticketOpen; const Icon = item.kind === "ticket" ? LifeBuoy : Boxes;
            return <li key={item.title} data-t={item.target} className={`rounded-2xl transition-colors ${open ? "bg-white/[.09]" : "bg-white/[.05]"}`}>
              <div className="w-full px-3 py-2.5 text-left">
                <div className="flex items-center gap-2.5">
                  <span aria-hidden className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${item.kind === "ticket" ? "bg-[#ff2194]/15 text-[#ff72ba]" : "bg-amber-400/15 text-amber-300"}`}><Icon size={15} /></span>
                  <span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-semibold">{item.title}</span><span className="block truncate text-[10.5px] text-white/40">{item.kind === "ticket" ? "Chamado de TI" : "Pedido de material"} · 12/11/2026</span></span>
                  <span className="shrink-0 rounded-lg bg-sky-400/15 px-2 py-0.5 text-[10px] font-bold text-sky-300">{item.status}</span>
                  <ChevronDown size={14} aria-hidden className={`shrink-0 text-white/35 transition-transform ${open ? "rotate-180" : ""}`} />
                </div>
                <Journey item={item} />
              </div>
              <div className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${open || (item.kind === "material" && false) ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}><div className="min-h-0 overflow-hidden">
                <div className="border-t border-white/[.07] px-3 pb-3 pt-2.5">
                  {item.extra && <p className="mb-1.5 text-[11px] text-white/55">{item.extra}</p>}
                  {item.detail && <p className="mb-2 line-clamp-4 whitespace-pre-line text-[11.5px] leading-snug text-white/65">{item.detail}</p>}
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white/80"><ExternalLink size={12} aria-hidden />Abrir no Connect</span>
                </div>
              </div></div>
            </li>;
          })}
        </ul>
      </section>
    </div>
  </div>;
}

function NotificationsPanel() {
  const items = [
    { icon: <Info size={15} className="text-sky-300" />, title: "Chamado #710 atualizado", content: "Yan assumiu seu chamado de TI.", ago: "agora mesmo", unread: true },
    { icon: <BellRing size={15} className="text-white/60" />, title: "Novo Chamado de Suporte 🚀", content: "O chamado #710 (Carregador de notebook não carrega) foi aberto e requer atenção.", ago: "há 8 minutos", unread: true },
    { icon: <Bell size={15} className="text-pink-300" />, title: "Pedido de material aprovado", content: "Seu pedido de material foi aprovado e entra em separação.", ago: "há 2 horas", unread: true },
  ];
  return <>
    <div role="tablist" aria-label="Origem das notificações" className="mx-5 mb-1 mt-0.5 flex w-fit gap-1 rounded-full bg-white/[.06] p-0.5 text-xs font-semibold">
      <span className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-white">Connect<span className="rounded-full bg-[#ff2194] px-1.5 text-[10px] leading-4 text-white">3</span></span>
      <span className="flex items-center gap-1.5 rounded-full px-3 py-1 text-white/50">Windows</span>
    </div>
    <div className="mx-4 mb-4 rounded-[22px] bg-[#1c1c1e] px-4 py-4 text-white sm:mx-5 sm:px-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div><p className="text-[10px] font-semibold uppercase tracking-[.14em] text-white/40">Sistema</p><h2 className="mt-0.5 text-sm font-semibold">Notificações <span className="ml-1 text-white/40">· 3 não lidas</span></h2></div>
        <div className="flex shrink-0 items-center gap-1"><span className="rounded-full p-2 text-white/50"><CheckCheck size={15} /></span><span className="rounded-full p-2 text-white/50"><Trash2 size={15} /></span></div>
      </div>
      <div className="mb-3 flex gap-1.5"><span className="shrink-0 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-medium text-white">Todas (3)</span><span className="shrink-0 rounded-full bg-white/[.05] px-2.5 py-1 text-[10px] font-medium text-white/45">Não lidas (3)</span></div>
      <div className="space-y-1">
        {items.map(n => <div key={n.title} className="flex items-start gap-2.5 rounded-2xl bg-white/[.09] px-3 py-2.5">
          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-pink-500/15">{n.icon}</span>
          <span className="block min-w-0 flex-1 text-left"><span className="block truncate text-xs font-semibold text-white">{n.title}</span><span className="mt-0.5 line-clamp-2 block text-[11px] leading-snug text-white/50">{n.content}</span><span className="mt-1 block text-[10px] text-white/35">{n.ago}</span></span>
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ff2194]" />
          <div className="flex shrink-0 gap-0.5"><span className="rounded-full p-1.5 text-white/40"><Check size={14} /></span><span className="rounded-full p-1.5 text-white/40"><Trash2 size={14} /></span></div>
        </div>)}
      </div>
    </div>
  </>;
}

function SpotifyIcon({ className }: { className: string }) {
  return <svg viewBox="0 0 48 48" className={className} aria-hidden><circle cx="24" cy="24" r="22" fill="#1ed760" /><g fill="none" stroke="#0b0b0b" strokeLinecap="round"><path d="M11.5 18.5c8.5-2.6 18.5-1.8 26 2.6" strokeWidth="3.6" /><path d="M13 25.5c7-2 15-1.3 21 2.2" strokeWidth="3" /><path d="M14.5 31.8c5.5-1.5 11.5-1 16.3 1.7" strokeWidth="2.4" /></g></svg>;
}

type Contact = { name: string; sector: string; ramal: string; status: "online" | "away" | "offline"; hue: string };
const CONTACTS: Contact[] = [
  { name: "Yan Ferreira", sector: "TI", ramal: "201", status: "online", hue: "#8b5cf6" },
  { name: "Camila Andrade", sector: "Atendimento", ramal: "298", status: "online", hue: "#06b6d4" },
  { name: "Carlos Reis", sector: "Logística", ramal: "210", status: "away", hue: "#f59e0b" },
  { name: "Ana Souza", sector: "Comercial", ramal: "187", status: "online", hue: "#ec4899" },
  { name: "Marina Lopes", sector: "Comercial", ramal: "145", status: "online", hue: "#10b981" },
  { name: "Rafael Martins", sector: "Financeiro", ramal: "132", status: "offline", hue: "#6366f1" },
  { name: "Beatriz Nunes", sector: "RH", ramal: "154", status: "away", hue: "#f43f5e" },
];
const DOTC = { online: "bg-emerald-400", away: "bg-amber-400", offline: "bg-white/30" };
const shortName = (n: string) => { const p = n.split(/\s+/); return p.length > 1 ? p[0] + " " + p[p.length - 1] : n; };
function Avatar({ c, size }: { c: Contact; size: number }) {
  return <span className="relative shrink-0"><span className="grid place-items-center rounded-full font-bold text-white" style={{ width: size, height: size, background: c.hue, fontSize: size * 0.4 }}>{c.name[0]}</span><span className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#1c1c1e] ${DOTC[c.status]}`} /></span>;
}

function RamaisPanel({ rq, copied, favNames }: { rq: string; copied: boolean; favNames: string[] }) {
  const favs = favNames.map(n => CONTACTS.find(c => c.name === n)!).filter(Boolean);
  const q = rq.trim().toLowerCase();
  const results = CONTACTS.filter(c => !favs.includes(c)).filter(c => !q || `${c.name} ${c.sector} ${c.ramal}`.toLowerCase().includes(q));
  return <div className="px-5 pb-5 pt-1 text-white">
    <div className="flex items-center gap-2">
      <label data-t="ramais-input" className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-white/10 bg-white/[.06] px-3" style={{ borderColor: rq ? "#ff2194" : undefined }}>
        <Search size={15} aria-hidden className="shrink-0 text-white/45" />
        <span className="flex h-10 min-w-0 flex-1 items-center text-sm text-white">{rq ? <>{rq}<i className="film-caret" /></> : <span className="text-white/35">Buscar por nome, setor ou ramal…</span>}</span>
      </label>
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/[.06] text-white/60"><RefreshCw size={14} /></span>
    </div>
    <section aria-label="Favoritos" className="mt-3">
      <p className="mb-1.5 flex items-center justify-between px-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/35"><span>Favoritos</span><span className="tabular-nums">{favs.length}/5</span></p>
      <ul className="grid min-h-[78px] grid-cols-5 gap-1.5">
        {favs.map(c => <li key={c.name} className="relative"><div className="flex w-full flex-col items-center gap-1 rounded-xl bg-white/[.06] px-1.5 py-2"><Avatar c={c} size={30} /><span className="w-full truncate text-center text-[11px] font-semibold">{shortName(c.name)}</span><span className="font-mono text-[13px] font-bold text-[#ff2194]">{c.ramal}</span></div><span className="absolute right-1 top-1 text-[#facc15] opacity-70"><Star size={12} fill="currentColor" /></span></li>)}
      </ul>
    </section>
    <section aria-label="Lista de ramais" className="mt-3">
      <ul className="flex max-h-[170px] flex-col gap-0.5 overflow-hidden pr-1">
        {results.map(c => { const hit = q && c.name.toLowerCase().includes(q); return <li key={c.name} data-t={hit ? "ramal-row" : undefined} className={`flex items-center gap-2.5 rounded-lg px-2 py-1.5 ${hit ? "bg-white/[.07]" : ""}`}>
          <Avatar c={c} size={26} />
          <span className="flex min-w-0 flex-1 items-center gap-2 text-left"><span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-semibold">{c.name}</span><span className="block truncate text-[10.5px] text-white/40">{c.sector}</span></span>
            <span className={`flex shrink-0 items-center gap-1 font-mono font-bold tabular-nums ${hit ? "text-[19px] text-[#ff2194]" : "text-[13px]"}`}>{hit && copied ? <><Check size={12} aria-hidden className="text-emerald-400" /><span className="font-sans text-[11px] font-semibold text-emerald-400">copiado</span></> : <><PhoneIcon size={11} aria-hidden className="text-white/30" />{c.ramal}</>}</span></span>
          <span className="p-1 text-white/30"><Mail size={14} /></span><span data-t={hit ? "ramal-star" : undefined} className={`p-1 transition-colors ${hit ? "text-[#facc15]" : "text-white/25"}`}><Star size={14} /></span>
        </li>; })}
      </ul>
    </section>
  </div>;
}

const fmt = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
/** Cor predominante da capa (mesma regra do player do Stache: amostra 32×32, ignora claros, escuros e cinza). */
function dominantColor(source: string): Promise<{ accent: string; raw: string } | null> {
  return new Promise(resolve => {
    const image = new Image();
    image.onload = () => {
      try {
        const canvas = document.createElement("canvas"); canvas.width = 32; canvas.height = 32;
        const context = canvas.getContext("2d", { willReadFrequently: true }); if (!context) return resolve(null);
        context.drawImage(image, 0, 0, 32, 32);
        const pixels = context.getImageData(0, 0, 32, 32).data;
        const buckets = new Map<string, { count: number; r: number; g: number; b: number }>();
        for (let index = 0; index < pixels.length; index += 16) {
          const [r, g, b, alpha] = [pixels[index], pixels[index + 1], pixels[index + 2], pixels[index + 3]];
          const max = Math.max(r, g, b); const min = Math.min(r, g, b);
          if (alpha < 180 || max < 30 || min > 235 || max - min < 18) continue;
          const key = `${r >> 5}-${g >> 5}-${b >> 5}`;
          const bucket = buckets.get(key) ?? { count: 0, r: 0, g: 0, b: 0 };
          bucket.count += 1; bucket.r += r; bucket.g += g; bucket.b += b; buckets.set(key, bucket);
        }
        const winner = [...buckets.values()].sort((a, b) => b.count - a.count)[0]; if (!winner) return resolve(null);
        const channel = (value: number) => Math.round(Math.min(220, Math.max(45, value / winner.count)));
        const hex = (fn: (v: number) => number) => `#${[winner.r, winner.g, winner.b].map(v => fn(v).toString(16).padStart(2, "0")).join("")}`;
        resolve({ accent: hex(channel), raw: hex(v => Math.round(Math.min(255, v / winner.count))) });
      } catch { resolve(null); }
    };
    image.onerror = () => resolve(null);
    image.src = source;
  });
}
function MediaPanel({ playing, elapsed, accent }: { playing: boolean; elapsed: number; accent: string }) {
  const progress = Math.min(1, elapsed / TRACK.duration);
  const control = "grid h-8 w-8 place-items-center rounded-full bg-white/[.08] text-white/75";
  return <div className="relative grid grid-cols-[96px_minmax(0,1fr)_auto] items-center gap-4 px-5 pb-5 pt-1" style={{ "--accent": accent } as React.CSSProperties}>
    <div aria-hidden className="pointer-events-none absolute inset-x-[5%] -bottom-20 top-[35%] opacity-90" style={{ background: "radial-gradient(ellipse, color-mix(in srgb, var(--accent) 22%, transparent), transparent 66%)" }} />
    <div aria-hidden className="relative grid h-24 w-24 place-items-center overflow-hidden rounded-[10px]" style={{ background: "linear-gradient(145deg, color-mix(in srgb, var(--accent) 78%, #fff), color-mix(in srgb, var(--accent) 48%, #09090b))", boxShadow: "0 8px 24px color-mix(in srgb, var(--accent) 34%, transparent)" }}><img src="/stache-film/capa-snooze.jpg" alt="" className="h-full w-full object-cover" /></div>
    <div className="relative z-10 flex min-w-0 flex-col gap-[7px]">
      <div className="flex min-w-0 flex-col gap-px"><strong className="truncate text-[13px] font-semibold">{TRACK.title}</strong><span className="truncate text-[11.5px] text-white/60">{TRACK.artist} · {TRACK.album}</span></div>
      <div role="progressbar" className="h-1 overflow-hidden rounded-sm bg-white/[.12]"><span className="block h-full w-full origin-left rounded-[inherit] bg-white/90 transition-transform duration-500 ease-linear" style={{ transform: `scaleX(${progress})` }} /></div>
      <div className="flex justify-between font-mono text-[10px] tabular-nums text-white/40"><span>{fmt(elapsed)}</span><span>{fmt(TRACK.duration)}</span></div>
    </div>
    <div className="relative z-10 flex items-center gap-1.5">
      <span className={control}><SkipBack size={15} fill="currentColor" /></span>
      <span data-t="pause-btn" className="grid h-[42px] w-[42px] place-items-center rounded-full bg-white/95 text-[#050506]">{playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}</span>
      <span className={control}><SkipForward size={15} fill="currentColor" /></span>
    </div>
  </div>;
}

function MediaCapsule({ playing, accent }: { playing: boolean; accent: string }) {
  return <>
    <span aria-hidden className="grid h-5 w-5 shrink-0 place-items-center overflow-hidden rounded-md text-xs font-bold" style={{ background: `color-mix(in srgb, ${accent} 78%, #161618)` }}><img src="/stache-film/capa-snooze.jpg" alt="" className="h-full w-full object-cover" /></span>
    <span className="min-w-0 flex-1 truncate text-xs font-semibold text-white">{TRACK.title}</span>
    <div aria-hidden className={`nh-wave flex h-3.5 shrink-0 items-center justify-end gap-0.5 ${playing ? "" : "nh-wave--paused"}`}><i /><i /><i /><i /></div>
  </>;
}

function SpotifyWindow({ s, accent }: { s: Film; accent: string }) {
  const progress = Math.min(1, s.elapsed / TRACK.duration);
  return <div className={`absolute left-1/2 top-[14%] z-10 w-[min(760px,calc(100vw-48px))] -translate-x-1/2 overflow-hidden origin-bottom rounded-xl border border-white/10 bg-[#121212] text-white shadow-[0_30px_90px_rgba(20,16,30,.35)] transition-[opacity,translate,scale] duration-[650ms] ease-[cubic-bezier(0.5,0,0.75,0)] ${s.spotify ? "opacity-100" : s.min ? "pointer-events-none translate-y-[70vh] scale-[.12] opacity-0" : "pointer-events-none translate-y-3 opacity-0"}`} style={{ fontFamily: '"Segoe UI", Arial, sans-serif' }}>
    <div className="flex items-center gap-2 border-b border-white/10 bg-black px-4 py-2.5"><SpotifyIcon className="h-5 w-5" /><b className="text-sm">Spotify</b><span className="ml-auto flex items-center gap-1 text-white/70"><button type="button" data-t="min-btn" aria-label="Minimizar" className="grid h-7 w-9 place-items-center rounded hover:bg-white/10"><Minus size={16} /></button><span className="grid h-7 w-9 place-items-center"><Square size={12} /></span><span className="grid h-7 w-9 place-items-center"><X size={16} /></span></span></div>
    <div className="flex items-center gap-6 px-8 py-8" style={{ background: `linear-gradient(180deg, color-mix(in srgb, ${accent} 88%, #0b0b0b), #121212)` }}>
      <div className="grid h-44 w-44 shrink-0 place-items-center rounded-lg shadow-2xl" style={{ background: "#222" }}><img src="/stache-film/capa-snooze.jpg" alt="" className="h-full w-full rounded-lg object-cover" /></div>
      <div className="min-w-0"><p className="text-xs font-bold uppercase tracking-wider text-white/70">Música</p><h3 className="mt-1 text-6xl font-black tracking-tight">{TRACK.title}</h3><p className="mt-3 text-sm text-white/80"><b>{TRACK.artist}</b> · {TRACK.album}</p></div>
    </div>
    <div className="px-8 pb-6 pt-4">
      <div className="flex items-center gap-4">
        <button type="button" data-t="play-btn" className="grid h-14 w-14 place-items-center rounded-full bg-[#1ed760] text-black shadow-lg">{s.playing ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="translate-x-px" />}</button>
        <div className="min-w-0 flex-1"><div className="h-1 overflow-hidden rounded bg-white/20"><span className="block h-full w-full origin-left bg-[#1ed760] transition-transform duration-1000 ease-linear" style={{ transform: `scaleX(${progress})` }} /></div><div className="mt-1 flex justify-between font-mono text-[11px] text-white/50"><span>{fmt(s.elapsed)}</span><span>{fmt(TRACK.duration)}</span></div></div>
      </div>
    </div>
  </div>;
}

function Tagline({ tag, dark = false }: { tag: 0 | 1 | 2 | 3 | 4 | 5; dark?: boolean }) {
  const show = tag > 0;
  const last = useRef<[string, string]>(TAGLINES[1]);
  if (tag) last.current = TAGLINES[tag];
  return <div aria-live="polite" className={`pointer-events-none absolute inset-0 z-[100] grid place-items-center px-6 text-center transition-[opacity,backdrop-filter,background-color] duration-[900ms] ease-[cubic-bezier(0.32,0.72,0,1)] ${show ? (dark ? "bg-black/45 opacity-100 backdrop-blur-2xl" : "bg-white/50 opacity-100 backdrop-blur-2xl") : "bg-white/0 opacity-0 backdrop-blur-0"}`} style={{ color: dark ? "#fff" : "#1d1d1f" }}>
    <div className={`transition-transform duration-[900ms] ease-[cubic-bezier(0.32,0.72,0,1)] ${show ? "translate-y-0 scale-100" : "translate-y-6 scale-95"}`}>
      <p className="text-[clamp(34px,5vw,80px)] font-black leading-[1.05] tracking-tight">{last.current[0]}</p>
      <p className="text-[clamp(34px,5vw,80px)] font-black leading-[1.05] tracking-tight text-[#ff2194]">{last.current[1]}</p>
    </div>
  </div>;
}

/** Relógio de uma música: usa o tempo real do áudio; sem áudio, segue pelo relógio normal. */
function makeClockFn(get: () => number | null) {
  const w0 = performance.now(); let started = false; let last = 0;
  return () => {
    const st = get();
    if (st !== null && st > 0.05) { started = true; last = st; return st; }
    if (started) return last;
    const wall = (performance.now() - w0) / 1000;
    return wall < 1.8 ? 0 : wall - 1.8;
  };
}

/** Final: conquistas, wallpapers, agenda e abertura. Tempos em ms desde que a trilha volta do início; encaixam em meia batida (92 BPM). */
function buildFinale(): { steps: Step[]; sounds: [number, SfxName][] } {
  const steps: Step[] = []; const sounds: [number, SfxName][] = [];
  const grid = 60000 / THEME_BEAT.bpm / 4; const off = THEME_BEAT.offset * 1000; // encaixa em 1/4 de batida
  const K = 0.55; // o final corre a 55% do tempo original
  const snap = (m: number) => Math.max(0, Math.round((m * K - off) / grid) * grid + off);
  const at = (ms: number, patch: Partial<Film>, sfx?: SfxName) => { const m = snap(ms); steps.push([m, () => patch]); if (sfx) sounds.push([m, sfx]); };
  const click = (ms: number, patch: Partial<Film> = {}, sfx: SfxName = "click") => { const m = snap(ms); steps.push([m, s => ({ ...patch, click: s.click + 1 })]); sounds.push([m, sfx]); };

  // 1) Notificação de conquista na cápsula
  at(0, { cursor: "away", open: false, music: false }, "close");
  at(1800, { achNotice: true }, "alert");
  at(4500, { cursor: "notch" });
  at(5600, { open: true, tab: TAB.achievements, achNotice: false, achView: "conquistas" }, "open");
  // 2) As 30 conquistas do stache, uma a cada meia batida
  for (let i = 1; i <= 30; i++) { const m = snap(6800) + (i - 1) * 150; steps.push([m, () => ({ ach: i })]); sounds.push([m, "ach"]); }
  { const m = snap(6800) + 29 * 150 + 250; sounds.push([m, "fanfare"]); }
  // 3) Aba Wallpapers: os prêmios
  at(17500, { cursor: "ach-wallpapers" });
  click(18700, { achView: "wallpapers", wpScroll: 0 }, "tab");
  at(19900, { tagline: 3 }, "found");
  at(23200, { tagline: 0 });
  at(23700, { wpScroll: 1 }, "open");
  at(25100, { wpScroll: 0 });
  at(25900, { tagline: 4 }, "found");
  at(29500, { tagline: 0 });
  at(30300, { cursor: "wp-stache" });
  click(31500, { wpApplied: true, wall: true }, "found");
  // 4) Agenda: conclui a tarefa e cria o evento de lançamento
  at(33900, { cursor: "tab-agenda" });
  click(35100, { tab: TAB.agenda }, "tab");
  at(36300, { cursor: "cal-task-check" });
  click(37500, { calDone: true }, "found");
  at(39100, { cursor: "cal-plus" });
  click(40300, { calMenu: true }, "tab");
  at(41500, { cursor: "cal-menu-event" });
  click(42700, { calMenu: false, calEditor: true }, "tab");
  at(43900, { cursor: "cal-title" });
  click(44900, {}, "click");
  const start = snap(45300);
  EVENT_TITLE.split("").forEach((_, n) => { const m = start + n * 32; steps.push([m, () => ({ calTitle: EVENT_TITLE.slice(0, n + 1) })]); if (n % 2 === 0) sounds.push([m, "key"]); });
  at(47500, { calFill: 1 }, "tab");
  at(48150, { calFill: 2 }, "tab");
  at(48800, { calFill: 3 }, "tab");
  at(49800, { cursor: "cal-submit" });
  click(51000, { calEditor: false, calCreated: true }, "found");
  // 5) Recolhe o stache: nome, lançamento e ícone; depois a logo do Connect
  at(53200, { cursor: "away" });
  at(53800, { open: false }, "close");
  at(55000, { tagline: 5 }, "found");
  at(58900, { tagline: 0 });
  at(59500, { splash: 1 }, "intro");
  at(64900, { splash: 2 }, "found");
  at(69400, { replay: true });
  return { steps, sounds };
}

function agentAvatar(i: number, size: number, active: boolean) {
  return i === 0 ? <NatiAvatar size={size} active={active} /> : i === 1 ? <AtlasAvatar size={size} active={active} /> : i === 2 ? <Hermes size={size} active={active} /> : <Pierre size={size} active={active} />;
}

const AGENT_CARDS = [
  { name: "Nati", role: "Secretária", color: "#ff2194", text: "Organiza sua agenda, tarefas, e-mails e chamados de TI.", avatar: (size: number) => <NatiAvatar size={size} active /> },
  { name: "Atlas", role: "Pesquisador", color: "#06b6d4", text: "Pesquisa na web, calcula e traz os fatos com as fontes.", avatar: (size: number) => <AtlasAvatar size={size} active /> },
  { name: "Hermes", role: "Operações", color: "#f59e0b", text: "Consulta notas fiscais, vendas e o status das entregas.", avatar: (size: number) => <Hermes size={size} /> },
  { name: "Pierre", role: "Redação", color: "#8b5cf6", text: "Corrige, formata e melhora seus textos e e-mails.", avatar: (size: number) => <Pierre size={size} /> },
];
const BEATS_PER_AGENT = 8;

/** Apresenta cada agente no compasso de EoO: fundo desfocado, avatar animado pulsando na batida. */
function AgentIntro({ active, onDone }: { active: boolean; onDone: () => void }) {
  const [idx, setIdx] = useState(-1);
  const pulse = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const done = useRef(onDone); done.current = onDone;
  useEffect(() => {
    if (!active) { setIdx(-1); return; }
    const beat = 60 / BEAT.bpm; const bar = beat * 4;
    const t0 = songTime();
    const clock0 = performance.now();
    const now = () => { const st = songTime(); return st ?? (t0 ?? 0) + (performance.now() - clock0) / 1000; };
    // Começa no próximo compasso (com pelo menos ~1 s de folga).
    const start = BEAT.offset + Math.ceil((now() + 1 - BEAT.offset) / bar) * bar;
    let raf = 0; let last = -2;
    const tick = () => {
      const t = now(); const beats = (t - start) / beat;
      const i = beats < 0 ? -1 : Math.floor(beats / BEATS_PER_AGENT);
      if (i >= AGENT_CARDS.length) { setIdx(-1); done.current(); return; }
      if (i !== last) { last = i; setIdx(i); }
      if (beats >= 0) {
        const phase = beats - Math.floor(beats);                 // 0 na batida, sobe até 1
        const kick = Math.exp(-phase * 5);                        // pico na batida e decai
        const down = Math.floor(beats) % 4 === 0 ? 1.6 : 1;       // tempo forte do compasso
        if (pulse.current) pulse.current.style.transform = `scale(${1 + 0.07 * kick * down})`;
        if (glow.current) { glow.current.style.opacity = String(0.55 + 0.45 * kick); glow.current.style.transform = `scale(${1 + 0.18 * kick * down})`; }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active]);
  const show = active && idx >= 0;
  const card = AGENT_CARDS[Math.max(0, idx)];
  return <div aria-live="polite" className={`pointer-events-none absolute inset-0 z-[100] grid place-items-center px-6 text-center transition-[opacity,backdrop-filter,background-color] duration-[600ms] ease-[cubic-bezier(0.32,0.72,0,1)] ${show ? "bg-white/55 opacity-100 backdrop-blur-2xl" : "bg-white/0 opacity-0 backdrop-blur-0"}`} style={{ color: "#1d1d1f" }}>
    <div key={idx} className="agent-in flex flex-col items-center">
      <div className="relative grid place-items-center" style={{ width: 300, height: 300 }}>
        <div ref={glow} aria-hidden className="absolute inset-[6%] rounded-full blur-3xl" style={{ background: `radial-gradient(circle, ${card.color}88, transparent 68%)` }} />
        <div ref={pulse} className="relative">{card.avatar(240)}</div>
      </div>
      <p className="mt-2 text-[clamp(44px,6vw,92px)] font-black leading-none tracking-tight">{card.name}</p>
      <p className="mt-2 text-[clamp(18px,2vw,30px)] font-black uppercase tracking-[.22em]" style={{ color: card.color }}>{card.role}</p>
      <p className="mt-4 max-w-[760px] text-[clamp(18px,2vw,28px)] font-semibold leading-snug text-black/70">{card.text}</p>
    </div>
  </div>;
}

function PanelSlot({ show, children }: { show: boolean; children: React.ReactNode }) {
  return <div className={`grid transition-[grid-template-rows,opacity] duration-[700ms] ease-[cubic-bezier(0.32,0.72,0,1)] ${show ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`} inert={!show}><div className="min-h-0 overflow-hidden">{children}</div></div>;
}

/* ───────────────────────── Notch ───────────────────────── */

type TabDef = { id: number; label: string; icon: LucideIcon; badge?: number };
const TABS: TabDef[] = [
  { id: 0, label: "Início", icon: Home }, { id: 1, label: "Agenda", icon: CalendarDays }, { id: 2, label: "E-mail", icon: Mail, badge: 4 }, { id: 3, label: "Agentes", icon: MessageCircle },
  { id: 4, label: "Buscar", icon: Search }, { id: 5, label: "Solicitações", icon: ClipboardList }, { id: 6, label: "Ramais", icon: Phone }, { id: 7, label: "Transferência", icon: Send },
  { id: 11, label: "Mídia", icon: Music2 },
  { id: 8, label: "Clima", icon: CloudSun }, { id: 9, label: "Notificações", icon: Bell, badge: 3 }, { id: 10, label: "Conquistas", icon: Star },
];
const TAB_TARGET: Record<number, string> = { [TAB.email]: "tab-email", [TAB.search]: "tab-search", [TAB.requests]: "tab-requests", [TAB.ramais]: "tab-ramais", [TAB.transfer]: "tab-transfer", [TAB.media]: "tab-media", [TAB.agenda]: "tab-agenda", [TAB.agents]: "tab-agents" };

function Notch({ s, now, demo, accent }: { s: Film; now: Date; demo: Demo | null; accent: string }) {
  const clock = now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  const parts = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short" }).formatToParts(now);
  const month = (parts.find(p => p.type === "month")?.value ?? "").replace(".", "");
  const date = `${parts.find(p => p.type === "day")?.value} de ${month.charAt(0).toLocaleUpperCase("pt-BR")}${month.slice(1)}`;
  const { open, tab, notice } = s;
  const closedMedia = !open && s.music && !notice && !s.achNotice && s.cap === "none";
  const width = open ? "w-[min(760px,calc(100vw-2rem))]" : (notice || s.achNotice) ? "w-[min(430px,calc(100vw-2rem))]" : s.cap !== "none" ? "w-[min(330px,calc(100vw-2rem))]" : closedMedia ? "w-[280px]" : "w-[170px]";
  const visible = s.stage !== "white";
  return <div data-t="notch" className={`dynamic-notch-curves absolute left-1/2 top-0 z-50 -translate-x-1/2 transition-[width] duration-[700ms] ease-[cubic-bezier(0.32,0.72,0,1)] ${width} ${s.stage === "capsule" ? "stache-arrive" : ""}`} style={{ opacity: visible ? undefined : 0 }}>
    <div className={`relative overflow-hidden rounded-t-none bg-[#09090b] text-white shadow-[0_18px_48px_rgba(24,20,28,.3)] transition-[border-radius] duration-[700ms] ease-[cubic-bezier(0.32,0.72,0,1)] ${open ? "rounded-b-[24px]" : "rounded-b-[16px]"} ${!open && (notice || s.achNotice || s.cap === "offer") ? "notch-alert-system" : ""}`}>
      {open && <div className="absolute right-3 top-3 z-10 flex items-center gap-1">
        <span className="flex h-8 w-8 items-center justify-center rounded-full text-white/50"><RotateCw size={15} /></span>
        <span className="relative flex h-8 w-8 items-center justify-center rounded-full ring-1 ring-white/15"><span className="grid h-7 w-7 place-items-center rounded-full bg-[#ff2194] text-[11px] font-bold text-white">A</span><span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#1c1c1e] bg-emerald-400" /></span>
        <span className="flex h-8 w-8 items-center justify-center rounded-full text-white/50"><X size={17} /></span>
      </div>}
      <div className={`flex items-center transition-[height,padding] duration-[700ms] ease-[cubic-bezier(0.32,0.72,0,1)] ${open ? "h-14 px-3" : "h-6 px-4"}`}>
        {!open ? <div className="flex w-full items-center justify-center gap-2 text-left">
          {s.cap !== "none" ? <TransferCapsule cap={s.cap} pct={s.pct} /> : closedMedia ? <MediaCapsule playing={s.playing} accent={accent} /> : <>
            <span className="shrink-0 whitespace-nowrap text-xs font-bold tabular-nums text-white">{clock}</span>
            <span className="shrink-0 whitespace-nowrap text-[11px] font-normal text-white/45">{date}</span>
          </>}
          {notice && <>
            <span aria-hidden className="h-3 w-px shrink-0 bg-white/20" />
            <Bell size={13} aria-hidden className="notch-alert-shake shrink-0 text-violet-300" />
            <span className="min-w-0 flex-1 truncate text-xs text-white/80">Yan assumiu seu chamado de TI</span>
            <span className="shrink-0 rounded-full bg-violet-400/20 px-2 py-0.5 text-[10px] font-semibold text-violet-300">Aviso</span>
          </>}
          {s.achNotice && <>
            <span aria-hidden className="h-3 w-px shrink-0 bg-white/20" />
            <Star size={13} aria-hidden className="notch-alert-shake shrink-0 fill-amber-300 text-amber-300" />
            <span className="min-w-0 flex-1 truncate text-xs text-white/80">Conquista desbloqueada · 👋 Bem-vindo ao stache</span>
            <span className="shrink-0 rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-semibold text-amber-300">Nova</span>
          </>}
        </div> : <nav aria-label="Itens da ilha" className="flex w-full items-center justify-start gap-1 overflow-x-auto pr-[5.5rem] [scrollbar-width:none]">
          {TABS.filter(g => g.id !== TAB.media || s.music).map(g => {
            const Icon = g.icon; const selected = tab === g.id;
            return <button key={g.label} type="button" data-t={TAB_TARGET[g.id]} className={`relative flex h-9 shrink-0 items-center justify-center gap-2 rounded-full px-2.5 text-xs font-semibold transition-colors ${selected ? "bg-white/15 text-white" : "text-white/45"}`}><Icon size={17} strokeWidth={1.8} />{g.badge ? <span className="absolute -right-0.5 -top-0.5 min-w-4 rounded-full bg-[#ff2194] px-1 text-center text-[9px] leading-4 text-white">{g.badge}</span> : null}{selected && <span>{g.label}</span>}</button>;
          })}
        </nav>}
      </div>
      <PanelSlot show={open && tab === TAB.home}><HomePanel now={now} nati={s.nati} /></PanelSlot>
      <PanelSlot show={open && tab === TAB.email}><EmailPanel filter={s.filter} hoverRow={s.hoverRow} /></PanelSlot>
      <PanelSlot show={open && tab === TAB.notifications}><NotificationsPanel /></PanelSlot>
      <PanelSlot show={open && tab === TAB.requests}><RequestsPanel ticketOpen={s.ticketOpen} /></PanelSlot>
      <PanelSlot show={open && tab === TAB.transfer}><TransferPanel favNames={s.favs} view={s.view} drag={s.drag} hover={s.hover} sent={s.sent} /></PanelSlot>
      <PanelSlot show={open && tab === TAB.agenda}><CalendarPanel now={now} done={s.calDone} menu={s.calMenu} editor={s.calEditor} title={s.calTitle} fill={s.calFill} created={s.calCreated} /></PanelSlot>
      <PanelSlot show={open && tab === TAB.achievements}><AchievementsPanel count={s.ach} view={s.achView} applied={s.wpApplied} wpScroll={s.wpScroll} /></PanelSlot>
      <PanelSlot show={open && tab === TAB.agents}><AgentsPanel renderAvatar={agentAvatar} demo={demo} /></PanelSlot>
      <PanelSlot show={open && tab === TAB.ramais}><RamaisPanel rq={s.rq} copied={s.copied} favNames={s.favs} /></PanelSlot>
      <PanelSlot show={open && tab === TAB.media}><MediaPanel playing={s.playing} elapsed={s.elapsed} accent={accent} /></PanelSlot>
      <PanelSlot show={open && tab === TAB.search}><SearchPanel query={s.query} searching={s.searching} noteOpen={s.noteOpen} /></PanelSlot>
    </div>
  </div>;
}

/* ───────────────────────── Janela de e-mail (fora do Stache) ───────────────────────── */

function MailWindow({ s }: { s: Film }) {
  const visible = s.mail !== "none"; const replying = s.mail === "reply" || s.mail === "sent"; const sent = s.mail === "sent";
  return <div className={`absolute left-1/2 top-[12%] z-10 w-[min(760px,calc(100vw-48px))] -translate-x-1/2 overflow-hidden rounded-xl border border-black/10 bg-white text-[#1d1d1f] shadow-[0_30px_90px_rgba(20,16,30,.25)] transition-[opacity,transform] duration-500 ${visible ? "opacity-100" : "pointer-events-none translate-y-3 opacity-0"}`} style={{ fontFamily: '"Segoe UI", Arial, sans-serif' }}>
    <div className="flex items-center gap-3 border-b border-black/10 bg-[#f3f3f5] px-4 py-3">
      <span className="grid h-8 w-8 place-items-center rounded-md bg-[#0f6cbd] text-sm font-bold text-white">O</span>
      <div className="min-w-0 flex-1"><b className="block truncate text-sm">Status da nota fiscal 120984</b><span className="block truncate text-xs text-black/55">Rafael Martins &lt;rafael.martins@exemplo.com&gt;</span></div>
      <time className="text-xs text-black/45">Hoje, 10:18</time>
    </div>
    <div className="space-y-3 px-7 py-6 text-[15px] leading-relaxed">
      <p>Bom dia,</p><p>Poderiam me informar o status da nota fiscal <b>120984</b>? Precisamos atualizar a previsão de recebimento.</p><p>Obrigado,<br />Rafael</p>
    </div>
    <div data-t="compose" className={`mx-5 mb-5 rounded-lg border p-3 transition-colors ${sent ? "border-emerald-400" : "border-black/15"} ${replying ? "" : "opacity-0"}`}>
      <p className="min-h-[44px] text-sm text-black/80">{REPLY.slice(0, s.reply)}{!sent && <i className="film-caret" />}</p>
      <div className="mt-2 flex justify-end"><button type="button" data-t="send-btn" className={`rounded-md px-4 py-1.5 text-sm font-semibold text-white transition-colors ${sent ? "bg-emerald-500" : "bg-[#0f6cbd]"}`}>{sent ? "Enviado ✓" : "Enviar ↑"}</button></div>
    </div>
  </div>;
}

/* ───────────────────────── Cursor ───────────────────────── */

function Cursor({ root, target, click, carry }: { root: React.RefObject<HTMLDivElement | null>; target: string | null; click: number; carry: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const pos = useRef<{ x: number; y: number } | null>(null);
  const targetRef = useRef(target);
  targetRef.current = target;
  const [ring, setRing] = useState(0);
  useEffect(() => { if (click) setRing(click); }, [click]);
  useEffect(() => {
    let raf = 0; let last = performance.now();
    const point = (id: string) => {
      const box = root.current?.getBoundingClientRect(); if (!box) return null;
      if (id === "start") return { x: box.width * 0.78, y: box.height * 0.78 };
      if (id === "away") return { x: box.width * 0.5, y: box.height * 0.9 };
      const el = root.current?.querySelector<HTMLElement>(`[data-t="${id}"]`); if (!el) return null;
      const r = el.getBoundingClientRect();
      const x = r.left - box.left + r.width * (id === "notch" ? 0.62 : id === "ticket-card" ? 0.55 : id === "compose" ? 0.5 : 0.5);
      const y = r.top - box.top + (id === "notch" ? Math.min(r.height, 20) * 0.7 : r.height * 0.55);
      return { x, y };
    };
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const id = targetRef.current; const el = ref.current;
      if (el) {
        const p = id ? point(id) : null;
        if (!p) { el.style.opacity = "0"; if (!id) pos.current = null; }
        else {
          if (!pos.current) pos.current = { x: p.x + 140, y: p.y + 120 };
          const k = 1 - Math.exp(-dt * 7);
          pos.current.x += (p.x - pos.current.x) * k; pos.current.y += (p.y - pos.current.y) * k;
          el.style.opacity = "1"; el.style.transform = `translate(${pos.current.x}px, ${pos.current.y}px)`;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [root]);
  return <div ref={ref} className="film-cursor" style={{ opacity: 0 }} aria-hidden="true"><svg viewBox="0 0 32 38" width="30" height="36"><path d="M3 2.5v27l7.2-7 5.5 12 5.1-2.4-5.5-11.3h10.2L3 2.5Z" /></svg><i key={ring} className={`ring ${ring ? "go" : ""}`} />{carry && <div className="absolute left-4 top-3 -rotate-6"><FileChip /></div>}</div>;
}

/** Volume: o filme começa mudo; o botão liga/desliga o som e o controle ajusta o volume.
 *  Mesmo visual e altura do "Pular introdução". Depois de 4 s sem uso recolhe e fica só o botão; ao passar o mouse (ou focar) expande de novo. */
const COLLAPSE_AFTER_MS = 4000;
function VolumeControl() {
  const [muted, setMuted] = useState(true);
  const [level, setLevel] = useState(() => getAudio().level);
  const [open, setOpen] = useState(true);
  const hovering = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  const arm = useCallback(() => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => { if (!hovering.current) setOpen(false); }, COLLAPSE_AFTER_MS);
  }, []);
  useEffect(() => { setAudio(true, getAudio().level); }, []); // cada vez que o filme abre, começa em silêncio
  useEffect(() => { arm(); return () => window.clearTimeout(timer.current); }, [arm]);
  const expand = () => { hovering.current = true; window.clearTimeout(timer.current); setOpen(true); };
  const release = () => { hovering.current = false; arm(); };
  const change = (nextMuted: boolean, nextLevel: number) => { setMuted(nextMuted); setLevel(nextLevel); setAudio(nextMuted, nextLevel); };
  const off = muted || level === 0;
  return <div onMouseEnter={expand} onMouseLeave={release} onFocus={expand} onBlur={release}
    className="flex h-11 items-center rounded-full border border-white/40 bg-black/70 text-white shadow-lg backdrop-blur-md">
    <button type="button" onClick={() => (off ? change(false, level || 0.8) : change(true, level))} aria-pressed={!off} aria-label={off ? "Ativar o som" : "Silenciar"} title={off ? "Ativar o som" : "Silenciar"}
      className="grid aspect-square h-full place-items-center rounded-full transition hover:bg-white/15">
      {off ? <VolumeX size={18} aria-hidden /> : <Volume2 size={18} aria-hidden />}
    </button>
    <div className={`flex items-center gap-2 overflow-hidden whitespace-nowrap transition-[max-width,opacity,padding] duration-300 ease-out ${open ? "max-w-[260px] pr-4 opacity-100" : "max-w-0 pr-0 opacity-0"}`} aria-hidden={!open}>
      <input type="range" min={0} max={100} step={1} tabIndex={open ? 0 : -1} value={off ? 0 : Math.round(level * 100)} onChange={event => { const value = Number(event.target.value) / 100; change(value === 0, value); }} aria-label="Volume" className="h-1 w-24 cursor-pointer accent-[#ff2194]" />
      <span className="min-w-[5.2rem] text-[14px] font-semibold">{off ? "Som desligado" : `Volume ${Math.round(level * 100)}%`}</span>
    </div>
  </div>;
}

/** Parte inferior da tela: volume e "Pular introdução". */
function BottomControls({ onSkip }: { onSkip: () => void }) {
  return <div className="absolute bottom-6 left-6 right-6 z-[120] flex flex-wrap items-center justify-end gap-3"><VolumeControl /><SkipButton onSkip={onSkip} /></div>;
}

/** "Pular introdução": durante a contagem regressiva mostra só o número; a frase "Pular introdução em" só aparece
 *  quando o mouse está em cima. Depois de SKIP_AFTER_S segundos fica ativo e mostra "Pular introdução". */
function SkipButton({ onSkip }: { onSkip: () => void }) {
  const [left, setLeft] = useState(SKIP_AFTER_S);
  useEffect(() => {
    if (left <= 0) return;
    const id = window.setTimeout(() => setLeft(v => v - 1), 1000);
    return () => window.clearTimeout(id);
  }, [left]);
  const ready = left <= 0;
  const reveal = "max-w-0 opacity-0 transition-[max-width,opacity,margin] duration-300 ease-out group-hover:mr-2 group-hover:max-w-[200px] group-hover:opacity-100 group-focus-visible:mr-2 group-focus-visible:max-w-[200px] group-focus-visible:opacity-100";
  return <button type="button" disabled={!ready} onClick={onSkip} aria-label={ready ? "Pular introdução" : `Pular introdução disponível em ${left} segundos`} title={ready ? undefined : `Pular introdução em ${left}s`}
    className={`group flex h-11 items-center rounded-full border px-5 text-[14px] font-semibold backdrop-blur-md transition ${ready ? "border-white/40 bg-black/70 text-white shadow-lg hover:bg-black/85" : "cursor-default border-white/40 bg-black/70 text-white/60 shadow-lg"}`}>
    {ready ? "Pular introdução" : <>
      <span className={`overflow-hidden whitespace-nowrap ${reveal}`}>Pular introdução em</span>
      <span className="tabular-nums">{left}s</span>
    </>}
  </button>;
}

/* ───────────────────────── Filme ───────────────────────── */

/** Segundos até o botão "Pular introdução" ficar ativo. */
const SKIP_AFTER_S = 15;

export default function StacheFilm({ onDone }: { onDone: () => void }) {
  const [s, setS] = useState<Film>(INITIAL);
  const [run] = useState(0);
  const doneRef = useRef(onDone); doneRef.current = onDone;
  // O filme termina sozinho: quando a cena final acaba (flag "replay" da linha do tempo), fecha.
  useEffect(() => { if (s.replay) doneRef.current(); }, [s.replay]);
  const [demo, setDemo] = useState<Demo | null>(null);
  const [accent, setAccent] = useState("#2d2e4c");
  const [cover, setCover] = useState("#0a2e4c");
  useEffect(() => { void dominantColor("/stache-film/capa-snooze.jpg").then(c => { if (c) { setAccent(c.accent); setCover(c.raw); } }); }, []);
  const [demoGo, setDemoGo] = useState(0);
  const [finaleGo, setFinaleGo] = useState(0);
  const [now, setNow] = useState(() => new Date());
  const root = useRef<HTMLDivElement>(null);

  // Final (conquistas → wallpaper → agenda → abertura → logo): corre no tempo da trilha que volta do início.
  useEffect(() => {
    if (!finaleGo) return;
    const tl = buildFinale();
    const clock = makeClockFn(themeTime);
    const q = [...tl.steps].sort((x, y) => x[0] - y[0]); const qs = [...tl.sounds].sort((x, y) => x[0] - y[0]);
    let i = 0; let j = 0; let raf = 0;
    const tick = () => {
      const ms = clock() * 1000;
      while (i < q.length && q[i][0] <= ms) { const fn = q[i++][1]; setS(prev => ({ ...prev, ...fn(prev) })); }
      while (j < qs.length && qs[j][0] <= ms) SFX[qs[j++][1]]();
      if (i < q.length || j < qs.length) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [finaleGo]);
  // Exemplos na Central de Agentes: cada agente ocupa 8 batidas de EoO (digita, envia, "pensa" e responde).
  useEffect(() => {
    if (!demoGo) return;
    const beat = 60 / BEAT.bpm; const bar = beat * 4;
    const t0 = songTime(); const c0 = performance.now();
    const now0 = () => { const st = songTime(); return st ?? (t0 ?? 0) + (performance.now() - c0) / 1000; };
    const start = BEAT.offset + Math.ceil((now0() + 0.4 - BEAT.offset) / bar) * bar;
    const SLOT = 12; const END = 4 * SLOT; const fired = new Set<string>();
    const fin = (k: string, at: number, fn: () => void, b: number) => { if (b >= at && !fired.has(k)) { fired.add(k); fn(); } };
    let raf = 0; let key = "";
    const tick = () => {
      const b = (now0() - start) / beat;
      // Final: vai em Mídia, pausa Snooze e a trilha volta do início.
      fin("m1", END + 1, () => setS(p => ({ ...p, cursor: "tab-media" })), b);
      fin("m2", END + 3.5, () => { setS(p => ({ ...p, tab: TAB.media, click: p.click + 1 })); SFX.tab(); }, b);
      fin("m3", END + 6, () => setS(p => ({ ...p, cursor: "pause-btn" })), b);
      fin("m4", END + 9, () => { setS(p => ({ ...p, playing: false, click: p.click + 1 })); SFX.click(); SFX.pauseSong(); }, b);
      fin("m5", END + 11, () => { SFX.theme(); setFinaleGo(n => n + 1); }, b);
      if (b >= 0) {
        const i = Math.min(DEMOS.length - 1, Math.floor(b / SLOT)); const x = (b - i * SLOT) * 6 / SLOT; const dm = DEMOS[i];
        const typed = dm.ask.slice(0, Math.max(0, Math.min(dm.ask.length, Math.ceil(((x - 0.3) / 1.5) * dm.ask.length))));
        const sent = x >= 1.9; const thinking = x >= 2.1 && x < 3.1;
        const n = Math.max(0, Math.min(dm.reply.length, Math.ceil(((x - 3.1) / 2.3) * dm.reply.length)));
        let answer = x >= 3.1 ? dm.reply.slice(0, n) : ""; if (((answer.match(/\*\*/g) || []).length % 2) === 1) answer = answer.slice(0, answer.lastIndexOf("**")); answer = answer.replace(/\*$/, ""); const done = x >= 5.5 || (i === DEMOS.length - 1 && b >= 4 * SLOT - 0.5);
        const k = `${i}|${typed.length}|${sent}|${thinking}|${answer.length}|${done}`;
        if (k !== key) { key = k; setDemo({ agent: i, typed: sent ? "" : typed, sent, thinking, answer, done }); }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [demoGo]);
  useEffect(() => { const id = window.setInterval(() => setNow(new Date()), 15000); return () => window.clearInterval(id); }, []);
  useEffect(() => {
    setS(INITIAL);
    setDemo(null);
    setDemoGo(0);
    setFinaleGo(0);
    unlockAudio();
    const tl = buildTimeline();
    const run = (fn: Step[1]) => setS(prev => ({ ...prev, ...fn(prev) }));
    const timers: number[] = [...tl.steps.map(([ms, fn]) => window.setTimeout(() => run(fn), ms)), ...tl.sounds.map(([ms, name]) => window.setTimeout(() => SFX[name](), ms))];
    let raf1 = 0; let raf2 = 0;
    // Relógio de uma música: usa o tempo real do áudio; se o áudio faltar/for bloqueado, segue pelo relógio normal.
    const makeClock = (get: () => number | null) => {
      const w0 = performance.now(); let started = false; let last = 0;
      return () => {
        const st = get();
        if (st !== null && st > 0.05) { started = true; last = st; return st; }
        if (started) return last;
        const wall = (performance.now() - w0) / 1000;
        return wall < 1.8 ? 0 : wall - 1.8;
      };
    };
    // Depois do play: tempo real de Snooze.
    const startSong = () => {
      const clock = makeClock(songTime);
      const q = [...tl.songSteps].sort((x, y) => x[0] - y[0]); const qs = [...tl.songSounds].sort((x, y) => x[0] - y[0]);
      let i = 0; let j = 0; let el = -1;
      const tick = () => {
        const ms = clock() * 1000;
        while (i < q.length && q[i][0] <= ms) run(q[i++][1]);
        while (j < qs.length && qs[j][0] <= ms) SFX[qs[j++][1]]();
        const e = Math.floor(ms / 1000);
        if (e !== el) { el = e; setS(prev => ({ ...prev, elapsed: e })); }
        raf2 = requestAnimationFrame(tick);
      };
      raf2 = requestAnimationFrame(tick);
    };
    // Antes do play: tempo real da trilha (my hair).
    {
      const clock = makeClock(themeTime);
      const q = [...tl.themeSteps].sort((x, y) => x[0] - y[0]); const qs = [...tl.themeSounds].sort((x, y) => x[0] - y[0]);
      let i = 0; let j = 0;
      const tick = () => {
        const ms = clock() * 1000;
        while (i < q.length && q[i][0] <= ms) run(q[i++][1]);
        while (j < qs.length && qs[j][0] <= ms) { const name = qs[j++][1]; SFX[name](); if (name === "music") startSong(); }
        if (i < q.length || j < qs.length) raf1 = requestAnimationFrame(tick);
      };
      raf1 = requestAnimationFrame(tick);
    }
    return () => { timers.forEach(window.clearTimeout); cancelAnimationFrame(raf1); cancelAnimationFrame(raf2); stopMusic(); };
  }, [run]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { unlockAudio(); };
    addEventListener("keydown", key); return () => removeEventListener("keydown", key);
  }, []);

  return <div ref={root} className="stache-film" aria-label="Demonstração do NatuHair Stache">
    <div aria-hidden className="absolute inset-0 transition-opacity duration-[1800ms] ease-out" style={{ backgroundImage: "url(/stache-film/wallpapers/stache.jpg)", backgroundSize: "cover", backgroundPosition: "center", opacity: s.wall ? 1 : 0 }} />
    <Notch s={s} now={now} demo={demo} accent={accent} />
    <MailWindow s={s} />
    <SpotifyWindow s={s} accent={cover} />
    <Tagline tag={s.tagline} dark={s.wall} />
    <Splash tag={s.splash} />
    <BottomControls onSkip={onDone} />
    <AgentIntro active={s.agents} onDone={() => { setS(prev => ({ ...prev, agents: false })); setDemoGo(n => n + 1); }} />
    <FileSource show={s.fileShown} />
    <PdfWindow show={s.pdf} min={s.pdfMin} />
    {s.plane > 0 && <PlaneTrail key={`w${s.plane}`} />}
    {s.plane > 0 && <Plane key={`p${s.plane}`} />}
    <Cursor root={root} target={s.cursor} click={s.click} carry={s.carry} />
  </div>;
}
