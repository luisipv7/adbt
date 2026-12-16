import type { Metadata } from "next";
import { CartaoLider } from "@/components/Cartoes";
import { Cabecalho, Grade, Vazio } from "@/components/Layout";
import { listar } from "@/lib/strapi";
import type { Lider } from "@/lib/tipos";

export const metadata: Metadata = { title: "Liderança" };

export default async function Lideranca() {
  const { itens } = await listar<Lider>(
    "lideres",
    { sort: ["ordem:asc", "nome:asc"], populate: { foto: true }, pagination: { pageSize: 100 } },
    ["lider"],
  );
  return (
    <>
      <Cabecalho titulo="Liderança" subtitulo="Quem cuida da nossa família" />
      <div className="container-site py-12">
        {itens.length === 0 && <Vazio>Em breve.</Vazio>}
        <Grade>
          {itens.map((l) => (
            <CartaoLider key={l.documentId} lider={l} />
          ))}
        </Grade>
      </div>
    </>
  );
}
