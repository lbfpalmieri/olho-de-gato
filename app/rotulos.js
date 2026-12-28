// Olho de gato: desenha o preço ao lado de cada linha que o leitor de tela achou (lista da Expedição).
// Recebe [{ x, y, b, r, txt, unitTxt, qtd, melhor }] em pixels desta janela (que cobre só o pedaço da lista);
// o preço fica logo antes do texto "Nx Nome".
// Inventário: recebe "casas" [{ k, x, b, s, txt, melhor, duvida, cada, cc, nada, pendente, raridade, aj }] e "grade"
// (onde a grade está nesta janela): o preço vai no pé de cada casa. cc = veio do Ctrl+C (borda na cor da raridade).
// Sem piscar (21/12/2026): cada preço é um elemento que fica; a leitura seguida só troca o que mudou.
// aj = o item raro foi buscado no trade: o botãozinho ao lado do preço abre a caixinha da BUSCA DETALHADA (ligar e
// desligar mods, e uma barra com a % do valor de cada mod, ex.: 80% de 100 de vida = 80). O resto da janela deixa o
// mouse passar pro jogo; em cima do botão e da caixinha ela pega o clique (interativoInv).
'use strict';
const caixa = document.getElementById('rotulos');
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const perto = (e, sel) => (e.target && e.target.closest ? e.target.closest(sel) : null);
const num = (v, c = 2) => Number(v).toLocaleString(window.idioma.loc(), { maximumFractionDigits: c });
const ICONE = '<svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true"><path d="M2 4h7M12 4h2M2 8h2M7 8h7M2 12h8M13 12h1" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="10.5" cy="4" r="1.6" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="5.5" cy="8" r="1.6" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="11.5" cy="12" r="1.6" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';

// "165 ex" -> número em destaque e a moeda pequena (cabe na casa e lê mais fácil)
function valorCurto(t) {
  const m = /^([\d.,]+)\s*(ex|div)(\+?)$/i.exec(String(t == null ? '' : t));
  return m ? `<b class="v">${esc(m[1])}${m[3] ? '+' : ''}</b><small>${esc(m[2])}</small>` : esc(t);
}
let ultimo = '';
const vivos = new Map(); // k -> elemento do preço
let dados = new Map(); // k -> aj (os filtros da busca do item)
let grade = null;
let aberta = null; // a caixinha: { k, pct, ativos, buscando, esperaAte, fila, res, erro }

// ---------- os preços em cima das casas ----------
let modoLista = false; // a janela estava mostrando a lista da Expedição (outro jeito de desenhar)
function casas(lista) {
  if (modoLista) { caixa.innerHTML = ''; modoLista = false; ultimo = ''; }
  dados = new Map(lista.filter((x) => x.aj).map((x) => [x.k, x.aj]));
  if (aberta && !dados.has(aberta.k)) fecharCaixa(); // o preço saiu (item mudou de lugar, inventário fechou)
  const chave = 'c' + JSON.stringify(lista.map((x) => [x.k, x.x, x.b, x.txt, x.melhor, x.cc, x.pendente, x.nada, x.barato, x.cada, x.duvida, !!x.aj, aberta && aberta.k === x.k]));
  if (chave === ultimo) return;
  ultimo = chave;
  const ficam = new Set();
  for (const x of lista) {
    const k = x.k || `${Math.round(x.x)},${Math.round(x.b)}`;
    ficam.add(k);
    let el = vivos.get(k);
    if (!el) { el = document.createElement('div'); caixa.appendChild(el); vivos.set(k, el); } // só o novo entra com animação
    // plaquinha do tamanho da casa (nunca invade a do lado); menos de 1 ex fica apagadinha; "cada" (não leu o
    // número da pilha: o preço é de um) fica só mais clara, sem texto a mais; "?" = desenho igual ao de outro item
    // (ex.: Greater/Perfect). O preço do Ctrl+C pode ser mais largo (tem o botão da busca detalhada).
    const cls = ['casa', x.melhor ? 'melhor' : '', x.cc ? `cc ${x.raridade || ''}` : '', x.nada ? 'nada' : '', x.pendente ? 'pendente' : '', x.barato && !x.melhor ? 'barato' : '', x.cada ? 'incerto' : '', x.aj ? 'com-aj' : '', aberta && aberta.k === k ? 'editando' : ''].filter(Boolean).join(' ');
    const extra = x.duvida ? '<i>?</i>' : '';
    const botao = x.aj ? `<b class="aj-bt clic" data-abrir="${esc(k)}" title="busca detalhada">${ICONE}</b>` : '';
    const html = `<span>${valorCurto(x.txt)}${extra}</span>${botao}`;
    const st = `left:${Math.round(x.x)}px;top:${Math.round(x.b)}px;${x.cc ? '' : `width:${Math.round(x.s - 6)}px`}`;
    if (el.className !== cls) el.className = cls;
    if (el.dataset.h !== html) { el.innerHTML = html; el.dataset.h = html; }
    if (el.getAttribute('style') !== st) el.setAttribute('style', st);
    el.casa = x; caberNaCasa(el, x);
  }
  for (const [k, el] of vivos) if (!ficam.has(k)) { el.remove(); vivos.delete(k); }
}

// nada cortado: preço comprido encolhe até caber na casa; o do Ctrl+C, que é mais largo, não passa da beira da janela
function caberNaCasa(el, x) {
  const sp = el.firstElementChild;
  sp.style.zoom = '';
  if (!x.cc) {
    const cabe = el.clientWidth - 4, tem = sp.scrollWidth;
    if (tem > cabe && cabe > 0) sp.style.zoom = Math.max(0.6, Math.floor((cabe / tem) * 100) / 100);
    return;
  }
  const m = el.offsetWidth / 2 + 2, l = Math.round(Math.max(m, Math.min(window.innerWidth - m, x.x)));
  if (l !== Math.round(x.x)) el.style.left = `${l}px`;
}

// a letra é um arquivo que só carrega quando aparece: já vem carregada pro primeiro preço, e se chegar depois, mede de novo
for (const f of ['600 12px Manrope', '700 12px Manrope', '800 12px Manrope', '600 12px Sora', '700 12px Sora']) document.fonts.load(f).catch(() => {});
document.fonts.addEventListener('loadingdone', () => { for (const el of vivos.values()) if (el.casa) caberNaCasa(el, el.casa); if (aberta) posicionar(); });

// ---------- a caixinha da busca detalhada ----------
const caixinha = document.createElement('div');
caixinha.id = 'aj';
caixinha.className = 'clic';
caixinha.hidden = true;
document.body.appendChild(caixinha);

// o mínimo de cada mod: a % do valor do item (igual à busca automática: DPS/defesa inteiro; mod de 10 pra cima
// inteiro; abaixo de 10, duas casas)
function minDe(f, pct) {
  if (f.v == null) return null;
  if (f.tipo === 'ilvl') return f.v; // nível do item: não muda com a barra (ou liga, ou desliga)
  const x = (f.v * pct) / 100;
  if (f.tipo === 'eq') return Math.floor(x);
  return Math.abs(x) >= 10 ? Math.floor(x) : Math.floor(x * 100) / 100;
}
function abrirCaixa(k) {
  const aj = dados.get(k);
  if (!aj) return;
  // começa na % que a busca automática usou (90%, ou 80% se ela teve que afrouxar)
  const r = aj.filtros.filter((f) => f.ativo && f.tipo !== 'ilvl' && f.v > 0 && f.min != null).map((f) => f.min / f.v).sort((a, b) => a - b);
  const pct = r.length ? Math.max(50, Math.min(100, Math.round((r[Math.floor(r.length / 2)] * 100) / 5) * 5)) : 90;
  window.olho.caixaInv(true);
  aberta = { k, pct, kit: '', ativos: aj.filtros.map((f) => f.ativo !== false), buscando: false, esperaAte: 0, fila: 0, res: null, erro: null };
  ultimo = ''; // o preço da casa ganha o destaque "editando"
  desenharCaixa();
}
// tudo que o item tem, só o que costuma dar o preço, ou igualzinho a ele (100% de cada mod)
const KITS = [['bons', 'Que dão valor'], ['tudo', 'Todos'], ['exato', 'Exato']];
function porKit(kit) {
  const a = aberta, aj = a && dados.get(a.k);
  if (!aj || a.buscando) return;
  a.ativos = aj.filtros.map((f) => (f.tipo !== 'mod' ? f.ativo !== false : kit === 'bons' ? !!f.bom : !f.noTotal));
  if (kit === 'exato') a.pct = 100;
  a.kit = kit; a.res = null; a.erro = null;
  desenharCaixa();
}
function fecharCaixa() {
  aberta = null;
  window.olho.caixaInv(false);
  caixinha.hidden = true;
  caixinha.innerHTML = '';
  ultimo = '';
  for (const el of vivos.values()) el.classList.remove('editando');
}
function textoBotao(a) {
  if (!a.buscando) return 'Buscar';
  if (a.esperaAte > Date.now()) return `Esperando o trade: ${Math.max(1, Math.ceil((a.esperaAte - Date.now()) / 1000))} s`;
  if (a.fila) return `Na fila do trade (${a.fila} na frente)…`;
  return 'Buscando…';
}
function desenharCaixa() {
  const a = aberta;
  if (!a) return;
  const aj = dados.get(a.k);
  if (!aj) { fecharCaixa(); return; }
  const el = vivos.get(a.k);
  if (el) el.classList.add('editando');
  const nome = aj.nome || 'Item raro';
  const rar = !el ? 'raro' : ['unico', 'magico', 'normal'].find((c) => el.classList.contains(c)) || 'raro';
  let h = `<div class="aj-topo"><div class="aj-nome ${rar}">${esc(nome)}</div><span class="botao ico peq" data-fechar="1" title="Fechar"><svg class="i" viewBox="0 0 16 16"><path d="m4 4 8 8M12 4l-8 8"/></svg></span></div>`;
  if (aj.filtros.filter((f) => f.tipo === 'mod').length > 1) h += `<div class="seg">${KITS.map(([kit, n]) => `<span class="${a.kit === kit ? 'on' : ''}" data-kit="${kit}">${n}</span>`).join('')}</div>`;
  h += '<div class="aj-mods">';
  aj.filtros.forEach((f, i) => {
    const liga = a.ativos[i];
    const min = minDe(f, a.pct);
    const val = f.v == null ? `<em>${f.tipo !== 'base' ? 'tem o mod' : liga ? '' : 'qualquer uma'}</em>` : `<em>${num(f.v)} <u>›</u> <strong>${num(min)}</strong></em>`;
    h += `<div class="aj-mod${liga ? '' : ' off'}" data-mod="${i}"><span class="aj-caixa"><svg class="i" viewBox="0 0 16 16"><path d="m3.5 8.5 3 3 6-7"/></svg></span><span class="aj-txt">${f.tier ? `<span class="tier t${Math.min(f.tier, 9)}">T${f.tier}</span>` : ''}${esc(f.texto)}</span>${val}</div>`;
  });
  h += '</div>';
  const frac = (a.pct - 50) / 50;
  h += `<div class="aj-pct">Pelo menos <strong>${a.pct}%</strong> de cada</div>`;
  h += `<div class="aj-barra" data-barra="1"><div class="aj-trilho"><div class="aj-cheio" style="width:${(frac * 100).toFixed(1)}%"></div><div class="aj-pino" style="left:${(frac * 100).toFixed(1)}%"></div></div>`;
  h += '</div>';
  h += `<span class="botao aj-buscar ${a.buscando ? 'quieto' : 'forte'}" data-buscar="1">${esc(textoBotao(a))}</span>`;
  if (a.erro) h += `<div class="aj-erro">${esc(a.erro)}</div>`;
  else if (a.res) {
    h += a.res.total ? `<div class="aj-res">${/ a /.test(a.res.txt || '') ? '' : '≈ '}<strong>${esc(a.res.txt || '?')}</strong> · ${a.res.poucos && a.res.total < 5 ? 'só ' : ''}${a.res.total >= 100 ? '100+' : a.res.total} à venda${a.res.todos ? '<br>sem compra automática: conta quem vende pessoalmente' : ''}</div>`
      : '<div class="aj-res nada">Nenhum à venda. Abaixe a % ou desmarque um mod.</div>';
    if (a.res.id) h += `<div class="aj-trade"><span class="botao peq" data-lista="1">Ver a lista</span><span class="botao peq" data-trade="${esc(a.res.id)}">Abrir no trade</span></div>`;
  }
  caixinha.innerHTML = h;
  caixinha.hidden = false;
  posicionar();
}
// à esquerda da grade (fora da foto que o programa tira dela), na altura da casa do item; sem espaço ali, à direita.
// Item com muitos mods numa tela baixa: a caixinha encolhe inteira, nunca sai cortada
function posicionar() {
  if (!aberta || !grade) return;
  const el = vivos.get(aberta.k);
  window.idioma.ja();
  caixinha.style.zoom = '';
  let z = Math.max(0.5, Math.min(1, Math.floor(((window.innerHeight - 8) / caixinha.offsetHeight) * 100) / 100));
  // encolhida, uma linha pode quebrar diferente e a altura muda: confere de novo
  for (let i = 0; z < 1 && i < 4; i++) { caixinha.style.zoom = z; const sobra = caixinha.getBoundingClientRect().height - (window.innerHeight - 8); if (sobra <= 0) break; z = Math.max(0.5, z - 0.03); }
  const W = caixinha.offsetWidth * z, H = caixinha.offsetHeight * z, naDir = grade.x + grade.w + 14;
  const left = grade.x - 14 - W >= 4 || naDir + W > window.innerWidth - 4 ? Math.max(4, Math.round(Math.min(grade.x - 14, el ? el.getBoundingClientRect().left - 5 : Infinity) - W)) : Math.round(naDir); // nem em cima do preço do item da primeira coluna
  const alvo = el ? parseFloat(el.style.top) - grade.s / 2 : grade.y + grade.h / 2;
  const top = Math.max(4, Math.min(window.innerHeight - H - 4, Math.round(alvo - H / 2)));
  if (z < 1) caixinha.style.zoom = z;
  // com zoom, left e top também encolhem: desconta
  caixinha.style.left = `${Math.round(left / z)}px`;
  caixinha.style.top = `${Math.round(top / z)}px`;
}
async function buscar() {
  const a = aberta;
  const aj = a && dados.get(a.k);
  if (!a || !aj || a.buscando) return;
  if (!a.ativos.some(Boolean)) { a.erro = 'Marque pelo menos um mod.'; desenharCaixa(); return; }
  a.buscando = true; a.erro = null; a.esperaAte = 0; a.fila = 0;
  desenharCaixa();
  let r = null;
  try { r = await window.olho.rebuscarCasa(a.k, aj.filtros.map((f, i) => ({ ativo: a.ativos[i], min: minDe(f, a.pct) }))); } catch (e) { r = { erro: e.message }; }
  if (aberta !== a) return;
  a.buscando = false;
  if (!r || r.erro) a.erro = (r && r.erro) || 'não deu pra buscar agora';
  else a.res = r;
  desenharCaixa();
}
// esperando a vez na fila do trade ou o cooldown: o botão mostra quanto falta
window.olho.aoRebuscarEspera((d) => {
  if (!aberta || !aberta.buscando || !d) return;
  aberta.esperaAte = d.esperaAte || 0; aberta.fila = d.fila || 0;
  desenharCaixa();
});
setInterval(() => { if (aberta && aberta.buscando && aberta.esperaAte > Date.now()) { const b = caixinha.querySelector('.aj-buscar'); if (b) b.textContent = textoBotao(aberta); } }, 1000);

// a barra: clicar ou arrastar escolhe a % (de 50% a 100%, de 5 em 5)
let arrastando = false;
function pctDoMouse(e) {
  const t = caixinha.querySelector('.aj-trilho');
  if (!t || !aberta) return;
  const r = t.getBoundingClientRect();
  const f = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
  const pct = 50 + Math.round(f * 10) * 5;
  if (pct !== aberta.pct) { aberta.pct = pct; aberta.kit = ''; aberta.res = null; desenharCaixa(); }
}

// ---------- mouse: só o botão e a caixinha pegam o clique ----------
let sobre = false;
const setSobre = (v) => { if (v !== sobre) { sobre = v; window.olho.interativoInv(v); } };
document.addEventListener('mousemove', (e) => {
  if (arrastando) { if (e.buttons & 1) pctDoMouse(e); else arrastando = false; return; }
  setSobre(!!perto(e, '.clic'));
});
document.addEventListener('mouseleave', () => { arrastando = false; setSobre(false); });
document.addEventListener('mousedown', (e) => {
  if (e.button !== 0) return;
  e.preventDefault();
  if (perto(e, '[data-barra]')) { arrastando = true; pctDoMouse(e); }
});
document.addEventListener('mouseup', (e) => {
  if (e.button !== 0) return;
  if (arrastando) { arrastando = false; return; }
  const ab = perto(e, '[data-abrir]');
  if (ab) { if (aberta && aberta.k === ab.dataset.abrir) fecharCaixa(); else abrirCaixa(ab.dataset.abrir); return; }
  if (!aberta) return;
  if (perto(e, '[data-fechar]')) { fecharCaixa(); setSobre(false); return; }
  if (perto(e, '[data-buscar]')) { buscar(); return; }
  if (perto(e, '[data-lista]')) { fecharCaixa(); window.olho.botao('aba:precos'); return; } // o painel do Olho, com os mods e os anúncios
  const tr = perto(e, '[data-trade]');
  if (tr) { window.olho.botao(`trade:${tr.dataset.trade}`); return; }
  const kt = perto(e, '[data-kit]');
  if (kt) { porKit(kt.dataset.kit); return; }
  const md = perto(e, '[data-mod]');
  if (md && !aberta.buscando) { const i = +md.dataset.mod; aberta.ativos[i] = !aberta.ativos[i]; aberta.kit = ''; aberta.res = null; aberta.erro = null; desenharCaixa(); }
});

window.olho.aoRotulos((d) => {
  const lista = (d && d.lista) || [];
  if (d && d.fundo) { document.body.classList.add('print'); document.body.style.backgroundImage = `url("${d.fundo}")`; }
  if (d && d.casas) {
    if (d.grade) grade = d.grade;
    casas(d.casas);
    if (!d.casas.length && aberta) fecharCaixa();
    if (d.abrir && !aberta) abrirCaixa(d.abrir); // teste em print: a caixinha aberta
    return;
  }
  if (aberta) fecharCaixa();
  for (const el of vivos.values()) el.remove();
  vivos.clear();
  modoLista = true;
  const chave = JSON.stringify(lista.map((x) => [x.x, x.y, x.txt, x.melhor]));
  if (chave === ultimo) return; // a mesma lista de novo (leitura seguida): não pisca
  ultimo = chave;
  caixa.innerHTML = lista.map((x) => {
    const meio = Math.round((x.y + x.b) / 2);
    // sem espaço à esquerda do texto (lista colada na borda da tela): vai pra direita da linha
    const direita = x.x < 140;
    const left = direita ? x.r + 8 : x.x - 8;
    // pilha: mostra também o de um; quantidade que o leitor não pegou: "cada" (o preço é de um só)
    const un = x.qtd > 1 && x.unitTxt ? `<span class="un">${esc(x.unitTxt)} cada</span>` : x.cada ? '<span class="un">cada</span>' : '';
    return `<div class="rot${x.melhor ? ' melhor' : ''}${direita ? ' direita' : ''}" data-r="${x.r + 8}" style="left:${left}px;top:${meio}px">${esc(x.txt)}${un}</div>`;
  }).join('');
  // etiqueta comprida que passaria da beira: vai pro outro lado da linha; se nem ali couber, encosta na beira
  window.idioma.ja();
  for (const el of caixa.querySelectorAll('.rot')) {
    const w = el.offsetWidth, L = document.documentElement.clientWidth;
    if (!el.classList.contains('direita') && parseFloat(el.style.left) - w < 2) { el.classList.add('direita'); el.style.left = `${el.dataset.r}px`; }
    if (el.classList.contains('direita') && parseFloat(el.style.left) + w > L - 2) el.style.left = `${Math.max(2, L - 2 - w)}px`;
  }
});
