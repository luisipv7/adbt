import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";

function autorizado(recebido: string | null) {
  const esperado = process.env.REVALIDATE_SECRET;
  if (!esperado || !recebido) return false;
  const a = Buffer.from(recebido);
  const b = Buffer.from(esperado);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Recebe o webhook do Strapi e expira o cache do tipo de conteúdo alterado. */
export async function POST(request: Request) {
  if (!autorizado(request.headers.get("x-revalidate-secret"))) {
    return Response.json({ ok: false }, { status: 401 });
  }

  const corpo = await request.json().catch(() => null);
  // Eventos de mídia não informam o tipo de conteúdo: expira tudo.
  const tag = typeof corpo?.model === "string" ? corpo.model : "strapi";
  revalidateTag(tag, { expire: 0 });

  return Response.json({ ok: true, tag });
}
