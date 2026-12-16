import Link from "next/link";
import { listarCultos, NOME_PADRAO, obterConfiguracao, SIGLA } from "@/lib/consultas";
import { DIAS, formatarHorario, linkSeguro } from "@/lib/formato";

const REDES: Record<string, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  youtube: "YouTube",
  whatsapp: "WhatsApp",
  tiktok: "TikTok",
  spotify: "Spotify",
};

export async function Rodape() {
  const [config, cultos] = await Promise.all([obterConfiguracao(), listarCultos()]);
  const nome = config?.nome ?? NOME_PADRAO;

  return (
    <footer className="mt-auto bg-primaria text-white">
      <div className="container-site grid gap-8 py-10 text-sm sm:grid-cols-3">
        <div className="space-y-2">
          <h2 className="font-titulo text-base font-bold">{nome}</h2>
          {config?.endereco && <p className="whitespace-pre-line text-white/80">{config.endereco}</p>}
          {config?.telefone && <p>Telefone: {config.telefone}</p>}
          {config?.email && (
            <p>
              <a href={`mailto:${config.email}`} className="underline">
                {config.email}
              </a>
            </p>
          )}
        </div>
        <div>
          <h2 className="mb-2 font-titulo text-base font-bold">Nossos cultos</h2>
          <ul className="space-y-1 text-white/80">
            {cultos.map((c) => (
              <li key={c.documentId}>
                {DIAS[c.diaSemana]}, {formatarHorario(c.horario)} · {c.nome}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-2 font-titulo text-base font-bold">Acompanhe</h2>
          <ul className="space-y-1">
            {config?.redesSociais?.map((r) => (
              <li key={r.url}>
                <a href={linkSeguro(r.url) ?? "#"} target="_blank" rel="noopener noreferrer" className="underline">
                  {REDES[r.rede] ?? r.rede}
                </a>
              </li>
            ))}
            <li>
              <Link href="/contato" className="underline">
                Pedido de oração
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <p className="border-t border-white/15 py-4 text-center text-xs text-white/60">
        © {new Date().getFullYear()} {nome} · {SIGLA}
      </p>
    </footer>
  );
}
