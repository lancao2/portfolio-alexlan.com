"use client";

import { useEffect, useRef } from "react";
import { ArrowLeft, CalendarDays, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, Circle, ExternalLink, Lock, Plus, Star } from "lucide-react";

/* ───────────── Conquistas do NatuHair stache (as 30 novas) ───────────── */

export type Rarity = "COMUM" | "INCOMUM" | "RARA" | "LENDARIA";
export type Ach = { emoji: string; title: string; how: string; rarity: Rarity };
export const ACH: Ach[] = [
  { emoji: "👋", title: "Bem-vindo ao stache", how: "Abriu o NatuHair stache pela primeira vez.", rarity: "COMUM" },
  { emoji: "📸", title: "Cara nova", how: "Adicionou uma foto ao perfil para aparecer no NatuHair stache.", rarity: "COMUM" },
  { emoji: "🌅", title: "Madrugador", how: "Abriu o NatuHair stache antes das 8h.", rarity: "INCOMUM" },
  { emoji: "🔄", title: "Sempre em dia", how: "Atualizou o NatuHair stache para uma nova versão.", rarity: "COMUM" },
  { emoji: "✅", title: "Primeira tarefa", how: "Criou a primeira tarefa da agenda no NatuHair stache.", rarity: "COMUM" },
  { emoji: "🗓️", title: "Organizador", how: "Criou um evento com convidados no NatuHair stache.", rarity: "INCOMUM" },
  { emoji: "🎯", title: "Missão cumprida", how: "Concluiu 10 tarefas no NatuHair stache.", rarity: "INCOMUM" },
  { emoji: "🧹", title: "Semana limpa", how: "Terminou uma semana sem nenhuma tarefa atrasada no NatuHair stache.", rarity: "RARA" },
  { emoji: "⏰", title: "Pontual", how: "Abriu, no NatuHair stache, o alerta de um evento antes de ele começar.", rarity: "COMUM" },
  { emoji: "🎼", title: "Maestro da agenda", how: "Concluiu 100 tarefas no NatuHair stache.", rarity: "LENDARIA" },
  { emoji: "💬", title: "Oi, Nati!", how: "Conversou com a Nati no NatuHair stache pela primeira vez.", rarity: "COMUM" },
  { emoji: "🙌", title: "Mãos livres", how: "Pediu à Nati, no NatuHair stache, para criar uma tarefa ou evento.", rarity: "INCOMUM" },
  { emoji: "🔁", title: "Reagendador", how: "Editou ou remarcou um item da agenda pedindo à Nati no NatuHair stache.", rarity: "INCOMUM" },
  { emoji: "🤝", title: "Dupla dinâmica", how: "Teve 25 conversas com os agentes no NatuHair stache.", rarity: "RARA" },
  { emoji: "🔎", title: "Curioso", how: "Fez a primeira pesquisa com o Atlas no NatuHair stache.", rarity: "COMUM" },
  { emoji: "🧭", title: "Explorador", how: "Fez 10 pesquisas com o Atlas no NatuHair stache.", rarity: "INCOMUM" },
  { emoji: "🗺️", title: "Cartógrafo", how: "Abriu, no NatuHair stache, uma fonte indicada pelo Atlas.", rarity: "COMUM" },
  { emoji: "📬", title: "Conectado", how: "Conectou sua conta do Outlook no NatuHair stache.", rarity: "COMUM" },
  { emoji: "✨", title: "Caixa limpa", how: "Leu todos os e-mails não lidos no NatuHair stache.", rarity: "INCOMUM" },
  { emoji: "📝", title: "Primeira anotação", how: "Publicou sua primeira nota no NatuHair stache.", rarity: "COMUM" },
  { emoji: "📌", title: "Recado do dia", how: "Publicou uma nota no NatuHair stache em 7 dias diferentes.", rarity: "RARA" },
  { emoji: "🛟", title: "SOS TI", how: "Abriu seu primeiro chamado de TI pelo NatuHair stache.", rarity: "COMUM" },
  { emoji: "🔧", title: "Problema resolvido", how: "Teve um chamado de TI aberto pelo NatuHair stache resolvido.", rarity: "INCOMUM" },
  { emoji: "🎉", title: "Parabéns, colega!", how: "Parabenizou um colega pelo NatuHair stache.", rarity: "COMUM" },
  { emoji: "🎂", title: "Aniversariante do dia", how: "Abriu o NatuHair stache no seu aniversário.", rarity: "RARA" },
  { emoji: "📣", title: "Por dentro de tudo", how: "Abriu 10 comunicados no NatuHair stache.", rarity: "INCOMUM" },
  { emoji: "💗", title: "Coração generoso", how: "Curtiu 10 publicações ou comunicados no NatuHair stache.", rarity: "INCOMUM" },
  { emoji: "🧺", title: "Cesta garantida", how: "Chegou ao fim do mês elegível à cesta básica, com o NatuHair stache em uso.", rarity: "RARA" },
  { emoji: "🔥", title: "Sequência de fogo", how: "Usou o NatuHair stache por 7 dias seguidos.", rarity: "RARA" },
  { emoji: "👑", title: "Lenda do stache", how: "Desbloqueou todas as outras conquistas do NatuHair stache.", rarity: "LENDARIA" },
];

const rarityStyle: Record<Rarity, { label: string; text: string; ring: string; glow: string }> = {
  COMUM: { label: "Comum", text: "text-zinc-300", ring: "border-white/15", glow: "bg-white/[.06]" },
  INCOMUM: { label: "Incomum", text: "text-emerald-300", ring: "border-emerald-400/30", glow: "bg-emerald-400/[.08]" },
  RARA: { label: "Rara", text: "text-sky-300", ring: "border-sky-400/35", glow: "bg-sky-400/[.09]" },
  LENDARIA: { label: "Lendária", text: "text-amber-300", ring: "border-amber-300/45", glow: "bg-amber-300/[.11]" },
};

type Wall = { key: string; title: string; hint: string; need: number | "all" | "never" };
const WALLS: Wall[] = [
  { key: "stache", title: "Stache", hint: "", need: 0 },
  { key: "ondas", title: "Ondas", hint: "Libere com 18 conquistas", need: 18 },
  { key: "halloween", title: "Abóbora", hint: "Libere com a conquista Mestre do Halloween", need: "never" },
  { key: "agenda", title: "Maestro", hint: "Libere com a conquista Maestro da agenda", need: "all" },
  { key: "lenda", title: "Lenda", hint: "Libere com a conquista Lenda do stache", need: "all" },
];

export type AchProps = { count: number; view: "conquistas" | "wallpapers"; applied: boolean; wpScroll: number };

export function AchievementsPanel({ count, view, applied, wpScroll }: AchProps) {
  const grid = useRef<HTMLUListElement>(null);
  const walls = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const el = grid.current; if (!el || view !== "conquistas") return;
    const row = Math.floor(Math.max(0, count - 1) / 6);
    el.scrollTo({ top: Math.max(0, (row - 1) * 108), behavior: "smooth" });
  }, [count, view]);
  useEffect(() => { walls.current?.scrollTo({ top: wpScroll * 210, behavior: "smooth" }); }, [wpScroll]);
  const cur = count > 0 ? ACH[count - 1] : null;
  const total = 30;
  const views = [["conquistas", "Conquistas"], ["selos", "Selos"], ["wallpapers", "Wallpapers"]] as const;
  const unlocked = (w: Wall) => w.need === 0 || (w.need === "all" ? count >= total : w.need === "never" ? false : count >= w.need);
  return <div className="mx-4 mb-4 rounded-[22px] bg-[#1c1c1e] px-4 py-4 text-white sm:mx-5 sm:px-5">
    <div className="mb-3 flex items-center justify-between gap-3">
      <div><p className="text-[10px] font-semibold uppercase tracking-[.14em] text-white/40">Coleção</p><h2 className="mt-0.5 flex items-center gap-1.5 text-sm font-semibold"><Star size={14} className="fill-amber-300 text-amber-300" />Conquistas</h2></div>
      <div className="w-32 text-right"><p className="text-xs font-semibold tabular-nums">{count}<span className="text-white/40"> / {total}</span></p><div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-[#ff2194] to-amber-300 transition-[width] duration-300" style={{ width: `${(count / total) * 100}%` }} /></div></div>
    </div>
    <div role="tablist" aria-label="Coleção" className="mb-3 flex gap-1 rounded-full bg-white/[.06] p-0.5">
      {views.map(([id, text]) => <span key={id} data-t={id === "wallpapers" ? "ach-wallpapers" : undefined} className={`flex h-7 flex-1 items-center justify-center rounded-full text-[11px] font-semibold transition ${view === id ? "bg-white/15 text-white" : "text-white/50"}`}>{text}</span>)}
    </div>
    {view === "conquistas" ? <>
      <ul ref={grid} className="grid max-h-[300px] grid-cols-5 gap-2 overflow-hidden pr-1 sm:grid-cols-6">
        {ACH.map((item, i) => i < count
          ? <li key={item.title} className={i === count - 1 ? "ach-pop" : ""}><div className={`flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-2xl border p-1 ${rarityStyle[item.rarity].ring} ${rarityStyle[item.rarity].glow} ${i === count - 1 ? "ring-2 ring-white/60" : ""}`}><span className="text-2xl leading-none">{item.emoji}</span><span className={`line-clamp-2 text-center text-[8px] font-semibold leading-tight ${rarityStyle[item.rarity].text}`}>{item.title}</span></div></li>
          : <li key={item.title} aria-label="Conquista bloqueada" className="flex aspect-square items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/[.025] text-white/20"><Lock size={15} /></li>)}
      </ul>
      <div className="mt-3 min-h-[52px] rounded-2xl bg-white/[.05] px-3.5 py-2.5 text-xs" aria-live="polite">
        {cur ? <>
          <p className="flex items-center gap-2 font-semibold"><span className="text-base">{cur.emoji}</span>{cur.title}<span className={`rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-semibold ${rarityStyle[cur.rarity].text}`}>{rarityStyle[cur.rarity].label}</span></p>
          <p className="mt-1 text-white/65">{cur.how}</p>
          <p className="mt-1 text-[10px] text-white/35">Desbloqueada em 12 de novembro de 2026</p>
        </> : <p className="text-white/45">Nenhuma conquista ainda. Use o stache e descubra como ganhá-las.</p>}
      </div>
    </> : <div>
      <ul ref={walls} className="grid max-h-[300px] grid-cols-2 gap-2 overflow-hidden pr-1">
        {WALLS.map(w => <li key={w.key} className={unlocked(w) && w.need !== 0 ? "ach-pop" : ""}>
          {unlocked(w) ? <div data-t={`wp-${w.key}`} className={`group relative block aspect-video w-full overflow-hidden rounded-xl border bg-black ${applied && w.key === "stache" ? "border-[#ff2194]" : "border-white/10"}`}>
            <img src={`/stache-film/wallpapers/${w.key}.jpg`} alt="" draggable={false} className="h-full w-full object-cover" />
            <span className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/80 to-transparent px-2 pb-1.5 pt-5 text-[10.5px] font-semibold">{w.title}{applied && w.key === "stache" && <span className="flex items-center gap-1 rounded-full bg-[#ff2194] px-1.5 py-0.5 text-[9px]"><Check size={9} aria-hidden />Em uso</span>}</span>
          </div> : <div aria-label={`${w.title}, bloqueado`} className="flex aspect-video w-full flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-white/10 bg-white/[.025] px-2 text-center text-white/35"><Lock size={15} aria-hidden /><span className="text-[10.5px] font-semibold text-white/55">{w.title}</span><span className="text-[9.5px] leading-tight">{w.hint}</span></div>}
        </li>)}
      </ul>
      <p className="mt-2 text-[10.5px] text-white/40">Você tem {count} conquistas. Quanto mais conquistas, mais wallpapers.</p>
    </div>}
    <div className="mt-3 flex h-8 w-full items-center justify-center gap-1.5 rounded-full bg-[#ff2194] px-3 text-[11px] font-semibold text-white"><ExternalLink size={12} aria-hidden />Ver todas as conquistas no Connect</div>
  </div>;
}

/* ───────────── Agenda ───────────── */

export type CalProps = { now: Date; done: boolean; menu: boolean; editor: boolean; title: string; fill: number; created: boolean };
/** Reunião fictícia criada no filme: sempre daqui a 5 dias (a partir da data real do computador). */
export const EVENT_DAYS_AHEAD = 5;
export const EVENT_TITLE = "Reunião de equipe";

/** Feriados nacionais de data fixa (MM-DD), só para destacar no calendário do filme. */
const HOLIDAYS: Record<string, string> = { "01-01": "Confraternização Universal", "04-21": "Tiradentes", "05-01": "Dia do Trabalho", "09-07": "Independência", "10-12": "N. Sra. Aparecida", "11-02": "Finados", "11-15": "Proclamação da República", "11-20": "Consciência Negra", "12-25": "Natal" };
const pad2 = (n: number) => String(n).padStart(2, "0");
const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const dateBR = (d: Date) => `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}`;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const longDay = (d: Date) => cap(d.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" }));
const addDays = (d: Date, n: number) => { const r = new Date(d); r.setDate(r.getDate() + n); return r; };
/** Células do mês de `ref` (semana começando no domingo), com os dias vizinhos apagados (out). */
function monthCells(ref: Date) {
  const first = new Date(ref.getFullYear(), ref.getMonth(), 1);
  const total = new Date(ref.getFullYear(), ref.getMonth() + 1, 0).getDate();
  const cells: { d: number; out?: boolean }[] = [];
  const prev = new Date(ref.getFullYear(), ref.getMonth(), 0).getDate();
  for (let i = first.getDay() - 1; i >= 0; i--) cells.push({ d: prev - i, out: true });
  for (let d = 1; d <= total; d++) cells.push({ d });
  for (let d = 1; cells.length % 7 !== 0; d++) cells.push({ d, out: true });
  return cells;
}

export function CalendarPanel({ now, done, menu, editor, title, fill, created }: CalProps) {
  const today = now;
  const eventDay = addDays(today, EVENT_DAYS_AHEAD);
  const shown = created ? eventDay : today; // o mês mostrado acompanha o dia selecionado (a reunião pode cair no mês seguinte)
  const sel = shown.getDate();
  const time = now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  const weekday = longDay(shown);
  const hasItems = (day: Date) => sameDay(day, today) || (created && sameDay(day, eventDay));
  const cells = monthCells(shown);
  const monthLabel = cap(shown.toLocaleDateString("pt-BR", { month: "long", year: "numeric" }));
  return <section aria-label="Calendário e atividades" className="border-t border-white/10 px-4 pb-4 pt-4 sm:px-5">
    {!editor ? <div key="cal" className="agent-in grid gap-4 rounded-[22px] bg-[#1c1c1f] p-4 sm:grid-cols-[220px_minmax(0,1fr)]">
      <div className="border-b border-white/10 pb-4 sm:border-b-0 sm:border-r sm:pb-0 sm:pr-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0"><p className="text-4xl font-bold tabular-nums">{time}</p><p className="mt-1 text-xs text-white/45">{longDay(today)}</p></div>
          <div className="relative shrink-0">
            <button type="button" data-t="cal-plus" aria-label="Criar evento ou tarefa" className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${menu ? "bg-[#ff2194] text-white" : "bg-white/10 text-white/75"}`}><Plus size={18} /></button>
            {menu && <div role="menu" aria-label="Criar na agenda" className="absolute right-0 top-full z-20 mt-2 w-40 rounded-xl border border-white/10 bg-[#2c2c2e] p-1.5 shadow-xl"><div className="w-full rounded-lg px-3 py-2 text-left text-xs text-white">Criar tarefa</div><div data-t="cal-menu-event" className="w-full rounded-lg bg-white/10 px-3 py-2 text-left text-xs text-white">Criar evento</div></div>}
          </div>
        </div>
        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between gap-2"><h3 className="text-xs font-bold text-white/75">{weekday}</h3><span className="shrink-0 text-[10px] text-white/35">{!created ? 2 : 1}</span></div>
                    <div className="mb-2 flex gap-1.5"><span className="rounded-full bg-[#ff2194] px-2.5 py-1 text-[10px] font-semibold text-white">Tarefas</span><span className="rounded-full bg-[#ff2194] px-2.5 py-1 text-[10px] font-semibold text-white">Eventos</span></div>
          <div className="max-h-[116px] space-y-1 overflow-hidden pr-1">
            {!created ? <>
              <div className="flex h-9 items-center gap-2 rounded-xl bg-white/5 px-2 text-xs"><span className="shrink-0 text-[#ff6eb5]"><Circle size={15} /></span><span className="min-w-0 flex-1 truncate">Conferir entregas previstas</span><span className="shrink-0 text-white/35">12:00</span></div>
              <div className="flex h-9 items-center gap-2 rounded-xl bg-white/5 px-2 text-xs"><button type="button" data-t="cal-task-check" className={`shrink-0 transition-colors ${done ? "text-emerald-400" : "text-[#ff6eb5]"}`}>{done ? <CheckCircle2 size={15} /> : <Circle size={15} />}</button><span className={`min-w-0 flex-1 truncate ${done ? "text-white/40 line-through" : ""}`}>Apresentar Stache</span><span className="shrink-0 text-white/35">15:00</span></div>
            </> : created ? <div className="agent-in flex h-9 items-center gap-2 rounded-xl bg-white/5 px-2 text-xs"><CalendarDays size={14} className="shrink-0 text-[#ff6eb5]" /><span className="min-w-0 flex-1 truncate">{EVENT_TITLE}</span><span className="shrink-0 text-white/35">10:00</span></div> : null}
          </div>
        </div>
      </div>
      <div className="min-w-0">
        <div className="flex items-center justify-between gap-2"><h2 className="text-sm font-bold">{monthLabel}</h2><div className="flex gap-1"><span className="rounded-full p-1.5 text-white/40"><ChevronLeft size={16} /></span><span className="rounded-full p-1.5 text-white/40"><ChevronRight size={16} /></span></div></div>
        <div className="mt-2 grid grid-cols-7 text-center text-[10px] font-semibold text-white/35">{["D", "S", "T", "Q", "Q", "S", "S"].map((l, i) => <span key={i}>{l}</span>)}</div>
        <div className="mt-1 grid grid-cols-7 gap-y-1 text-center text-xs">{cells.map((c, i) => {
          const day = new Date(shown.getFullYear(), shown.getMonth(), c.d);
          const selected = !c.out && c.d === sel; const holiday = !c.out ? HOLIDAYS[`${pad2(shown.getMonth() + 1)}-${pad2(c.d)}`] : undefined;
          return <span key={i} className={`relative mx-auto flex h-8 w-8 items-center justify-center rounded-xl transition-colors duration-300 ${selected ? "bg-white font-bold text-[#111113]" : holiday ? "font-semibold text-amber-300" : c.out ? "text-white/25" : "text-white/85"}`}>{c.d}{!c.out && hasItems(day) && <span className={`absolute bottom-0.5 h-1 w-1 rounded-full ${selected ? "bg-[#ff2194]" : "bg-[#ff5aaa]"}`} />}</span>;
        })}</div>
      </div>
    </div> : <div key="editor" className="agent-in space-y-3 rounded-[24px] bg-[#1c1c1e]/95 p-4 text-white sm:p-5">
      <div className="flex min-h-10 items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#343438] text-white/80"><ArrowLeft size={16} /></span><div className="min-w-0"><p className="text-[9px] font-semibold uppercase tracking-[.16em] text-white/40">Agenda</p><h3 className="truncate text-sm font-semibold">Novo evento</h3></div></div>
        <span className="inline-flex h-[27px] w-[27px] items-center justify-center rounded-full bg-[#ff2194] text-[10px] font-bold text-white ring-2 ring-[#1c1c1f]">A</span>
      </div>
      <div data-t="cal-title" className={`flex h-10 w-full items-center rounded-[13px] bg-[#2c2c2e] px-3 text-sm text-white ${title ? "ring-2 ring-[#ff2194]/45" : ""}`}>{title ? <>{title}<i className="film-caret" /></> : <span className="text-white/35">Título</span>}</div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div className={`flex h-10 min-w-0 items-center rounded-[13px] bg-[#2c2c2e] px-3 text-xs transition ${fill >= 1 ? "ring-2 ring-[#ff2194]/45" : ""}`}>{fill >= 1 ? dateBR(eventDay) : dateBR(today)}</div>
        <div role="group" aria-label="Horário do evento" className={`flex h-10 min-w-0 items-center rounded-[13px] bg-[#2c2c2e] px-2 text-xs ${fill >= 2 ? "ring-2 ring-[#ff2194]/45" : ""}`}><span className="flex-1 px-1">{fill >= 2 ? "10:00" : "15:30"}</span><span aria-hidden className="px-1 text-white/35">→</span><span className="flex-1 px-1">{fill >= 2 ? "11:00" : "16:30"}</span></div>
      </div>
      <div className={`flex h-10 w-full items-center rounded-[13px] bg-[#2c2c2e] px-3 text-xs ${fill >= 3 ? "text-white ring-2 ring-[#ff2194]/45" : "text-white/35"}`}>{fill >= 3 ? "Todos os setores · Natuhair" : "Local (opcional)"}</div>
      <div className="flex h-10 w-full items-center justify-between rounded-[13px] bg-[#2c2c2e] px-3 text-left text-xs font-medium"><span>Convidados <span className="text-white/45">· Adicionar pessoas</span></span><ChevronDown size={15} className="text-white/45" /></div>
      <button type="button" data-t="cal-submit" className="flex h-10 w-full items-center justify-center gap-1.5 rounded-[13px] bg-[#ff2194] text-xs font-semibold text-white"><Plus size={14} />Criar evento</button>
    </div>}
  </section>;
}

/* ───────────── Cenas finais ───────────── */

export function Splash({ tag }: { tag: 0 | 1 | 2 }) {
  return <>
    <div aria-live="polite" className={`pointer-events-none absolute inset-0 z-[100] grid place-items-center px-6 text-center text-white transition-[opacity,backdrop-filter,background-color] duration-[900ms] ease-[cubic-bezier(0.32,0.72,0,1)] ${tag === 1 ? "bg-black/45 opacity-100 backdrop-blur-2xl" : "bg-black/0 opacity-0 backdrop-blur-0"}`}>
      <div className={`flex flex-col items-center transition-transform ease-[cubic-bezier(0.2,0.8,0.2,1)] ${tag === 1 ? "scale-100" : "scale-90"}`} style={{ transitionDuration: "1100ms" }}>
        <div className="relative grid place-items-center" style={{ width: 300, height: 300 }}>
          <div aria-hidden className="absolute inset-[4%] rounded-full blur-3xl" style={{ background: "radial-gradient(circle, #ff219499, transparent 68%)" }} />
          <img src="/stache-film/app-icon.png" alt="" className="relative h-[250px] w-[250px] drop-shadow-[0_20px_50px_rgba(255,33,148,.45)]" />
        </div>
        <p className="mt-3 text-[clamp(48px,7vw,110px)] font-black leading-none tracking-tight">NatuHair <span className="text-[#ff2194]">stache</span></p>
        <p className="mt-5 rounded-full border border-white/25 bg-white/10 px-6 py-2 text-[clamp(18px,2.2vw,32px)] font-semibold tracking-wide">Baixe agora na home do Connect</p>
        <p className="mt-3 text-[clamp(13px,1.4vw,20px)] font-medium tracking-wide text-white/70">connect.natuhair.ind.br · Windows 64 bits</p>
      </div>
    </div>
    <div aria-hidden className={`pointer-events-none absolute inset-0 z-[101] grid place-items-center bg-white transition-opacity duration-[1100ms] ease-[cubic-bezier(0.32,0.72,0,1)] ${tag === 2 ? "opacity-100" : "opacity-0"}`}>
      <img src="/stache-film/logo-connect.svg" alt="NatuHair Connect" className={`w-[min(620px,70vw)] transition-transform duration-[1400ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] ${tag === 2 ? "scale-100" : "scale-90"}`} />
    </div>
  </>;
}
