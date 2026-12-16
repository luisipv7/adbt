import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Blocos } from "@/components/Blocos";
import { CartaoLider } from "@/components/Cartoes";
import { Imagem } from "@/components/Imagem";
import { Cabecalho, Grade } from "@/components/Layout";
import { linkSeguro } from "@/lib/formato";
import { porSlug } from "@/lib/strapi";
import type { Ministerio } from "@/lib/tipos";

type Props = { params: Promise<{ slug: string }> };

const obter = async ({ params }: Props) =>
  porSlug<Ministerio>(
    "ministerios",
    (await params).slug,
    { capa: true, lideres: { populate: { foto: true } } },
    ["ministerio", "lider"],
  );

export async function generateMetadata(props: Props): Promise<Metadata> {
  return { title: (await obter(props))?.nome };
}

export default async function PaginaMinisterio(props: Props) {
  const ministerio = await obter(props);
  if (!ministerio) notFound();
  const instagram = linkSeguro(ministerio.instagram);

  return (
    <>
      <Cabecalho titulo={ministerio.nome} />
      <div className="container-site space-y-10 py-12">
        <div className="mx-auto max-w-3xl space-y-6">
          {ministerio.capa && (
            <div className="relative aspect-video overflow-hidden rounded-xl">
              <Imagem midia={ministerio.capa} sizes="(min-width: 768px) 768px, 100vw" prioridade />
            </div>
          )}
          <Blocos conteudo={ministerio.descricao} />
          {instagram && (
            <a href={instagram} target="_blank" rel="noopener noreferrer" className="botao">
              Seguir no Instagram
            </a>
          )}
        </div>
        {!!ministerio.lideres?.length && (
          <section>
            <h2 className="titulo-secao mb-6">Liderança</h2>
            <Grade>
              {ministerio.lideres.map((l) => (
                <CartaoLider key={l.documentId} lider={l} />
              ))}
            </Grade>
          </section>
        )}
      </div>
    </>
  );
}
