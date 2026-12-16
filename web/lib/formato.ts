const FUSO = "America/Sao_Paulo";

/** Datas sem hora (AAAA-MM-DD) são formatadas em UTC para não "voltarem" um dia. */
export function formatarData(data: string) {
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "long", timeZone: "UTC" }).format(new Date(data));
}

export function formatarDataHora(data: string) {
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "long", timeStyle: "short", timeZone: FUSO }).format(
    new Date(data),
  );
}

export const formatarHorario = (horario: string) => horario.slice(0, 5).replace(":", "h");

export const DIAS: Record<string, string> = {
  domingo: "Domingo",
  segunda: "Segunda-feira",
  terca: "Terça-feira",
  quarta: "Quarta-feira",
  quinta: "Quinta-feira",
  sexta: "Sexta-feira",
  sabado: "Sábado",
};

export function idDoYoutube(url: string) {
  return url.match(/(?:youtu\.be\/|[?&]v=|\/(?:embed|live|shorts)\/)([\w-]{11})/)?.[1] ?? null;
}

/** Só aceita links http(s) ou caminhos do próprio site vindos do painel. */
export function linkSeguro(url: string | null | undefined) {
  return url && /^(https?:\/\/|\/(?!\/)|mailto:|tel:)/i.test(url) ? url : null;
}
