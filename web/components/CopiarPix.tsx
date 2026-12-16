"use client";

import { useState } from "react";

export function CopiarPix({ chave }: { chave: string }) {
  const [estado, setEstado] = useState("Copiar chave PIX");

  async function copiar() {
    try {
      await navigator.clipboard.writeText(chave);
      setEstado("Chave copiada ✓");
    } catch {
      setEstado("Selecione a chave e copie");
    }
  }

  return (
    <button type="button" onClick={copiar} className="botao">
      <span aria-live="polite">{estado}</span>
    </button>
  );
}
