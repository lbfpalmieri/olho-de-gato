// A janela "Ajustes": cada escolha vale e grava na hora. Quem manda é o main.js (meusAjustes / ajustar); aqui só desenha.
const $ = (id) => document.getElementById(id);
const LADOS = [['esq', 'Esquerda'], ['centro', 'Centro'], ['dir', 'Direita']];
const TAMANHOS = [[0.85, '85%'], [1, '100%'], [1.25, '125%'], [1.5, '150%']];
const MOEDAS = [['', 'Automática'], ['divine', 'Divine'], ['exalted', 'Exalted'], ['chaos', 'Chaos']];
const IDIOMAS = [['misto', 'Híbrido'], ['pt', 'Português'], ['en', 'English']];
const SOBRE_IDIOMA = { misto: 'Explicações em português, coisas do jogo em inglês.', pt: 'Tudo em português, com os nomes do jogo em português.', en: 'Tudo em inglês, menos o guia dos Atos.' };
const LIGAS = ['calmo', 'precos', 'lerLog'];
let limparTimer = null;

function grupo(id, opcoes, agora, escolher) {
  const g = $(id);
  if (!g.children.length) for (const [v, nome] of opcoes) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = nome; b.dataset.v = v; b.addEventListener('click', () => escolher(v)); g.append(b);
  }
  for (const b of g.children) b.setAttribute('aria-pressed', String(b.dataset.v === String(agora)));
}
const liga = (id, sim) => $(id).setAttribute('aria-checked', String(!!sim));
const muda = async (campo, v) => desenhar(await window.olho.ajustar(campo, v));
const encher = () => $('fundo').style.setProperty('--cheio', `${((+$('fundo').value - 60) / 40) * 100}%`);

function desenhar(a) {
  if (!a) return;
  grupo('lado', LADOS, a.solto ? '' : a.lado, (v) => muda('lado', v)); // arrastou o painel: nenhum dos três está valendo
  grupo('idioma', IDIOMAS, a.idioma, (v) => muda('idioma', v)); $('sobre-idioma').textContent = SOBRE_IDIOMA[a.idioma] || '';
  grupo('tamanho', TAMANHOS, a.tamanho, (v) => muda('tamanho', v));
  grupo('moeda', MOEDAS, a.moeda || '', (v) => muda('moeda', v || null));
  if (document.activeElement !== $('fundo')) $('fundo').value = Math.round(a.fundo * 100);
  encher();
  for (const id of LIGAS) liga(id, a[id]);
  const l = $('liga'); l.textContent = '';
  l.append(new Option(a.ligaAuto ? `Automática (${a.ligaAuto})` : 'Automática', ''));
  for (const n of [...new Set([...(a.liga ? [a.liga] : []), ...(a.ligas || [])])]) l.append(new Option(n, n));
  l.value = a.liga || '';
  $('onde').textContent = a.foraDoCanto ? 'Você arrastou ele pra outro lugar.' : 'No canto dele.';
  $('canto').disabled = !a.foraDoCanto;
  $('perigosos').textContent = a.perigos ? `${a.perigos} ${a.perigos === 1 ? 'marcado' : 'marcados'} por você.` : 'Nenhum ainda. Marque no preço da waystone (Ctrl+C nela).';
  $('perigos').disabled = !a.perigos; $('perigos').textContent = 'Limpar';
  $('pasta').textContent = a.log || 'Não achei. Aponte o Client.txt, na pasta logs do jogo.'; $('pasta').title = a.log || '';
  $('log').disabled = !a.lerLog;
  const t = a.teclas || {}, at = $('atalhos'); at.textContent = '';
  for (const [nome, tecla] of [['Preços na tela', t.precos], ['Esconder', t.mostrar]]) {
    if (!tecla) continue;
    const s = document.createElement('span'), k = document.createElement('kbd'); k.textContent = tecla; s.className = 'par'; s.append(nome, k); at.append(s);
  }
}
for (const b of $('abas').children) b.addEventListener('click', () => {
  for (const x of $('abas').children) { const sim = x === b; x.setAttribute('aria-pressed', String(sim)); $(`p-${x.dataset.p}`).hidden = !sim; }
});
const carregar = () => window.olho.ajustes().then(desenhar);

for (const id of LIGAS) $(id).addEventListener('click', () => muda(id, $(id).getAttribute('aria-checked') !== 'true'));
$('fundo').addEventListener('input', () => { encher(); window.olho.ajustar('fundo', +$('fundo').value / 100); });
$('liga').addEventListener('change', () => muda('liga', $('liga').value || null));
$('canto').addEventListener('click', () => muda('canto'));
$('log').addEventListener('click', () => muda('log'));
// limpar pede um segundo clique: as marcas são da pessoa e não voltam
$('perigos').addEventListener('click', () => {
  const b = $('perigos'); clearTimeout(limparTimer);
  if (b.dataset.certeza) { delete b.dataset.certeza; muda('perigos'); return; }
  b.dataset.certeza = '1'; b.textContent = 'Limpar mesmo?';
  limparTimer = setTimeout(() => { delete b.dataset.certeza; b.textContent = 'Limpar'; }, 3000);
});
$('teclas').addEventListener('click', () => window.olho.botao('teclas'));
$('buscas').addEventListener('click', () => window.olho.botao('buscas'));
$('regra').addEventListener('click', () => window.olho.verRegra('leitura'));
$('novidades').addEventListener('click', () => window.olho.verNovidades());
for (const id of ['pronto', 'fechar']) $(id).addEventListener('click', () => window.olho.fecharAjustes());
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') window.olho.fecharAjustes(); });
window.addEventListener('focus', carregar); // voltou da janela das teclas ou da pasta do jogo
carregar();
