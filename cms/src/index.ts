import type { Core } from '@strapi/strapi';
import { configurarPermissoes } from './setup/permissoes';
import { configurarWebhook } from './setup/webhook';
import { popularDadosDeExemplo } from './setup/seed';

export default {
  register() {},

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    await configurarPermissoes(strapi);
    await configurarWebhook(strapi);
    if (process.env.SEED_DEMO === 'true') await popularDadosDeExemplo(strapi);
  },
};
