import type { Metadata } from "next";
import { AreaMinistro } from "@/components/AreaMinistro";
import { CARGOS, obterMinistro } from "@/lib/ministro";

export const metadata: Metadata = { title: "Painel do ministro", robots: { index: false } };

export default async function Painel() {
  const m = await obterMinistro();
  const aprovado = m.situacao === "aprovado";
  const pendentes = aprovado ? m.contribuicoes.filter((c) => c.situacao === "pendente").length : 0;

  return (
    <AreaMinistro titulo={`Olá, ${m.nomeCompleto}`} aprovado={aprovado}>
      {m.situacao === "pendente" && (
        <p className="cartao p-6">Seu cadastro está aguardando a aprovação da secretaria.</p>
      )}
      {m.situacao === "suspenso" && <p className="cartao p-6">Seu acesso está suspenso. Fale com a secretaria.</p>}
      {aprovado && (
        <ul className="grid gap-4 sm:grid-cols-3">
          <li className="cartao p-5">
            <p className="text-sm text-suave">Cargo</p>
            <p className="font-titulo text-xl font-bold">{CARGOS[m.cargo]}</p>
          </li>
          <li className="cartao p-5">
            <p className="text-sm text-suave">Inscrições</p>
            <p className="font-titulo text-xl font-bold">{m.inscricoes.length}</p>
          </li>
          <li className="cartao p-5">
            <p className="text-sm text-suave">Contribuições pendentes</p>
            <p className="font-titulo text-xl font-bold">{pendentes}</p>
          </li>
        </ul>
      )}
    </AreaMinistro>
  );
}
