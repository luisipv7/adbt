import type { Metadata } from "next";
import { Blocos, type Bloco } from "@/components/Blocos";
import { CopiarPix } from "@/components/CopiarPix";
import { Imagem } from "@/components/Imagem";
import { Cabecalho, Vazio } from "@/components/Layout";
import { unico } from "@/lib/strapi";
import type { Midia } from "@/lib/tipos";

export const metadata: Metadata = { title: "Dízimos e ofertas" };

type Oferta = {
  texto: Bloco[] | null;
  chavePix: string | null;
  tipoChavePix: string | null;
  favorecido: string | null;
  qrCode?: Midia | null;
  dadosBancarios: string | null;
};

export default async function Ofertas() {
  const oferta = await unico<Oferta>("oferta", { populate: { qrCode: true } }, ["oferta"]);

  return (
    <>
      <Cabecalho titulo="Dízimos e ofertas" />
      <div className="container-site max-w-2xl space-y-8 py-12">
        <Blocos conteudo={oferta?.texto} />
        {!oferta && <Vazio>Em breve.</Vazio>}
        {oferta?.chavePix && (
          <section className="cartao space-y-4 p-6 text-center">
            <h2 className="font-titulo text-xl font-bold">PIX</h2>
            {oferta.qrCode && (
              <div className="relative mx-auto size-56">
                <Imagem midia={oferta.qrCode} alt="QR code PIX" sizes="224px" className="object-contain" />
              </div>
            )}
            {oferta.tipoChavePix && <p className="text-sm text-suave">Chave: {oferta.tipoChavePix}</p>}
            <p className="font-mono text-lg break-all select-all">{oferta.chavePix}</p>
            {oferta.favorecido && <p className="text-sm">Favorecido: {oferta.favorecido}</p>}
            <CopiarPix chave={oferta.chavePix} />
          </section>
        )}
        {oferta?.dadosBancarios && (
          <section className="cartao p-6">
            <h2 className="mb-2 font-titulo text-xl font-bold">Transferência bancária</h2>
            <p className="whitespace-pre-line">{oferta.dadosBancarios}</p>
          </section>
        )}
      </div>
    </>
  );
}
