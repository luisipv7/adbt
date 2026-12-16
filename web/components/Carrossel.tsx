"use client";

import { useEffect, useState } from "react";
import { getImageProps } from "next/image";
import type { Banner, Midia } from "@/lib/tipos";
import { linkSeguro } from "@/lib/formato";

const atributos = (midia: Midia, alt: string, prioridade: boolean) =>
  getImageProps({
    src: midia.url,
    alt,
    width: midia.width ?? 1600,
    height: midia.height ?? 600,
    sizes: "100vw",
    // Todos carregam de início, para a troca de banner não mostrar a faixa vazia.
    loading: "eager",
    fetchPriority: prioridade ? "high" : "low",
  }).props;

export function Carrossel({ banners }: { banners: Banner[] }) {
  const slides = banners.filter((b) => b.imagem);
  const [atual, setAtual] = useState(0);
  const [pausado, setPausado] = useState(false);

  useEffect(() => {
    if (pausado || slides.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setAtual((i) => (i + 1) % slides.length), 6000);
    return () => clearInterval(id);
  }, [pausado, slides.length]);

  if (!slides.length) return null;
  const indice = atual % slides.length;

  return (
    <div
      className="relative bg-primaria"
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      onFocus={() => setPausado(true)}
      onBlur={() => setPausado(false)}
    >
      {slides.map((banner, i) => {
        const imagem = atributos(banner.imagem!, banner.titulo, i === 0);
        const mobile = banner.imagemMobile && atributos(banner.imagemMobile, banner.titulo, i === 0);
        const conteudo = (
          <picture>
            {mobile && <source media="(max-width: 640px)" srcSet={mobile.srcSet} />}
            {/* eslint-disable-next-line jsx-a11y/alt-text */}
            <img {...imagem} className="h-auto w-full" />
          </picture>
        );
        const link = linkSeguro(banner.link);
        return (
          <div key={banner.documentId} hidden={i !== indice}>
            {link ? <a href={link}>{conteudo}</a> : conteudo}
          </div>
        );
      })}
      {slides.length > 1 && (
        <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2">
          {slides.map((banner, i) => (
            <button
              key={banner.documentId}
              type="button"
              aria-label={`Mostrar banner ${i + 1}: ${banner.titulo}`}
              aria-current={i === indice}
              onClick={() => setAtual(i)}
              className={`size-3 cursor-pointer rounded-full border border-white ${i === indice ? "bg-white" : "bg-white/30"}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
