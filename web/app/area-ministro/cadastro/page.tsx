import type { Metadata } from "next";
import { Cabecalho } from "@/components/Layout";
import { cadastrar } from "../actions";
import { Formulario } from "../Formulario";

export const metadata: Metadata = { title: "Cadastro de ministro", robots: { index: false } };

export default function Cadastro() {
  return (
    <>
      <Cabecalho titulo="Criar conta" subtitulo="O acesso é liberado depois da aprovação da secretaria" />
      <div className="container-site max-w-md py-12">
        <Formulario
          acao={cadastrar}
          botao="Enviar cadastro"
          armadilha
          ocultarAoConcluir
          campos={[
            { nome: "nomeCompleto", rotulo: "Nome completo", obrigatorio: true, max: 120, auto: "name" },
            { nome: "email", rotulo: "E-mail", tipo: "email", obrigatorio: true, max: 160, auto: "email" },
            { nome: "telefone", rotulo: "Telefone / WhatsApp", tipo: "tel", obrigatorio: true, max: 30, auto: "tel" },
            { nome: "senha", rotulo: "Senha (8 ou mais, com letras e números)", tipo: "password", obrigatorio: true, max: 72, auto: "new-password" },
            { nome: "confirmacao", rotulo: "Repita a senha", tipo: "password", obrigatorio: true, max: 72, auto: "new-password" },
          ]}
        >
          <p className="text-xs text-suave">
            Seus dados são usados apenas pela secretaria da igreja para o cadastro ministerial.
          </p>
        </Formulario>
      </div>
    </>
  );
}
