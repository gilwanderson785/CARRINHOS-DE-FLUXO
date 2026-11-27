/* ==========================================================================
   Configuração de Sincronização em Nuvem — Painel de Aditivos SESA/CE
   ========================================================================== */

window.PAINEL_CONFIG = {
  // Cole aqui a URL do seu Firebase Realtime Database para sincronizar os carrinhos
  // entre todos os usuários automaticamente (ex: "https://seu-projeto-default-rtdb.firebaseio.com").
  // Deixe vazio ("") para usar apenas o servidor Python local ou modo local do navegador.
  firebaseDbUrl: "https://gen-lang-client-0013358261-default-rtdb.firebaseio.com",

  // Intervalo (em segundos) para buscar atualizações feitas por outras pessoas
  autoRefreshSegundos: 10,
};
