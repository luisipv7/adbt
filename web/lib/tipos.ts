import type { Bloco } from "@/components/Blocos";

type Registro = { id: number; documentId: string };

export type Midia = {
  url: string;
  name: string;
  alternativeText: string | null;
  width: number | null;
  height: number | null;
  ext: string;
  size: number;
};

export type RedeSocial = { rede: string; url: string };

export type Configuracao = Registro & {
  nome: string;
  logo?: Midia | null;
  endereco: string | null;
  linkMapa: string | null;
  telefone: string | null;
  whatsapp: string | null;
  email: string | null;
  redesSociais?: RedeSocial[];
  canalYoutube: string | null;
  linkAoVivo: string | null;
  aoVivoAgora: boolean | null;
  avisoDemonstracao: boolean | null;
};

export type Banner = Registro & {
  titulo: string;
  imagem: Midia | null;
  imagemMobile?: Midia | null;
  link: string | null;
  ordem: number;
  ativo: boolean;
};

export type Categoria = Registro & { nome: string; slug: string };

export type Lider = Registro & { nome: string; cargo: string; foto?: Midia | null; bio: string | null };

export type Publicacao = Registro & {
  titulo: string;
  slug: string;
  tipo: "noticia" | "artigo";
  resumo: string | null;
  capa?: Midia | null;
  conteudo: Bloco[] | null;
  categoria?: Categoria | null;
  autor?: Lider | null;
  dataPublicacao: string;
  destaque: boolean;
  seo?: { metaTitle: string | null; metaDescription: string | null; ogImage?: Midia | null } | null;
  updatedAt: string;
};

export type Ministerio = Registro & {
  nome: string;
  slug: string;
  descricao: Bloco[] | null;
  logo?: Midia | null;
  capa?: Midia | null;
  instagram: string | null;
  lideres?: Lider[];
};

export type Culto = Registro & { nome: string; diaSemana: string; horario: string; descricao: string | null };

export type Evento = Registro & {
  titulo: string;
  slug: string;
  dataInicio: string;
  dataFim: string | null;
  local: string | null;
  imagem?: Midia | null;
  descricao: Bloco[] | null;
  linkInscricao: string | null;
  ministerio?: Ministerio | null;
};

export type Video = Registro & { titulo: string; urlYoutube: string; data: string | null; destaque: boolean };

export type Galeria = Registro & {
  titulo: string;
  slug: string;
  data: string | null;
  capa?: Midia | null;
  fotos?: Midia[] | null;
};

export type Download = Registro & {
  titulo: string;
  arquivo?: Midia | null;
  descricao: string | null;
  categoria?: Categoria | null;
};
