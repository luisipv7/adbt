"use client";

export function BotaoImprimir() {
  return (
    <button type="button" onClick={() => window.print()} className="botao nao-imprimir">
      Imprimir ou salvar em PDF
    </button>
  );
}
