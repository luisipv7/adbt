import type { Metadata } from "next";
import Image from "next/image";
import { AreaMinistro } from "@/components/AreaMinistro";
import { obterMinistroAprovado } from "@/lib/ministro";
import { atualizarDados, enviarFoto, trocarSenha } from "../../actions";
import { Formulario } from "../../Formulario";

export const metadata: Metadata = { title: "Meu cadastro", robots: { index: false } };

export default async function Dados() {
  const m = await obterMinistroAprovado();
  return (
    <AreaMinistro titulo="Meu cadastro">
      <div className="grid gap-8 md:grid-cols-2">
        <section className="space-y-3">
          <h2 className="titulo-secao">Dados pessoais</h2>
          <p className="text-sm text-suave">
            {m.nomeCompleto} · {m.email}. Para mudar nome, e-mail ou cargo, fale com a secretaria.
          </p>
          <Formulario
            acao={atualizarDados}
            botao="Salvar"
            campos={[
              { nome: "telefone", rotulo: "Telefone", tipo: "tel", max: 30, valor: m.telefone },
              { nome: "endereco", rotulo: "Endereço", max: 300, valor: m.endereco },
              { nome: "dataNascimento", rotulo: "Data de nascimento", tipo: "date", valor: m.dataNascimento },
            ]}
          />
        </section>
        <section className="space-y-3">
          <h2 className="titulo-secao">Foto da credencial</h2>
          {m.foto && (
            <div className="relative size-32 overflow-hidden rounded-lg">
              <Image src={m.foto} alt="Sua foto atual" fill sizes="128px" className="object-cover" />
            </div>
          )}
          <Formulario
            acao={enviarFoto}
            botao="Enviar foto"
            campos={[{ nome: "foto", rotulo: "JPG, PNG ou WebP (até 5 MB)", tipo: "file", obrigatorio: true, aceita: "image/jpeg,image/png,image/webp" }]}
          />
          <h2 className="titulo-secao pt-6">Trocar senha</h2>
          <Formulario
            acao={trocarSenha}
            botao="Trocar senha"
            campos={[
              { nome: "atual", rotulo: "Senha atual", tipo: "password", obrigatorio: true, auto: "current-password" },
              { nome: "nova", rotulo: "Nova senha", tipo: "password", obrigatorio: true, max: 72, auto: "new-password" },
            ]}
          />
        </section>
      </div>
    </AreaMinistro>
  );
}
