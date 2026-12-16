"use client";

import Link from "next/link";
import { useState } from "react";

const ITENS = [
  ["/sobre", "A Igreja"],
  ["/lideranca", "Liderança"],
  ["/ministerios", "Ministérios"],
  ["/agenda", "Agenda"],
  ["/noticias", "Notícias"],
  ["/artigos", "Artigos"],
  ["/videos", "Vídeos"],
  ["/galerias", "Galerias"],
  ["/downloads", "Downloads"],
  ["/contato", "Contato"],
  ["/area-ministro", "Área do Ministro"],
] as const;

export function Menu() {
  const [aberto, setAberto] = useState(false);
  const fechar = () => setAberto(false);

  return (
    <>
      <button
        type="button"
        className="cursor-pointer rounded border border-white/40 px-3 py-1.5 xl:hidden"
        aria-expanded={aberto}
        aria-controls="menu-principal"
        onClick={() => setAberto(!aberto)}
      >
        ☰ Menu
      </button>
      <nav
        id="menu-principal"
        aria-label="Principal"
        className={`${aberto ? "flex" : "hidden"} w-full flex-col gap-1 xl:flex xl:w-auto xl:flex-row xl:items-center xl:gap-4`}
      >
        {ITENS.map(([href, texto]) => (
          <Link key={href} href={href} onClick={fechar} className="py-1.5 text-sm hover:text-destaque">
            {texto}
          </Link>
        ))}
        <Link href="/ofertas" onClick={fechar} className="botao-destaque text-center text-sm">
          Ofertas
        </Link>
      </nav>
    </>
  );
}
