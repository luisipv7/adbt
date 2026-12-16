import Link from "next/link";
import type { ReactNode } from "react";
import type { Evento, Lider, Midia, Publicacao } from "@/lib/tipos";
import { formatarData, formatarDataHora } from "@/lib/formato";
import { Imagem } from "./Imagem";

export function Cartao({
  href,
  imagem,
  etiqueta,
  titulo,
  children,
}: {
  href: string;
  imagem?: Midia | null;
  etiqueta?: string;
  titulo: string;
  children?: ReactNode;
}) {
  return (
    <Link href={href} className="cartao group flex flex-col">
      <div className="relative aspect-video bg-primaria/10">
        {imagem && <Imagem midia={imagem} alt="" />}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        {etiqueta && <span className="text-xs font-semibold tracking-wide text-destaque-forte uppercase">{etiqueta}</span>}
        <h3 className="font-titulo text-lg font-bold group-hover:text-primaria">{titulo}</h3>
        {children}
      </div>
    </Link>
  );
}

export const caminhoDaPublicacao = (p: Pick<Publicacao, "tipo" | "slug">) =>
  `/${p.tipo === "artigo" ? "artigos" : "noticias"}/${p.slug}`;

export function CartaoPublicacao({ publicacao }: { publicacao: Publicacao }) {
  return (
    <Cartao
      href={caminhoDaPublicacao(publicacao)}
      imagem={publicacao.capa}
      etiqueta={publicacao.categoria?.nome}
      titulo={publicacao.titulo}
    >
      {publicacao.resumo && <p className="line-clamp-3 text-sm text-suave">{publicacao.resumo}</p>}
      <p className="mt-auto pt-2 text-xs text-suave">
        {formatarData(publicacao.dataPublicacao)}
        {publicacao.autor && ` · ${publicacao.autor.nome}`}
      </p>
    </Cartao>
  );
}

export function CartaoEvento({ evento }: { evento: Evento }) {
  return (
    <Cartao href={`/agenda/${evento.slug}`} imagem={evento.imagem} titulo={evento.titulo}>
      <p className="text-sm text-suave">{formatarDataHora(evento.dataInicio)}</p>
      {evento.local && <p className="text-sm text-suave">{evento.local}</p>}
    </Cartao>
  );
}

export function CartaoLider({ lider }: { lider: Lider }) {
  return (
    <div className="cartao p-6 text-center">
      <div className="relative mx-auto mb-4 size-32 overflow-hidden rounded-full bg-primaria/10">
        {lider.foto && <Imagem midia={lider.foto} alt={lider.nome} sizes="128px" />}
      </div>
      <h3 className="font-titulo text-lg font-bold">{lider.nome}</h3>
      <p className="text-sm font-medium text-destaque-forte">{lider.cargo}</p>
      {lider.bio && <p className="mt-3 text-sm whitespace-pre-line text-suave">{lider.bio}</p>}
    </div>
  );
}
