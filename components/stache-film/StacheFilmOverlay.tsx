"use client";

import dynamic from "next/dynamic";

// O filme é pesado (animações, trilha e imagens): só carrega quando alguém realmente vai assistir.
const StacheFilm = dynamic(() => import("./StacheFilm"), { ssr: false });

/** Filme do Stache em tela cheia. Fecha sozinho no fim ou pelo botão "Pular introdução" (liberado após 15 s). */
export function StacheFilmOverlay({ onClose }: { onClose: () => void }) {
  return <StacheFilm onDone={onClose} />;
}
