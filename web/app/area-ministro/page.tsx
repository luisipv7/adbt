import type { Metadata } from "next";
import Link from "next/link";
import { Cabecalho } from "@/components/Layout";
import { entrar } from "./actions";
import { Formulario } from "./Formulario";

export const metadata: Metadata = { title: "Área do Ministro", robots: { index: false } };

export default async function Login({ searchParams }: { searchParams: Promise<{ expirou?: string }> }) {
  const { expirou } = await searchParams;
  return (
    <>
      <Cabecalho titulo="Área do Ministro" subtitulo="Acesso restrito" />
      <div className="container-site max-w-md space-y-4 py-12">
        {expirou && <p role="status">Sua sessão terminou. Entre novamente.</p>}
        <Formulario
          acao={entrar}
          botao="Entrar"
          campos={[
            { nome: "email", rotulo: "E-mail", tipo: "email", obrigatorio: true, auto: "username" },
            { nome: "senha", rotulo: "Senha", tipo: "password", obrigatorio: true, auto: "current-password" },
          ]}
        />
        <p className="text-center text-sm">
          Ainda não tem conta?{" "}
          <Link href="/area-ministro/cadastro" className="font-semibold text-primaria underline">
            Crie sua conta
          </Link>
        </p>
        <p className="text-center text-sm text-suave">Esqueceu a senha? Fale com a secretaria da igreja.</p>
      </div>
    </>
  );
}
