'use strict';

const ANTIGO = 'Assembleia de Deus Boa Terra';
const NOVO = 'Convenção Nacional das Igrejas Boa Terra e afiliadas';

/**
 * Troca o nome antigo nos dados já gravados. O que foi editado no painel fica como está.
 * Em um banco novo as tabelas ainda não existem: o nome certo já vem do seed.
 */
module.exports = {
  async up(knex) {
    if (await knex.schema.hasTable('configuracoes')) {
      await knex('configuracoes').where({ nome: ANTIGO }).update({ nome: NOVO });
    }

    if (await knex.schema.hasTable('files')) {
      await knex('files')
        .where({ alternative_text: `Logo da ${ANTIGO}` })
        .update({ alternative_text: 'Logo da CNIEAD-BT' });
    }

    if (await knex.schema.hasTable('sobres')) {
      for (const { id, historia } of await knex('sobres').select('id', 'historia')) {
        const texto = typeof historia === 'string' ? historia : JSON.stringify(historia);
        if (!texto?.includes(ANTIGO)) continue;
        await knex('sobres')
          .where({ id })
          .update({ historia: texto.replaceAll(ANTIGO, `${NOVO} (CNIEAD-BT)`) });
      }
    }
  },
};
