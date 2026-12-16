import { statSync } from 'node:fs';
import path from 'node:path';
import type { Core } from '@strapi/strapi';
import { ARTIGOS, CULTOS, EVENTOS, MINISTERIOS, NOTICIAS, par, SOBRE } from './demo-textos';

/** Conta de ministro fictícia, para apresentar a Área do Ministro. Só existe na demonstração. */
const MINISTRO_DEMO = { email: 'ministro@exemplo.com', senha: 'Demo1234', nome: 'João da Silva (exemplo)' };

const MIME: Record<string, string> = { '.jpg': 'image/jpeg', '.png': 'image/png', '.pdf': 'application/pdf' };

const daqui = (dias: number, hora = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  d.setHours(hora, 0, 0, 0);
  return d;
};
const soData = (dias: number) => daqui(dias, 12).toISOString().slice(0, 10);

/**
 * Conteúdo de demonstração para apresentar o site. Roda com SEED_DEMO=true, uma única vez,
 * e nunca em um site que já tenha publicações de verdade.
 */
export async function popularDadosDeExemplo(strapi: Core.Strapi) {
  const marca = strapi.store({ type: 'core', name: 'seed', key: 'demonstracao' });
  if (await marca.get({})) return;

  const docs = (tipo: string) => strapi.documents(`api::${tipo}.${tipo}` as any) as any;

  const publicacoes: any[] = await docs('publicacao').findMany({ fields: ['titulo'], limit: 100 });
  if (publicacoes.some((p) => !p.titulo.startsWith('[Exemplo]'))) {
    strapi.log.warn('Já há publicações próprias: a demonstração não foi criada.');
    return;
  }

  // Remove o conteúdo de exemplo da primeira versão do seed.
  for (const tipo of ['publicacao', 'evento', 'culto']) {
    const antigos: any[] = await docs(tipo).findMany({ limit: 100 });
    for (const item of antigos) {
      if ((item.titulo ?? item.nome).startsWith('[Exemplo]')) await docs(tipo).delete({ documentId: item.documentId });
    }
  }

  const enviados = new Map<string, number>();
  const arquivo = async (nome: string, legenda = 'Imagem ilustrativa') => {
    const completo = nome.includes('.') ? nome : `${nome}.jpg`;
    const existente = enviados.get(completo);
    if (existente) return existente;
    const filepath = path.join(strapi.dirs.app.root, 'seed', 'imagens', completo);
    const [salvo] = await strapi
      .plugin('upload')
      .service('upload')
      .upload({
        data: { fileInfo: { name: completo, alternativeText: legenda } },
        files: { filepath, originalFilename: completo, mimetype: MIME[path.extname(completo)], size: statSync(filepath).size },
      });
    enviados.set(completo, salvo.id);
    return salvo.id as number;
  };

  /** Cria, ou atualiza o registro que já casa com o filtro. */
  const gravar = async (tipo: string, filtro: object | null, data: object, publicar = false) => {
    const status = publicar ? { status: 'published' } : {};
    const atual = await docs(tipo).findFirst(filtro ? { filters: filtro } : {});
    return atual
      ? docs(tipo).update({ documentId: atual.documentId, data, ...status })
      : docs(tipo).create({ data, ...status });
  };

  await gravar('configuracao', null, {
    nome: 'Convenção Nacional das Igrejas Boa Terra e afiliadas',
    logo: await arquivo('logo.png', 'Logo da CNIEAD-BT'),
    endereco: 'Gravataí — Rio Grande do Sul\n(rua e número a confirmar)',
    telefone: '(00) 00000-0000',
    email: 'contato@exemplo.com',
    redesSociais: [{ rede: 'instagram', url: 'https://www.instagram.com/ad_boaterra/' }],
    avisoDemonstracao: true,
  });

  const banners = [];
  for (const [i, titulo] of ['Uma família para ser, viver e servir', 'Geração Maanaim', 'Venha nos visitar'].entries()) {
    const banner = await gravar('banner', { titulo }, {
      titulo,
      ordem: i + 1,
      ativo: true,
      link: ['/sobre', '/ministerios/geracao-maanaim', '/agenda'][i],
      imagem: await arquivo(`banner-${i + 1}`, titulo),
      imagemMobile: await arquivo(`banner-${i + 1}-mobile`, titulo),
    });
    banners.push(banner.documentId);
  }

  await gravar('sobre', null, { ...SOBRE, imagem: await arquivo('louvor-2') });
  await gravar('oferta', null, {
    texto: [par('Sua contribuição sustenta os cultos, o ensino e a ação social. Contribua com alegria, conforme propôs no coração (2 Coríntios 9.7).')],
    chavePix: 'pix-ficticio@exemplo.com',
    tipoChavePix: 'e-mail (FICTÍCIA — não transfira)',
    favorecido: 'Exemplo para demonstração',
    qrCode: await arquivo('qrcode-exemplo.png', 'QR code de exemplo, sem função'),
    dadosBancarios: 'Banco de Exemplo\nAgência 0000 — Conta 00000-0\n(dados fictícios)',
  });

  const ministerios = new Map<string, string>();
  for (const { capa, logo, ...m } of MINISTERIOS as any[]) {
    const salvo = await gravar('ministerio', { slug: m.slug }, {
      ...m,
      capa: await arquivo(capa),
      ...(logo ? { logo: await arquivo(`${logo}.png`) } : {}),
    });
    ministerios.set(m.slug, salvo.documentId);
  }

  const lideres = [
    { nome: 'Pr. Adilson', cargo: 'Pastor', foto: 'avatar-pastor.png', ordem: 1, bio: 'Pastoreia a Boa Terra, com foco no ensino da Palavra e no cuidado das famílias.' },
    { nome: 'Miss. Luciana', cargo: 'Missionária', foto: 'avatar-missionaria.png', ordem: 2, bio: 'Serve ao lado do pastor, na intercessão, no discipulado e no acolhimento.' },
  ];
  for (const { foto, ...l } of lideres) {
    await gravar('lider', { nome: l.nome }, { ...l, foto: await arquivo(foto, l.nome) });
  }

  for (const [i, culto] of CULTOS.entries()) await gravar('culto', { nome: culto.nome }, { ...culto, ordem: i + 1 });

  const categorias = new Map<string, string>();
  for (const [slug, nome] of [['igreja', 'Igreja'], ['juventude', 'Juventude'], ['acao-social', 'Ação social'], ['ensino', 'Ensino'], ['palavra-pastoral', 'Palavra pastoral'], ['documentos', 'Documentos']]) {
    categorias.set(slug, (await gravar('categoria', { slug }, { slug, nome })).documentId);
  }

  const destaques = [];
  const todas = [...NOTICIAS.map((n) => ({ ...n, tipo: 'noticia' })), ...ARTIGOS.map((a) => ({ ...a, tipo: 'artigo', destaque: false }))];
  for (const [i, { capa, categoria, ...p }] of todas.entries()) {
    const salva = await gravar('publicacao', { slug: p.slug }, {
      ...p,
      capa: await arquivo(capa),
      categoria: categorias.get(categoria),
      dataPublicacao: soData(-(i * 4 + 1)),
    }, true);
    if (p.destaque) destaques.push(salva.documentId);
  }

  await gravar('pagina-inicial', null, {
    tituloBoasVindas: 'Seja bem-vindo à Boa Terra!',
    textoBoasVindas: 'Uma família para ser, viver e servir para a glória de Deus!',
    banners,
    destaques,
  });

  const eventos = new Map<string, string>();
  for (const e of EVENTOS) {
    const salvo = await gravar('evento', { slug: e.slug }, {
      titulo: e.titulo,
      slug: e.slug,
      dataInicio: daqui(e.dias, e.hora).toISOString(),
      local: 'Templo sede',
      imagem: await arquivo(e.imagem),
      descricao: [par(e.texto)],
      inscricaoMinistros: e.ministros,
      ...(e.ministerio ? { ministerio: ministerios.get(e.ministerio) } : {}),
    }, true);
    eventos.set(e.slug, salvo.documentId);
  }

  const galerias = [
    { titulo: 'Culto de celebração', slug: 'culto-de-celebracao', dias: -10, fotos: ['louvor-1', 'louvor-2', 'louvor-3', 'louvor-4', 'microfone-3', 'microfone-4'] },
    { titulo: 'Manhã de ensino', slug: 'manha-de-ensino', dias: -24, fotos: ['biblia-2', 'biblia-3', 'biblia-4', 'oracao-1', 'cafe-4'] },
  ];
  for (const g of galerias) {
    const fotos = [];
    for (const nome of g.fotos) fotos.push(await arquivo(nome));
    await gravar('galeria', { slug: g.slug }, { titulo: g.titulo, slug: g.slug, data: soData(g.dias), capa: fotos[0], fotos }, true);
  }

  for (const [titulo, nome, descricao] of [
    ['Estudo da Escola Bíblica', 'estudo-ebd.pdf', 'Material de apoio das aulas de domingo.'],
    ['Calendário de atividades', 'calendario.pdf', 'Programação do semestre.'],
    ['Ficha de cadastro de membro', 'ficha-membro.pdf', 'Preencha e entregue na secretaria.'],
  ]) {
    await gravar('download', { titulo }, { titulo, descricao, arquivo: await arquivo(nome, titulo), categoria: categorias.get('documentos') }, true);
  }

  await criarMinistroDeExemplo(strapi, docs, await arquivo('avatar-ministro.png', 'Avatar de exemplo'), eventos.get('encontro-de-obreiros')!);

  await marca.set({ value: true });
  strapi.log.info(`Demonstração criada. Ministro de teste: ${MINISTRO_DEMO.email} / ${MINISTRO_DEMO.senha}`);
}

async function criarMinistroDeExemplo(strapi: Core.Strapi, docs: (tipo: string) => any, foto: number, evento: string) {
  const { email, senha, nome } = MINISTRO_DEMO;
  if (await strapi.db.query('plugin::users-permissions.user').findOne({ where: { email } })) return;

  const papel = await strapi.db.query('plugin::users-permissions.role').findOne({ where: { type: 'authenticated' } });
  const usuario: any = await strapi.plugin('users-permissions').service('user').add({
    username: email, email, password: senha, provider: 'local', confirmed: true, blocked: false, role: papel.id,
  });
  const ministro = await docs('ministro').create({
    data: {
      nomeCompleto: nome, situacao: 'aprovado', cargo: 'presbitero', registro: 'BT-0001', foto, usuario: usuario.id,
      telefone: '(00) 00000-0000', dataConsagracao: soData(-900), validadeCredencial: soData(365),
    },
  });
  await docs('inscricao').create({ data: { ministro: ministro.documentId, evento } });

  const ano = new Date().getFullYear();
  for (const [referencia, dias, situacao] of [
    [`Anuidade ${ano}`, -200, 'pago'],
    [`Contribuição ${ano} — 2º semestre`, -40, 'pago'],
    [`Anuidade ${ano + 1}`, 45, 'pendente'],
  ] as const) {
    await docs('contribuicao').create({
      data: {
        ministro: ministro.documentId, referencia, valor: 120, situacao, vencimento: soData(dias),
        ...(situacao === 'pago' ? { dataPagamento: soData(dias - 3) } : {}),
      },
    });
  }
}
