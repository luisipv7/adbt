import type { Metadata } from "next";
import { Cartao } from "@/components/Cartoes";
import { Cabecalho, Grade, Vazio } from "@/components/Layout";
import { formatarData } from "@/lib/formato";
import { listar } from "@/lib/strapi";
import type { Galeria } from "@/lib/tipos";

export const metadata: Metadata = { title: "Galerias" };

export default async function Galerias() {
  const { itens } = await listar<Galeria>(
    "galerias",
    { sort: ["data:desc"], populate: { capa: true }, pagination: { pageSize: 60 } },
    ["galeria"],
  );
  return (
    <>
      <Cabecalho titulo="Galerias" />
      <div className="container-site py-12">
        {itens.length === 0 && <Vazio>Em breve.</Vazio>}
        <Grade>
          {itens.map((g) => (
            <Cartao key={g.documentId} href={`/galerias/${g.slug}`} imagem={g.capa} titulo={g.titulo}>
              {g.data && <p className="text-sm text-suave">{formatarData(g.data)}</p>}
            </Cartao>
          ))}
        </Grade>
      </div>
    </>
  );
}
