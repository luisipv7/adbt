import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { listar } from "@/lib/strapi";

const FIXAS = [
  "", "/sobre", "/lideranca", "/ministerios", "/agenda", "/noticias", "/artigos",
  "/videos", "/galerias", "/downloads", "/ofertas", "/contato",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const base = process.env.SITE_URL ?? "http://localhost:3000";
  const todos = <T,>(recurso: string, campos: string[], tag: string) =>
    listar<T>(recurso, { fields: campos, pagination: { pageSize: 100 }, sort: ["createdAt:desc"] }, [tag]);

  const [publicacoes, eventos, ministerios, galerias] = await Promise.all([
    todos<{ slug: string; tipo: string }>("publicacoes", ["slug", "tipo"], "publicacao"),
    todos<{ slug: string }>("eventos", ["slug"], "evento"),
    todos<{ slug: string }>("ministerios", ["slug"], "ministerio"),
    todos<{ slug: string }>("galerias", ["slug"], "galeria"),
  ]);

  const caminhos = [
    ...FIXAS,
    ...publicacoes.itens.map((p) => `/${p.tipo === "artigo" ? "artigos" : "noticias"}/${p.slug}`),
    ...eventos.itens.map((e) => `/agenda/${e.slug}`),
    ...ministerios.itens.map((m) => `/ministerios/${m.slug}`),
    ...galerias.itens.map((g) => `/galerias/${g.slug}`),
  ];
  return caminhos.map((caminho) => ({ url: `${base}${caminho}` }));
}
