// Rotas próprias da Área do Ministro. Os tipos ministro, inscrição e contribuição não têm
// rotas REST genéricas: só é possível acessá-los por aqui (ou pelo painel).
const rota = (method: string, path: string, action: string) => ({
  method,
  path: `/area-ministro${path}`,
  handler: `area-ministro.${action}`,
});

export default {
  routes: [
    rota('POST', '/cadastro', 'cadastro'),
    rota('GET', '/verificar/:codigo', 'verificar'),
    rota('GET', '/me', 'me'),
    rota('PUT', '/me', 'atualizar'),
    rota('POST', '/foto', 'foto'),
    rota('POST', '/inscricoes', 'inscrever'),
    rota('DELETE', '/inscricoes/:id', 'cancelar'),
  ],
};
