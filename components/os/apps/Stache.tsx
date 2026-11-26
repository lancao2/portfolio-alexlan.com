"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Play, ArrowLeft } from "lucide-react";
import { Window } from "../Window";

const Film = dynamic(() => import("@/components/stache-film/StacheFilm"), { ssr: false });

export function Stache() {
  const [playing, setPlaying] = useState(false);
  return <Window id="stache" defaultWidth={1000} defaultHeight={650}>
    {playing ? <div className="portfolio-film relative h-full overflow-hidden">
      <Film onDone={() => setPlaying(false)} />
      <button onClick={() => setPlaying(false)} className="absolute right-4 top-4 z-[10000] flex items-center gap-2 rounded-lg bg-black/75 px-4 py-2 text-sm text-white"><ArrowLeft size={16} /> Voltar ao portfólio</button>
    </div> :
      <div className="h-full overflow-y-auto bg-[#11121a] p-7 text-white sm:p-10">
        <span className="text-xs font-bold uppercase tracking-[.2em] text-pink-400">Aplicativo desktop · estudo de caso</span>
        <h1 className="mt-3 text-4xl font-bold">NatuHair stache</h1>
        <p className="mt-4 max-w-2xl text-slate-300">Uma experiência para levar o NatuHair Connect ao desktop: comunicação, agenda, busca, agentes de IA e transferência de arquivos em um só lugar.</p>
        <div className="mt-7 overflow-hidden rounded-2xl border border-white/10 bg-white/5 sm:flex">
          <img src="/stache-film/wallpapers/stache.jpg" alt="Visual do NatuHair stache" className="h-48 w-full object-cover sm:h-auto sm:w-1/2" />
          <div className="flex flex-col justify-center p-6">
            <h2 className="text-xl font-semibold">Assista à apresentação interativa</h2>
            <p className="mt-2 text-sm text-slate-300">O filme original criado para apresentar o produto dentro do Connect. Inclui som e animações.</p>
            <button onClick={() => setPlaying(true)} className="mt-5 inline-flex w-fit items-center gap-2 rounded-xl bg-pink-600 px-5 py-3 font-semibold text-white hover:bg-pink-500"><Play size={18} /> Reproduzir filme</button>
          </div>
        </div>
        <p className="mt-6 text-sm text-slate-400">Projeto relacionado: NatuHair Connect, a plataforma corporativa que integra esta experiência.</p>
      </div>
    }
  </Window>;
}
