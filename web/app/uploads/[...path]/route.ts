import { STRAPI_URL } from "@/lib/strapi";

const CABECALHOS = [
  "content-type",
  "content-length",
  "content-range",
  "accept-ranges",
  "last-modified",
  "etag",
];

/** Repassa os arquivos enviados ao CMS, para o site servir tudo no mesmo domínio. */
export async function GET(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  if (path.some((parte) => parte === "." || parte === ".." || /[\\/]/.test(parte))) {
    return new Response(null, { status: 400 });
  }

  const range = request.headers.get("range");
  const resposta = await fetch(`${STRAPI_URL}/uploads/${path.map(encodeURIComponent).join("/")}`, {
    headers: range ? { range } : {},
    cache: "no-store",
  });
  if (!resposta.ok) return new Response(null, { status: resposta.status });

  const headers = new Headers({
    // "Substituir arquivo" no painel mantém o endereço, então o cache precisa vencer.
    "cache-control": "public, max-age=3600",
    "x-content-type-options": "nosniff",
  });
  for (const nome of CABECALHOS) {
    const valor = resposta.headers.get(nome);
    if (valor) headers.set(nome, valor);
  }

  return new Response(resposta.body, { status: resposta.status, headers });
}
