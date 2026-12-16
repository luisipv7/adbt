import type { Metadata } from "next";
import { Cartao } from "@/components/Cartoes";
import { Cabecalho, Grade, Vazio } from "@/components/Layout";
import { listar } from "@/lib/strapi";
import type { Ministerio } from "@/lib/tipos";

export const metadata: Metadata = { title: "Ministérios" };

export default async function Ministerios() {
  const { itens } = await listar<Ministerio>(
    "ministerios",
    { populate: { capa: true }, sort: ["nome:asc"], pagination: { pageSize: 100 } },
    ["ministerio"],
  );
  return (
    <>
      <Cabecalho titulo="Ministérios" />
      <div className="container-site py-12">
        {itens.length === 0 && <Vazio>Em breve.</Vazio>}
        <Grade>
          {itens.map((m) => (
            <Cartao key={m.documentId} href={`/ministerios/${m.slug}`} imagem={m.capa} titulo={m.nome} />
          ))}
        </Grade>
      </div>
    </>
  );
}
