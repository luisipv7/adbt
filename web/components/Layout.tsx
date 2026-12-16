import Link from "next/link";
import type { ReactNode } from "react";

export function Secao({
  titulo,
  link,
  children,
  className = "",
}: {
  titulo: string;
  link?: { href: string; texto: string };
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`py-12 ${className}`}>
      <div className="container-site">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 className="titulo-secao">{titulo}</h2>
          {link && (
            <Link href={link.href} className="font-medium text-primaria underline-offset-4 hover:underline">
              {link.texto} →
            </Link>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}

export function Cabecalho({ titulo, subtitulo }: { titulo: string; subtitulo?: string }) {
  return (
    <div className="bg-linear-to-r from-primaria to-secundaria py-12 text-white">
      <div className="container-site">
        <h1 className="font-titulo text-3xl font-bold sm:text-4xl">{titulo}</h1>
        {subtitulo && <p className="mt-2 text-white/80">{subtitulo}</p>}
      </div>
    </div>
  );
}

export const Grade = ({ children }: { children: ReactNode }) => (
  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
);

export const Vazio = ({ children }: { children: ReactNode }) => <p className="text-suave">{children}</p>;
