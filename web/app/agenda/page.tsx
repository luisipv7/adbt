import type { Metadata } from "next";
import { CartaoEvento } from "@/components/Cartoes";
import { ListaCultos } from "@/components/Cultos";
import { Cabecalho, Grade, Secao, Vazio } from "@/components/Layout";
import { listarCultos, listarProximosEventos } from "@/lib/consultas";

export const metadata: Metadata = { title: "Agenda" };

export default async function Agenda() {
  const [cultos, eventos] = await Promise.all([listarCultos(), listarProximosEventos()]);
  return (
    <>
      <Cabecalho titulo="Agenda" subtitulo="Cultos semanais e próximos eventos" />
      <Secao titulo="Cultos">
        {cultos.length ? <ListaCultos cultos={cultos} /> : <Vazio>Em breve.</Vazio>}
      </Secao>
      <Secao titulo="Próximos eventos">
        {eventos.length === 0 && <Vazio>Nenhum evento marcado no momento.</Vazio>}
        <Grade>
          {eventos.map((e) => (
            <CartaoEvento key={e.documentId} evento={e} />
          ))}
        </Grade>
      </Secao>
    </>
  );
}
