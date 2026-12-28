const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('olho', {
  inicio: () => ipcRenderer.invoke('inicio'),
  aoEstado: (f) => ipcRenderer.on('estado', (_e, d) => f(d)),
  aoModo: (f) => ipcRenderer.on('modo', (_e, d) => f(d)),
  aoNavegar: (f) => ipcRenderer.on('navegar', (_e, d) => f(d)),
  aoOcr: (f) => ipcRenderer.on('ocr', (_e, d) => f(d)),
  aoPreco: (f) => ipcRenderer.on('preco', (_e, d) => f(d)),
  aoTela: (f) => ipcRenderer.on('tela', (_e, d) => f(d)),
  tabela: (cat) => ipcRenderer.invoke('tabela', cat),
  rebuscar: (ref, ajustes) => ipcRenderer.invoke('rebuscar', ref, ajustes),
  maisAnuncios: (ref) => ipcRenderer.invoke('mais-anuncios', ref),
  aoRotulos: (f) => ipcRenderer.on('rotulos', (_e, d) => f(d)),
  // o idioma: 'misto', 'pt' ou 'en'. O sendSync é de propósito: a página já abre no idioma certo, sem piscar
  idioma: () => ipcRenderer.sendSync('idioma'),
  nomesPt: () => ipcRenderer.invoke('nomes-pt'),
  aoIdioma: (f) => ipcRenderer.on('idioma', (_e, d) => f(d)),
  aoAviso: (f) => ipcRenderer.on('aviso', (_e, d, ms) => f(d, ms)),
  // janela "Teclas de atalho"
  teclas: () => ipcRenderer.invoke('teclas'),
  trocarTecla: (id, tecla) => ipcRenderer.invoke('trocar-tecla', id, tecla),
  fecharTeclas: () => ipcRenderer.send('fechar-teclas'),
  aoTeclas: (f) => ipcRenderer.on('teclas', (_e, d) => f(d)),
  // buscas salvas (regex da caixa de procurar do jogo) e a janela delas
  buscas: () => ipcRenderer.invoke('buscas'),
  salvarBuscas: (l) => ipcRenderer.invoke('salvar-buscas', l),
  fecharBuscas: () => ipcRenderer.send('fechar-buscas'),
  copiarBuscas: () => ipcRenderer.invoke('buscas-copiar'),
  colarBuscas: (t) => ipcRenderer.invoke('buscas-colar', t),
  // janela "Ajustes"
  ajustes: () => ipcRenderer.invoke('ajustes'),
  ajustar: (campo, v) => ipcRenderer.invoke('ajustar', campo, v),
  fecharAjustes: () => ipcRenderer.send('fechar-ajustes'),
  aoPrecosLigado: (f) => ipcRenderer.on('precos-ligado', (_e, v) => f(!!v)),
  // diário de mapas, e os mods de mapa que você marca como perigosos
  aoDiario: (f) => ipcRenderer.on('diario', (_e, d) => f(d)),
  aoPerigos: (f) => ipcRenderer.on('perigos', (_e, l) => f(l)),
  marcarPerigo: (k, sim) => ipcRenderer.send('perigo', k, !!sim),
  abrirGerador: () => ipcRenderer.send('abrir-gerador'),
  aoBuscas: (f) => ipcRenderer.on('buscas', (_e, d) => f(d)),
  aoBuscaFeita: (f) => ipcRenderer.on('busca-feita', (_e, d) => f(d)),
  // "é o que eu uso": guarda os números do item pra comparar com os próximos (null = esquecer o dessa classe)
  equipar: (classe, ficha) => ipcRenderer.invoke('equipar', classe, ficha),
  // as melhorias da versão nova, um passo por vez
  novidadeLida: () => ipcRenderer.send('novidade-lida'),
  verNovidades: () => ipcRenderer.send('ver-novidades'),
  // cartão "saiu versão nova"
  atualizarInfo: () => ipcRenderer.invoke('atualizar-info'),
  atualizarAgora: () => ipcRenderer.send('atualizar-agora'),
  atualizarPagina: () => ipcRenderer.send('atualizar-pagina'),
  fecharPrograma: () => ipcRenderer.send('fechar-programa'),
  // cartão dos termos de uso
  aceitarTermos: () => ipcRenderer.send('aceitar-termos'),
  lerTermos: () => ipcRenderer.send('ler-termos'),
  verRegra: (qual) => ipcRenderer.send('ver-regra', qual), // a página oficial da GGG, no trecho da regra
  aoAtualizar: (f) => ipcRenderer.on('atualizar', (_e, d) => f(d)),
  aoFoto: (f) => ipcRenderer.on('foto', (_e, sim) => f(sim)),
  aoTelaAviso: (f) => ipcRenderer.on('tela-aviso', (_e, d) => f(d)),
  aoInventario: (f) => ipcRenderer.on('inventario', (_e, d) => f(d)),
  aoRebuscarEspera: (f) => ipcRenderer.on('rebuscar-espera', (_e, d) => f(d)),
  altura: (h, pos) => ipcRenderer.send('altura', h, pos),
  caixa: (w, h, x, y) => ipcRenderer.send('caixa', { w, h, x: x || 0, y: y || 0 }),
  interativo: (v) => ipcRenderer.send('interativo', !!v),
  // janela dos preços do inventário: mouse em cima do botão/caixinha da busca detalhada, e o Buscar dela
  interativoInv: (v) => ipcRenderer.send('inv-interativo', !!v),
  caixaInv: (v) => ipcRenderer.send('inv-caixa', !!v), // caixinha aberta: os preços não somem enquanto isso
  rebuscarCasa: (k, ajustes) => ipcRenderer.invoke('rebuscar-casa', k, ajustes),
  arrastar: (v) => ipcRenderer.send('arrastar', !!v),
  botao: (b) => ipcRenderer.send('botao', b),
  progresso: (perso) => ipcRenderer.invoke('progresso', perso),
  salvarProgresso: (perso, dados) => ipcRenderer.send('salvar-progresso', perso, dados),
});
