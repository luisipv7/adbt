import type { Core } from '@strapi/strapi';

const LISTAS = [
  'publicacao', 'categoria', 'lider', 'ministerio', 'culto',
  'evento', 'video', 'galeria', 'download', 'banner',
];
const PAGINAS_UNICAS = ['configuracao', 'pagina-inicial', 'sobre', 'oferta'];

const acao = (tipo: string, nome: string) => `api::${tipo}.${tipo}.${nome}`;

const area = (nome: string) => acao('area-ministro', nome);

async function liberar(strapi: Core.Strapi, tipo: 'public' | 'authenticated', acoes: string[]) {
  const papel = await strapi.db.query('plugin::users-permissions.role').findOne({ where: { type: tipo } });
  if (!papel) return;

  const permissoes = strapi.db.query('plugin::users-permissions.permission');
  for (const action of acoes) {
    const existe = await permissoes.findOne({ where: { action, role: papel.id } });
    if (!existe) await permissoes.create({ data: { action, role: papel.id } });
  }
}

/** Libera a leitura do conteúdo do site para visitantes e as rotas da Área do Ministro. */
export async function configurarPermissoes(strapi: Core.Strapi) {
  await liberar(strapi, 'public', [
    ...LISTAS.flatMap((tipo) => [acao(tipo, 'find'), acao(tipo, 'findOne')]),
    ...PAGINAS_UNICAS.map((tipo) => acao(tipo, 'find')),
    acao('mensagem', 'create'),
    area('cadastro'),
    area('verificar'),
  ]);
  await liberar(
    strapi,
    'authenticated',
    ['me', 'atualizar', 'foto', 'inscrever', 'cancelar'].map(area),
  );

  // O cadastro passa só pela Área do Ministro, que exige aprovação: fecha o registro genérico.
  const store = strapi.store({ type: 'plugin', name: 'users-permissions' });
  const avancado = (await store.get({ key: 'advanced' })) as Record<string, unknown> | null;
  if (avancado?.allow_register) {
    await store.set({ key: 'advanced', value: { ...avancado, allow_register: false } });
  }
}
