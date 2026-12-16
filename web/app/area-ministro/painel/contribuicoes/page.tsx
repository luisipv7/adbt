import type { Metadata } from "next";
import Link from "next/link";
import { AreaMinistro } from "@/components/AreaMinistro";
import { Vazio } from "@/components/Layout";
import { formatarData } from "@/lib/formato";
import { obterMinistroAprovado } from "@/lib/ministro";

export const metadata: Metadata = { title: "Contribuições", robots: { index: false } };

const real = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const SITUACOES = { pendente: "Pendente", pago: "Pago", isento: "Isento" };

export default async function Contribuicoes() {
  const m = await obterMinistroAprovado();
  return (
    <AreaMinistro titulo="Contribuições">
      {m.contribuicoes.length === 0 ? (
        <Vazio>Nenhuma contribuição registrada.</Vazio>
      ) : (
        <div className="cartao overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-black/5">
              <tr>
                {["Referência", "Valor", "Vencimento", "Situação"].map((t) => (
                  <th key={t} scope="col" className="p-3">
                    {t}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {m.contribuicoes.map((c) => (
                <tr key={c.documentId} className="border-t border-black/10">
                  <td className="p-3">{c.referencia}</td>
                  <td className="p-3">{real.format(c.valor)}</td>
                  <td className="p-3">{c.vencimento ? formatarData(c.vencimento) : "—"}</td>
                  <td className="p-3">
                    {SITUACOES[c.situacao]}
                    {c.dataPagamento && ` em ${formatarData(c.dataPagamento)}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-sm text-suave">
        Os pagamentos são registrados pela secretaria. Para pagar por PIX, veja{" "}
        <Link href="/ofertas" className="underline">
          Dízimos e ofertas
        </Link>
        .
      </p>
    </AreaMinistro>
  );
}
