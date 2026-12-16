import { randomBytes } from 'node:crypto';
import { open } from 'node:fs/promises';
import { errors } from '@strapi/utils';

const { ValidationError, ForbiddenError, NotFoundError, UnauthorizedError } = errors;

const MINISTRO = 'api::ministro.ministro';
const INSCRICAO = 'api::inscricao.inscricao';
const EVENTO = 'api::evento.evento';

const novoCodigo = () => randomBytes(16).toString('hex');

function campo(corpo: any, nome: string, max: number, obrigatorio = true) {
  const valor = typeof corpo?.[nome] === 'string' ? corpo[nome].trim() : '';
  if ((obrigatorio && !valor) || valor.length > max) throw new ValidationError(`Campo inválido: ${nome}`);
  return valor;
}

/** Registro de ministro do usuário logado. */
async function doUsuario(ctx: any) {
  if (!ctx.state.user) throw new UnauthorizedError();
  const ministro: any = await strapi.documents(MINISTRO).findFirst({
    filters: { usuario: { id: ctx.state.user.id } },
    populate: ['foto'],
  });
  if (!ministro) throw new ForbiddenError('Esta conta não é de ministro');
  return ministro;
}

async function aprovado(ctx: any) {
  const ministro = await doUsuario(ctx);
  if (ministro.situacao !== 'aprovado') throw new ForbiddenError('Cadastro ainda não aprovado');
  return ministro;
}

const inicioDeHoje = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

/** Confere o conteúdo do arquivo, não só a extensão informada pelo navegador. */
async function ehImagem(caminho: string) {
  const arquivo = await open(caminho, 'r');
  try {
    const b = Buffer.alloc(12);
    await arquivo.read(b, 0, 12, 0);
    const jpg = b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
    const png = b.subarray(0, 4).toString('hex') === '89504e47';
    const webp = b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP';
    return jpg || png || webp;
  } finally {
    await arquivo.close();
  }
}

export default {
  async cadastro(ctx: any) {
    const corpo = ctx.request.body;
    const nomeCompleto = campo(corpo, 'nomeCompleto', 120);
    const email = campo(corpo, 'email', 160).toLowerCase();
    const telefone = campo(corpo, 'telefone', 30);
    const senha = typeof corpo?.senha === 'string' ? corpo.senha : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ValidationError('E-mail inválido');
    if (senha.length < 8 || senha.length > 72 || !/[a-zA-Z]/.test(senha) || !/\d/.test(senha)) {
      throw new ValidationError('A senha precisa ter 8 caracteres ou mais, com letras e números');
    }

    const usuarios = strapi.db.query('plugin::users-permissions.user');
    if (await usuarios.findOne({ where: { $or: [{ email }, { username: email }] } })) {
      // Mesma resposta de sucesso: não revela quem já tem conta.
      ctx.status = 201;
      ctx.body = { ok: true };
      return;
    }

    const papel = await strapi.db
      .query('plugin::users-permissions.role')
      .findOne({ where: { type: 'authenticated' } });
    const usuario: any = await strapi.plugin('users-permissions').service('user').add({
      username: email,
      email,
      password: senha,
      provider: 'local',
      confirmed: true,
      blocked: false,
      role: papel.id,
    });

    await strapi.documents(MINISTRO).create({
      data: {
        nomeCompleto,
        telefone,
        situacao: 'pendente',
        codigoVerificacao: novoCodigo(),
        usuario: usuario.id,
      } as any,
    });

    ctx.status = 201;
    ctx.body = { ok: true };
  },

  async me(ctx: any) {
    const ministro = await doUsuario(ctx);
    const base = { nomeCompleto: ministro.nomeCompleto, situacao: ministro.situacao, email: ctx.state.user.email };
    if (ministro.situacao !== 'aprovado') {
      ctx.body = { data: base };
      return;
    }

    let codigo = ministro.codigoVerificacao;
    if (!codigo) {
      // Ministro cadastrado direto pelo painel ainda não tem código.
      codigo = novoCodigo();
      await strapi.documents(MINISTRO).update({
        documentId: ministro.documentId,
        data: { codigoVerificacao: codigo } as any,
      });
    }

    const filtro = { ministro: { documentId: ministro.documentId } };
    const [inscricoes, contribuicoes, eventos] = await Promise.all([
      strapi.documents(INSCRICAO).findMany({ filters: filtro, populate: ['evento'] }),
      strapi.documents('api::contribuicao.contribuicao').findMany({ filters: filtro, sort: 'vencimento:desc' }),
      strapi.documents(EVENTO).findMany({
        status: 'published',
        filters: { inscricaoMinistros: true, dataInicio: { $gte: inicioDeHoje().toISOString() } },
        sort: 'dataInicio:asc',
      }),
    ]);

    const resumo = (e: any) => ({
      documentId: e.documentId,
      titulo: e.titulo,
      dataInicio: e.dataInicio,
      local: e.local,
    });

    ctx.body = {
      data: {
        ...base,
        cargo: ministro.cargo,
        registro: ministro.registro,
        dataConsagracao: ministro.dataConsagracao,
        validadeCredencial: ministro.validadeCredencial,
        telefone: ministro.telefone,
        dataNascimento: ministro.dataNascimento,
        endereco: ministro.endereco,
        foto: ministro.foto?.url ?? null,
        codigoVerificacao: codigo,
        eventosAbertos: eventos.map(resumo),
        inscricoes: (inscricoes as any[])
          .filter((i) => i.evento)
          .map((i) => ({ documentId: i.documentId, evento: resumo(i.evento) })),
        contribuicoes: (contribuicoes as any[]).map((c) => ({
          documentId: c.documentId,
          referencia: c.referencia,
          valor: c.valor,
          vencimento: c.vencimento,
          situacao: c.situacao,
          dataPagamento: c.dataPagamento,
        })),
      },
    };
  },

  async atualizar(ctx: any) {
    const ministro = await aprovado(ctx);
    const corpo = ctx.request.body;
    const nascimento = campo(corpo, 'dataNascimento', 10, false);
    if (nascimento && !/^\d{4}-\d{2}-\d{2}$/.test(nascimento)) throw new ValidationError('Data inválida');

    // Nome, cargo, validade e situação só a secretaria altera.
    await strapi.documents(MINISTRO).update({
      documentId: ministro.documentId,
      data: {
        telefone: campo(corpo, 'telefone', 30, false),
        endereco: campo(corpo, 'endereco', 300, false),
        dataNascimento: nascimento || null,
      } as any,
    });
    ctx.body = { ok: true };
  },

  async foto(ctx: any) {
    const ministro = await aprovado(ctx);
    const arquivo = ctx.request.files?.foto;
    if (!arquivo || Array.isArray(arquivo)) throw new ValidationError('Envie uma foto');
    if (arquivo.size > 5 * 1024 * 1024) throw new ValidationError('A foto deve ter no máximo 5 MB');
    if (!(await ehImagem(arquivo.filepath))) throw new ValidationError('Use uma foto JPG, PNG ou WebP');

    const [enviada] = await strapi
      .plugin('upload')
      .service('upload')
      .upload({ data: { fileInfo: { name: `ministro-${ministro.documentId}` } }, files: arquivo });
    await strapi.documents(MINISTRO).update({
      documentId: ministro.documentId,
      data: { foto: enviada.id } as any,
    });
    if (ministro.foto) await strapi.plugin('upload').service('upload').remove(ministro.foto);
    ctx.body = { ok: true };
  },

  async inscrever(ctx: any) {
    const ministro = await aprovado(ctx);
    const id = campo(ctx.request.body, 'evento', 40);
    const evento: any = await strapi.documents(EVENTO).findOne({ documentId: id, status: 'published' });
    if (!evento?.inscricaoMinistros || new Date(evento.dataInicio) < inicioDeHoje()) {
      throw new ValidationError('Inscrições encerradas para este evento');
    }

    const existente = await strapi.documents(INSCRICAO).findFirst({
      filters: { ministro: { documentId: ministro.documentId }, evento: { documentId: id } },
    });
    if (!existente) {
      await strapi.documents(INSCRICAO).create({
        data: { ministro: ministro.documentId, evento: id } as any,
      });
    }
    ctx.status = 201;
    ctx.body = { ok: true };
  },

  async cancelar(ctx: any) {
    const ministro = await aprovado(ctx);
    const inscricao = await strapi.documents(INSCRICAO).findFirst({
      filters: { documentId: ctx.params.id, ministro: { documentId: ministro.documentId } },
    });
    if (!inscricao) throw new NotFoundError();
    await strapi.documents(INSCRICAO).delete({ documentId: inscricao.documentId });
    ctx.body = { ok: true };
  },

  /** Consulta pública do QR code da credencial. */
  async verificar(ctx: any) {
    const codigo = String(ctx.params.codigo);
    if (!/^[a-f0-9]{32}$/.test(codigo)) throw new NotFoundError();
    const ministro: any = await strapi.documents(MINISTRO).findFirst({
      filters: { codigoVerificacao: codigo },
      populate: ['foto'],
    });
    if (!ministro) throw new NotFoundError();

    const vencida =
      !!ministro.validadeCredencial && ministro.validadeCredencial < new Date().toISOString().slice(0, 10);
    const valida = ministro.situacao === 'aprovado' && !vencida;
    ctx.body = {
      data: valida
        ? {
            valida,
            nomeCompleto: ministro.nomeCompleto,
            cargo: ministro.cargo,
            registro: ministro.registro,
            validadeCredencial: ministro.validadeCredencial,
            foto: ministro.foto?.url ?? null,
          }
        : { valida },
    };
  },
};
