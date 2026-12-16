import qs from "qs";
import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";

export const STRAPI_URL = process.env.STRAPI_URL ?? "http://localhost:1337";

type Resposta<T> = { data: T; meta: { pagination?: { page: number; pageCount: number; total: number } } };

/**
 * Resposta do CMS guardada em cache. O webhook do Strapi invalida pelas tags
 * (nome do tipo de conteúdo); o cacheLife cobre o caso de o webhook falhar.
 */
async function buscarComCache<T>(caminho: string, tags: string[]): Promise<Resposta<T> | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("strapi", ...tags);

  const res = await fetch(`${STRAPI_URL}/api/${caminho}`);
  // Página única ainda não preenchida no painel.
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Strapi respondeu ${res.status} em ${caminho}`);
  return res.json();
}

function buscar<T>(recurso: string, query: object, tags: string[]) {
  const parametros = qs.stringify(query, { encodeValuesOnly: true });
  return buscarComCache<T>(`${recurso}?${parametros}`, tags);
}

// As funções abaixo chamam connection() para só consultar o CMS durante uma visita, nunca
// no build. A chamada fica fora do try: o Next usa a rejeição dela para controlar a renderização.

/** Lista de registros. Devolve vazio se o CMS estiver fora, para a página continuar de pé. */
export async function listar<T>(recurso: string, query: object, tags: string[]) {
  await connection();
  try {
    const resposta = await buscar<T[]>(recurso, query, tags);
    return { itens: resposta?.data ?? [], paginacao: resposta?.meta.pagination };
  } catch (erro) {
    console.error(erro);
    return { itens: [] as T[], paginacao: undefined };
  }
}

/** Página única (configuração, sobre etc.). */
export async function unico<T>(recurso: string, query: object, tags: string[]): Promise<T | null> {
  await connection();
  try {
    return (await buscar<T>(recurso, query, tags))?.data ?? null;
  } catch (erro) {
    console.error(erro);
    return null;
  }
}

/** Um registro pelo slug. Aqui o erro sobe, para não virar "página não encontrada". */
export async function porSlug<T>(recurso: string, slug: string, populate: object, tags: string[]) {
  await connection();
  const resposta = await buscar<T[]>(recurso, { filters: { slug: { $eq: slug } }, populate }, tags);
  return resposta?.data[0] ?? null;
}
