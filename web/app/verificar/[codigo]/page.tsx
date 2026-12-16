import type { Metadata } from "next";
import { connection } from "next/server";
import { formatarData } from "@/lib/formato";
import { CARGOS } from "@/lib/ministro";
import { STRAPI_URL } from "@/lib/strapi";

export const metadata: Metadata = { title: "Conferir credencial", robots: { index: false } };

type Resultado = {
  valida: boolean;
  nomeCompleto?: string;
  cargo?: string;
  registro?: string | null;
  validadeCredencial?: string | null;
  foto?: string | null;
};

export default async function Verificar({ params }: { params: Promise<{ codigo: string }> }) {
  await connection();
  const { codigo } = await params;
  // Sempre consulta o CMS: uma suspensão precisa valer na hora.
  const resposta = await fetch(`${STRAPI_URL}/api/area-ministro/verificar/${encodeURIComponent(codigo)}`, {
    cache: "no-store",
  });
  if (!resposta.ok && resposta.status !== 404) throw new Error(`Strapi respondeu ${resposta.status}`);
  const r: Resultado | null = resposta.ok ? (await resposta.json()).data : null;

  return (
    <div className="container-site max-w-sm py-12 text-center">
      <h1 className="font-titulo text-2xl font-bold">Conferência de credencial</h1>
      <p className={`mt-6 rounded-lg p-4 text-lg font-bold text-white ${r?.valida ? "bg-green-700" : "bg-red-700"}`}>
        {r?.valida ? "Credencial válida" : "Credencial não válida"}
      </p>
      {r?.valida && (
        <div className="cartao mt-4 space-y-2 p-6">
          {r.foto && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={r.foto} alt="Foto do ministro" className="mx-auto size-32 rounded-lg object-cover" />
          )}
          <p className="font-titulo text-xl font-bold">{r.nomeCompleto}</p>
          <p>{CARGOS[r.cargo ?? ""]}</p>
          {r.registro && <p className="text-sm">Registro: {r.registro}</p>}
          {r.validadeCredencial && <p className="text-sm">Válida até {formatarData(r.validadeCredencial)}</p>}
        </div>
      )}
    </div>
  );
}
