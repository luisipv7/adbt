import type { Metadata } from "next";
import { Cabecalho, Grade, Vazio } from "@/components/Layout";
import { Video } from "@/components/Video";
import { listarVideos, obterConfiguracao } from "@/lib/consultas";
import { idDoYoutube, linkSeguro } from "@/lib/formato";

export const metadata: Metadata = { title: "Vídeos" };

export default async function Videos() {
  const [{ itens }, config] = await Promise.all([listarVideos(48), obterConfiguracao()]);
  const canal = linkSeguro(config?.canalYoutube);

  return (
    <>
      <Cabecalho titulo="Vídeos" />
      <div className="container-site space-y-8 py-12">
        {canal && (
          <a href={canal} target="_blank" rel="noopener noreferrer" className="botao">
            Visitar nosso canal no YouTube
          </a>
        )}
        {itens.length === 0 && <Vazio>Em breve.</Vazio>}
        <Grade>
          {itens.map((v) => {
            const id = idDoYoutube(v.urlYoutube);
            if (!id) return null;
            return (
              <figure key={v.documentId}>
                <Video id={id} titulo={v.titulo} />
                <figcaption className="mt-2 font-medium">{v.titulo}</figcaption>
              </figure>
            );
          })}
        </Grade>
      </div>
    </>
  );
}
