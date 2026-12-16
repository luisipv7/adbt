import type { Culto } from "@/lib/tipos";
import { DIAS, formatarHorario } from "@/lib/formato";

export function ListaCultos({ cultos }: { cultos: Culto[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {cultos.map((culto) => (
        <li key={culto.documentId} className="cartao border-l-4 border-l-destaque p-5">
          <p className="text-sm font-semibold text-primaria">
            {DIAS[culto.diaSemana]} · {formatarHorario(culto.horario)}
          </p>
          <p className="mt-1 font-titulo text-lg font-bold">{culto.nome}</p>
          {culto.descricao && <p className="mt-1 text-sm text-suave">{culto.descricao}</p>}
        </li>
      ))}
    </ul>
  );
}
