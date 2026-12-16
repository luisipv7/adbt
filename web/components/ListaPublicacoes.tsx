import Link from "next/link";
import { listarPublicacoes } from "@/lib/consultas";
import { listar } from "@/lib/strapi";
import type { Categoria } from "@/lib/tipos";
import { CartaoPublicacao } from "./Cartoes";
import { Cabecalho, Grade, Vazio } from "./Layout";

export type BuscaPublicacoes = Promise<{ pagina?: string | string[]; categoria?: string | string[] }>;

export async function ListaPublicacoes({
  tipo,
  titulo,
  busca,
}: {
  tipo: "noticia" | "artigo";
  titulo: string;
  busca: BuscaPublicacoes;
}) {
  const parametros = await busca;
  const pagina = Math.max(1, Math.trunc(Number(parametros.pagina)) || 1);
  const categoria = typeof parametros.categoria === "string" ? parametros.categoria : undefined;
  const base = tipo === "artigo" ? "/artigos" : "/noticias";

  const [{ itens, paginacao }, categorias] = await Promise.all([
    listarPublicacoes({ tipo, categoria, pagina }),
    listar<Categoria>("categorias", { sort: ["nome:asc"], pagination: { pageSize: 100 } }, ["categoria"]),
  ]);

  const endereco = (p: number, c = categoria) => {
    const q = new URLSearchParams();
    if (c) q.set("categoria", c);
    if (p > 1) q.set("pagina", String(p));
    return q.size ? `${base}?${q}` : base;
  };
  const filtro = (ativo: boolean) =>
    `rounded-full border px-4 py-1 text-sm ${ativo ? "border-primaria bg-primaria text-white" : "border-black/20 bg-white"}`;

  return (
    <>
      <Cabecalho titulo={titulo} />
      <div className="container-site space-y-8 py-12">
        {categorias.itens.length > 0 && (
          <nav aria-label="Categorias" className="flex flex-wrap gap-2">
            <Link href={base} className={filtro(!categoria)}>
              Todas
            </Link>
            {categorias.itens.map((c) => (
              <Link key={c.documentId} href={endereco(1, c.slug)} className={filtro(categoria === c.slug)}>
                {c.nome}
              </Link>
            ))}
          </nav>
        )}
        {itens.length === 0 && <Vazio>Nada publicado aqui ainda.</Vazio>}
        <Grade>
          {itens.map((p) => (
            <CartaoPublicacao key={p.documentId} publicacao={p} />
          ))}
        </Grade>
        {paginacao && paginacao.pageCount > 1 && (
          <nav aria-label="Páginas" className="flex items-center justify-center gap-4">
            {pagina > 1 && (
              <Link href={endereco(pagina - 1)} className="botao">
                ← Anterior
              </Link>
            )}
            <span className="text-sm text-suave">
              Página {paginacao.page} de {paginacao.pageCount}
            </span>
            {pagina < paginacao.pageCount && (
              <Link href={endereco(pagina + 1)} className="botao">
                Próxima →
              </Link>
            )}
          </nav>
        )}
      </div>
    </>
  );
}
