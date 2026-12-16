import type { Metadata } from "next";
import QRCode from "qrcode";
import { AreaMinistro } from "@/components/AreaMinistro";
import { BotaoImprimir } from "@/components/BotaoImprimir";
import { NOME_PADRAO, obterConfiguracao, SIGLA } from "@/lib/consultas";
import { formatarData } from "@/lib/formato";
import { CARGOS, obterMinistroAprovado } from "@/lib/ministro";

export const metadata: Metadata = { title: "Credencial", robots: { index: false } };

export default async function Credencial() {
  const m = await obterMinistroAprovado();
  const config = await obterConfiguracao();
  const endereco = `${process.env.SITE_URL ?? "http://localhost:3000"}/verificar/${m.codigoVerificacao}`;
  const qr = await QRCode.toDataURL(endereco, { margin: 1, width: 240 });

  return (
    <AreaMinistro titulo="Credencial">
      <div className="mx-auto w-full max-w-sm overflow-hidden rounded-2xl border border-black/20 bg-white">
        <div className="flex items-center justify-center gap-3 bg-primaria px-4 py-3 text-white">
          {config?.logo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={config.logo.url} alt="" className="size-12 shrink-0 rounded-full bg-white p-0.5" />
          )}
          <div>
            <p className="font-titulo font-bold">{SIGLA}</p>
            <p className="text-xs leading-snug">{config?.nome ?? NOME_PADRAO}</p>
          </div>
        </div>
        <div className="space-y-3 p-5 text-center">
          {m.foto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={m.foto} alt="Foto do ministro" className="mx-auto size-32 rounded-lg object-cover" />
          ) : (
            <p className="nao-imprimir text-sm text-red-700">Envie sua foto em “Meu cadastro”.</p>
          )}
          <p className="font-titulo text-xl font-bold">{m.nomeCompleto}</p>
          <p className="font-semibold text-destaque-forte">{CARGOS[m.cargo]}</p>
          <dl className="text-sm">
            {m.registro && <div>Registro: {m.registro}</div>}
            {m.dataConsagracao && <div>Consagração: {formatarData(m.dataConsagracao)}</div>}
            {m.validadeCredencial && <div>Válida até: {formatarData(m.validadeCredencial)}</div>}
          </dl>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt="QR code para conferir a credencial" className="mx-auto size-32" />
          <p className="text-xs text-suave">Leia o QR code para conferir a validade.</p>
        </div>
      </div>
      <div className="text-center">
        <BotaoImprimir />
      </div>
    </AreaMinistro>
  );
}
