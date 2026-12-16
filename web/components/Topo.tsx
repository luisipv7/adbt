import Link from "next/link";
import Image from "next/image";
import { NOME_PADRAO, obterConfiguracao, SIGLA } from "@/lib/consultas";
import type { Configuracao } from "@/lib/tipos";
import { Menu } from "./Menu";

export function Topo({ configuracao }: { configuracao?: Configuracao | null }) {
  const logo = configuracao?.logo;
  return (
    <header className="bg-primaria text-white">
      {configuracao?.avisoDemonstracao && (
        <p className="bg-destaque py-1 text-center text-xs font-semibold text-primaria">
          Site de demonstração: textos, fotos e dados são ilustrativos.
        </p>
      )}
      <div className="container-site flex flex-wrap items-center justify-between gap-3 py-3">
        <Link href="/" className="flex min-w-0 flex-1 items-center gap-3 xl:flex-none">
          {logo && <Image src={logo.url} alt="" width={44} height={44} className="size-12 shrink-0 rounded-full bg-white object-contain p-0.5" />}
          <span>
            <span className="block font-titulo text-lg leading-tight font-bold">{SIGLA}</span>
            <span className="block text-xs leading-snug text-balance text-white/80">{configuracao?.nome ?? NOME_PADRAO}</span>
          </span>
        </Link>
        <Menu />
      </div>
    </header>
  );
}

export async function TopoComDados() {
  return <Topo configuracao={await obterConfiguracao()} />;
}
