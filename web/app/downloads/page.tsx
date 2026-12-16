import type { Metadata } from "next";
import { Cabecalho, Vazio } from "@/components/Layout";
import { listar } from "@/lib/strapi";
import type { Download } from "@/lib/tipos";

export const metadata: Metadata = { title: "Downloads" };

export default async function Downloads() {
  const { itens } = await listar<Download>(
    "downloads",
    { sort: ["titulo:asc"], populate: { arquivo: true, categoria: true }, pagination: { pageSize: 100 } },
    ["download", "categoria"],
  );
  return (
    <>
      <Cabecalho titulo="Downloads" />
      <div className="container-site max-w-3xl py-12">
        {itens.length === 0 && <Vazio>Nenhum arquivo disponível.</Vazio>}
        <ul className="space-y-4">
          {itens.map((d) => (
            <li key={d.documentId} className="cartao flex flex-wrap items-center justify-between gap-4 p-5">
              <div>
                <h2 className="font-titulo font-bold">{d.titulo}</h2>
                {d.descricao && <p className="text-sm text-suave">{d.descricao}</p>}
                {d.categoria && <p className="text-xs text-destaque-forte">{d.categoria.nome}</p>}
              </div>
              {d.arquivo && (
                <a href={d.arquivo.url} download className="botao text-sm">
                  Baixar {d.arquivo.ext.slice(1).toUpperCase()}
                </a>
              )}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
