// As teclas de atalho: quais existem, o padrão de cada uma e o que pode ser escolhido na janela "Teclas de atalho".
// O formato é o do Electron ("Control+Shift+E"). Teste: node teste\teclas-teste.js
// O Ctrl+C do preço não entra aqui: ele é do próprio jogo (é o jogo que copia o item).
const ACOES = [
  { id: 'precos', nome: 'Preços na tela', sobre: 'Inventário, Expedição e Ritual.', padrao: 'Control+Shift+E' },
  { id: 'missoes', nome: 'Ler as missões', sobre: 'Marca o guia pela tela de missões.', padrao: 'Control+Shift+Q' },
  { id: 'mostrar', nome: 'Esconder ou mostrar', sobre: 'O Olho de Gato inteiro.', padrao: 'Control+Shift+O' },
  { id: 'mover', nome: 'Mover a janela', sobre: 'Solta e trava de novo.', padrao: 'Control+Shift+M' },
  { id: 'painel', nome: 'Abrir e recolher', sobre: 'O painel do Olho.', padrao: 'Control+Shift+C' },
  { id: 'anterior', nome: 'Área anterior', sobre: 'Volta uma área no guia.', padrao: 'Control+Shift+Left' },
  { id: 'proxima', nome: 'Próxima área', sobre: 'Cheguei na próxima do guia.', padrao: 'Control+Shift+Right' },
];
const MODS = ['Control', 'Alt', 'Shift'];
const SOZINHA = /^(F([1-9]|1\d|2[0-4])|Insert|Home|End|PageUp|PageDown)$/; // pode sem Ctrl nem Alt: não escreve nada no chat
const COM_MOD = /^([A-Z0-9]|Left|Right|Up|Down|num[0-9])$/;
// do jogo (copiar o item) e do Windows: tomar uma dessas quebraria outra coisa
const PRESAS = {
  'Control+C': 'é a tecla do jogo que copia o item (é ela que mostra o preço)',
  'Control+Alt+C': 'é a tecla do jogo que copia o item com os detalhes',
  'Control+V': 'é o colar do Windows', 'Control+X': 'é o recortar do Windows', 'Control+A': 'é o selecionar tudo do Windows',
  'Control+Z': 'é o desfazer do Windows', 'Alt+F4': 'fecha o jogo',
};
const CARA = { Control: 'Ctrl', Left: '←', Right: '→', Up: '↑', Down: '↓', PageUp: 'Page Up', PageDown: 'Page Down' };

// "Shift+Control+E" → "Control+Shift+E"; null se não for uma tecla que dá pra usar
function arruma(t) {
  const p = String(t || '').split('+');
  const tecla = p.pop();
  if (p.some((m) => !MODS.includes(m)) || new Set(p).size !== p.length) return null;
  if (!SOZINHA.test(tecla) && !COM_MOD.test(tecla)) return null;
  if (!SOZINHA.test(tecla) && !p.includes('Control') && !p.includes('Alt')) return null;
  return [...MODS.filter((m) => p.includes(m)), tecla].join('+');
}
const cara = (t) => String(t).split('+').map((x) => CARA[x] || x.replace(/^num(\d)$/, 'Num $1')).join('+');

// as teclas em uso: a escolhida, ou a padrão quando não há escolha (ou quando a escolha gravada não serve)
function emUso(escolhas) {
  const r = {}, usadas = new Set(), e = escolhas && typeof escolhas === 'object' ? escolhas : {};
  for (const a of ACOES) { const t = arruma(e[a.id]); if (t && !PRESAS[t] && !usadas.has(t)) { r[a.id] = t; usadas.add(t); } }
  for (const a of ACOES) if (!r[a.id]) { r[a.id] = usadas.has(a.padrao) ? null : a.padrao; usadas.add(a.padrao); }
  return r;
}
// pode trocar? devolve { tecla } ou { erro }
function podeTrocar(escolhas, id, nova) {
  const a = ACOES.find((x) => x.id === id);
  if (!a) return { erro: 'atalho desconhecido' };
  const t = arruma(nova);
  if (!t) return { erro: 'use Ctrl ou Alt junto com uma letra, número ou seta, ou então uma tecla de F1 a F12' };
  if (PRESAS[t]) return { erro: `${cara(t)} não dá: ${PRESAS[t]}` };
  const uso = emUso(escolhas), dono = ACOES.find((x) => x.id !== id && uso[x.id] === t);
  if (dono) return { erro: `${cara(t)} já é a tecla de "${dono.nome}"` };
  return { tecla: t };
}
module.exports = { ACOES, arruma, cara, emUso, podeTrocar };
