import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Blocos } from "@/components/Blocos";
import { Imagem } from "@/components/Imagem";
import { formatarDataHora, linkSeguro } from "@/lib/formato";
import { porSlug } from "@/lib/strapi";
import type { Evento } from "@/lib/tipos";

type Props = { params: Promise<{ slug: string }> };

const obter = async ({ params }: Props) =>
  porSlug<Evento>("eventos", (await params).slug, { imagem: true, ministerio: true }, ["evento", "ministerio"]);

export async function generateMetadata(props: Props): Promise<Metadata> {
  const evento = await obter(props);
  return { title: evento?.titulo, openGraph: { images: evento?.imagem ? [evento.imagem.url] : undefined } };
}

export default async function PaginaEvento(props: Props) {
  const evento = await obter(props);
  if (!evento) notFound();
  const inscricao = linkSeguro(evento.linkInscricao);

  return (
    <article className="container-site max-w-3xl py-12">
      <h1 className="font-titulo text-3xl font-bold text-primaria sm:text-4xl">{evento.titulo}</h1>
      <dl className="cartao mt-6 grid gap-2 p-5">
        <div>
          <dt className="inline font-semibold">Quando: </dt>
          <dd className="inline">
            {formatarDataHora(evento.dataInicio)}
            {evento.dataFim && ` até ${formatarDataHora(evento.dataFim)}`}
          </dd>
        </div>
        {evento.local && (
          <div>
            <dt className="inline font-semibold">Onde: </dt>
            <dd className="inline">{evento.local}</dd>
          </div>
        )}
        {evento.ministerio && (
          <div>
            <dt className="inline font-semibold">Ministério: </dt>
            <dd className="inline">{evento.ministerio.nome}</dd>
          </div>
        )}
      </dl>
      {evento.imagem && (
        <div className="relative mt-8 aspect-video overflow-hidden rounded-xl">
          <Imagem midia={evento.imagem} sizes="(min-width: 768px) 768px, 100vw" prioridade />
        </div>
      )}
      <div className="mt-8 space-y-6">
        <Blocos conteudo={evento.descricao} />
        {inscricao && (
          <a href={inscricao} target="_blank" rel="noopener noreferrer" className="botao">
            Fazer inscrição
          </a>
        )}
      </div>
    </article>
  );
}
