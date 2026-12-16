"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { chamarArea, encerrarSessao, salvarSessao } from "@/lib/ministro";

export type Estado = { ok: boolean; mensagem: string; valores?: Record<string, string> };

const texto = (dados: FormData, nome: string) => String(dados.get(nome) ?? "").trim();
const json = (metodo: string, corpo: unknown): RequestInit => ({
  method: metodo,
  headers: { "content-type": "application/json" },
  body: JSON.stringify(corpo),
});

/** Executa a chamada e devolve uma mensagem em português. */
async function enviar(caminho: string, opcoes: RequestInit, sucesso: string): Promise<Estado> {
  try {
    const resposta = await chamarArea(caminho, opcoes);
    if (resposta.ok) return { ok: true, mensagem: sucesso };
    const erro = await resposta.json().catch(() => null);
    // Erros de validação do CMS já vêm escritos para o usuário.
    if (resposta.status === 400 && erro?.error?.message) return { ok: false, mensagem: erro.error.message };
    throw new Error(`Strapi respondeu ${resposta.status} em ${caminho}`);
  } catch (erro) {
    console.error(erro);
    return { ok: false, mensagem: "Não foi possível concluir agora. Tente novamente." };
  }
}

export async function entrar(_: Estado, dados: FormData): Promise<Estado> {
  const email = texto(dados, "email").toLowerCase();
  const falha = (mensagem: string) => ({ ok: false, mensagem, valores: { email } });

  let token: string;
  try {
    const resposta = await chamarArea(
      "/auth/local",
      json("POST", { identifier: email, password: String(dados.get("senha") ?? "") }),
    );
    if (resposta.status === 429) return falha("Muitas tentativas. Aguarde alguns minutos.");
    if (!resposta.ok) return falha("E-mail ou senha incorretos.");
    token = (await resposta.json()).jwt;
  } catch (erro) {
    console.error(erro);
    return falha("Não foi possível entrar agora. Tente novamente.");
  }

  await salvarSessao(token);
  redirect("/area-ministro/painel");
}

export async function sair() {
  await encerrarSessao();
  redirect("/area-ministro");
}

export async function cadastrar(_: Estado, dados: FormData): Promise<Estado> {
  const valores = {
    nomeCompleto: texto(dados, "nomeCompleto"),
    email: texto(dados, "email"),
    telefone: texto(dados, "telefone"),
  };
  const sucesso = "Cadastro enviado. A secretaria vai analisar; depois você poderá usar a área.";
  // Campo invisível: só robôs preenchem.
  if (dados.get("site")) return { ok: true, mensagem: sucesso };

  const senha = String(dados.get("senha") ?? "");
  if (senha !== String(dados.get("confirmacao") ?? "")) {
    return { ok: false, mensagem: "As senhas não são iguais.", valores };
  }
  const resultado = await enviar("/area-ministro/cadastro", json("POST", { ...valores, senha }), sucesso);
  return { ...resultado, valores };
}

export async function atualizarDados(_: Estado, dados: FormData): Promise<Estado> {
  const valores = {
    telefone: texto(dados, "telefone"),
    endereco: texto(dados, "endereco"),
    dataNascimento: texto(dados, "dataNascimento"),
  };
  const resultado = await enviar("/area-ministro/me", json("PUT", valores), "Dados atualizados.");
  if (resultado.ok) refresh();
  return { ...resultado, valores };
}

export async function enviarFoto(_: Estado, dados: FormData): Promise<Estado> {
  const foto = dados.get("foto");
  if (!(foto instanceof File) || !foto.size) return { ok: false, mensagem: "Escolha uma foto." };
  if (foto.size > 5 * 1024 * 1024) return { ok: false, mensagem: "A foto deve ter no máximo 5 MB." };

  const corpo = new FormData();
  corpo.append("foto", foto, foto.name);
  const resultado = await enviar("/area-ministro/foto", { method: "POST", body: corpo }, "Foto atualizada.");
  if (resultado.ok) refresh();
  return resultado;
}

export async function trocarSenha(_: Estado, dados: FormData): Promise<Estado> {
  const atual = String(dados.get("atual") ?? "");
  const nova = String(dados.get("nova") ?? "");
  if (nova.length < 8 || !/[a-zA-Z]/.test(nova) || !/\d/.test(nova)) {
    return { ok: false, mensagem: "A nova senha precisa ter 8 caracteres ou mais, com letras e números." };
  }
  const resposta = await chamarArea(
    "/auth/change-password",
    json("POST", { currentPassword: atual, password: nova, passwordConfirmation: nova }),
  );
  if (!resposta.ok) return { ok: false, mensagem: "Não foi possível trocar. Confira a senha atual." };
  await salvarSessao((await resposta.json()).jwt);
  return { ok: true, mensagem: "Senha alterada." };
}

export async function inscrever(dados: FormData) {
  await enviar("/area-ministro/inscricoes", json("POST", { evento: texto(dados, "evento") }), "");
  refresh();
}

export async function cancelarInscricao(dados: FormData) {
  const id = encodeURIComponent(texto(dados, "inscricao"));
  await enviar(`/area-ministro/inscricoes/${id}`, { method: "DELETE" }, "");
  refresh();
}
