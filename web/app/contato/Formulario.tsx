"use client";

import { useActionState } from "react";
import { enviarMensagem } from "./actions";

export function Formulario() {
  const [estado, acao, enviando] = useActionState(enviarMensagem, { ok: false, mensagem: "" });
  const v = estado.valores;

  if (estado.ok) {
    return (
      <p role="status" className="cartao p-6 text-center font-medium">
        {estado.mensagem}
      </p>
    );
  }

  return (
    <form action={acao} className="cartao space-y-4 p-6">
      <label className="block">
        Nome
        <input name="nome" required maxLength={120} autoComplete="name" defaultValue={v?.nome} className="campo" />
      </label>
      <label className="block">
        Telefone ou e-mail
        <input name="contato" required maxLength={160} defaultValue={v?.contato} className="campo" />
      </label>
      <label className="block">
        Assunto
        <select key={v?.tipo} name="tipo" defaultValue={v?.tipo ?? "contato"} className="campo">
          <option value="contato">Contato</option>
          <option value="pedido-oracao">Pedido de oração</option>
        </select>
      </label>
      <label className="block">
        Mensagem
        <textarea name="texto" required maxLength={4000} rows={6} defaultValue={v?.texto} className="campo" />
      </label>
      <input name="site" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px]" />
      <p className="text-xs text-suave">
        Sua mensagem é lida apenas pela equipe da igreja e usada somente para responder você.
      </p>
      {estado.mensagem && (
        <p role="alert" className="text-sm font-medium text-red-700">
          {estado.mensagem}
        </p>
      )}
      <button type="submit" disabled={enviando} className="botao">
        {enviando ? "Enviando…" : "Enviar"}
      </button>
    </form>
  );
}
