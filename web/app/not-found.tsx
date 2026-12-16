import Link from "next/link";

export default function NaoEncontrada() {
  return (
    <div className="container-site py-24 text-center">
      <h1 className="font-titulo text-3xl font-bold">Página não encontrada</h1>
      <p className="mt-3 text-suave">O endereço pode ter mudado ou o conteúdo foi removido.</p>
      <Link href="/" className="botao mt-6">
        Voltar ao início
      </Link>
    </div>
  );
}
