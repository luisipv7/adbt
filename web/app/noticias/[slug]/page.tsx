import { metadadosPublicacao, PaginaPublicacao, type PropsPublicacao } from "@/components/PaginaPublicacao";

export const generateMetadata = (props: PropsPublicacao) => metadadosPublicacao(props, "noticia");

export default function Pagina(props: PropsPublicacao) {
  return <PaginaPublicacao {...props} tipo="noticia" />;
}
