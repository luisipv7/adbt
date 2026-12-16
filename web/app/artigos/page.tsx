import type { Metadata } from "next";
import { ListaPublicacoes, type BuscaPublicacoes } from "@/components/ListaPublicacoes";

export const metadata: Metadata = { title: "Artigos" };

export default function Pagina({ searchParams }: { searchParams: BuscaPublicacoes }) {
  return <ListaPublicacoes tipo="artigo" titulo="Artigos" busca={searchParams} />;
}
