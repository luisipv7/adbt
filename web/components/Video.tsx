"use client";

import { useState } from "react";

/** Mostra só a miniatura; o player do YouTube carrega no clique. */
export function Video({ id, titulo }: { id: string; titulo: string }) {
  const [tocando, setTocando] = useState(false);

  return (
    <div className="relative aspect-video overflow-hidden rounded-xl bg-black">
      {tocando ? (
        <iframe
          className="absolute inset-0 size-full"
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
          title={titulo}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <button type="button" onClick={() => setTocando(true)} className="group absolute inset-0 cursor-pointer">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
            alt=""
            loading="lazy"
            className="size-full object-cover"
          />
          <span className="absolute inset-0 m-auto flex size-16 items-center justify-center rounded-full bg-black/70 text-2xl text-white group-hover:bg-red-600">
            ▶
          </span>
          <span className="sr-only">Assistir: {titulo}</span>
        </button>
      )}
    </div>
  );
}
