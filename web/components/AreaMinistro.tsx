import Link from "next/link";
import type { ReactNode } from "react";
import { sair } from "@/app/area-ministro/actions";
import { Cabecalho } from "./Layout";

const ITENS = [
  ["/area-ministro/painel", "Painel"],
  ["/area-ministro/painel/dados", "Meu cadastro"],
  ["/area-ministro/painel/credencial", "Credencial"],
  ["/area-ministro/painel/inscricoes", "Inscrições"],
  ["/area-ministro/painel/contribuicoes", "Contribuições"],
] as const;

export function AreaMinistro({ titulo, aprovado = true, children }: { titulo: string; aprovado?: boolean; children: ReactNode }) {
  return (
    <>
      <div className="nao-imprimir">
        <Cabecalho titulo={titulo} subtitulo="Área do Ministro" />
      </div>
      <div className="container-site space-y-8 py-8">
        <nav aria-label="Área do Ministro" className="nao-imprimir flex flex-wrap items-center gap-4 border-b border-black/10 pb-3">
          {aprovado &&
            ITENS.map(([href, texto]) => (
              <Link key={href} href={href} className="text-sm font-medium text-primaria hover:underline">
                {texto}
              </Link>
            ))}
          <form action={sair} className="ml-auto">
            <button type="submit" className="cursor-pointer text-sm text-red-700 underline">
              Sair
            </button>
          </form>
        </nav>
        {children}
      </div>
    </>
  );
}
