// A janela "Buscas salvas": nome e texto de cada busca. Grava sozinho enquanto você digita.
const $ = (id) => document.getElementById(id);
const DICA = 'Grava sozinho. Várias condições: cada uma entre aspas, separadas por espaço.';
let lista = [], limite = 250, maximo = 30, gravarTimer = null, recadoTimer = null, apagada = null;

function recado(t, cor = '') {
  clearTimeout(recadoTimer);
  $('recado').textContent = t || DICA; $('recado').className = cor;
  if (t) recadoTimer = setTimeout(() => { apagada = null; recado(''); }, 9000);
}
async function gravar() {
  clearTimeout(gravarTimer); gravarTimer = null;
  await window.olho.salvarBuscas(lista);
}
function gravarJa() { clearTimeout(gravarTimer); gravarTimer = setTimeout(gravar, 350); }
function idNovo() { let i = 1; while (lista.some((b) => b.id === `b${i}`)) i++; return `b${i}`; }

const desenho = (d) => `<svg class="i" viewBox="0 0 16 16"><path d="${d}"/></svg>`; // os mesmos ícones do painel
function linha(b, i) {
  const li = document.createElement('li');
  const nome = document.createElement('input'), sobe = document.createElement('button'), tira = document.createElement('button');
  nome.value = b.nome; nome.maxLength = 40; nome.placeholder = 'Nome (ex.: Anel com vida)'; nome.spellcheck = false;
  nome.addEventListener('input', () => { b.nome = nome.value; gravarJa(); });
  nome.className = 'campo'; sobe.className = tira.className = 'botao ico'; sobe.innerHTML = desenho('m4 10 4-4 4 4'); sobe.title = 'Subir na lista'; sobe.disabled = !i;
  sobe.addEventListener('click', () => { lista.splice(i - 1, 0, lista.splice(i, 1)[0]); desenhar(); gravarJa(); });
  tira.innerHTML = desenho('m4 4 8 8M12 4l-8 8'); tira.title = 'Apagar';
  tira.addEventListener('click', () => {
    lista.splice(i, 1); desenhar(); gravarJa();
    recado(`Apagada: ${b.nome || 'sem nome'}. `); apagada = { b, i };
    const d = document.createElement('button'); d.type = 'button'; d.className = 'botao peq'; d.textContent = 'Desfazer'; d.id = 'desfazer'; $('recado').append(d);
  });
  const caixa = document.createElement('div'), texto = document.createElement('textarea'), conta = document.createElement('div');
  caixa.className = 'texto'; texto.className = 'campo'; texto.value = b.texto; texto.placeholder = '"maximum life" "resistance"'; texto.spellcheck = false;
  const contar = () => { conta.textContent = `${texto.value.length}/${limite}`; conta.className = `conta${texto.value.length >= limite ? ' cheia' : ''}`; };
  texto.addEventListener('input', () => {
    const limpo = texto.value.replace(/[\r\n]+/g, ' ');
    if (limpo !== texto.value || limpo.length > limite) texto.value = limpo.slice(0, limite);
    if (limpo.length > limite) recado(`O jogo aceita até ${limite} letras: o resto ficou de fora.`, 'ruim');
    b.texto = texto.value; contar(); gravarJa();
  });
  contar(); caixa.append(texto, conta);
  li.append(nome, sobe, tira, caixa);
  return li;
}
function desenhar() {
  const ul = $('lista'); ul.textContent = '';
  if (!lista.length) {
    const v = document.createElement('div'), t = document.createElement('b');
    v.className = 'vazia'; t.textContent = 'Nenhuma busca ainda';
    v.append(t, 'Clique em Nova busca e cole o texto, ou monte um no poe2.re.'); ul.append(v);
  }
  lista.forEach((b, i) => ul.append(linha(b, i)));
  $('nova').disabled = lista.length >= maximo;
  $('copiar').disabled = !lista.some((b) => b.texto);
}
async function fechar() { if (gravarTimer) await gravar(); window.olho.fecharBuscas(); }

$('recado').addEventListener('click', (e) => {
  if (e.target.id !== 'desfazer' || !apagada) return;
  lista.splice(apagada.i, 0, apagada.b); apagada = null; desenhar(); gravarJa(); recado('Voltou.', 'bom');
});
$('nova').addEventListener('click', () => {
  lista.push({ id: idNovo(), nome: '', texto: '' }); desenhar();
  const ul = $('lista'); ul.scrollTop = ul.scrollHeight; ul.lastElementChild.querySelector('input').focus();
});
// guardar ou mandar a lista pra alguém, e juntar a que alguém mandou (o texto repetido não entra de novo)
$('copiar').addEventListener('click', async () => {
  if (gravarTimer) await gravar();
  const n = await window.olho.copiarBuscas();
  recado(n ? `${n === 1 ? '1 busca copiada' : `${n} buscas copiadas`}. Agora é só colar onde quiser.` : 'Nenhuma busca com texto pra copiar.', n ? 'bom' : 'ruim');
});
const abrirColar = (sim) => { $('colar').hidden = !sim; $('cola').value = ''; if (sim) $('cola').focus(); };
$('abrir-colar').addEventListener('click', () => abrirColar($('colar').hidden));
$('desistir').addEventListener('click', () => abrirColar(false));
$('juntar').addEventListener('click', async () => {
  if (gravarTimer) await gravar();
  const r = await window.olho.colarBuscas($('cola').value);
  if (!r.entraram) { recado('Nada novo aí: ou a lista está vazia, ou você já tem essas.', 'ruim'); return; }
  lista = r.lista; abrirColar(false); desenhar(); $('lista').scrollTop = $('lista').scrollHeight;
  recado(r.entraram === 1 ? 'Entrou 1 busca.' : `Entraram ${r.entraram} buscas.`, 'bom');
});
$('gerador').addEventListener('click', () => window.olho.abrirGerador());
$('pronto').addEventListener('click', fechar);
$('fechar').addEventListener('click', fechar);
document.addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if ($('colar').hidden) fechar(); else abrirColar(false); });
window.addEventListener('beforeunload', () => { if (gravarTimer) gravar(); });
window.olho.buscas().then((r) => { lista = r.lista; limite = r.limite; maximo = r.maximo; desenhar(); recado(''); });
