// Textos de demonstração, escritos para apresentar o site. Nada aqui é informação
// oficial da igreja, exceto o lema e os nomes publicados no perfil do Instagram.

export const par = (text: string) => ({ type: 'paragraph', children: [{ type: 'text', text }] });
export const sub = (text: string) => ({ type: 'heading', level: 2, children: [{ type: 'text', text }] });
export const lista = (...itens: string[]) => ({
  type: 'list',
  format: 'unordered',
  children: itens.map((text) => ({ type: 'list-item', children: [{ type: 'text', text }] })),
});
export const citacao = (text: string) => ({ type: 'quote', children: [{ type: 'text', text }] });

export const SOBRE = {
  historia: [
    par('A Convenção Nacional das Igrejas Boa Terra e afiliadas (CNIEAD-BT) nasceu do desejo de ser mais do que um endereço: uma família, onde cada pessoa é recebida pelo nome, cuidada e discipulada.'),
    par('Começamos pequenos, com reuniões de oração e estudo da Palavra. Hoje seguimos com o mesmo propósito, sob o cuidado do Pr. Adilson e da Miss. Luciana: ser, viver e servir para a glória de Deus.'),
  ],
  missao: 'Levar o evangelho de Jesus Cristo, formar discípulos e cuidar de famílias.',
  visao: 'Ser uma igreja acolhedora, firme na Palavra e presente na vida do bairro.',
  valores: 'Ser — antes de fazer, pertencer a Cristo.\nViver — a fé em casa, no trabalho e na comunidade.\nServir — com os dons que Deus deu a cada um.',
  declaracaoDeFe: [
    lista(
      'Cremos na Bíblia como Palavra inspirada de Deus e regra de fé e prática.',
      'Cremos em um só Deus, eternamente existente em Pai, Filho e Espírito Santo.',
      'Cremos no nascimento virginal, na morte e na ressurreição de Jesus Cristo.',
      'Cremos na salvação pela graça, mediante a fé e o arrependimento.',
      'Cremos no batismo no Espírito Santo e na atualidade dos dons espirituais.',
      'Cremos na volta de Cristo.',
    ),
  ],
};

export const CULTOS = [
  { nome: 'Escola Bíblica Dominical', diaSemana: 'domingo', horario: '09:00:00.000', descricao: 'Classes para todas as idades.' },
  { nome: 'Culto da Família', diaSemana: 'domingo', horario: '18:30:00.000', descricao: 'Louvor, Palavra e comunhão.' },
  { nome: 'Culto de Oração', diaSemana: 'terca', horario: '19:30:00.000', descricao: 'Um tempo para interceder.' },
  { nome: 'Culto de Ensino', diaSemana: 'quinta', horario: '19:30:00.000', descricao: 'Estudo bíblico aprofundado.' },
  { nome: 'Culto Jovem', diaSemana: 'sabado', horario: '19:00:00.000', descricao: 'Com a Geração Maanaim.' },
];

export const MINISTERIOS = [
  { nome: 'Geração Maanaim', slug: 'geracao-maanaim', capa: 'louvor-3', logo: 'avatar-jovens', instagram: 'https://www.instagram.com/geracaomaanaim_/',
    descricao: [par('A juventude da Boa Terra. Encontros de louvor, Palavra e amizade para quem quer viver a fé com alegria e seriedade.'), lista('Culto Jovem aos sábados', 'Células e discipulado', 'Retiros e conferências')] },
  { nome: 'Louvor e Adoração', slug: 'louvor', capa: 'microfone-4', descricao: [par('Músicos e cantores que servem nos cultos. Ensaios semanais, com preparo técnico e espiritual.')] },
  { nome: 'Círculo de Oração', slug: 'circulo-de-oracao', capa: 'oracao-1', descricao: [par('Mulheres e homens reunidos para interceder pelas famílias, pelos enfermos e pela cidade.')] },
  { nome: 'Ministério Infantil', slug: 'infantil', capa: 'biblia-4', descricao: [par('Ensino bíblico em linguagem de criança, com histórias, música e muito carinho.')] },
  { nome: 'Deus Proverá', slug: 'deus-provera', capa: 'alimentos-3', descricao: [par('Frente de ação social: arrecadação de alimentos, roupas e apoio a famílias em necessidade.')] },
];

const corpo = (abertura: string, ...pontos: string[]) => [
  par(abertura),
  sub('Como participar'),
  lista(...pontos),
  citacao('“Servi uns aos outros, cada um conforme o dom que recebeu.” (1 Pedro 4.10)'),
  par('Procure a secretaria ou um dos líderes após o culto. Esperamos você!'),
];

export const NOTICIAS = [
  { titulo: 'Boa Terra lança seu novo site', slug: 'novo-site', capa: 'louvor-2', categoria: 'igreja', destaque: true,
    resumo: 'Agenda, notícias, vídeos e pedidos de oração em um só lugar.',
    conteudo: corpo('A igreja passa a contar com um site próprio, para aproximar membros e visitantes.', 'Acompanhe a agenda da semana', 'Envie seu pedido de oração', 'Compartilhe as notícias') },
  { titulo: 'Campanha arrecada alimentos para famílias', slug: 'campanha-de-alimentos', capa: 'alimentos-3', categoria: 'acao-social', destaque: true,
    resumo: 'Deus Proverá recebe doações de alimentos não perecíveis durante todo o mês.',
    conteudo: corpo('As cestas serão entregues a famílias acompanhadas pela igreja.', 'Traga arroz, feijão, óleo e leite', 'Entregue antes ou depois dos cultos', 'Ajude na montagem das cestas') },
  { titulo: 'Geração Maanaim prepara conferência de jovens', slug: 'conferencia-geracao-maanaim', capa: 'louvor-3', categoria: 'juventude', destaque: true,
    resumo: 'Dias de louvor, Palavra e comunhão para a juventude.',
    conteudo: corpo('A conferência anual reúne jovens para buscar a presença de Deus.', 'Faça sua inscrição', 'Convide um amigo', 'Sirva em uma das equipes') },
  { titulo: 'Escola Bíblica abre nova turma de discipulado', slug: 'turma-de-discipulado', capa: 'biblia-2', categoria: 'ensino',
    resumo: 'Para novos convertidos e para quem quer firmar os fundamentos da fé.',
    conteudo: corpo('As aulas acontecem aos domingos pela manhã.', 'Inscreva-se na secretaria', 'Traga sua Bíblia', 'Participe das dinâmicas em grupo') },
  { titulo: 'Vigília de oração pelas famílias', slug: 'vigilia-pelas-familias', capa: 'cruz-3', categoria: 'igreja',
    resumo: 'Uma noite inteira de intercessão pelos lares da nossa comunidade.',
    conteudo: corpo('Separe essa noite para clamar pela sua casa.', 'Venha com sua família', 'Anote seus pedidos', 'Jejue conforme puder') },
  { titulo: 'Café de boas-vindas para visitantes', slug: 'cafe-de-boas-vindas', capa: 'cafe-4', categoria: 'igreja',
    resumo: 'Um momento para conhecer a liderança e tirar dúvidas.',
    conteudo: corpo('Se você chegou há pouco, este encontro é para você.', 'Acontece no primeiro domingo do mês', 'Leve suas perguntas', 'Conheça os ministérios') },
];

const artigo = (a: string, b: string, versiculo: string) => [par(a), citacao(versiculo), par(b)];

export const ARTIGOS = [
  { titulo: 'Ser: a identidade vem antes da tarefa', slug: 'ser-identidade', capa: 'biblia-3', categoria: 'palavra-pastoral',
    resumo: 'Antes de fazer qualquer coisa para Deus, somos filhos.',
    conteudo: artigo('É fácil medir a fé pela quantidade de atividades. O evangelho começa em outro lugar: em quem nos tornamos em Cristo.', 'Quando a identidade está firme, o serviço deixa de ser peso e passa a ser resposta.', '“Vede quão grande amor nos tem concedido o Pai: que fôssemos chamados filhos de Deus.” (1 João 3.1)') },
  { titulo: 'Viver: fé que aparece na segunda-feira', slug: 'viver-a-fe', capa: 'cruz-2', categoria: 'palavra-pastoral',
    resumo: 'O culto de domingo continua em casa e no trabalho.',
    conteudo: artigo('A fé se prova na rotina: no trato com a família, na honestidade, na paciência.', 'Escolha nesta semana uma atitude concreta que reflita o que você ouviu no culto.', '“Sede cumpridores da palavra e não somente ouvintes.” (Tiago 1.22)') },
  { titulo: 'Servir: ninguém é espectador', slug: 'servir', capa: 'louvor-4', categoria: 'palavra-pastoral',
    resumo: 'Cada membro tem um lugar e um dom.',
    conteudo: artigo('A igreja é um corpo, e um corpo saudável usa todos os seus membros.', 'Se você ainda não encontrou seu lugar, converse conosco. Há espaço para servir.', '“O Filho do Homem não veio para ser servido, mas para servir.” (Marcos 10.45)') },
];

export const EVENTOS = [
  { titulo: 'Conferência Geração Maanaim', slug: 'conferencia-maanaim', dias: 24, hora: 19, imagem: 'louvor-3', ministerio: 'geracao-maanaim', ministros: false, texto: 'Três noites de louvor e Palavra com a juventude.' },
  { titulo: 'Encontro de Obreiros', slug: 'encontro-de-obreiros', dias: 38, hora: 9, imagem: 'biblia-2', ministros: true, texto: 'Capacitação para ministros e obreiros, com café e material incluídos.' },
  { titulo: 'Congresso do Círculo de Oração', slug: 'congresso-de-oracao', dias: 52, hora: 18, imagem: 'oracao-1', ministerio: 'circulo-de-oracao', ministros: false, texto: 'Um fim de semana dedicado à intercessão.' },
  { titulo: 'Batismo nas águas', slug: 'batismo-nas-aguas', dias: 66, hora: 9, imagem: 'cruz-2', ministros: true, texto: 'Celebração pública de fé. Procure a secretaria para as aulas preparatórias.' },
];
