import Link from "next/link";
import { Carrossel } from "@/components/Carrossel";
import { Cartao, CartaoEvento, CartaoPublicacao } from "@/components/Cartoes";
import { ListaCultos } from "@/components/Cultos";
import { Grade, Secao } from "@/components/Layout";
import { Video } from "@/components/Video";
import {
  listarBanners,
  listarCultos,
  listarProximosEventos,
  listarPublicacoes,
  listarVideos,
  NOME_PADRAO,
  obterConfiguracao,
} from "@/lib/consultas";
import { idDoYoutube, linkSeguro } from "@/lib/formato";
import { listar, unico } from "@/lib/strapi";
import type { Banner, Ministerio, Publicacao } from "@/lib/tipos";

type PaginaInicial = {
  tituloBoasVindas: string | null;
  textoBoasVindas: string | null;
  banners?: Banner[];
  destaques?: Publicacao[];
};

export default async function Inicio() {
  const [config, inicial, banners, cultos, eventos, noticias, artigos, videos, ministerios] = await Promise.all([
    obterConfiguracao(),
    unico<PaginaInicial>(
      "pagina-inicial",
      {
        populate: {
          banners: { populate: { imagem: true, imagemMobile: true } },
          destaques: { populate: { capa: true, categoria: true, autor: true } },
        },
      },
      ["pagina-inicial", "banner", "publicacao", "categoria", "lider"],
    ),
    listarBanners(),
    listarCultos(),
    listarProximosEventos(3),
    listarPublicacoes({ tipo: "noticia", porPagina: 9 }),
    listarPublicacoes({ tipo: "artigo", porPagina: 3 }),
    listarVideos(3),
    listar<Ministerio>("ministerios", { populate: { capa: true }, sort: ["nome:asc"] }, ["ministerio"]),
  ]);

  // Banners escolhidos na página inicial têm prioridade sobre a lista geral.
  const escolhidos = inicial?.banners?.filter((b) => b.ativo) ?? [];
  const destaques = inicial?.destaques ?? [];
  // Não repete em "Últimas notícias" o que já aparece em destaque.
  const emDestaque = new Set(destaques.map((p) => p.documentId));
  const ultimas = noticias.itens.filter((p) => !emDestaque.has(p.documentId)).slice(0, 3);
  const aoVivo = config?.aoVivoAgora ? linkSeguro(config.linkAoVivo) : null;
  const mapa = linkSeguro(config?.linkMapa);

  return (
    <>
      {aoVivo && (
        <a href={aoVivo} target="_blank" rel="noopener noreferrer" className="block bg-red-700 py-3 text-center font-semibold text-white">
          ● Estamos ao vivo agora. Assista ao culto →
        </a>
      )}
      <Carrossel banners={escolhidos.length ? escolhidos : banners} />

      <div className="container-site py-12 text-center">
        <h1 className="font-titulo text-3xl font-bold text-primaria sm:text-5xl">
          {inicial?.tituloBoasVindas ?? NOME_PADRAO}
        </h1>
        {inicial?.textoBoasVindas && <p className="mx-auto mt-4 max-w-2xl text-lg text-suave">{inicial.textoBoasVindas}</p>}
        <Link href="/sobre" className="botao mt-6">
          Conheça a igreja
        </Link>
      </div>

      {cultos.length > 0 && (
        <Secao titulo="Nossos cultos" link={{ href: "/agenda", texto: "Ver agenda" }}>
          <ListaCultos cultos={cultos} />
        </Secao>
      )}
      {destaques.length > 0 && (
        <Secao titulo="Destaques" className="bg-white">
          <Grade>
            {destaques.map((p) => (
              <CartaoPublicacao key={p.documentId} publicacao={p} />
            ))}
          </Grade>
        </Secao>
      )}
      {eventos.length > 0 && (
        <Secao titulo="Próximos eventos" link={{ href: "/agenda", texto: "Todos os eventos" }}>
          <Grade>
            {eventos.map((e) => (
              <CartaoEvento key={e.documentId} evento={e} />
            ))}
          </Grade>
        </Secao>
      )}
      {ultimas.length > 0 && (
        <Secao titulo="Últimas notícias" link={{ href: "/noticias", texto: "Mais notícias" }} className="bg-white">
          <Grade>
            {ultimas.map((p) => (
              <CartaoPublicacao key={p.documentId} publicacao={p} />
            ))}
          </Grade>
        </Secao>
      )}
      {artigos.itens.length > 0 && (
        <Secao titulo="Palavra pastoral" link={{ href: "/artigos", texto: "Mais artigos" }}>
          <Grade>
            {artigos.itens.map((p) => (
              <CartaoPublicacao key={p.documentId} publicacao={p} />
            ))}
          </Grade>
        </Secao>
      )}
      {videos.itens.length > 0 && (
        <Secao titulo="Vídeos" link={{ href: "/videos", texto: "Todos os vídeos" }} className="bg-white">
          <Grade>
            {videos.itens.map((v) => {
              const id = idDoYoutube(v.urlYoutube);
              return id ? <Video key={v.documentId} id={id} titulo={v.titulo} /> : null;
            })}
          </Grade>
        </Secao>
      )}
      {ministerios.itens.length > 0 && (
        <Secao titulo="Ministérios" link={{ href: "/ministerios", texto: "Ver todos" }}>
          <Grade>
            {ministerios.itens.map((m) => (
              <Cartao key={m.documentId} href={`/ministerios/${m.slug}`} imagem={m.capa} titulo={m.nome} />
            ))}
          </Grade>
        </Secao>
      )}

      <section className="bg-primaria py-12 text-center text-white">
        <div className="container-site">
          <h2 className="font-titulo text-2xl font-bold">Dízimos e ofertas</h2>
          <p className="mt-2 text-white/80">Contribua com a obra de Deus.</p>
          <Link href="/ofertas" className="botao-destaque mt-5">
            Como contribuir
          </Link>
        </div>
      </section>

      {(config?.endereco || mapa) && (
        <Secao titulo="Onde estamos">
          {config?.endereco && <p className="mb-4 whitespace-pre-line">{config.endereco}</p>}
          {/* O mapa só aparece quando há um link cadastrado, ou seja, um endereço confirmado. */}
          {mapa && config?.endereco && (
            <iframe
              title="Mapa da igreja"
              src={`https://www.google.com/maps?q=${encodeURIComponent(config.endereco)}&output=embed`}
              className="mb-4 h-80 w-full rounded-xl border-0"
              loading="lazy"
            />
          )}
          {mapa && (
            <a href={mapa} target="_blank" rel="noopener noreferrer" className="botao">
              Como chegar
            </a>
          )}
        </Secao>
      )}
    </>
  );
}
