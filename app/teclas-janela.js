// A janela "Teclas de atalho": clica na tecla, aperta a nova, pronto (grava na hora). Esc desiste da troca.
const $ = (id) => document.getElementById(id);
const DICA = 'O Ctrl+C do preço é do próprio jogo, por isso não muda.';
let acoes = [], ouvindo = null;
const NOMES = { ArrowLeft: 'Left', ArrowRight: 'Right', ArrowUp: 'Up', ArrowDown: 'Down', Insert: 'Insert', Home: 'Home', End: 'End', PageUp: 'PageUp', PageDown: 'PageDown' };

function recado(t, cor = '') { $('recado').textContent = t || DICA; $('recado').className = cor; }
function desenhar() {
  const ul = $('lista'); ul.textContent = '';
  const linha = (nome, sobre, bt) => {
    const li = document.createElement('li'), d = document.createElement('div'), s = document.createElement('small');
    li.className = 'linha'; d.textContent = nome; s.textContent = sobre; d.append(s); li.append(d, bt); ul.append(li);
  };
  const fixa = document.createElement('span'); fixa.className = 'botao tecla fixa'; fixa.textContent = 'Ctrl+C';
  linha('Preço do item', 'Do item embaixo do mouse.', fixa);
  for (const a of acoes) {
    const b = document.createElement('button');
    b.className = `botao tecla${ouvindo === a.id ? ' forte' : ''}`; b.dataset.id = a.id;
    b.textContent = ouvindo === a.id ? 'Aperte a nova…' : a.cara || 'Escolher';
    linha(a.nome, a.sobre, b);
    // combinação comprida (Ctrl+Alt+Shift+PageDown): a letra diminui até caber no botão
    window.idioma.ja();
    for (let f = 16; f >= 10 && b.scrollWidth > b.clientWidth; f--) b.style.fontSize = `${f - 1.5}px`;
  }
}
function ouvir(id) { ouvindo = id; recado(id ? 'Aperte a combinação nova. Esc desiste.' : ''); desenhar(); }

// a tecla apertada, no formato do Electron; '' enquanto só tem Ctrl, Alt ou Shift
function lida(e) {
  if (['Control', 'Shift', 'Alt', 'AltGraph', 'Meta', 'CapsLock', 'NumLock'].includes(e.key)) return '';
  let t = null;
  if (/^F\d{1,2}$/.test(e.code)) t = e.code;
  else if (/^Numpad\d$/.test(e.code)) t = `num${e.code.slice(6)}`;
  else if (NOMES[e.code]) t = NOMES[e.code];
  else if ((e.keyCode >= 65 && e.keyCode <= 90) || (e.keyCode >= 48 && e.keyCode <= 57)) t = String.fromCharCode(e.keyCode);
  return [e.ctrlKey && 'Control', e.altKey && 'Alt', e.shiftKey && 'Shift', t || 'outra'].filter(Boolean).join('+');
}
document.addEventListener('keydown', async (e) => {
  if (!ouvindo) { if (e.key === 'Escape') window.olho.fecharTeclas(); return; }
  e.preventDefault();
  if (e.repeat) return;
  if (e.key === 'Escape') { ouvir(null); return; }
  const t = lida(e);
  if (!t) return;
  const id = ouvindo, r = await window.olho.trocarTecla(id, t);
  if (r.erro) { recado(`${r.erro}.`, 'ruim'); return; } // continua ouvindo: é só apertar outra
  acoes = r.acoes; ouvindo = null; desenhar();
  const a = acoes.find((x) => x.id === id);
  recado(`${a.nome}: agora é ${a.cara}.`, 'bom');
});
$('lista').addEventListener('click', (e) => { const b = e.target.closest('button[data-id]'); if (b) { b.blur(); ouvir(ouvindo === b.dataset.id ? null : b.dataset.id); } });
$('padrao').addEventListener('click', async () => { const r = await window.olho.trocarTecla('*', ''); acoes = r.acoes; ouvindo = null; desenhar(); recado('Todas voltaram ao padrão.', 'bom'); });
$('pronto').addEventListener('click', () => window.olho.fecharTeclas());
$('fechar').addEventListener('click', () => window.olho.fecharTeclas());
window.olho.teclas().then((r) => { acoes = r.acoes; desenhar(); recado(''); });
