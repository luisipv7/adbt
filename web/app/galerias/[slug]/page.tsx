import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Imagem } from "@/components/Imagem";
import { Cabecalho, Vazio } from "@/components/Layout";
import { formatarData } from "@/lib/formato";
import { porSlug } from "@/lib/strapi";
import type { Galeria } from "@/lib/tipos";

type Props = { params: Promise<{ slug: string }> };

const obter = async ({ params }: Props) =>
  porSlug<Galeria>("galerias", (await params).slug, { fotos: true }, ["galeria"]);

export async function generateMetadata(props: Props): Promise<Metadata> {
  return { title: (await obter(props))?.titulo };
}

export default async function PaginaGaleria(props: Props) {
  const galeria = await obter(props);
  if (!galeria) notFound();

  return (
    <>
      <Cabecalho titulo={galeria.titulo} subtitulo={galeria.data ? formatarData(galeria.data) : undefined} />
      <div className="container-site py-12">
        {!galeria.fotos?.length && <Vazio>Nenhuma foto nesta galeria.</Vazio>}
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {galeria.fotos?.map((foto, i) => (
            <li key={foto.url}>
              <a href={foto.url} className="relative block aspect-square overflow-hidden rounded-lg">
                <Imagem
                  midia={foto}
                  alt={foto.alternativeText ?? `Foto ${i + 1} de ${galeria.titulo}`}
                  sizes="(min-width: 768px) 25vw, 50vw"
                />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
