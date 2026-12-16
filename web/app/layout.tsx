import type { Metadata } from "next";
import { Suspense } from "react";
import { Inter, Merriweather } from "next/font/google";
import { Topo, TopoComDados } from "@/components/Topo";
import { Rodape } from "@/components/Rodape";
import { NOME_PADRAO, SIGLA } from "@/lib/consultas";
import "./globals.css";

const texto = Inter({ variable: "--font-texto", subsets: ["latin"] });
const serifa = Merriweather({ variable: "--font-serifa", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
  title: { default: `${NOME_PADRAO} | ${SIGLA}`, template: `%s | ${SIGLA}` },
  description: "Uma família para ser, viver e servir para a glória de Deus!",
  openGraph: { siteName: NOME_PADRAO, locale: "pt_BR", type: "website" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${texto.variable} ${serifa.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:bg-white focus:p-3">
          Pular para o conteúdo
        </a>
        <Suspense fallback={<Topo />}>
          <TopoComDados />
        </Suspense>
        <main id="conteudo" className="flex-1">
          {children}
        </main>
        <Suspense>
          <Rodape />
        </Suspense>
      </body>
    </html>
  );
}
