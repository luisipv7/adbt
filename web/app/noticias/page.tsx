import type { Metadata } from "next";
import { ListaPublicacoes, type BuscaPublicacoes } from "@/components/ListaPublicacoes";

export const metadata: Metadata = { title: "Notícias" };

export default function Pagina({ searchParams }: { searchParams: BuscaPublicacoes }) {
  return <ListaPublicacoes tipo="noticia" titulo="Notícias" busca={searchParams} />;
}
