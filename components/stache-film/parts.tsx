"use client";

import { useId } from "react";
import { ArrowDown, Check, Copy, FileUp, FolderOpen, History, Loader2, MessageCircle, Minus, Plus, Search, Send, Square, Star, Trash2, X } from "lucide-react";

export const FILE = { name: "Arquitetura-VM-A3.pdf", size: "11 KB" };

/* ───────────── Pessoas (Transferência) ───────────── */

export type Person = { name: string; sector: string; status: "online" | "away" | "offline"; hue: string };
const DOTC = { online: "bg-emerald-400", away: "bg-amber-400", offline: "bg-white/30" };
export const PEOPLE: Person[] = [
  { name: "Yan Ferreira", sector: "TI", status: "online", hue: "#8b5cf6" },
  { name: "Camila Andrade", sector: "Atendimento", status: "online", hue: "#06b6d4" },
  { name: "Carlos Reis", sector: "Logística", status: "away", hue: "#f59e0b" },
  { name: "Ana Souza", sector: "Comercial", status: "online", hue: "#ec4899" },
  { name: "Marina Lopes", sector: "Comercial", status: "online", hue: "#10b981" },
  { name: "Paula Gomes", sector: "TI", status: "online", hue: "#6366f1" },
  { name: "Diego Alves", sector: "Logística", status: "online", hue: "#f43f5e" },
];
const byName = (n: string) => PEOPLE.find(p => p.name === n);
const firstName = (n: string) => n.split(/\s+/)[0];
const shortName = (n: string) => { const p = n.split(/\s+/); return p.length > 1 ? `${p[0]} ${p[p.length - 1]}` : n; };

function Face({ p, size }: { p: Person; size: number }) {
  return <span className="relative shrink-0"><span className="grid place-items-center rounded-full font-bold text-white" style={{ width: size, height: size, background: p.hue, fontSize: size * 0.4 }}>{p.name[0]}</span><span aria-hidden className={`pointer-events-none absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#1c1c1e] ${DOTC[p.status]}`} /></span>;
}

const label = "mb-1.5 px-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/35";

function FileTag({ tone = "pink" }: { tone?: "pink" | "green" }) {
  return <span aria-hidden className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[8.5px] font-bold tracking-tight ${tone === "green" ? "bg-emerald-400/15 text-emerald-300" : "bg-[#ff2194]/15 text-[#ff8cc8]"}`}>PDF</span>;
}

function PersonTile({ p, favorite, hovered, dragging, target }: { p: Person; favorite: boolean; hovered: boolean; dragging: boolean; target?: string }) {
  const online = p.status === "online";
  return <li className="h-[92px] w-[84px] shrink-0">
    <button type="button" data-t={target} className={`flex h-full w-full flex-col items-center justify-center gap-1.5 rounded-xl border border-transparent px-2 py-2 transition ${online ? (hovered ? "scale-105 bg-[#ff2194]/20" : "") : "cursor-not-allowed opacity-40"}`}>
      <span className={`relative rounded-full transition-shadow ${hovered ? "ring-2 ring-[#ff2194]" : dragging && online ? "ring-1 ring-white/30" : ""}`}>
        <Face p={p} size={42} />
        {favorite && <Star size={11} aria-hidden className="pointer-events-none absolute -left-1 -top-1 fill-amber-300 text-amber-300" />}
      </span>
      <span className="pointer-events-none w-full truncate text-center text-[10.5px] font-semibold leading-tight">{firstName(p.name)}</span>
    </button>
  </li>;
}

export type TransferProps = { favNames: string[]; view: "send" | "history"; drag: boolean; hover: boolean; sent: boolean };

export function TransferPanel({ favNames, view, drag, hover, sent }: TransferProps) {
  const shortcuts = favNames.map(byName).filter(Boolean) as Person[];
  const rest = PEOPLE.filter(p => p.status === "online" && !favNames.includes(p.name));
  const tabs = [["send", "Enviar"], ["history", "Histórico"]] as const;
  const marina = byName("Marina Lopes")!;
  return <div className="px-5 pb-5 pt-1 text-white">
    <div role="tablist" aria-label="Enviar arquivo" className="mb-3 flex w-fit gap-1 rounded-full bg-white/[.06] p-0.5 text-xs font-semibold">
      {tabs.map(([id, text]) => <span key={id} className={`flex items-center gap-1.5 rounded-full px-3 py-1 transition-colors ${view === id ? "bg-white/15 text-white" : "text-white/50"}`}>{text}</span>)}
    </div>
    {view === "send" ? <>
      <section aria-label="Arquivos e favoritos">
        <div className="flex items-stretch gap-2">
          <div className={`flex h-[92px] w-[84px] shrink-0 flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2 text-center transition-colors ${drag ? "border-dashed border-[#ff2194] bg-[#ff2194]/10" : "border-dashed border-white/15 bg-white/[.03]"}`}>
            <span aria-hidden className={`grid h-9 w-9 place-items-center rounded-full transition-colors ${drag ? "bg-[#ff2194] text-white" : "bg-white/[.06] text-white/45"}`}><FileUp size={17} /></span>
            <span className="text-[10.5px] font-semibold leading-tight">{drag ? "Solte aqui" : "Arraste o arquivo"}</span>
          </div>
          <ul aria-label="Favoritos e sugeridos" className="flex min-w-0 flex-1 gap-0.5 overflow-hidden pb-0.5">
            {shortcuts.map(p => <PersonTile key={p.name} p={p} favorite hovered={hover && p.name === "Marina Lopes"} dragging={drag} target={p.name === "Marina Lopes" ? "tile-marina" : undefined} />)}
          </ul>
        </div>
        <p className="mt-1.5 px-0.5 text-[10.5px] leading-snug text-white/40">
          {sent ? <span role="status" className="text-emerald-300">Enviado para {shortName(marina.name)} · aguardando aceitar</span>
            : hover ? `Solte para enviar a ${shortName(marina.name)}`
            : drag ? "Solte sobre a foto de alguém para enviar na hora, ou no espaço à esquerda para escolher depois."
            : "Vai direto para o computador de quem aceitar, sem passar pela internet."}
        </p>
      </section>
      <div className="relative mt-3">
        <Search size={13} aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/35" />
        <div className="flex h-8 w-full items-center rounded-full bg-white/[.06] pl-8 pr-8 text-[12px] text-white/30">Buscar pessoa ou setor</div>
      </div>
      <section aria-label="Quem está online" className="mt-3">
        <p className={`${label} flex items-center justify-between`}><span>Enviar para · online<span className="tabular-nums"> ({rest.length + shortcuts.filter(p => p.status === "online").length})</span></span></p>
        {rest.length ? <ul className="flex max-h-[132px] flex-col gap-0.5 overflow-hidden pr-1">
          {rest.map(p => <li key={p.name} className="group flex items-center rounded-lg"><div className="flex min-w-0 flex-1 items-center gap-2.5 px-2 py-1.5 text-left">
            <Face p={p} size={26} /><span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-semibold">{p.name}</span><span className="block truncate text-[10.5px] text-white/40">{p.sector}</span></span>
            <span aria-hidden className="grid h-5 w-5 shrink-0 place-items-center rounded-full border border-white/20 text-transparent"><Check size={12} /></span></div>
            <span className="mr-1 p-1.5 text-white/30"><Star size={13} /></span></li>)}
        </ul> : <p className="rounded-xl border border-dashed border-white/10 px-3 py-3 text-center text-[11px] text-white/40">Todos que estão online já aparecem nos atalhos acima.</p>}
      </section>
      <div className="mt-3 flex h-9 w-full items-center justify-center gap-1.5 rounded-full bg-[#ff2194] text-[12px] font-semibold text-white opacity-40"><Send size={13} aria-hidden />Solte um arquivo para enviar</div>
    </> : <>
      <section aria-label="Recebidos">
        <p className={`${label} flex items-center justify-between`}>
          <span>Recebidos <span className="font-normal normal-case tracking-normal text-white/25">· dois cliques para abrir</span></span>
          <span className="flex items-center gap-1"><span className="flex items-center gap-1 rounded-full bg-white/[.06] px-2.5 py-0.5 text-[10px] font-semibold normal-case tracking-normal text-white/70"><FolderOpen size={11} aria-hidden />Abrir pasta</span></span>
        </p>
        <ul className="flex max-h-[150px] flex-col gap-0.5 overflow-hidden pr-1">
          <li><div role="button" data-t="recv-row" className="group flex select-none items-center gap-2.5 rounded-lg bg-white/[.07] px-2 py-1.5">
            <FileTag tone="green" />
            <span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-semibold">{FILE.name}</span><span className="block truncate text-[10.5px] text-white/40">{FILE.size} · agora</span></span>
            <span className="rounded-full p-1.5 text-white/30"><FolderOpen size={14} /></span><span className="rounded-full p-1.5 text-white/30"><Trash2 size={14} /></span>
          </div></li>
        </ul>
      </section>
      <section aria-label="Enviados" className="mt-3">
        <p className={label}>Últimos enviados</p>
        <p className="rounded-xl border border-dashed border-white/10 px-3 py-3 text-center text-[11px] text-white/40">Você ainda não enviou nenhum arquivo.</p>
      </section>
    </>}
  </div>;
}

/* ───────────── Cápsula fechada durante o recebimento ───────────── */

export function TransferCapsule({ cap, pct }: { cap: "offer" | "accepting" | "receiving" | "flash"; pct: number }) {
  if (cap === "offer" || cap === "accepting") return <div className="flex w-full items-center gap-2">
    <span className="flex min-w-0 flex-1 items-center gap-2 text-left"><Send size={13} aria-hidden className="notch-alert-shake shrink-0 text-[#ff2194]" />
      <span role="status" className="min-w-0 flex-1 truncate text-xs text-white/80">Alex · {FILE.name} <span className="text-white/40">({FILE.size})</span></span></span>
    {cap === "accepting"
      ? <span role="status" className="flex shrink-0 items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-white/80"><Loader2 size={10} aria-hidden className="animate-spin" />Aceitando…</span>
      : <><span className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold text-white/55">Recusar</span>
        <button type="button" data-t="accept-btn" className="shrink-0 rounded-full bg-[#ff2194] px-2 py-0.5 text-[10px] font-semibold text-white">Aceitar</button></>}
  </div>;
  if (cap === "receiving") return <div className="relative flex w-full items-center gap-2 text-left">
    <ArrowDown size={13} aria-hidden className="shrink-0 text-[#ff8cc8]" />
    <span role="status" className="shrink-0 text-xs font-semibold text-white">Recebendo</span>
    <span className="min-w-0 flex-1 truncate text-[11px] text-white/50">{FILE.name}</span>
    <span className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-white">{pct}%</span>
  </div>;
  return <div className="flex w-full items-center gap-2 text-left">
    <span aria-hidden className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-emerald-500 text-white"><Check size={11} strokeWidth={3.2} /></span>
    <span role="status" className="shrink-0 text-xs font-semibold text-emerald-300">Arquivo recebido</span>
    <span className="min-w-0 flex-1 truncate text-[11px] text-white/45">{FILE.name}</span>
  </div>;
}

/* ───────────── Arquivo "solto" na tela, arrastado pelo cursor ───────────── */

export function FileChip({ className = "" }: { className?: string }) {
  return <div className={`w-[92px] overflow-hidden rounded-lg border border-black/10 bg-white text-[#1d1d1f] shadow-[0_14px_34px_rgba(20,16,30,.3)] ${className}`}>
    <div className="relative h-[58px] overflow-hidden bg-[#f3f3f5]"><img src="/stache-film/arquitetura-vm-a3.jpg" alt="" className="h-full w-full object-cover object-top" /><span className="absolute left-1 top-1 rounded bg-rose-500 px-1 py-px text-[7px] font-black tracking-wider text-white">PDF</span></div>
    <p className="truncate px-1.5 py-1 text-center text-[9px] font-semibold">{FILE.name}</p>
  </div>;
}

export function FileSource({ show }: { show: boolean }) {
  return <div data-t="file-src" className={`absolute right-[11%] top-[40%] z-10 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${show ? "scale-100 opacity-100" : "pointer-events-none scale-75 opacity-0"}`}>
    <div className="scale-[1.35]"><FileChip className="rotate-[-3deg]" /></div>
  </div>;
}

/* ───────────── Avião de papel ───────────── */

export function Plane() {
  return <div aria-hidden className="film-plane pointer-events-none absolute z-[95]">
    <svg viewBox="0 0 120 80" width="150" height="100" style={{ filter: "drop-shadow(0 14px 16px rgba(0,0,0,.4))" }}>
      <path d="M4 38 116 4 78 76 56 50Z" fill="#fff" stroke="#aab1c6" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M4 38 56 50 116 4Z" fill="#dfe3ee" stroke="#aab1c6" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M56 50 78 76 64 46Z" fill="#ff2194" opacity=".85" />
      <path d="M56 50 116 4" stroke="#c9ceda" strokeWidth="1" />
    </svg>
  </div>;
}

export function PlaneTrail() {
  return <div aria-hidden className="film-wipe pointer-events-none absolute inset-0 z-[94]" />;
}

/* ───────────── Janela do leitor de PDF ───────────── */

export function PdfWindow({ show, min }: { show: boolean; min: boolean }) {
  return <div className={`absolute left-1/2 top-[6%] z-10 w-[min(1100px,calc(100vw-48px))] -translate-x-1/2 origin-bottom overflow-hidden rounded-xl border border-black/10 bg-[#e9eaee] text-[#1d1d1f] shadow-[0_30px_90px_rgba(20,16,30,.3)] transition-[opacity,translate,scale] duration-[650ms] ease-[cubic-bezier(0.5,0,0.75,0)] ${show ? "opacity-100" : min ? "pointer-events-none translate-y-[80vh] scale-[.1] opacity-0" : "pointer-events-none translate-y-3 opacity-0"}`} style={{ fontFamily: '"Segoe UI", Arial, sans-serif' }}>
    <div className="flex items-center gap-2 border-b border-black/10 bg-[#f7f7f9] px-4 py-2">
      <span className="rounded bg-rose-500 px-1.5 py-0.5 text-[9px] font-black tracking-wider text-white">PDF</span>
      <b className="truncate text-sm">{FILE.name}</b>
      <span className="ml-auto flex items-center gap-1 text-black/60">
        <button type="button" data-t="pdf-min" aria-label="Minimizar" className="grid h-7 w-9 place-items-center rounded hover:bg-black/5"><Minus size={16} /></button>
        <span className="grid h-7 w-9 place-items-center"><Square size={12} /></span><span className="grid h-7 w-9 place-items-center"><X size={16} /></span>
      </span>
    </div>
    <div className="p-4"><img src="/stache-film/arquitetura-vm-a3.jpg" alt="Arquitetura da VM" className="mx-auto block max-h-[72vh] w-auto max-w-full rounded bg-white shadow-lg" /></div>
  </div>;
}

/* ───────────── Central de Agentes ───────────── */

export function Hermes({ size, active = false }: { size: number; active?: boolean }) {
  const id = useId().replace(/:/g, "");
  const BODY = "M18 5C26 2 38 2 46 5C55 8 60 15 60 24L60 40C60 50 55 57 46 60C38 62 26 62 18 60C9 57 4 50 4 40L4 24C4 15 9 8 18 5Z";
  const F = "M0 0C-2 -2.6 -9 -2.8 -13 0C-9 2.8 -2 2.6 0 0Z";
  return <span className={`nati ${active ? "on" : ""}`} style={{ width: size, height: size }} role="img" aria-label="Hermes, operações">
    <svg className="nati-face" viewBox="0 0 64 64" aria-hidden="true">
      <defs><linearGradient id={`b${id}`} x1="8" y1="5" x2="56" y2="61" gradientUnits="userSpaceOnUse"><stop stopColor="#fde047" /><stop offset=".48" stopColor="#f59e0b" /><stop offset="1" stopColor="#ea580c" /></linearGradient><clipPath id={`c${id}`}><path d={BODY} /></clipPath></defs>
      {[0, 1].map(side => <g key={side} transform={side ? "translate(64 0) scale(-1 1)" : undefined}><g transform="translate(7 22)">
        <path d={F} transform="rotate(-42) scale(.95)" fill="#fffbeb" stroke="#f59e0b" strokeWidth=".8" /><path d={F} transform="rotate(-14) scale(1.15)" fill="#fef3c7" stroke="#f59e0b" strokeWidth=".8" /><path d={F} transform="rotate(16) scale(.9)" fill="#fffbeb" stroke="#f59e0b" strokeWidth=".8" /></g></g>)}
      <path d={BODY} fill={`url(#b${id})`} />
      <g clipPath={`url(#c${id})`}><path d="M44 6 61 11V52L47 60Z" fill="#9a3412" opacity=".16" /><path d="M-2 14 66 10v9L-2 23Z" fill="#fff7ed" opacity=".92" /></g>
      <path d="M17.5 28c3-2.4 6.8-2.6 10-.6M36.5 27.2c3.2-2 7-1.8 10 .8" fill="none" stroke="#7c2d12" strokeWidth="1.7" strokeLinecap="round" opacity=".8" />
      <g className="nati-eye"><ellipse cx="23" cy="35" rx="5.8" ry="6.6" fill="#fffbeb" /><circle className="nati-pupil" cx="24" cy="36" r="2.7" fill="#431407" /><circle cx="25" cy="34.8" r=".9" fill="white" /></g>
      <g className="nati-eye r"><ellipse cx="41" cy="35" rx="5.8" ry="6.6" fill="#fffbeb" /><circle className="nati-pupil" cx="42" cy="36" r="2.7" fill="#431407" /><circle cx="43" cy="34.8" r=".9" fill="white" /></g>
      <path d="M25.5 47c2.6 3.8 10.4 3.8 13 0-3.8 1.2-9.2 1.2-13 0Z" fill="#fff7ed" opacity=".97" />
    </svg>
  </span>;
}

export function Pierre({ size, active = false }: { size: number; active?: boolean }) {
  const id = useId().replace(/:/g, "");
  const DROP = "M32 10C35 17 56 26 56 42C56 54 46.5 61.5 32 61.5C17.5 61.5 8 54 8 42C8 26 29 17 32 10Z";
  return <span className={`nati ${active ? "on" : ""}`} style={{ width: size, height: size }} role="img" aria-label="Pierre, redação">
    <svg className="nati-face" viewBox="0 0 64 64" aria-hidden="true">
      <defs><linearGradient id={`p${id}`} x1="12" y1="8" x2="54" y2="62" gradientUnits="userSpaceOnUse"><stop stopColor="#c4b5fd" /><stop offset=".5" stopColor="#7c3aed" /><stop offset="1" stopColor="#4c1d95" /></linearGradient></defs>
      <g transform="translate(55 40) rotate(32)"><path d="M0 -13C7 -10 8.5 -2 4.5 6C3 9.5 1 12.5 0 16C-1 12.5 -3 9.5 -4.5 6C-8.5 -2 -7 -10 0 -13Z" fill="#faf5ff" stroke="#6d28d9" strokeWidth=".9" /></g>
      <path d={DROP} fill={`url(#p${id})`} />
      <ellipse cx="33" cy="12.5" rx="15.5" ry="6.5" transform="rotate(-11 33 12.5)" fill="#1e1b4b" /><circle cx="35.5" cy="5.6" r="2" fill="#1e1b4b" />
      <g fill="none" stroke="#1e1b4b" strokeWidth="1.6"><circle cx="24.5" cy="37" r="7.6" fill="#faf5ff" fillOpacity=".92" /><circle cx="41" cy="37" r="7.6" fill="#faf5ff" fillOpacity=".92" /><path d="M32 36.5c.8-1.4 1.4-1.4 2.2 0" strokeLinecap="round" /></g>
      <g className="nati-eye"><circle className="nati-pupil" cx="25.2" cy="37.8" r="3.2" fill="#2e1065" /><circle cx="26.3" cy="36.6" r="1" fill="white" /></g>
      <g className="nati-eye r"><circle className="nati-pupil" cx="41.7" cy="37.8" r="3.2" fill="#2e1065" /><circle cx="42.8" cy="36.6" r="1" fill="white" /></g>
      <path d="M32.5 47.5c-2.6-2.6-7.5-2.2-9 .6 2.6-.6 5.5-.2 9-.6ZM32.5 47.5c2.6-2.6 7.5-2.2 9 .6-2.6-.6-5.5-.2-9-.6Z" fill="#1e1b4b" />
    </svg>
  </span>;
}

export type Demo = { agent: number; typed: string; sent: boolean; thinking: boolean; answer: string; done: boolean };
export const DEMOS = [
  { name: "Nati", role: "Secretária", color: "#ff2194", ask: "O que tenho na agenda hoje?", wait: "Nati está consultando sua agenda…",
    reply: "Hoje você tem **2 tarefas pendentes** e nenhuma reunião:\n- Conferir entregas previstas (12:00)\n- Responder o e-mail do Rafael" },
  { name: "Atlas", role: "Pesquisador", color: "#06b6d4", ask: "Qual é a capital da Austrália?", wait: "Atlas está pesquisando na web…",
    reply: "A capital da Austrália é **Canberra**, e não Sydney, como muita gente pensa. A cidade foi planejada para ser a capital do país.", sources: ["wikipedia.org", "britannica.com"] },
  { name: "Hermes", role: "Operações", color: "#f59e0b", ask: "Como está a nota fiscal 120984?", wait: "Hermes está consultando as notas…",
    reply: "**NF 120984** · Distribuidora Sol (Nova Iguaçu - RJ)\n- Status: **em rota de entrega**\n- Previsão de entrega: 13/11\n- 12 unidades do código 4620" },
  { name: "Pierre", role: "Redação", color: "#8b5cf6", ask: "Melhore: oi vc pode mandar o relatorio ate amanha pq preciso", wait: "Pierre está revisando o texto…",
    reply: "Olá! Você poderia me enviar o relatório até amanhã? Preciso dele para fechar a análise. Obrigado!", copy: true },
] as const;

function inline(text: string): React.ReactNode[] {
  return text.split(/(\*\*[^*\n]+\*\*)/g).filter(Boolean).map((part, i) => part.startsWith("**") && part.endsWith("**") ? <strong key={i} className="font-semibold text-white">{part.slice(2, -2)}</strong> : <span key={i}>{part}</span>);
}
function Answer({ text }: { text: string }) {
  return <div className="space-y-1">{text.split("\n").map((line, i) => {
    const bullet = line.match(/^\s*[-*]\s+(.+)$/);
    if (bullet) return <div key={i} className="flex items-start gap-2"><span aria-hidden className="mt-[1px] text-[#ff72ba]">•</span><span className="min-w-0">{inline(bullet[1])}</span></div>;
    return <div key={i}>{inline(line)}</div>;
  })}</div>;
}

export function AgentsPanel({ renderAvatar, demo }: { renderAvatar: (i: number, size: number, active: boolean) => React.ReactNode; demo: Demo | null }) {
  const chips = ["O que tenho na agenda?", "Crie uma tarefa", "Notas do cliente X este ano", "Quantos do código 4620 vendemos este ano?"];
  const d = demo ? DEMOS[demo.agent] : null;
  const working = Boolean(demo && demo.thinking && !demo.answer);
  const border = (c: string) => c === "#06b6d4" ? "border-cyan-400/20 bg-cyan-400/10" : c === "#f59e0b" ? "border-amber-400/25 bg-amber-400/10" : c === "#8b5cf6" ? "border-violet-400/25 bg-violet-400/10" : "border-[#ff2194]/20 bg-[#ff2194]/10";
  return <section aria-label="Central de agentes" className="mx-4 mb-4 flex h-[420px] flex-col rounded-[22px] bg-[#1c1c1e] text-white sm:mx-5">
    <div className="flex items-center gap-3 border-b border-white/[.07] px-4 py-3">
      <span className="flex items-center -space-x-2">{[0, 1, 2, 3].map(i => <span key={i} className="inline-flex">{renderAvatar(i, 34, working && demo?.agent === i)}</span>)}</span>
      <div className="min-w-0 flex-1"><p className="text-sm font-semibold">Central de Agentes</p><p className="truncate text-[10px] text-white/40">{demo && demo.sent && d ? `Conversa com ${d.name} (${d.role}) · outro agente? Inicie uma nova conversa` : "Nati, Atlas, Hermes e Pierre disponíveis"}</p></div>
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[.08] text-white/70"><History size={15} /></span>
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[.08] text-white/70"><Plus size={16} /></span>
    </div>
    <div className="min-h-[180px] flex-1 space-y-3 overflow-hidden px-4 py-4">
      {!(demo && demo.sent) ? <div className="space-y-3 py-5 text-center"><MessageCircle size={25} className="mx-auto text-[#ff72ba]" /><p className="text-xs text-white/60">Como posso ajudar hoje?</p>
        <div className="flex flex-wrap justify-center gap-1.5">{chips.map(c => <span key={c} className="rounded-full bg-white/[.08] px-3 py-1.5 text-[11px] text-white/75">{c}</span>)}</div></div>
      : <>
        <div className="ml-auto w-fit max-w-[88%] whitespace-pre-wrap rounded-2xl bg-[#ff2194] px-3 py-2 text-xs leading-relaxed text-white">{d!.ask}</div>
        {working && <div aria-live="polite" className={`flex items-center gap-2 rounded-2xl border px-3 py-2 text-[11px] text-white/75 ${border(d!.color)}`}>{renderAvatar(demo!.agent, 20, true)}<span>{d!.wait}</span></div>}
        {demo!.answer && <div className="w-fit max-w-[88%] rounded-2xl bg-white/[.08] px-3 py-2 text-xs leading-relaxed text-white/85">
          <Answer text={demo!.answer} />
          {"sources" in d! && demo!.done && <div className="mt-2 flex flex-wrap gap-1.5">{d!.sources.map(s => <span key={s} className="rounded-full bg-cyan-400/15 px-2.5 py-1 text-[10px] font-medium text-cyan-200">{s}</span>)}</div>}
          {"copy" in d! && demo!.done && <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-violet-400/15 px-2.5 py-1 text-[10px] font-medium text-violet-200"><Copy size={11} />Copiar texto</span>}
        </div>}
      </>}
    </div>
    <div className="relative flex items-end gap-2 border-t border-white/[.07] p-3">
      <div className={`flex min-h-9 min-w-0 flex-1 items-center rounded-[18px] bg-white/[.08] px-4 py-2.5 text-xs leading-relaxed ${demo && demo.typed && !demo.sent ? "text-white ring-1 ring-[#ff2194]" : "text-white/35"}`}>{demo && demo.typed && !demo.sent ? <span className="truncate">{demo.typed}<i className="film-caret" /></span> : "Como os agentes podem ajudar? @ marca alguém · Shift+Enter quebra a linha"}</div>
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#ff2194] ${demo && demo.typed && !demo.sent ? "" : "opacity-40"}`}><Send size={15} /></span>
    </div>
  </section>;
}
