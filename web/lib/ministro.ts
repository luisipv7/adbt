import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { STRAPI_URL } from "./strapi";

const COOKIE = "ministro";

export type Evento = { documentId: string; titulo: string; dataInicio: string; local: string | null };

export type Ministro = {
  nomeCompleto: string;
  email: string;
  situacao: "pendente" | "aprovado" | "suspenso";
  // Os campos abaixo só chegam para cadastro aprovado.
  cargo: string;
  registro: string | null;
  dataConsagracao: string | null;
  validadeCredencial: string | null;
  telefone: string | null;
  dataNascimento: string | null;
  endereco: string | null;
  foto: string | null;
  codigoVerificacao: string;
  eventosAbertos: Evento[];
  inscricoes: { documentId: string; evento: Evento }[];
  contribuicoes: {
    documentId: string;
    referencia: string;
    valor: number;
    vencimento: string | null;
    situacao: "pendente" | "pago" | "isento";
    dataPagamento: string | null;
  }[];
};

export const CARGOS: Record<string, string> = {
  cooperador: "Cooperador(a)",
  diacono: "Diácono/Diaconisa",
  presbitero: "Presbítero",
  evangelista: "Evangelista",
  missionario: "Missionário(a)",
  pastor: "Pastor(a)",
};

/** Chamada ao CMS em nome do ministro logado. Nunca vai para o cache. */
export async function chamarArea(caminho: string, opcoes: RequestInit = {}) {
  const token = (await cookies()).get(COOKIE)?.value;
  const headers = new Headers(opcoes.headers);
  if (token) headers.set("authorization", `Bearer ${token}`);
  return fetch(`${STRAPI_URL}/api${caminho}`, { ...opcoes, headers, cache: "no-store" });
}

export async function salvarSessao(token: string) {
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: (process.env.SITE_URL ?? "").startsWith("https://"),
    path: "/",
    maxAge: 12 * 60 * 60,
  });
}

export async function encerrarSessao() {
  (await cookies()).delete(COOKIE);
}

/** Dados do ministro logado; sem sessão válida, volta para o login. */
export async function obterMinistro(): Promise<Ministro> {
  if (!(await cookies()).has(COOKIE)) redirect("/area-ministro");
  const resposta = await chamarArea("/area-ministro/me");
  if (resposta.status === 401 || resposta.status === 403) redirect("/area-ministro?expirou=1");
  if (!resposta.ok) throw new Error(`Strapi respondeu ${resposta.status}`);
  return (await resposta.json()).data;
}

/** Páginas internas: cadastro pendente ou suspenso só vê o aviso do painel. */
export async function obterMinistroAprovado() {
  const ministro = await obterMinistro();
  if (ministro.situacao !== "aprovado") redirect("/area-ministro/painel");
  return ministro;
}
