import type { Metadata } from "next";
import { Cabecalho } from "@/components/Layout";
import { Formulario } from "./Formulario";

export const metadata: Metadata = { title: "Contato" };

export default function Contato() {
  return (
    <>
      <Cabecalho titulo="Contato" subtitulo="Fale conosco ou envie seu pedido de oração" />
      <div className="container-site max-w-xl py-12">
        <Formulario />
      </div>
    </>
  );
}
