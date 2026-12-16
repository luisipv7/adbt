"use server";

import { STRAPI_URL } from "@/lib/strapi";

export type EstadoContato = { ok: boolean; mensagem: string; valores?: Record<string, string> };

export async function enviarMensagem(_anterior: EstadoContato, dados: FormData): Promise<EstadoContato> {
  const sucesso = { ok: true, mensagem: "Mensagem enviada. Que Deus abençoe!" };
  // Campo invisível: só robôs preenchem.
  if (dados.get("site")) return sucesso;

  const valores = {
    nome: String(dados.get("nome") ?? "").trim(),
    contato: String(dados.get("contato") ?? "").trim(),
    tipo: String(dados.get("tipo") ?? "contato"),
    texto: String(dados.get("texto") ?? "").trim(),
  };
  const falha = (mensagem: string) => ({ ok: false, mensagem, valores });

  if (!valores.nome || !valores.contato || !valores.texto) return falha("Preencha todos os campos.");
  if (valores.nome.length > 120 || valores.contato.length > 160 || valores.texto.length > 4000) {
    return falha("Um dos campos está longo demais.");
  }

  try {
    const resposta = await fetch(`${STRAPI_URL}/api/mensagens`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ data: valores }),
      cache: "no-store",
    });
    if (!resposta.ok) throw new Error(`Strapi respondeu ${resposta.status}`);
    return sucesso;
  } catch (erro) {
    console.error(erro);
    return falha("Não foi possível enviar agora. Tente novamente em alguns minutos.");
  }
}
