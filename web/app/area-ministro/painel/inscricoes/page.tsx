import type { Metadata } from "next";
import { AreaMinistro } from "@/components/AreaMinistro";
import { Vazio } from "@/components/Layout";
import { formatarDataHora } from "@/lib/formato";
import { obterMinistroAprovado } from "@/lib/ministro";
import { cancelarInscricao, inscrever } from "../../actions";

export const metadata: Metadata = { title: "Inscrições", robots: { index: false } };

export default async function Inscricoes() {
  const m = await obterMinistroAprovado();
  const inscritos = new Map(m.inscricoes.map((i) => [i.evento.documentId, i.documentId]));
  // Eventos abertos e, depois, os que o ministro já se inscreveu e saíram da lista.
  const abertos = new Set(m.eventosAbertos.map((e) => e.documentId));
  const anteriores = m.inscricoes.filter((i) => !abertos.has(i.evento.documentId));

  return (
    <AreaMinistro titulo="Inscrições">
      {m.eventosAbertos.length === 0 && <Vazio>Nenhum evento com inscrições abertas.</Vazio>}
      <ul className="space-y-4">
        {m.eventosAbertos.map((e) => {
          const inscricao = inscritos.get(e.documentId);
          return (
            <li key={e.documentId} className="cartao flex flex-wrap items-center justify-between gap-4 p-5">
              <div>
                <h2 className="font-titulo font-bold">{e.titulo}</h2>
                <p className="text-sm text-suave">
                  {formatarDataHora(e.dataInicio)}
                  {e.local && ` · ${e.local}`}
                </p>
                {inscricao && <p className="text-sm font-semibold text-green-700">Você está inscrito</p>}
              </div>
              <form action={inscricao ? cancelarInscricao : inscrever}>
                <input type="hidden" name={inscricao ? "inscricao" : "evento"} value={inscricao ?? e.documentId} />
                <button type="submit" className="botao text-sm">
                  {inscricao ? "Cancelar inscrição" : "Inscrever-me"}
                </button>
              </form>
            </li>
          );
        })}
      </ul>
      {anteriores.length > 0 && (
        <section>
          <h2 className="titulo-secao mb-4">Inscrições anteriores</h2>
          <ul className="list-disc pl-6">
            {anteriores.map((i) => (
              <li key={i.documentId}>
                {i.evento.titulo} · {formatarDataHora(i.evento.dataInicio)}
              </li>
            ))}
          </ul>
        </section>
      )}
    </AreaMinistro>
  );
}
