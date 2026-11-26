"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowRight, BriefcaseBusiness, Headphones, LayoutDashboard, Search, ShoppingBag, Sparkles, Truck } from "lucide-react";
import { useOS } from "@/contexts/OSContext";
import { Window } from "../Window";

const modules = [
  { id: "visao", title: "Visão geral", icon: LayoutDashboard, summary: "Uma intranet para reunir comunicação e operação da empresa.", details: ["Portal modular para diferentes equipes", "Informações e fluxos em uma interface única", "Integração com dados e sistemas internos"] },
  { id: "logistica", title: "Logística", icon: Truck, summary: "Acompanhamento do fluxo de entregas e documentos.", details: ["Geração de romaneios", "Acompanhamento de notas fiscais em trânsito", "Controle de saída de fábrica com QR Code"] },
  { id: "ti", title: "TI", icon: Headphones, summary: "Atendimento interno com histórico e colaboração.", details: ["Gestão de chamados com rastreabilidade", "Trabalho simultâneo entre equipes", "Organização de requisições em um só fluxo"] },
  { id: "comercial", title: "Comercial", icon: BriefcaseBusiness, summary: "Ferramentas para conectar a equipe comercial à operação.", details: ["Acesso a informações compartilhadas", "Fluxos integrados à plataforma", "Menos dependência de planilhas isoladas"] },
  { id: "pdv", title: "PDV", icon: ShoppingBag, summary: "Ponto de venda conectado ao ecossistema NatuHair.", details: ["Aplicativo desktop em Tauri e React", "Fluxo de vendas conectado à operação", "Evolução do desconto em folha"] },
  { id: "stache", title: "Stache", icon: Sparkles, summary: "O Connect no desktop, sempre ao alcance.", details: ["Agenda, mensagens e notificações", "Agentes de IA e busca", "Filme interativo de apresentação"] },
];

export function Natuhair() {
  const [active, setActive] = useState("visao");
  const [query, setQuery] = useState("");
  const { openApp } = useOS();
  const selected = modules.find(m => m.id === active) ?? modules[0];
  const matches = modules.filter(m => `${m.title} ${m.summary} ${m.details.join(" ")}`.toLowerCase().includes(query.toLowerCase()));
  const Icon = selected.icon;

  return <Window id="natuhair" defaultWidth={1040} defaultHeight={700}>
    <div className="flex h-full min-h-0 bg-[#f7f7fa] text-slate-900">
      <aside className="hidden w-52 shrink-0 flex-col border-r border-slate-200 bg-white p-4 sm:flex">
        <Image src="/icons/Logo_NatuhairConnect.svg" alt="NatuHair Connect" width={164} height={46} className="mb-7 h-auto w-[164px]" />
        <p className="px-3 pb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Explore o projeto</p>
        {modules.map(m => <button key={m.id} onClick={() => setActive(m.id)} className={`mb-1 flex items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium ${active === m.id ? "bg-pink-50 text-pink-700" : "text-slate-600 hover:bg-slate-100"}`}><m.icon size={18} />{m.title}</button>)}
      </aside>
      <main className="min-w-0 flex-1 overflow-y-auto p-5 sm:p-8">
        <div className="mx-auto max-w-3xl">
          <span className="text-xs font-bold uppercase tracking-[.18em] text-pink-600">Estudo de caso · plataforma corporativa</span>
          <h1 className="mt-3"><Image src="/icons/Logo_NatuhairConnect.svg" alt="NatuHair Connect" width={246} height={69} className="h-auto max-w-full" /></h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">Idealizei e desenvolvi uma intranet que reúne áreas da empresa em um ecossistema de trabalho. Explore os módulos e o problema que cada um resolve.</p>
          <div className="mt-5 flex flex-wrap gap-2 text-xs font-medium text-slate-500">{["Next.js", "React", "TypeScript", "Prisma", "SQL"].map(t => <span key={t} className="rounded-full border border-slate-200 bg-white px-3 py-1">{t}</span>)}</div>
          <label className="mt-7 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 focus-within:border-pink-400"><Search size={18} className="text-slate-400" /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Busque um módulo ou recurso" className="w-full bg-transparent text-sm outline-none" /></label>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">{matches.map(m => <button key={m.id} onClick={() => setActive(m.id)} className={`rounded-2xl border p-4 text-left transition ${active === m.id ? "border-pink-300 bg-pink-50 shadow-sm" : "border-slate-200 bg-white hover:border-pink-200"}`}><div className="flex items-center gap-2 font-semibold"><m.icon size={19} className="text-pink-600" />{m.title}<ArrowRight size={15} className="ml-auto" /></div><p className="mt-2 text-sm text-slate-600">{m.summary}</p></button>)}</div>
          {matches.length === 0 && <p className="mt-5 text-sm text-slate-500">Nenhum módulo encontrado.</p>}
          <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6" aria-live="polite"><div className="flex items-center gap-3"><span className="rounded-xl bg-pink-50 p-3 text-pink-600"><Icon size={24} /></span><div><p className="text-xs font-semibold uppercase tracking-wider text-pink-600">Dentro do Connect</p><h2 className="text-xl font-bold">{selected.title}</h2></div></div><p className="mt-4 text-sm text-slate-600">{selected.summary}</p><ul className="mt-4 space-y-2">{selected.details.map(d => <li key={d} className="flex gap-2 text-sm"><span className="text-pink-600">•</span>{d}</li>)}</ul>{selected.id === "stache" && <button onClick={() => openApp("stache")} className="mt-5 rounded-xl bg-pink-600 px-4 py-2 text-sm font-semibold text-white hover:bg-pink-500">Assistir ao filme do Stache →</button>}</section>
          <p className="mt-4 text-xs text-slate-500">Demonstração de portfólio com conteúdo ilustrativo. Não acessa dados internos da empresa.</p>
        </div>
      </main>
    </div>
  </Window>;
}
