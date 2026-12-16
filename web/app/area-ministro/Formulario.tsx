"use client";

import { useActionState, type ReactNode } from "react";
import type { Estado } from "./actions";

type Campo = {
  nome: string;
  rotulo: string;
  tipo?: string;
  obrigatorio?: boolean;
  max?: number;
  auto?: string;
  valor?: string | null;
  aceita?: string;
};

export function Formulario({
  acao,
  campos,
  botao,
  armadilha,
  ocultarAoConcluir,
  children,
}: {
  acao: (estado: Estado, dados: FormData) => Promise<Estado>;
  campos: Campo[];
  botao: string;
  armadilha?: boolean;
  ocultarAoConcluir?: boolean;
  children?: ReactNode;
}) {
  const [estado, enviar, enviando] = useActionState(acao, { ok: false, mensagem: "" });

  if (estado.ok && ocultarAoConcluir) {
    return (
      <p role="status" className="cartao p-6 text-center font-medium">
        {estado.mensagem}
      </p>
    );
  }

  return (
    <form action={enviar} className="cartao space-y-4 p-6">
      {campos.map((c) => (
        <label key={c.nome} className="block">
          {c.rotulo}
          <input
            name={c.nome}
            type={c.tipo ?? "text"}
            required={c.obrigatorio}
            maxLength={c.max}
            autoComplete={c.auto}
            accept={c.aceita}
            defaultValue={c.tipo === "password" || c.tipo === "file" ? undefined : (estado.valores?.[c.nome] ?? c.valor ?? "")}
            className="campo"
          />
        </label>
      ))}
      {armadilha && (
        <input name="site" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px]" />
      )}
      {children}
      {estado.mensagem && (
        <p role="status" className={`text-sm font-medium ${estado.ok ? "text-green-700" : "text-red-700"}`}>
          {estado.mensagem}
        </p>
      )}
      <button type="submit" disabled={enviando} className="botao">
        {enviando ? "Enviando…" : botao}
      </button>
    </form>
  );
}
