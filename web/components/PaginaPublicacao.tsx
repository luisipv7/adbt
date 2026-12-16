import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { formatarData } from "@/lib/formato";
import { porSlug } from "@/lib/strapi";
import type { Publicacao } from "@/lib/tipos";
import { Blocos } from "./Blocos";
import { Imagem } from "./Imagem";

export type PropsPublicacao = { params: Promise<{ slug: string }> };

async function obter({ params }: PropsPublicacao, tipo: Publicacao["tipo"]) {
  const publicacao = await porSlug<Publicacao>(
    "publicacoes",
    (await params).slug,
    { capa: true, categoria: true, autor: true, seo: { populate: { ogImage: true } } },
    ["publicacao", "categoria", "lider"],
  );
  return publicacao?.tipo === tipo ? publicacao : null;
}

export async function metadadosPublicacao(props: PropsPublicacao, tipo: Publicacao["tipo"]): Promise<Metadata> {
  const p = await obter(props, tipo);
  if (!p) return {};
  const title = p.seo?.metaTitle || p.titulo;
  const description = p.seo?.metaDescription || p.resumo || undefined;
  const imagem = p.seo?.ogImage ?? p.capa;
  return {
    title,
    description,
    openGraph: { type: "article", title, description, images: imagem ? [imagem.url] : undefined },
  };
}

export async function PaginaPublicacao({ tipo, ...props }: PropsPublicacao & { tipo: Publicacao["tipo"] }) {
  const p = await obter(props, tipo);
  if (!p) notFound();

  return (
    <article className="container-site max-w-3xl py-12">
      {p.categoria && <p className="text-sm font-semibold text-destaque-forte uppercase">{p.categoria.nome}</p>}
      <h1 className="mt-2 font-titulo text-3xl font-bold text-primaria sm:text-4xl">{p.titulo}</h1>
      <p className="mt-3 text-sm text-suave">
        {formatarData(p.dataPublicacao)}
        {p.autor && ` · por ${p.autor.nome}`}
      </p>
      {p.capa && (
        <div className="relative mt-8 aspect-video overflow-hidden rounded-xl">
          <Imagem midia={p.capa} sizes="(min-width: 768px) 768px, 100vw" prioridade />
        </div>
      )}
      <div className="mt-8">
        <Blocos conteudo={p.conteudo} />
      </div>
    </article>
  );
}
