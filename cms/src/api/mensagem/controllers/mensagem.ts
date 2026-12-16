import { factories } from '@strapi/strapi';
import { errors } from '@strapi/utils';

const TIPOS = ['contato', 'pedido-oracao'] as const;

export default factories.createCoreController('api::mensagem.mensagem', ({ strapi }) => ({
  async create(ctx) {
    const body = (ctx.request.body as { data?: Record<string, unknown> })?.data ?? {};
    const campo = (nome: string, max: number) => {
      const valor = typeof body[nome] === 'string' ? (body[nome] as string).trim() : '';
      if (!valor || valor.length > max) throw new errors.ValidationError(`Campo inválido: ${nome}`);
      return valor;
    };
    const tipo = TIPOS.find((t) => t === body.tipo) ?? 'contato';

    await strapi.documents('api::mensagem.mensagem').create({
      data: { nome: campo('nome', 120), contato: campo('contato', 160), texto: campo('texto', 4000), tipo, lida: false },
    });

    // Não devolve o registro: a mensagem pode conter dados pessoais.
    ctx.status = 201;
    ctx.body = { data: { ok: true } };
  },
}));
