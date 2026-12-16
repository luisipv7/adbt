import type { ReactNode } from "react";
import { linkSeguro } from "@/lib/formato";

/** Formato do editor "Blocks" do Strapi. */
export type Bloco = {
  type: string;
  text?: string;
  level?: number;
  format?: "ordered" | "unordered";
  url?: string;
  image?: { url: string; alternativeText?: string | null };
  children?: Bloco[];
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  code?: boolean;
};

const filhos = (bloco: Bloco) => bloco.children?.map((filho, i) => renderizar(filho, i));

function texto(bloco: Bloco, chave: number) {
  let no: ReactNode = bloco.text;
  if (bloco.bold) no = <strong>{no}</strong>;
  if (bloco.italic) no = <em>{no}</em>;
  if (bloco.underline) no = <u>{no}</u>;
  if (bloco.strikethrough) no = <del>{no}</del>;
  if (bloco.code) no = <code>{no}</code>;
  return <span key={chave}>{no}</span>;
}

function renderizar(bloco: Bloco, chave: number): ReactNode {
  switch (bloco.type) {
    case "text":
      return texto(bloco, chave);
    case "paragraph":
      return <p key={chave}>{filhos(bloco)}</p>;
    case "heading": {
      // O <h1> da página é o título do conteúdo.
      const Titulo = `h${Math.min(Math.max(bloco.level ?? 2, 2), 6)}` as "h2";
      return <Titulo key={chave}>{filhos(bloco)}</Titulo>;
    }
    case "list": {
      const Lista = bloco.format === "ordered" ? "ol" : "ul";
      return <Lista key={chave}>{filhos(bloco)}</Lista>;
    }
    case "list-item":
      return <li key={chave}>{filhos(bloco)}</li>;
    case "quote":
      return <blockquote key={chave}>{filhos(bloco)}</blockquote>;
    case "code":
      return (
        <pre key={chave}>
          <code>{filhos(bloco)}</code>
        </pre>
      );
    case "link":
      return (
        <a key={chave} href={linkSeguro(bloco.url) ?? "#"}>
          {filhos(bloco)}
        </a>
      );
    case "image":
      return bloco.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={chave} src={bloco.image.url} alt={bloco.image.alternativeText ?? ""} loading="lazy" />
      ) : null;
    default:
      return null;
  }
}

export function Blocos({ conteudo }: { conteudo: Bloco[] | null | undefined }) {
  if (!conteudo?.length) return null;
  return <div className="conteudo">{conteudo.map(renderizar)}</div>;
}
