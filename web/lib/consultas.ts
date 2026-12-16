import { connection } from "next/server";
import { listar, unico } from "./strapi";
import type { Banner, Configuracao, Culto, Evento, Publicacao, Video } from "./tipos";

export const NOME_PADRAO = "Convenção Nacional das Igrejas Boa Terra e afiliadas";
export const SIGLA = "CNIEAD-BT";

export const obterConfiguracao = () =>
  unico<Configuracao>("configuracao", { populate: { logo: true, redesSociais: true } }, ["configuracao"]);

const ORDEM_DIAS = ["domingo", "segunda", "terca", "quarta", "quinta", "sexta", "sabado"];

export async function listarCultos() {
  const { itens } = await listar<Culto>("cultos", { sort: ["ordem:asc"], pagination: { pageSize: 100 } }, ["culto"]);
  return itens.toSorted(
    (a, b) => ORDEM_DIAS.indexOf(a.diaSemana) - ORDEM_DIAS.indexOf(b.diaSemana) || a.horario.localeCompare(b.horario),
  );
}

export async function listarProximosEventos(limite = 50) {
  // Arredonda para o início do dia: mantém a chave do cache estável.
  await connection();
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const desde = hoje.toISOString();

  const { itens } = await listar<Evento>(
    "eventos",
    {
      filters: { $or: [{ dataInicio: { $gte: desde } }, { dataFim: { $gte: desde } }] },
      sort: ["dataInicio:asc"],
      populate: { imagem: true },
      pagination: { pageSize: limite },
    },
    ["evento"],
  );
  return itens;
}

export function listarPublicacoes(opcoes: {
  tipo?: "noticia" | "artigo";
  categoria?: string;
  pagina?: number;
  porPagina?: number;
}) {
  const filters: Record<string, unknown> = {};
  if (opcoes.tipo) filters.tipo = { $eq: opcoes.tipo };
  if (opcoes.categoria) filters.categoria = { slug: { $eq: opcoes.categoria } };

  return listar<Publicacao>(
    "publicacoes",
    {
      filters,
      sort: ["dataPublicacao:desc", "createdAt:desc"],
      populate: { capa: true, categoria: true, autor: true },
      pagination: { page: opcoes.pagina ?? 1, pageSize: opcoes.porPagina ?? 9 },
    },
    ["publicacao", "categoria", "lider"],
  );
}

export async function listarBanners() {
  const { itens } = await listar<Banner>(
    "banners",
    { filters: { ativo: { $eq: true } }, sort: ["ordem:asc"], populate: { imagem: true, imagemMobile: true } },
    ["banner"],
  );
  return itens;
}

export const listarVideos = (limite = 24) =>
  listar<Video>(
    "videos",
    { sort: ["destaque:desc", "data:desc"], pagination: { pageSize: limite } },
    ["video"],
  );
