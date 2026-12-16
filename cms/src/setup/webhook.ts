import type { Core } from '@strapi/strapi';

const NOME = 'Atualizar site';
const EVENTOS = [
  'entry.create', 'entry.update', 'entry.delete', 'entry.publish', 'entry.unpublish',
  'media.update', 'media.delete',
];

/** Cria (ou atualiza) o webhook que avisa o site quando o conteúdo muda. */
export async function configurarWebhook(strapi: Core.Strapi) {
  const url = process.env.WEB_REVALIDATE_URL;
  const secret = process.env.REVALIDATE_SECRET;
  if (!url || !secret) return;

  const dados = {
    name: NOME,
    url,
    headers: { 'x-revalidate-secret': secret },
    events: EVENTOS,
    isEnabled: true,
  };

  const store = strapi.get('webhookStore');
  const runner = strapi.get('webhookRunner');
  const atual = (await store.findWebhooks()).find((w: { name: string }) => w.name === NOME);

  if (atual) {
    const salvo = await store.updateWebhook(atual.id, dados);
    runner.update(salvo);
  } else {
    runner.add(await store.createWebhook(dados));
  }
}
