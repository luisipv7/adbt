"use client";

export default function Erro({ reset }: { reset: () => void }) {
  return (
    <div className="container-site py-24 text-center">
      <h1 className="font-titulo text-3xl font-bold">Algo deu errado</h1>
      <p className="mt-3 text-suave">Não foi possível carregar o conteúdo agora.</p>
      <button type="button" onClick={reset} className="botao mt-6">
        Tentar novamente
      </button>
    </div>
  );
}
