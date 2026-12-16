import type { Metadata } from "next";
import { Blocos, type Bloco } from "@/components/Blocos";
import { Imagem } from "@/components/Imagem";
import { Cabecalho, Vazio } from "@/components/Layout";
import { unico } from "@/lib/strapi";
import type { Midia } from "@/lib/tipos";

export const metadata: Metadata = { title: "A Igreja" };

type Sobre = {
  historia: Bloco[] | null;
  missao: string | null;
  visao: string | null;
  valores: string | null;
  declaracaoDeFe: Bloco[] | null;
  imagem?: Midia | null;
};

export default async function PaginaSobre() {
  const sobre = await unico<Sobre>("sobre", { populate: { imagem: true } }, ["sobre"]);
  const pilares = [
    ["Missão", sobre?.missao],
    ["Visão", sobre?.visao],
    ["Valores", sobre?.valores],
  ].filter(([, texto]) => texto);

  return (
    <>
      <Cabecalho titulo="A Igreja" />
      <div className="container-site max-w-3xl space-y-10 py-12">
        {!sobre && <Vazio>Em breve.</Vazio>}
        {sobre?.imagem && (
          <div className="relative aspect-video overflow-hidden rounded-xl">
            <Imagem midia={sobre.imagem} sizes="(min-width: 768px) 768px, 100vw" prioridade />
          </div>
        )}
        {sobre?.historia && (
          <section>
            <h2 className="titulo-secao mb-4">Nossa história</h2>
            <Blocos conteudo={sobre.historia} />
          </section>
        )}
        {pilares.map(([titulo, texto]) => (
          <section key={titulo}>
            <h2 className="titulo-secao mb-4">{titulo}</h2>
            <p className="whitespace-pre-line">{texto}</p>
          </section>
        ))}
        {sobre?.declaracaoDeFe && (
          <section>
            <h2 className="titulo-secao mb-4">Declaração de fé</h2>
            <Blocos conteudo={sobre.declaracaoDeFe} />
          </section>
        )}
      </div>
    </>
  );
}
