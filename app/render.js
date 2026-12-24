/* Olho de gato: tela do overlay. Os dados de cada área ficam em dados/ato1.js a ato6.js */
const G = window.GUIA || { atos: {}, nomes: {}, arvore: [] };
const $ = (id) => document.getElementById(id);

let est = { vistas: [], conquistas: [] };
let modo = { mover: false, compacto: false, recolhido: false };
let previa = null;
let previaTimer = null;
let ultimaChave = '';
let ehPrint = false;
// progresso do personagem: feitos[id] = 'm' (você marcou), 'o' (o jogo mostrou), 0 (você desmarcou)
let prog = { feitos: {}, atual: {} };
let persoCarregado = undefined;
let faltou = null;      // ato aberto na lista "o que falta" (null = fechada)
let faltouIds = null;   // tarefas que faltavam quando a lista abriu (o que você marcar fica riscado, pra poder desfazer)
const avisados = new Set(); // atos anteriores que já ganharam o aviso "ficou faltando" nesta sessão
// aba "Preços" (price check)
let aba = 'atos';
let precoAtual = null;     // o último item copiado (Ctrl+C no jogo)
let historico = [];        // os últimos itens (o 1º é o atual)
let categorias = [];       // tipos da tabela de preços (poe.ninja)
let catAtual = 'Runes';
let tabelaAtual = null;
let telaAtual = null;      // resultado do botão "Ler os preços da tela"
let invAtual = null;       // preços no inventário (pelo desenho de cada casa), enquanto ele está aberto
let precosLigado = true;
// ajuste do filtro da busca no trade: { ref, origem, aberto, linhas: [{ ativo, min }], buscando, erro }
let ajuste = null;

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '<span class="k">$1</span>');
const numAto = (id) => { const m = /^G(\d+)/.exec(id || ''); return m ? +m[1] : null; };
const semSufixo = (id) => (id || '').replace(/(\d)[a-z]$/, '$1');

// ---------- prepara os dados: cada item de "fazer" vira tarefa (com id) ou nota ----------
(function preparar() {
  for (const ato of Object.values(G.atos)) {
    for (const [k, a] of Object.entries(ato.areas)) {
      const conv = (lst, pre) => (lst || []).map((x, i) => (typeof x === 'string'
        ? { nota: true, t: x }
        : { ...x, id: x.id || `${k}:${pre}${i}`, area: k }));
      a.fazer = conv(a.fazer, '');
      if (a.variante && a.variante.fazer) a.variante.fazer = conv(a.variante.fazer, 'v');
    }
  }
})();

function acharArea(id, nome) {
  if (!id && !nome) return null;
  for (const [n, ato] of Object.entries(G.atos)) {
    if (ato.areas[id]) return { ato: +n, id, a: ato.areas[id] };
  }
  for (const [n, ato] of Object.entries(G.atos)) {
    for (const [k, a] of Object.entries(ato.areas)) {
      if ((a.ids && a.ids.includes(id)) || (id && semSufixo(k) === semSufixo(id))) return { ato: +n, id: k, a };
    }
  }
  if (nome) {
    const n0 = nome.toLowerCase();
    for (const [n, ato] of Object.entries(G.atos)) {
      for (const [k, a] of Object.entries(ato.areas)) if ((a.nome || '').toLowerCase() === n0) return { ato: +n, id: k, a };
    }
  }
  return null;
}

// área que muda de dica conforme o progresso (ex.: Corrupted Expanse depois dos 3 sonhos)
function comVariante(a) {
  if (!a.variante) return a;
  const v = new Set(est.vistas || []);
  return a.variante.quando.every((id) => v.has(id)) ? { ...a, ...a.variante } : a;
}

function atoAtual() {
  let max = null;
  for (const v of [...(est.vistas || []), est.area]) { const n = numAto(v); if (n && (!max || n > max)) max = n; }
  return max;
}

function nomeDe(id) {
  const r = acharArea(id);
  if (r) return r.a.nome;
  return (G.nomes && G.nomes[id] && G.nomes[id].nome) || id;
}

// ---------- progresso: o que já foi feito ----------
function vistoArea(ato, id) {
  const v = est.vistas || [];
  return v.includes(id) || ((ato.areas[id] || {}).ids || []).some((x) => v.includes(x));
}
function passouDoAto(atoN) {
  const ato = G.atos[atoN] || {};
  if ((est.vistas || []).some((v) => numAto(v) > atoN)) return true;
  return [].concat(ato.fim || []).some((f) => (est.conquistas || []).some((c) => c.id === f));
}

function tarefasDoAto(atoN) {
  const ato = G.atos[atoN];
  if (!ato || !ato.ordem) return [];
  const out = [];
  for (const id of ato.ordem) {
    const a = ato.areas[id] || {};
    for (const t of [...(a.fazer || []), ...((a.variante && a.variante.fazer) || [])]) if (!t.nota) out.push(t);
  }
  return out;
}
function tarefaPorId(id) {
  for (const n of Object.keys(G.atos)) { const t = tarefasDoAto(+n).find((x) => x.id === id); if (t) return { t, ato: +n }; }
  return null;
}

// feito sem você marcar: pelo log (área seguinte visitada, conquista) — a parte da tela vem do OCR e fica salva
function feitoAuto(t, atoN) {
  const ato = G.atos[atoN];
  if (!ato) return false;
  // a conquista vale se foi gravada numa área do ato: "G2_..." ou uma área sem número que o ato lista
  // (ex.: a Trial of the Sekhemas grava FRAscend1 na sala Sanctum_1_Foyer_3, que está nos ids da G2_13)
  if (t.conq && (est.conquistas || []).some((c) => c.id.startsWith(t.conq) && (numAto(c.area) || (acharArea(c.area) || {}).ato) === atoN)) return true;
  const a = ato.areas[t.area] || {};
  const apos = t.apos || a.apos;
  if (apos) return [].concat(apos).some((x) => vistoArea(ato, x)) || (t.q === 'main' && passouDoAto(atoN));
  if (t.q === 'main') {
    if (passouDoAto(atoN)) return true;
    const i = ato.ordem.indexOf(t.area);
    for (let j = i + 1; j < ato.ordem.length; j++) {
      const id = ato.ordem[j];
      if (!(ato.areas[id] || {}).desvio && vistoArea(ato, id)) return true;
    }
  }
  return false;
}
function estaFeito(t, atoN) {
  const v = prog.feitos[t.id];
  if (v === 0) return false;
  if (v) return true;
  return feitoAuto(t, atoN || numAtoDaTarefa(t));
}
function numAtoDaTarefa(t) {
  for (const [n, ato] of Object.entries(G.atos)) if (ato.areas[t.area]) return +n;
  return null;
}
function pctAto(atoN) {
  const ts = tarefasDoAto(atoN).filter((t) => !t.opc);
  if (!ts.length) return null;
  const f = ts.filter((t) => estaFeito(t, atoN)).length;
  return { f, n: ts.length, p: Math.round((100 * f) / ts.length) };
}

function salvarProg() {
  if (ehPrint) return;
  window.olho.salvarProgresso(est.perso || 'padrao', prog);
}
async function carregarProg() {
  const p = est.perso || 'padrao';
  if (p === persoCarregado) return;
  persoCarregado = p;
  const d = (await window.olho.progresso(p)) || {};
  prog = { feitos: d.feitos || {}, atual: {}, endgame: !!d.endgame };
  // "passo atual" de cada missão: a chave antiga era só a missão ("main"); agora é "ato:missão"
  for (const [k, v] of Object.entries(d.atual || {})) {
    if (k.includes(':')) { prog.atual[k] = v; continue; }
    const x = tarefaPorId(v);
    if (x) prog.atual[`${x.ato}:${k}`] = v;
  }
}

function alternarTarefa(id) {
  const r = tarefaPorId(id);
  if (!r) return;
  if (estaFeito(r.t, r.ato)) {
    if (feitoAuto(r.t, r.ato)) prog.feitos[id] = 0; else delete prog.feitos[id];
  } else prog.feitos[id] = 'm';
  salvarProg();
  render(false);
}

// ---------- OCR: o texto do painel de missões do jogo ----------
const norm = (s) => ' ' + String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]+/g, ' ').replace(/\b(the|a|an)\b/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
function lev(a, b) {
  const m = a.length, n = b.length;
  if (!m) return n; if (!n) return m;
  let p = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const c = [i];
    for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    p = c;
  }
  return p[n];
}
// o texto (já normalizado) tem a frase? aceita 1 ou 2 letras erradas do OCR
function contem(txt, kw) {
  if (txt.includes(kw)) return true;
  const k = kw.trim(), pal = txt.trim().split(' '), n = k.split(' ').length;
  if (k.length < 8) return false;
  const lim = Math.max(1, Math.floor(k.length * 0.1));
  for (let i = 0; i + n <= pal.length; i++) if (lev(pal.slice(i, i + n).join(' '), k) <= lim) return true;
  return false;
}
const VERBOS = /^ (find|enter|travel|defeat|speak|locate|destroy|search|summon|reach|pick|open|witness|explore|follow|return|meet|place|investigate|free|gather|listen|take|use|drink|consume|kill|talk|read|escape|survive|activate|collect|deliver|bring|complete|quest|go|head|board|ride|retrieve|obtain|light|break|cross|climb|descend|ascend|protect|defend|rescue|unlock|interact|use|slay|peer|ask|pursue|turn|confront|set|sail|hand|give|show|chase|hunt|track|inspect|examine|acquire|offer|present|repair|restore|awaken|purify|cleanse|seek|visit|wake|claim|recover|navigate|venture|stop|catch|save|attune|empower|charge|ignite|lure|capture|fight|clear) /;
const parecido = (a, b) => a.trim() === b.trim() || (Math.abs(a.length - b.length) <= 3 && lev(a.trim(), b.trim()) <= 2);

// As missões de TODOS os atos entram na busca, não só as do ato em que você está: no Ato 6 o mapa do mundo
// (aba do Ato 5) ou uma missão que ficou aberta ainda mostram missões do Ato 5. Chave de cada missão: "ato:missão".
function aoOcr(d) {
  if (ehPrint && !d) return;
  const linhas = (d && d.linhas) || [];
  const esc1080 = (d && d.escala) || 1; // altura da tela do jogo / 1080 (as distâncias abaixo são de 1080p)
  const r = acharArea(est.area, est.nome);
  const titulos = [], ignorar = [];
  for (const [n, ato] of Object.entries(G.atos)) {
    for (const [q, m] of Object.entries(ato.missoes || {})) titulos.push([`${n}:${q}`, norm(m.nome)]);
    for (const ig of ato.ignorar || []) ignorar.push(norm(ig));
  }
  const naoAchei = () => { if (!ehPrint) toast('<b>Missões</b><br>Não achei a lista de missões na tela. Ela fica embaixo do minimapa, e o jogo precisa estar em inglês.', 'dica', 7000); };
  if (!titulos.length || !linhas.length) { naoAchei(); return; }

  // separa o texto por missão: cada passo fica logo embaixo do título da missão.
  // Só aceita linha com cara de objetivo (começa com verbo) ou a continuação dela (linha quebrada logo abaixo):
  // assim nome de item no chão ou rótulo do minimapa não vira passo de missão.
  const ord = [...linhas].sort((a, b) => a.y - b.y || a.x - b.x);
  let atualQ = null, ultimoY = -1e9, ultimaAceita = false;
  const textos = {}, completas = new Set(), abertas = new Set();
  for (const l of ord) {
    const n = norm(l.t);
    if (!n.trim()) continue;
    const tit = titulos.find(([, nn]) => parecido(n, nn));
    if (tit) { atualQ = tit[0]; abertas.add(atualQ); ultimoY = l.y; ultimaAceita = false; continue; }
    if (ignorar.some((ig) => parecido(n, ig))) { atualQ = null; continue; }
    if (!atualQ) continue;
    if (l.y - ultimoY > 60 * esc1080) { atualQ = null; continue; } // longe demais do título: já não é a lista de missões
    if (contem(n, ' quest complete ')) { completas.add(atualQ); ultimoY = l.y; continue; }
    const objetivo = VERBOS.test(n);
    if (!objetivo && !(ultimaAceita && l.y - ultimoY < 34 * esc1080)) { ultimaAceita = false; continue; }
    textos[atualQ] = (textos[atualQ] || ' ') + n.trim() + ' ';
    ultimoY = l.y; ultimaAceita = true;
  }
  if (!abertas.size) { naoAchei(); return; }
  if (!ehPrint) toast(`<b>Missões lidas</b><br>${abertas.size === 1 ? '1 missão na tela' : `${abertas.size} missões na tela`}: o guia foi atualizado.`, 'dica', 4000);

  const novas = [];
  let mudou = false;
  const marcar = (t, atoN) => {
    if (prog.feitos[t.id] === 0 || prog.feitos[t.id]) return; // respeita o que você marcou ou desmarcou
    if (!estaFeito(t, atoN)) novas.push(t);
    prog.feitos[t.id] = 'o'; mudou = true;
  };
  const partes = (k) => { const [n, q] = k.split(':'); return { atoN: +n, q, ato: G.atos[n], tarefas: tarefasDoAto(+n) }; };
  for (const k of completas) {
    const { atoN, q, tarefas } = partes(k);
    for (const t of tarefas) if (t.q === q) marcar(t, atoN);
    if (prog.atual[k]) { delete prog.atual[k]; mudou = true; }
  }
  for (const k of abertas) { const { atoN, q, tarefas } = partes(k); for (const t of tarefas) if (t.q === q && t.inicio) marcar(t, atoN); }

  for (const [k, txt] of Object.entries(textos)) {
    if (completas.has(k)) continue;
    const { atoN, q, ato, tarefas } = partes(k);
    let alvo = null;
    // "Travel to X": o passo atual está na área X (ou é chegar nela, se você nunca foi lá)
    for (const aid of ato.ordem) {
      if (contem(txt, norm(`travel to ${nomeDe(aid)}`))) {
        const ir = tarefas.find((t) => t.q === q && t.para === aid && !estaFeito(t, atoN));
        const daArea = tarefas.filter((t) => t.q === q && t.area === aid);
        alvo = (!vistoArea(ato, aid) && ir) || daArea.find((t) => !estaFeito(t, atoN)) || ir || daArea[0] || null;
        if (alvo) break;
      }
    }
    if (!alvo) {
      const cands = tarefas.filter((t) => {
        if (t.q !== q) return false;
        const kws = [...(t.ocr || [])];
        if (t.para) { const nm = nomeDe(t.para); kws.push(`enter ${nm}`, `entrance to ${nm}`, `reach ${nm}`); }
        return kws.some((kw) => contem(txt, norm(kw)));
      });
      if (!cands.length) continue;
      alvo = cands.find((t) => t.area === (r && r.id)) || cands.find((t) => !estaFeito(t, atoN)) || cands[cands.length - 1];
    }
    if (prog.atual[k] !== alvo.id) { prog.atual[k] = alvo.id; mudou = true; }
    for (const t of tarefas) { if (t.q !== q) continue; if (t === alvo) break; marcar(t, atoN); }
  }

  if (mudou) {
    salvarProg();
    render(false);
    for (const k of completas) {
      const { q, ato } = partes(k);
      const m = ato.missoes[q];
      if (novas.some((t) => t.q === q && numAtoDaTarefa(t) === partes(k).atoN)) toast(`<b>Missão concluída ✓</b><br>${esc(m.nome)}${m.premio ? ` · <span class="premio">${esc(m.premio)}</span>` : ''}`, 'dica', 9000);
    }
  }
  subApp();
}

// ---------- pedaços de tela ----------
// o emoji ficou só como referência no código: no visual do jogo o título vai sem ele
function cartao(cls, _emoji, titulo, corpo, extra, expl) {
  const t = titulo.charAt(0) + titulo.slice(1).toLowerCase(); // a fonte de versaletes faz o resto, como no jogo
  return `<div class="cartao ${cls}"><h3>${esc(t)}${extra ? `<span class="extra">${extra}</span>` : ''}</h3>${expl && !modo.compacto ? `<div class="expl">${expl}</div>` : ''}${corpo}</div>`;
}
// chefe = placa de monstro único do jogo, com a barra de vida embaixo
function cartaoChefe(b, compacto) {
  const placa = `<div class="placa"><i class="pe"></i><i class="rep"></i><i class="meio"></i><i class="rep"></i><i class="pd"></i><span class="nome">${esc(b.nome)}</span></div><div class="vida"></div>`;
  return `<div class="cartao c-chefe">${placa}${compacto ? '' : `<div class="expl">como ele ataca e como escapar</div>${lista(b.dicas || [])}`}</div>`;
}
const lista = (itens, ord) => {
  const t = ord ? 'ol' : 'ul';
  return `<${t}>${itens.map((i) => `<li>${fmt(typeof i === 'string' ? i : i.t)}</li>`).join('')}</${t}>`;
};

// lista de tarefas da área: losango com número (ou ✓), texto, selo do prêmio e explicação embaixo
function listaTarefas(itens, atoN) {
  const ato = G.atos[atoN] || {};
  const missoes = ato.missoes || {};
  const atuais = new Set(Object.values(prog.atual || {}));
  const tarefas = itens.filter((x) => !x.nota);
  const proxima = tarefas.find((t) => !estaFeito(t, atoN));
  const comSelo = new Set(); // o selo do prêmio aparece uma vez por missão, na primeira tarefa que falta
  let n = 0;
  const lis = itens.map((it) => {
    if (it.nota) return `<li class="nota">${fmt(it.t)}</li>`;
    n++;
    const feito = estaFeito(it, atoN);
    const agora = !feito && atuais.has(it.id);
    const cls = ['tarefa', 'clic', feito ? 'feito' : '', agora ? 'agora' : '', !feito && it === proxima ? 'proxima' : '', it.q && it.q !== 'main' && !it.opc ? 'vale' : '', it.opc ? 'opc' : ''].filter(Boolean).join(' ');
    const m = missoes[it.q];
    const premio = m && m.premio && !comSelo.has(it.q);
    if (!feito && premio) comSelo.add(it.q);
    const selo = feito ? '' : it.selo ? `<span class="selo">${esc(it.selo)}</span>` : it.opc ? '<span class="selo opc">opcional</span>' : premio ? `<span class="selo">${esc(m.premio)}</span>` : '';
    const mostrarD = it.d && !feito && (!modo.compacto || it === proxima || agora);
    const marca = agora ? '<span class="agora-tag">agora</span>' : '';
    return `<li class="${cls}" data-id="${esc(it.id)}"><i class="caixa">${feito ? '✓' : n}</i><span class="tt">${fmt(it.t)}${selo}${marca}</span>${mostrarD ? `<span class="d">${fmt(it.d)}</span>` : ''}</li>`;
  });
  const feitas = tarefas.filter((t) => estaFeito(t, atoN)).length;
  return { html: `<ol class="tarefas">${lis.join('')}</ol>`, feitas, total: tarefas.length };
}

function itemRecompensa(r) {
  if (typeof r === 'string') return `<li>${fmt(r)}</li>`;
  return `<li>${fmt(r.t)}${r.perm ? '<span class="perm">PERMANENTE</span>' : ''}${r.escolha ? `<br><span class="escolha">➜ ${fmt(r.escolha)}</span>` : ''}</li>`;
}
// permanentes do ato com ✓ quando a missão (ou a tarefa) daquele prêmio já foi feita
function itemPermanente(r, atoN) {
  let feito = false;
  if (r.q) { const ts = tarefasDoAto(atoN).filter((t) => t.q === r.q); feito = ts.length > 0 && ts.every((t) => estaFeito(t, atoN)); }
  if (r.tarefa) { const x = tarefaPorId(r.tarefa); feito = !!(x && estaFeito(x.t, x.ato)); }
  return `<li class="${feito ? 'feito' : ''}">${feito ? '<span class="ok">✓</span> ' : ''}${fmt(r.t)}${r.perm && !feito ? '<span class="perm">PERMANENTE</span>' : ''}</li>`;
}

function trilha(atoN, aqui) {
  const ato = G.atos[atoN];
  if (!ato || !ato.ordem) return '';
  let h = '';
  ato.ordem.forEach((id, i) => {
    const visto = vistoArea(ato, id);
    const cls = ['ponto'];
    if (visto) cls.push('vista');
    if (ato.areas[id] && ato.areas[id].tipo === 'cidade') cls.push('cidade');
    if (id === aqui) cls.push(previa ? 'previa' : 'aqui');
    if (i > 0) h += `<div class="linha ${visto ? 'vista' : ''}"></div>`;
    h += `<div class="${cls.join(' ')}" title="${esc(nomeDe(id))}"></div>`;
  });
  return h;
}

function resumoAto(atoN, aquiId) {
  const ato = G.atos[atoN];
  if (!ato) return '';
  let h = '';
  if (ato.dica) h += cartao('c-alerta', '💡', 'DICA DO ATO', `<p>${fmt(ato.dica)}</p>`);
  if (ato.permanentes && ato.permanentes.length) {
    h += cartao('c-recompensa', '★', 'PRÊMIOS DO ATO (não perca)', `<ul class="perms">${ato.permanentes.map((r) => itemPermanente(r, atoN)).join('')}</ul>`, '', 'o que fica pra sempre no personagem · ✓ = já pegou');
  }
  if (ato.ordem) {
    let ref = ato.ordem.indexOf(aquiId);
    if (ref < 0) ref = Math.max(0, ato.ordem.findIndex((id) => !vistoArea(ato, id)));
    const itens = ato.ordem.map((id, n) => {
      const a = ato.areas[id] || {};
      const visto = vistoArea(ato, id);
      const ts = [...(a.fazer || []), ...((a.variante && a.variante.fazer) || [])].filter((t) => !t.nota && !t.opc);
      const falta = ts.filter((t) => !estaFeito(t, atoN)).length;
      const pend = visto && falta && id !== aquiId ? ` <span class="falta">· falta ${falta}</span>` : '';
      const c = [id === aquiId ? 'agora' : visto && !falta ? 'feito' : '', n > ref + 4 ? 'longe' : ''].join(' ').trim();
      return `<li class="${c}" data-n="${n + 1}">${esc(a.nome || id)}${a.curto ? ` <span class="curto">· ${esc(a.curto)}</span>` : ''}${pend}</li>`;
    });
    h += cartao('c-rota', '🗺️', `ROTA DO ATO ${atoN}`, `<ol>${itens.join('')}</ol>`, '', 'as áreas na ordem da história · riscada = tudo feito');
  }
  return h;
}

function cartaoFazer(a, atoN, titulo) {
  if (!a.fazer || !a.fazer.length) return '';
  const l = listaTarefas(a.fazer, atoN);
  if (modo.compacto && !l.total) return ''; // só observações: o compacto esconde, então nem mostra o título
  const extra = l.total ? `${l.feitas} de ${l.total} feitas` : '';
  return cartao('c-fazer', '🎯', titulo || 'FAÇA AQUI', l.html, extra, l.total ? 'na ordem · clique numa tarefa pra marcar ✓' : '');
}

// ---------- o que falta: tarefas que ficaram pra trás, agrupadas por mapa, com o caminho até lá ----------
function tarefasDaArea(a) { return [...(a.fazer || []), ...((a.variante && a.variante.fazer) || [])].filter((t) => !t.nota); }
function idsFaltando(atoN) {
  const ato = G.atos[atoN];
  const ids = new Set();
  if (!ato || !ato.ordem) return ids;
  for (const id of ato.ordem) for (const t of tarefasDaArea(ato.areas[id] || {})) if (!estaFeito(t, atoN)) ids.add(t.id);
  return ids;
}
// o overlay acompanhou este ato? (alguma tarefa dele foi lida da tela ou clicada). Personagem que passou do ato
// antes de o ato existir no overlay não ganha "faltam N" de mentira.
function atoAcompanhado(n) {
  const ids = new Set(tarefasDoAto(n).map((t) => t.id));
  return Object.keys(prog.feitos || {}).some((k) => ids.has(k));
}
// atos que você já passou e ficaram com tarefa (sem contar as opcionais)
function atosComFalta() {
  const out = [];
  for (const n of Object.keys(G.atos).map(Number).sort((a, b) => a - b)) {
    if (!passouDoAto(n) || !atoAcompanhado(n)) continue;
    const p = pctAto(n);
    if (p && p.f < p.n) out.push({ n, p, falta: p.n - p.f });
  }
  return out;
}
function premiosQueFaltam(atoN) {
  const ato = G.atos[atoN] || {};
  const ts = tarefasDoAto(atoN).filter((t) => !t.opc && t.q && t.q !== 'main' && !estaFeito(t, atoN));
  return [...new Set(ts.map((t) => (ato.missoes || {})[t.q]).filter((m) => m && m.premio).map((m) => m.premio))];
}
// como chegar no mapa: pelo waypoint (na aba do ato, se for um ato que você já passou)
function comoIr(atoN, id, a) {
  const ato = G.atos[atoN];
  const aba = atoN !== atoAtual() ? `aba **Ato ${atoN}** › ` : '';
  if (a.chegar) return a.chegar.replace(/^Waypoint › /, `Waypoint › ${aba}`);
  if (a.tipo === 'cidade') return `Waypoint › ${aba}**${a.nome}** (a cidade)`;
  if (/sem waypoint/i.test(a.curto || '')) {
    const i = ato.ordem.indexOf(id);
    const antes = i > 0 ? ato.ordem[i - 1] : null;
    return `Sem waypoint: Waypoint › ${aba}**${nomeDe(antes)}** e entre por lá`;
  }
  return `Waypoint › ${aba}**${a.nome}**`;
}
function abrirFaltou(n) {
  if (!n || n === faltou || !G.atos[n]) { faltou = null; faltouIds = null; }
  else { faltou = n; faltouIds = idsFaltando(n); previa = null; }
  render(true);
}
function grupoFaltou(atoN, g) {
  const pendentes = g.ts.filter((t) => !estaFeito(t, atoN));
  const ja = pendentes.length ? '' : '<span class="ok">✓</span> ';
  const l = listaTarefas(g.ts, atoN);
  return `<div class="grupo${pendentes.length ? '' : ' resolvido'}"><h4>${ja}${esc(g.a.nome || g.id)}</h4><div class="como">${fmt(comoIr(atoN, g.id, g.a))}</div>${l.html}</div>`;
}
// as tarefas agrupadas pelo mapa onde acontecem (a de entregar na cidade vai pra cidade),
// na ordem em que aparecem no ato: primeiro os ninhos nas Cisterns, depois beber o Vial na cidade
function gruposDoAto(atoN, filtro) {
  const ato = G.atos[atoN];
  const mapa = new Map();
  for (const t of tarefasDoAto(atoN).filter(filtro)) {
    const k = t.onde || t.area;
    if (!mapa.has(k)) mapa.set(k, []);
    mapa.get(k).push(t);
  }
  return [...mapa.entries()].map(([id, ts]) => ({ id, a: ato.areas[id] || {}, ts }));
}
// no ato em que você está, "ficou pra trás" = área que você já visitou e deixou (a de agora não conta)
const ficouTras = (atoN, g, aqui) => vistoArea(G.atos[atoN], g.id) && g.id !== aqui;
function contarTras(atoN, aqui) {
  return gruposDoAto(atoN, (t) => !t.opc && !estaFeito(t, atoN)).filter((g) => ficouTras(atoN, g, aqui)).reduce((s, g) => s + g.ts.length, 0);
}
function telaFaltou(atoN, aqui) {
  const atual = atoN === atoAtual();
  const ids = faltouIds || new Set();
  let grupos = gruposDoAto(atoN, (t) => ids.has(t.id));
  let adiante = 0;
  if (atual) {
    adiante = grupos.filter((g) => !ficouTras(atoN, g, aqui)).reduce((s, g) => s + g.ts.filter((t) => !t.opc && !estaFeito(t, atoN)).length, 0);
    grupos = grupos.filter((g) => ficouTras(atoN, g, aqui));
  }
  const so = (opc) => grupos.map((g) => ({ ...g, ts: g.ts.filter((t) => !!t.opc === opc) })).filter((g) => g.ts.length);
  const obrig = so(false), opc = so(true);
  const falta = obrig.reduce((s, g) => s + g.ts.filter((t) => !estaFeito(t, atoN)).length, 0);
  let corpo = '';
  if (!falta) corpo += `<p class="tudo">${atual ? `Nada ficou pra trás no Ato ${atoN}` : `Tudo do Ato ${atoN} feito`} ✓</p>`;
  corpo += obrig.map((g) => grupoFaltou(atoN, g)).join('');
  if (opc.length) corpo += `<div class="sep-opc">opcionais (não contam no %)</div>${opc.map((g) => grupoFaltou(atoN, g)).join('')}`;
  if (atual && adiante) corpo += `<div class="sep-opc">e mais ${adiante} nas áreas que vêm pela frente (veja a Rota do ato)</div>`;
  const extra = falta ? `${falta} ${falta === 1 ? 'tarefa falta' : 'tarefas faltam'}` : '';
  const titulo = atual ? `FICOU PRA TRÁS NO ATO ${atoN}` : `O QUE FALTA NO ATO ${atoN}`;
  return `<div class="voltar clic" data-faltou="0">‹ voltar pra área</div>`
    + cartao('c-faltou', '', titulo, corpo, extra, 'por mapa, com o caminho até lá · já fez? clique na tarefa');
}
// ao entrar num ato novo: avisa se o anterior ficou com tarefa (uma vez por ato, por sessão)
function avisoAtoAnterior(atoN) {
  if (!atoN || ehPrint) return;
  for (const x of atosComFalta()) {
    if (x.n >= atoN || avisados.has(x.n)) continue;
    avisados.add(x.n);
    const pr = premiosQueFaltam(x.n);
    toast(`<b>Ficou faltando no Ato ${x.n}</b><br>${x.falta} ${x.falta === 1 ? 'tarefa' : 'tarefas'}${pr.length ? ` · vale <span class="premio">${pr.map(esc).join(', ')}</span>` : ''}<br><span class="mini">clique em "Ato ${x.n}: faltam ${x.falta}" embaixo da barra pra ver onde</span>`, 'dica', 14000);
  }
}

function telaArea(a, atoN) {
  let h = '';
  const c = modo.compacto;
  if (a.alerta) h += cartao('c-alerta', '⚠️', 'ATENÇÃO', `<p>${fmt(a.alerta)}</p>`);
  h += cartaoFazer(a, atoN);
  if (a.caminho && a.caminho.length) h += cartao('c-caminho', '🧭', 'CAMINHO', lista(c ? a.caminho.slice(0, 1) : a.caminho), '', 'como achar a saída (o mapa muda a cada vez)');
  if (a.chefe) {
    for (const b of [].concat(a.chefe)) h += cartaoChefe(b, c);
  }
  if (!c && a.recompensa && a.recompensa.length) h += cartao('c-recompensa', '🎁', 'RECOMPENSA', `<ul>${a.recompensa.map(itemRecompensa).join('')}</ul>`, '', 'o que você ganha aqui e o que fazer com isso');
  if (!c && a.depois) h += cartao('c-depois', '⏭️', 'DEPOIS', `<p>${fmt(a.depois)}</p>`);
  if (!c && a.pular && a.pular.length) h += cartao('c-pular', '💤', 'PODE PULAR', lista(a.pular), '', 'não precisa: só dá item e toma tempo');
  return h;
}

function chips() {
  let h = '';
  const id = previa || est.area || '';
  const r = acharArea(id);
  const cidade = /^Hideout|_town$|Town$/i.test(id) || (r && r.a.tipo === 'cidade');
  const nA = cidade ? null : previa ? (r || {}).a?.nivel : est.nivelArea;
  if (nA) h += `<span>Nível da área: <span class="v">${nA}</span></span>`;
  if (est.nivel) {
    let cls = 'bom', nota = '';
    if (nA) {
      const folga = 3 + Math.floor(est.nivel / 16);
      const d = est.nivel - nA;
      if (d < -folga) { cls = 'ruim'; nota = ' <span class="nota">(abaixo)</span>'; } else if (d > folga) { cls = 'medio'; nota = ' <span class="nota">(acima)</span>'; }
    }
    h += `<span class="${cls}">Você: <span class="v">${est.nivel}</span>${nota}</span>`;
  }
  $('chips').innerHTML = h;
}

// barra de progresso do ato (como a barra de experiência do jogo)
function barraAto(atoN) {
  const p = atoN ? pctAto(atoN) : null;
  const el = $('progresso');
  if (!p) { el.innerHTML = ''; el.classList.add('escondido'); bolha(null); return; }
  el.classList.remove('escondido');
  // "ver o que falta" abre a lista por mapa; os atos que você já passou e ficaram incompletos ganham uma linha própria
  const aqui = previa ? null : (acharArea(est.area, est.nome) || {}).id;
  const tras = atoN === atoAtual() ? contarTras(atoN, aqui) : p.n - p.f;
  const ver = faltou === atoN ? '<span class="ver clic" data-faltou="0">fechar a lista</span>'
    : tras ? `<span class="ver clic" data-faltou="${atoN}">${atoN === atoAtual() ? `ficou pra trás: ${tras} ›` : 'ver o que falta ›'}</span>` : '';
  const antes = atosComFalta().filter((x) => x.n < atoN)
    .map((x) => `<span class="anterior clic${faltou === x.n ? ' aberto' : ''}" data-faltou="${x.n}">Ato ${x.n}: faltam ${x.falta} (${x.p.p}%) ${faltou === x.n ? '· fechar' : '›'}</span>`).join('');
  el.innerHTML = `<div class="barra"><i style="width:${p.p}%"></i></div><span class="pct">Ato ${atoN}: <b>${p.p}%</b> feito <span class="cont">(${p.f} de ${p.n})</span>${ver}</span>${antes}`;
  bolha(p);
}

// O personagem já chegou no endgame? Entrou num mapa do Atlas (área "Map...") com ele: fica guardado no progresso
// dele. No começo, o log não diz de quem é cada área: personagem de nível 60+ com mapa no log também conta.
const ehMapa = (id) => /^Map/i.test(String(id || ''));
function noEndgame() {
  if (prog.endgame || (ehPrint && est.endgame)) return true;
  const sim = ehMapa(est.area) || ((est.nivel || 0) >= 60 && (est.vistas || []).some(ehMapa));
  if (sim && !ehPrint && persoCarregado) { prog.endgame = true; salvarProg(); }
  return sim;
}
// a bolinha do olho (painel recolhido): na campanha, a % do ato no anel; no endgame sai a %, o anel vira
// ouro girando devagar e o olho fica no meio, brilhando
function bolha(p) {
  const b = $('bolha');
  const fim = noEndgame();
  b.classList.toggle('endgame', fim);
  b.title = fim ? 'Endgame (Atlas) · clique pra abrir · arraste pra mover' : 'Clique pra abrir · arraste pra mover';
  $('bolha-pct').textContent = fim || !p ? '' : `${p.p}%`;
  b.style.setProperty('--p', `${!fim && p ? p.p * 3.6 : 0}deg`);
}

function subApp() {
  const s = $('sub-app');
  s.textContent = aba === 'precos' ? 'PoE 2 · preços' : 'PoE 2 · campanha';
}

// as teclas em uso (dá pra trocar no botão do teclado, no alto do painel)
let tc = { precos: 'Ctrl+Shift+E', missoes: 'Ctrl+Shift+Q', mover: 'Ctrl+Shift+M' };
window.olho.aoTeclas((d) => { tc = { ...tc, ...d }; render(false); });
function rodape() {
  const r = $('rodape');
  if (aba === 'precos' && !modo.mover) {
    r.innerHTML = '<b>Ctrl+C</b> em cima do item no jogo · <b>arraste</b> pelo topo';
  } else if (modo.mover) {
    r.innerHTML = '<b>Modo mover</b>: arraste pelo olho lá em cima. <b>' + esc(tc.mover) + '</b> trava aqui.';
  } else if (modo.compacto) {
    r.innerHTML = '<b>Arraste</b> pelo topo · <b>clique</b> numa tarefa pra marcar';
  } else {
    r.innerHTML = '<b>Arraste</b> pelo topo · <b>clique</b> numa tarefa pra marcar ✓ · botões ali em cima: compacto e recolher';
  }
}

function render(animar) {
  const id = previa || est.area;
  document.body.classList.toggle('mover', !!modo.mover);
  document.body.classList.toggle('compacto', !!modo.compacto);
  document.body.classList.toggle('recolhido', !!modo.recolhido);
  $('b-compacto').classList.toggle('ativo', !!modo.compacto);
  $('b-compacto').title = modo.compacto ? 'Modo completo' : 'Modo compacto';
  chips();
  rodape();
  subApp();

  const aviso = $('aviso-jogo');
  if (est.jogo === false && !ehPrint) {
    aviso.textContent = 'O PoE2 está fechado: eu me escondo em instantes e volto sozinho quando o jogo abrir.';
    aviso.classList.remove('escondido');
  } else aviso.classList.add('escondido');

  document.body.classList.toggle('aba-precos', aba === 'precos');
  for (const el of document.querySelectorAll('[data-aba]')) el.classList.toggle('ativa', el.dataset.aba === aba);
  if (aba === 'precos') { renderPrecos(animar); return; }

  let tag = '', nome = '', sub = '', corpo = '', atoN = null;

  if (!est.log) {
    nome = 'Abra o PoE2';
    sub = 'Assim que o jogo abrir eu acho a pasta dele sozinho.';
    corpo = cartao('c-alerta', '⚠️', 'SE O JOGO JÁ ESTÁ ABERTO', lista([
      'Clique com o botão direito no **olho** perto do relógio do Windows.',
      'Escolha **Escolher o Client.txt do jogo…**',
      'Ele fica na pasta do jogo, dentro de `logs`.',
    ], true));
  } else if (!id) {
    nome = 'Esperando você entrar numa área…';
  } else if (/^Hideout/i.test(id)) {
    atoN = atoAtual();
    tag = atoN ? `Ato ${atoN} · Esconderijo` : 'Esconderijo';
    nome = 'Seu esconderijo';
    sub = 'Aproveite: venda, monte o item e confira a árvore.';
    corpo = modo.compacto ? '' : resumoAto(atoN, null);
  } else {
    const r = acharArea(id, previa ? null : est.nome);
    atoN = r ? r.ato : numAto(id);
    tag = atoN ? `Ato ${atoN}` : '';
    if (r) {
      const ordem = (G.atos[r.ato] || {}).ordem || [];
      const i = ordem.indexOf(r.id);
      if (r.a.tipo === 'cidade') tag += ' · Cidade';
      else if (r.a.tipo === 'liga') tag += ' · Batalha da liga';
      else if (r.a.desvio) tag += ` · Desvio (área ${i + 1} de ${ordem.length})`;
      else if (i >= 0) tag += ` · Área ${i + 1} de ${ordem.length}`;
    }
    if (previa) tag += ' · Prévia';
    if (r) {
      const a = comVariante(r.a);
      nome = a.nome;
      sub = a.resumo || '';
      if (a.tipo === 'cidade') {
        corpo = (a.alerta ? cartao('c-alerta', '⚠️', 'ATENÇÃO', `<p>${fmt(a.alerta)}</p>`) : '')
          + cartaoFazer(a, atoN, 'NA CIDADE')
          + (modo.compacto ? '' : resumoAto(atoN, r.id));
      } else {
        corpo = telaArea(a, atoN);
      }
    } else if (atoN && G.atos[atoN]) {
      nome = est.nome || nomeDe(id);
      sub = 'Ainda não tenho dica desta área.';
      corpo = resumoAto(atoN, null);
    } else if (atoN && atoN < 5) {
      nome = est.nome || nomeDe(id);
      sub = 'Ainda não tenho dica desta área.';
    } else {
      nome = est.nome || id;
      sub = /map|atlas/i.test(id) ? 'Fim da campanha! Daqui pra frente é o Atlas.' : '';
    }
  }

  // lista "o que falta" aberta: ocupa o lugar das dicas da área (fecha sozinha ao trocar de área)
  if (faltou && G.atos[faltou] && est.log) corpo = telaFaltou(faltou, previa ? null : (acharArea(est.area, est.nome) || {}).id);

  $('ato-tag').textContent = tag;
  $('ato-tag').classList.toggle('previa', !!previa);
  $('area-nome').textContent = nome;
  // nome comprido encolhe pra caber na moldura
  $('area-nome').style.fontSize = nome.length > 26 ? '15.5px' : nome.length > 22 ? '17px' : '';
  $('area-sub').textContent = sub;
  $('trilha').innerHTML = atoN && !modo.compacto ? trilha(atoN, id) : '';
  barraAto(atoN && G.atos[atoN] ? atoN : null);

  const c = $('conteudo');
  c.innerHTML = corpo;
  if (animar) {
    c.classList.remove('entrando'); void c.offsetWidth; c.classList.add('entrando');
    const p = $('painel'); p.classList.remove('troca'); void p.offsetWidth; p.classList.add('troca');
  }
  medir();
}

// ---------- aba Preços (price check) ----------
const COR_RARIDADE = { Unique: 'unico', Rare: 'raro', Magic: 'magico', Currency: 'moeda', Gem: 'gema', Normal: 'normal' };
const pct = (v) => `<span class="${v >= 0 ? 'sobe' : 'desce'}">${v >= 0 ? '+' : ''}${Math.round(v)}%</span>`;
function nomeItem(p) { const it = (p && p.item) || {}; return it.nome || it.base || 'item'; }
// o preço do site de trade: com poucos parecidos à venda, a faixa (ex.: 50 a 120 ex) em vez de um número só
function valorTrade(p) { return p.faixaTxt || `≈ ${p.estimativaTxt || ((p.precos || [])[0] || {}).txt || '?'}`; }
const quantos = (p) => (p.total >= 100 ? '100+' : p.total);
function valorCurto(p) {
  if (!p || p.erro) return '?';
  if (p.fonte === 'ninja') return (p.item && p.item.pilha > 1 ? p.totalTxt : p.unitTxt) || '?';
  if (p.fonte === 'trade') return p.total ? valorTrade(p) : 'nenhum à venda';
  if (p.fonte === 'ninja-base') return 'sem identificar';
  return '…';
}
// o item com o preço: nome na cor da raridade, valor grande, de onde veio o preço e o botão do trade
function textoEspera(ate) {
  const s = Math.ceil((ate - Date.now()) / 1000);
  return s > 0 ? `esperando o trade (evita bloqueio): ${s} s` : 'procurando o preço…';
}
// a contagem regressiva do "esperando o trade" anda sozinha, sem redesenhar o painel
setInterval(() => {
  for (const el of document.querySelectorAll('.buscando[data-ate]')) el.textContent = textoEspera(+el.dataset.ate);
}, 1000);
function blocoPreco(p, grande) {
  const it = p.item || {};
  const cor = COR_RARIDADE[it.raridade] || 'normal';
  const duasLinhas = it.nome && it.base && it.nome !== it.base && it.raridade !== 'Currency';
  let h = `<div class="p-item r-${cor}"><div class="p-nome">${esc(it.nome || it.base || 'item')}${duasLinhas ? `<span class="base">${esc(it.base)}</span>` : ''}</div>`;
  if (p.estado === 'buscando') {
    // a busca do trade espera a vez (fila) ou o limite do site (cooldown, pra não tomar bloqueio)
    if (p.esperaAte > Date.now()) return `${h}<div class="p-valor buscando" data-ate="${p.esperaAte}">${esc(textoEspera(p.esperaAte))}</div></div>`;
    if (p.fila) return `${h}<div class="p-valor buscando">na fila do trade (${p.fila} na frente)…</div></div>`;
    return `${h}<div class="p-valor buscando">procurando o preço…</div></div>`;
  }
  if (p.erro) return `${h}<div class="p-erro">${esc(p.erro)}</div></div>`;
  if (p.fonte === 'ninja') {
    h += `<div class="p-valor">${esc(it.pilha > 1 ? p.totalTxt : p.unitTxt)}</div>`;
    if (it.pilha > 1) h += `<div class="p-sub">cada um: <b>${esc(p.unitTxt)}</b> · ${it.pilha} juntos: <b>${esc(p.totalTxt)}</b></div>`;
    h += `<div class="p-fonte">poe.ninja · ${esc(p.categoria || '')}${p.variacao != null ? ` · 7 dias: ${pct(p.variacao)}` : ''}${p.anuncios ? ` · ${p.anuncios} à venda` : ''}</div>`;
  } else if (p.fonte === 'ninja-base') {
    h += `<div class="p-sub">Único sem identificar. Pode ser:</div><ul class="p-lista">${(p.possiveis || []).map((x) => `<li><span>${esc(x.nome)}</span><b>${esc(x.txt)}</b></li>`).join('')}</ul>`;
  } else if (p.fonte === 'trade') {
    if (p.total) {
      h += `<div class="p-valor">${esc(valorTrade(p))}</div>`;
      h += `<div class="p-sub">${quantos(p)} à venda ${esc(p.regra || '')}</div>`;
      if (p.poucos) h += `<div class="p-aviso">${p.total < 5 ? `Só ${p.total} ${p.total === 1 ? 'parecido' : 'parecidos'} à venda` : 'Cada vendedor pede um preço'}: não dá pra cravar o valor.</div>`;
      if (p.todos) h += '<div class="p-aviso">Nenhum com compra automática: conta também quem vende pessoalmente, e aí pode ter isca.</div>';
      if (grande && p.precos && p.precos.length) h += `<div class="p-chips">${p.precos.map((x) => `<span>${esc(x.txt)}</span>`).join('')}</div>`;
    } else h += '<div class="p-valor nada">nenhum parecido à venda</div>';
    if (grande) h += editorFiltro(p);
    if (p.id) h += `<div><span class="p-trade clic" data-trade="${esc(p.id)}">abrir no trade ›</span></div>`;
  } else h += '<div class="p-valor nada">sem preço</div>';
  return `${h}</div>`;
}

// ---------- ajustar o filtro da busca: ligar/desligar cada mod e mudar o mínimo, depois "Buscar de novo" ----------
// Os botões + e − só mudam o filtro aqui no painel; a busca no site de trade só acontece no "Buscar de novo"
// (o site bloqueia quem busca demais).
const numBR = (v, c = 1) => Number(v).toLocaleString('pt-BR', { maximumFractionDigits: c });
// mod de número inteiro (ex.: +3 nível) ou de 10 pra cima anda de 1 em 1 (ou 10% do valor); abaixo de 10 com vírgula, de 0,1
const casasDe = (v) => (Math.abs(v || 0) >= 10 || Number.isInteger(v) ? 0 : 1);
const passoDe = (v) => { const a = Math.abs(v || 0); return casasDe(v) === 0 ? Math.max(1, Math.round(a * 0.1)) : Math.max(0.1, Math.round(a * 0.1 * 10) / 10); };
const arredMin = (x, v) => { const k = 10 ** casasDe(v); const r = Math.round(x * k) / k; return r > 0 ? r : null; };
function ajusteDe(p) {
  if (!p || p.fonte !== 'trade' || !p.ref || !Array.isArray(p.filtros) || !p.filtros.length) return null;
  if (!ajuste || ajuste.ref !== p.ref) {
    const inicial = p.filtros.map((f) => ({ ativo: f.ativo !== false, min: f.min }));
    ajuste = { ref: p.ref, origem: null, aberto: !p.total, linhas: [], original: inicial, buscando: false, erro: null };
  }
  if (ajuste.origem !== p) {
    ajuste.origem = p;
    ajuste.linhas = p.filtros.map((f) => ({ ativo: f.ativo !== false, min: f.min }));
    ajuste.buscando = false; ajuste.erro = null; ajuste.pct = 0;
  }
  return ajuste;
}
// a porcentagem da busca, igual pra todos os mods (pedido dos comentários, 23/12): 50 a 100, de 5 em 5
const PCTS = [50, 60, 70, 80, 90, 100];
const temPct = (f) => f.v > 0 && f.tipo !== 'ilvl';
const pctRedondo = (x) => Math.max(50, Math.min(100, Math.round(x / 5) * 5));
function pctAtual(a, p) {
  if (a.pct) return a.pct;
  const r = p.filtros.map((f, i) => (temPct(f) && a.linhas[i].min > 0 ? (a.linhas[i].min / f.v) * 100 : 0)).filter(Boolean).sort((x, y) => x - y);
  return r.length ? pctRedondo(r[r.length >> 1]) : 0;
}
function barraPct(a, p) {
  const v = pctAtual(a, p);
  if (!v) return '';
  const x = (v - 50) * 2;
  return `<div class="aj-pct">pelo menos <b>${v}%</b> do valor de cada mod</div>`
    + `<div class="aj-barra clic" data-barra="1"><div class="aj-trilho"><span class="aj-cheio" style="width:${x}%"></span><span class="aj-pino" style="left:${x}%"></span></div>`
    + `<div class="aj-marcas">${PCTS.map((n) => `<span${n === v ? ' class="on"' : ''}>${n}</span>`).join('')}</div></div>`;
}
function porPct(n) {
  const p = precoAtual, a = ajusteDe(p);
  if (!a || a.buscando) return;
  a.pct = pctRedondo(n);
  p.filtros.forEach((f, i) => {
    if (temPct(f)) a.linhas[i].min = f.tipo === 'eq' ? Math.floor((f.v * a.pct) / 100) : arredMin((f.v * a.pct) / 100, f.v);
  });
  a.erro = null;
  render(false);
}
function editorFiltro(p) {
  const a = ajusteDe(p);
  if (!a) return p.filtros && p.filtros.length ? `<div class="p-filtros">busquei: ${p.filtros.map((f) => esc(f.texto || f)).join(' · ')}</div>` : '';
  if (!a.aberto) {
    const resumo = p.filtros.map((f, i) => ({ f, l: a.linhas[i] })).filter((x) => x.l.ativo).map((x) => (x.f.tipo === 'eq' || x.f.tipo === 'ilvl' ? `${x.f.texto} ${numBR(x.l.min, 0)}+` : x.f.texto));
    return `<div class="p-filtros">busquei: ${resumo.map(esc).join(' · ') || 'só a base'}</div><div class="aj-abre"><span class="clic" data-aj="abrir">busca detalhada: escolher os mods ›</span></div>`;
  }
  let h = '<div class="aj">';
  h += `<div class="aj-dica">${p.total ? 'Ligue, desligue ou mude o mínimo de cada mod' : 'Nada parecido: desligue ou abaixe alguns mods'} e clique em <b>Buscar de novo</b>.</div>`;
  h += barraPct(a, p);
  p.filtros.forEach((f, i) => {
    const l = a.linhas[i];
    const valor = l.min == null ? 'qualquer' : numBR(l.min, 2);
    const seu = f.tipo === 'eq' || f.tipo === 'ilvl' ? ` <i>(o seu: ${numBR(f.v, 0)})</i>` : '';
    const nums = f.v == null ? '<span class="aj-num vazio">tem o mod</span>'
      : `<span class="aj-num"><span class="aj-bt clic" data-aj="m:${i}">−</span><b>${valor}</b><span class="aj-bt clic" data-aj="p:${i}">+</span></span>`;
    h += `<div class="aj-linha${l.ativo ? '' : ' off'}"><span class="aj-caixa clic" data-aj="x:${i}"></span><span class="aj-texto clic" data-aj="x:${i}">${esc(f.texto)}${seu}</span>${nums}</div>`;
  });
  const txtBusca = !a.buscando ? 'Buscar de novo' : a.esperaAte > Date.now() ? textoEspera(a.esperaAte) : a.fila ? `na fila do trade (${a.fila} na frente)…` : 'buscando…';
  h += `<div class="aj-acoes"><span class="p-botao clic${a.buscando ? ' lendo' : ''}${a.buscando && a.esperaAte > Date.now() ? ' buscando" data-ate="' + a.esperaAte : ''}" data-aj="buscar">${esc(txtBusca)}</span></div>`;
  h += '<div class="aj-mais"><span class="clic" data-aj="voltar">voltar ao original</span> · <span class="clic" data-aj="fechar">fechar</span></div>';
  if (a.erro) h += `<div class="p-erro">${esc(a.erro)}</div>`;
  return `${h}</div>`;
}
function mudarMin(a, f, l, sinal) {
  if (f.v == null) return;
  const passo = passoDe(f.v);
  if (l.min == null) { if (sinal < 0) return; l.min = passo; } else l.min = arredMin(l.min + sinal * passo, f.v);
  l.ativo = true;
}
function acaoAjuste(cmd) {
  const p = precoAtual;
  const a = ajusteDe(p);
  if (!a) return;
  if (a.buscando) return;
  const [c, n] = String(cmd).split(':');
  const i = +n;
  const f = p.filtros[i], l = a.linhas[i];
  if (c === 'abrir') a.aberto = true;
  else if (c === 'fechar') a.aberto = false;
  else if (c === 'x' && l) l.ativo = !l.ativo;
  else if (c === 'm' && l) mudarMin(a, f, l, -1);
  else if (c === 'p' && l) mudarMin(a, f, l, +1);
  else if (c === 'voltar') { a.linhas = a.original.map((x) => ({ ...x })); a.pct = 0; }
  else if (c === 'buscar') { buscarDeNovo(a); return; }
  a.erro = null;
  render(false);
}
async function buscarDeNovo(a) {
  a.buscando = true; a.erro = null; a.esperaAte = 0; a.fila = 0;
  render(false);
  let r = null;
  try { r = await window.olho.rebuscar(a.ref, a.linhas.map((l) => ({ ativo: l.ativo, min: l.min }))); } catch (e) { r = { erro: e.message }; }
  a.buscando = false;
  if (ajuste !== a) return;
  if (!r || r.erro) { a.erro = (r && r.erro) || 'não deu pra buscar agora'; render(false); return; }
  aoPreco({ estado: 'ok', ...r });
}

// ---------- ler a tela (Expedição, Ritual, inventário): o preço aparece em cima do jogo ----------
function cartaoTela(curto) {
  const t = telaAtual || {};
  // ler é só pela tecla (uma leitura por aperto): aqui o botão só tira os preços da tela
  let corpo = t.lendo ? '<p class="p-sub">lendo a tela…</p>'
    : t.mostrando || invAtual ? '<div class="centro"><span class="p-botao clic" data-ler="1">Tirar os preços da tela</span></div>' : '';
  if (t.erro) corpo += `<p class="p-erro">${esc(t.erro)}</p>`;
  else if (t.itens) {
    const vistos = new Set();
    const itens = t.itens.filter((x) => { const k = `${x.qtd}x ${x.nome}`; if (vistos.has(k)) return false; vistos.add(k); return true; });
    if (t.mostrando) corpo += `<p class="p-sub tela-ok">${t.ritual ? `Ritual: preço em cima de cada recompensa · mudou a janela? aperte ${esc(tc.precos)} de novo` : `preço ao lado de cada linha · rolou a lista? aperte ${esc(tc.precos)} de novo`}</p>`;
    corpo += itens.length
      ? `<ol class="p-tab tela">${itens.slice(0, curto ? 3 : 8).map((x, i) => `<li class="${i === 0 ? 'melhor' : ''}"><span>${x.qtd > 1 ? `${x.qtd}x ` : ''}${esc(x.nome)}</span><b>${esc(x.txt)}</b></li>`).join('')}</ol>`
      : invAtual ? '' : '<p class="p-sub">não achei nome de item com preço na tela</p>';
  }
  // inventário aberto: o que o desenho reconheceu (moeda, runa...) e o total
  if (invAtual) {
    const it = invAtual.itens || [];
    corpo += `<p class="p-sub tela-ok">inventário: preço em cima de cada casa · sai sozinho${invAtual.marcas ? ` · ${invAtual.marcas} pelo Ctrl+C` : ''}</p>`;
    if (it.length) {
      corpo += `<ol class="p-tab tela">${it.slice(0, curto ? 3 : 6).map((x, i) => `<li class="${i === 0 ? 'melhor' : ''}"><span>${x.qtd > 1 ? `${x.qtd}x ` : ''}${esc(x.nome)}</span><b>${esc(x.txt)}</b></li>`).join('')}</ol>`;
      if (it.length > 1 && invAtual.totalTxt) corpo += `<p class="p-sub">total: <b>${esc(invAtual.totalTxt)}</b></p>`;
    } else if (!invAtual.marcas) corpo += '<p class="p-sub">nenhuma moeda ou runa reconhecida: item raro é no Ctrl+C</p>';
  }
  return cartao(`c-tela${corpo ? '' : ' vazia'}`, '', 'PREÇOS NA TELA', corpo, '', `abra a lista da Expedição, a janela do Ritual ou o inventário e aperte ${esc(tc.precos)} no jogo · o mais valioso fica dourado`);
}
function cartaoTabela() {
  const chips = categorias.map((c) => `<span class="cat clic${c.id === catAtual ? ' ativa' : ''}" data-cat="${esc(c.id)}">${esc(c.rotulo)}</span>`).join('');
  let corpo = `<div class="cats">${chips}</div>`;
  if (!tabelaAtual || tabelaAtual.cat !== catAtual) corpo += '<p class="p-sub">carregando…</p>';
  else if (!tabelaAtual.itens.length) corpo += `<p class="p-erro">${esc(tabelaAtual.erro || 'sem preços agora (o poe.ninja não respondeu)')}</p>`;
  else corpo += `<ol class="p-tab">${tabelaAtual.itens.slice(0, 10).map((x) => `<li><span>${esc(x.nome)}</span><b>${esc(x.txt)}</b></li>`).join('')}</ol>`;
  return cartao('c-tabela', '', 'TABELA DE PREÇOS', corpo, '', 'os mais caros de cada tipo, pelo poe.ninja');
}
function carregarTabela() {
  const cat = catAtual;
  window.olho.tabela(cat).then((t) => { if (t && cat === catAtual) { tabelaAtual = { ...t, cat }; if (aba === 'precos') render(false); } });
}
function renderPrecos(animar) {
  $('chips').innerHTML = '';
  $('ato-tag').textContent = 'Ctrl+C em cima do item';
  $('ato-tag').classList.remove('previa');
  $('area-nome').textContent = 'Price check';
  $('area-nome').style.fontSize = '';
  $('area-sub').textContent = '';
  $('trilha').innerHTML = '';
  const a = atoAtual();
  barraAto(a && G.atos[a] ? a : null); // só pra % da bolinha do olho
  $('progresso').classList.add('escondido');
  let corpo = '';
  if (!precosLigado) corpo += cartao('c-alerta', '', 'PRICE CHECK DESLIGADO', '<p>Ligue no olho perto do relógio › <b>Price check</b>.</p>');
  if (precoAtual) corpo += cartao('c-preco', '', 'ÚLTIMO ITEM', blocoPreco(precoAtual, true));
  else {
    corpo += cartao('c-preco', '', 'COMO USAR', lista([
      'No jogo, passe o mouse em cima do item.',
      'Aperte **Ctrl+C**: o preço aparece aqui na hora.',
      'Moeda, runa, ômen, essência e único: preço do **poe.ninja**. Item raro: busca no **site de trade** com os mods dele.',
      `Com o **inventário** ou a janela do **Ritual** abertos, **${tc.precos}** põe o preço em cima de cada moeda, runa e ômen. O Ctrl+C num item deixa o preço em cima dele.`,
    ], true));
  }
  // a Expedição aparece também no modo compacto (é o que mais se usa jogando)
  if (modo.compacto) corpo += cartaoTela(true);
  if (!modo.compacto) {
    corpo += cartaoTela();
    corpo += cartaoTabela();
    if (historico.length > 1) {
      corpo += cartao('c-hist', '', 'ÚLTIMOS ITENS', `<ul class="p-hist">${historico.slice(1, 6).map((p, i) => `<li class="clic" data-hist="${i + 1}"><span>${esc(nomeItem(p))}</span><b>${esc(valorCurto(p))}</b></li>`).join('')}</ul>`, '', 'clique pra ver de novo');
    }
  }
  const c = $('conteudo');
  c.innerHTML = corpo;
  if (animar) {
    c.classList.remove('entrando'); void c.offsetWidth; c.classList.add('entrando');
    const p = $('painel'); p.classList.remove('troca'); void p.offsetWidth; p.classList.add('troca');
  }
  medir();
}
// o aviso do preço (painel recolhido ou na aba Atos): pequeno, meio transparente e some logo
// (o preço já aparece em cima do item). Nome do item numa linha, o preço e quantos à
// venda na outra; o "trade ›" abre a busca no site.
function blocoPrecoCurto(p) {
  const it = p.item || {};
  const cor = COR_RARIDADE[it.raridade] || 'normal';
  let valor = '', sub = '';
  if (p.estado === 'buscando') {
    const espera = p.esperaAte > Date.now();
    valor = `<span class="pc-busca${espera ? ' buscando" data-ate="' + p.esperaAte : ''}">${esc(espera ? textoEspera(p.esperaAte) : p.fila ? `na fila do trade (${p.fila} na frente)…` : 'procurando o preço…')}</span>`;
  } else if (p.erro) valor = `<span class="pc-erro">${esc(p.erro)}</span>`;
  else if (p.fonte === 'ninja') { valor = esc(it.pilha > 1 ? p.totalTxt : p.unitTxt); if (it.pilha > 1) sub = `${esc(p.unitTxt)} cada`; }
  else if (p.fonte === 'ninja-base') {
    const v = p.possiveis || [];
    valor = !v.length ? '<span class="pc-nada">sem preço</span>' : v.length > 1 ? `${esc(v[v.length - 1].txt)} a ${esc(v[0].txt)}` : esc(v[0].txt);
    sub = 'sem identificar';
  } else if (p.fonte === 'trade') {
    if (p.total) { valor = esc(valorTrade(p)); sub = p.poucos && p.total < 5 ? `só ${p.total} à venda` : `${quantos(p)} à venda`; if (p.todos) sub += ', sem automática'; }
    else valor = '<span class="pc-nada">nada parecido à venda</span>';
  } else valor = '<span class="pc-nada">sem preço</span>';
  const link = p.fonte === 'trade' && p.id && !p.erro && p.estado !== 'buscando' ? `<span class="pc-trade clic" data-trade="${esc(p.id)}">trade ›</span>` : '';
  return `<div class="pc r-${cor}"><div class="pc-nome">${esc(it.nome || it.base || 'item')}</div><div class="pc-linha"><b class="pc-valor">${valor}</b>${sub ? `<span class="pc-sub">${sub}</span>` : ''}${link}</div></div>`;
}
// o preço chegou (ou começou a procurar): na aba Preços entra no painel; na aba Atos (ou recolhido) vira o aviso
// pequeno, que some em 6 s (o erro em 8 s; com o mouse em cima, espera ele sair)
let toastPrecoEl = null, toastPrecoTimer = null, toastPrecoMs = 0;
function sumirToastPreco(el, ms) {
  clearTimeout(toastPrecoTimer);
  toastPrecoTimer = setTimeout(() => { el.classList.add('saindo'); setTimeout(() => { el.remove(); medir(); }, 350); }, ms);
}
function toastPreco(p) {
  if (!toastPrecoEl || !toastPrecoEl.isConnected) {
    const el = document.createElement('div');
    el.className = 'toast preco compacto';
    el.addEventListener('mouseenter', () => clearTimeout(toastPrecoTimer));
    el.addEventListener('mouseleave', () => sumirToastPreco(el, Math.min(toastPrecoMs, 2500)));
    toastPrecoEl = el;
    $('toasts').prepend(el);
  }
  toastPrecoEl.classList.remove('saindo');
  toastPrecoEl.innerHTML = blocoPrecoCurto(p);
  medir();
  toastPrecoMs = p.estado === 'buscando' ? 20000 : p.erro ? 8000 : 6000;
  sumirToastPreco(toastPrecoEl, toastPrecoMs);
}
function aoPreco(p) {
  if (!p) return;
  precoAtual = p;
  if (p.estado !== 'buscando') {
    const mesmo = (h) => h.item && p.item && h.item.nome === p.item.nome && h.item.base === p.item.base;
    historico = [p, ...historico.filter((h) => !mesmo(h))].slice(0, 8);
  }
  if (aba === 'precos' && !modo.recolhido) render(p.estado === 'buscando');
  else toastPreco(p);
}
function aoTela(d) {
  if (!d) return;
  // "fim": os preços saíram da tela (o tempo passou, você tirou ou o jogo saiu da frente); a última lista fica no painel
  telaAtual = d.fim ? (telaAtual ? { ...telaAtual, mostrando: false, lendo: false } : null) : d;
  guardarAvisos();
  if (aba === 'precos') render(false);
}

// ---------- avisos ----------
// Os avisos saem da frente durante a foto e enquanto a lista está com os preços: um deles tapava as primeiras linhas da
// Expedição, na foto e na tela. Depois voltam. Aviso novo (ex.: o preço do Ctrl+C) aparece normal.
let tirandoFoto = false;
function guardarAvisos() {
  const guardar = tirandoFoto || !!(telaAtual && (telaAtual.lendo || telaAtual.mostrando));
  for (const t of $('toasts').children) t.classList.toggle('guardado', guardar);
  medir();
}
window.olho.aoFoto((sim) => { tirandoFoto = !!sim; guardarAvisos(); });
function toast(html, cls, ms) {
  const t = document.createElement('div');
  t.className = `toast ${cls || ''}`;
  t.innerHTML = html;
  $('toasts').appendChild(t);
  medir();
  setTimeout(() => { t.classList.add('saindo'); setTimeout(() => { t.remove(); medir(); }, 450); }, ms || 9000);
}

// aviso ao entrar numa área: o que tem pra fazer aqui, em uma olhada
function avisoEntrada(r) {
  const a = comVariante(r.a);
  const ato = G.atos[r.ato] || {};
  const ts = (a.fazer || []).filter((t) => !t.nota);
  const falta = ts.filter((t) => !estaFeito(t, r.ato));
  const partes = [];
  if (ts.length) partes.push(falta.length ? `${falta.length} ${falta.length > 1 ? 'tarefas' : 'tarefa'} aqui` : 'tudo feito aqui ✓');
  const premios = [...new Set(falta.filter((t) => t.q && t.q !== 'main' && !t.opc).map((t) => (ato.missoes || {})[t.q]).filter((m) => m && m.premio).map((m) => m.premio))];
  if (premios.length) partes.push(`vale: <span class="premio">${premios.map(esc).join(', ')}</span>`);
  const chefe = a.chefe ? [].concat(a.chefe).map((b) => b.nome.split(',')[0]).join(', ') : '';
  if (chefe) partes.push(`chefe: ${esc(chefe)}`);
  const linha2 = partes.length ? `<br><span class="mini">${partes.join(' · ')}</span>` : '';
  if (a.toast) return `${fmt(a.toast.replace(/<\/?b>/g, '**'))}${linha2}`;
  return `<b>${esc(a.nome)}</b>${a.resumo ? `<br>${fmt(a.resumo)}` : ''}${linha2}`;
}

// se o painel não cabe (sem descer sobre o globo de vida), aperta o texto e esconde o menos importante, em degraus
// folga = o espaço em volta do lugar do olho (main.js e lugar.js). suave = cabe sem subir a janela; alto = a tela toda, subindo
let folga = { esq: 0, dir: 2000, acima: 0, abaixo: 2000, alto: 800, suave: 800 };
const DEGRAUS = ['denso', 'denso2', 'denso3', 'denso4']; // o 4 (sem tabela, sem rota) só quando nem a tela toda dá
function ajustarDensidade() {
  const b = document.body.classList, p = $('painel');
  b.remove(...DEGRAUS); p.style.zoom = '';
  if (modo.recolhido) return;
  const cabe = (limite) => $('raiz').offsetHeight + 2 <= limite;
  const tentar = (limite, ate = DEGRAUS.length) => {
    b.remove(...DEGRAUS);
    if (cabe(limite)) return true;
    for (const d of DEGRAUS.slice(0, ate)) { b.add(d); if (cabe(limite)) return true; }
    return false;
  };
  // nos Preços o que interessa é ver tudo: usa logo a altura toda. Nos Atos, primeiro tenta ficar onde a pessoa pôs
  if (aba !== 'precos' && folga.suave < folga.alto && tentar(folga.suave, 3)) return;
  if (tentar(folga.alto)) return;
  // nem apertado coube (tela pequena, painel grande): encolhe o painel inteiro. Cortar, nunca
  for (let z = 0.95; z > 0.44; z -= 0.05) { p.style.zoom = z.toFixed(2); if (cabe(folga.alto)) return; }
}

// os avisos flutuam por cima do painel, logo abaixo do nome da área, sem esticar a janela
function medir() {
  requestAnimationFrame(() => {
    ajustarDensidade();
    const raiz = $('raiz'), ts = $('toasts'), corpo = document.body.classList;
    const temAviso = !!ts.querySelector('.toast:not(.guardado)');
    let alt, pos, vista;
    if (modo.recolhido) {
      // recolhido: o aviso aparece AO LADO do olho, na altura dele (o olho não sai do lugar), e o olho olha pra ele.
      // Perto da borda direita ele abre pra esquerda; perto do pé da tela, sobe
      const l = window.lugar.recolhido(folga, temAviso ? { h: ts.offsetHeight } : null, document.body.offsetWidth);
      corpo.toggle('aviso-esq', l.lado === 'esq');
      raiz.style.left = `${l.dx}px`; raiz.style.top = `${l.dy}px`;
      ts.style.top = `${l.avisoTopo - l.dy}px`;
      // a pontinha de cada aviso aponta pro meio do olho, mesmo quando ele escorregou pra caber na tela
      for (const x of ts.querySelectorAll('.toast')) x.style.setProperty('--seta', `${Math.round(window.lugar.OLHO / 2 - (l.avisoTopo - l.dy) - x.offsetTop)}px`);
      $('bolha').style.setProperty('--olhar', !temAviso ? '0px' : l.lado === 'esq' ? '-7px' : '7px');
      alt = l.alt; pos = { dx: l.dx, dy: l.dy, aberto: false };
      vista = { x: l.dx, y: l.dy, r: l.dx + raiz.offsetWidth, b: l.dy + raiz.offsetHeight };
      if (temAviso) {
        const a = { x: l.dx + ts.offsetLeft, y: l.avisoTopo };
        vista = { x: Math.min(vista.x, a.x), y: Math.min(vista.y, a.y), r: Math.max(vista.r, a.x + ts.offsetWidth), b: Math.max(vista.b, a.y + ts.offsetHeight) };
      }
    } else {
      corpo.remove('aviso-esq');
      raiz.style.left = ''; raiz.style.top = '';
      const topo = $('cabeca-area').getBoundingClientRect().bottom - raiz.getBoundingClientRect().top + 4;
      ts.style.top = `${Math.round(topo)}px`;
      $('bolha').style.setProperty('--olhar', '0px');
      alt = Math.max(raiz.offsetHeight, temAviso ? ts.offsetTop + ts.offsetHeight + 6 : 0) + 2;
      pos = { dx: 0, dy: 0, aberto: true };
      vista = { x: 0, y: 0, r: Math.max(raiz.offsetWidth, temAviso ? ts.offsetLeft + ts.offsetWidth : 0), b: alt };
    }
    if (window.olho) window.olho.altura(alt, pos);
    // a parte da janela que aparece de verdade (recolhido = só a bolinha): o "ler a tela" só tapa isso
    if (window.olho && window.olho.caixa) window.olho.caixa(Math.ceil(vista.r - vista.x) + 4, Math.ceil(vista.b - vista.y), vista.x, vista.y);
  });
}
new ResizeObserver(medir).observe($('raiz'));

// ---------- mouse: só os botões, o topo e as tarefas "pegam" o clique; o resto passa pro jogo ----------
// A janela não rouba o foco do jogo, e por isso o Windows engole o "apertar" do clique (mousedown):
// só o "soltar" (mouseup) chega. Então: botão e tarefa agem no soltar; arrastar começa quando o mouse
// se mexe com o botão segurado em cima do topo, e termina no soltar.
let sobre = false, arrastando = false, inicioArrasto = null, ultimoSoltar = 0;
const debug = /[?&]debug/.test(location.search);
if (debug) {
  for (const ev of ['mousedown', 'mouseup', 'click', 'mouseleave', 'mouseenter']) {
    document.addEventListener(ev, (e) => console.log(`${ev} b=${e.buttons} ${e.target && e.target.id} ${e.screenX},${e.screenY}`), true);
  }
}
const perto = (e, sel) => (e.target && e.target.closest ? e.target.closest(sel) : null);
function setSobre(v) { if (v !== sobre) { sobre = v; window.olho.interativo(v); } }
function comecarArrasto(e, alvo) {
  arrastando = true; inicioArrasto = { x: e.screenX, y: e.screenY, alvo };
  document.body.classList.add('arrastando');
  window.olho.arrastar(true);
  if (debug) console.log('arrasto: começou');
}
function pararArrasto() {
  if (!arrastando) return;
  arrastando = false; inicioArrasto = null;
  document.body.classList.remove('arrastando');
  window.olho.arrastar(false);
  if (debug) console.log('arrasto: parou');
}
let segurando = null; // 1º movimento com o botão apertado: só vira arrasto depois de 4 px (senão é clique)
document.addEventListener('mousemove', (e) => {
  if (arrastando) { if (!(e.buttons & 1)) pararArrasto(); return; }
  setSobre(!!perto(e, '.clic'));
  const alvo = perto(e, '.arrasta');
  if (!(e.buttons & 1) || !alvo || perto(e, '.bt')) { segurando = null; return; }
  if (!segurando) { segurando = { x: e.screenX, y: e.screenY }; return; }
  if (Math.hypot(e.screenX - segurando.x, e.screenY - segurando.y) > 4) { segurando = null; comecarArrasto(e, alvo); }
});
document.addEventListener('mouseleave', () => { if (!arrastando) setSobre(false); });
document.addEventListener('mousedown', (e) => { if (e.button === 0) e.preventDefault(); });
document.addEventListener('mouseup', (e) => {
  if (e.button !== 0) return;
  segurando = null;
  if (arrastando) { pararArrasto(); ultimoSoltar = Date.now(); setSobre(!!perto(e, '.clic')); return; }
  if (Date.now() - ultimoSoltar < 150) return;
  ultimoSoltar = Date.now();
  const bt = perto(e, '.bt');
  if (bt) { window.olho.botao(bt.dataset.b); return; }
  if (perto(e, '#bolha')) { window.olho.botao('abrir'); return; }
  const ab = perto(e, '[data-aba]');
  if (ab) { if (ab.dataset.aba !== aba) window.olho.botao(`aba:${ab.dataset.aba}`); return; }
  const barra = perto(e, '[data-barra]');
  if (barra) { const r = barra.querySelector('.aj-trilho').getBoundingClientRect(); porPct(50 + ((e.clientX - r.left) / r.width) * 50); return; }
  const aj = perto(e, '[data-aj]');
  if (aj) { acaoAjuste(aj.dataset.aj); return; }
  if (perto(e, '[data-detalhe]')) {
    const a = ajusteDe(precoAtual);
    if (a) a.aberto = true;
    if (aba !== 'precos' || modo.recolhido) window.olho.botao('aba:precos'); else render(false);
    return;
  }
  const tr = perto(e, '[data-trade]');
  if (tr) { window.olho.botao(`trade:${tr.dataset.trade}`); return; }
  const ct = perto(e, '[data-cat]');
  if (ct) { catAtual = ct.dataset.cat; carregarTabela(); render(false); return; }
  if (perto(e, '[data-ler]')) { window.olho.botao('tela-parar'); return; }
  const hs = perto(e, '[data-hist]');
  if (hs) { const p = historico[+hs.dataset.hist]; if (p) { historico = [p, ...historico.filter((h) => h !== p)]; precoAtual = p; render(true); } return; }
  const fx = perto(e, '[data-faltou]');
  if (fx) { abrirFaltou(+fx.dataset.faltou); return; }
  const li = perto(e, '.tarefa');
  if (li && li.dataset.id && !previa) alternarTarefa(li.dataset.id);
});

// ---------- eventos ----------
async function aplicar(d) {
  const antesArea = est.area;
  const antesNivel = est.nivel;
  est = { ...est, ...d };
  if (ehPrint && d.prog) prog = { feitos: d.prog.feitos || {}, atual: d.prog.atual || {} };
  else if (d.perso !== undefined) await carregarProg();
  if (d.tipo === 'area' && d.area !== antesArea) {
    previa = null;
    faltou = null; faltouIds = null;
    if (ehPrint && est.faltou) { faltou = est.faltou; faltouIds = idsFaltando(faltou); }
    const r = acharArea(est.area, est.nome);
    const chave = est.area;
    render(true);
    if (r && r.a.tipo !== 'liga' && chave !== ultimaChave && !ehPrint) toast(avisoEntrada(r), 'dica', 11000);
    avisoAtoAnterior(r ? r.ato : atoAtual());
    ultimaChave = chave;
    return;
  }
  // subir de nível não dá aviso: dica de árvore depende da build de cada um
  if (d.tipo === 'nome' || d.tipo === 'conquista' || d.tipo === 'perso') { render(false); return; }
  render(d.tipo === 'area');
}

function navegar(d) {
  const base = previa || est.area;
  const r = acharArea(base);
  let atoN = r ? r.ato : atoAtual();
  if (!G.atos[atoN]) atoN = +Object.keys(G.atos)[0];
  const ato = G.atos[atoN];
  if (!ato || !ato.ordem) return;
  const i = r ? ato.ordem.indexOf(r.id) : -1;
  const n = i + d;
  let alvo;
  if (n >= ato.ordem.length) alvo = G.atos[atoN + 1] ? G.atos[atoN + 1].ordem[0] : ato.ordem[ato.ordem.length - 1];
  else if (n < 0) alvo = G.atos[atoN - 1] ? G.atos[atoN - 1].ordem[G.atos[atoN - 1].ordem.length - 1] : ato.ordem[0];
  else alvo = ato.ordem[n];
  previa = alvo === est.area ? null : alvo;
  faltou = null; faltouIds = null;
  clearTimeout(previaTimer);
  previaTimer = setTimeout(() => { previa = null; render(true); }, 25000);
  render(true);
}

window.olho.aoEstado(aplicar);
window.olho.aoModo((m) => {
  if (m.folga) folga = m.folga;
  modo = { ...modo, mover: m.mover, compacto: m.compacto, recolhido: !!m.recolhido };
  const trocou = m.aba && m.aba !== aba;
  if (m.aba) aba = m.aba;
  if (trocou && aba === 'precos') carregarTabela();
  render(!!trocou);
});
window.olho.aoNavegar(navegar);
window.olho.aoOcr(aoOcr);
window.olho.aoPreco(aoPreco);
window.olho.aoTela(aoTela);
// "Buscar de novo" esperando a vez na fila do trade ou o cooldown: o botão mostra quanto falta
window.olho.aoRebuscarEspera((d) => {
  if (!ajuste || !ajuste.buscando || !d) return;
  ajuste.esperaAte = d.esperaAte || 0; ajuste.fila = d.fila || 0;
  if (aba === 'precos' && !modo.recolhido) render(false);
});
// preços do inventário: chega a cada 1,5 s enquanto ele está aberto; só redesenha o painel quando muda
let invChave = '';
window.olho.aoInventario((d) => {
  const k = JSON.stringify(d);
  if (k === invChave) return;
  invChave = k;
  invAtual = d;
  if (aba === 'precos') render(false);
});
window.olho.aoAviso((msg, ms) => toast(`<b>Olho de Gato</b><br>${esc(msg)}`, 'dica', ms || 14000));
// Ctrl+Shift+E com o painel fechado ou na aba Atos: se não achou a lista, avisa (senão parece que não fez nada)
window.olho.aoTelaAviso((msg) => { if (!(aba === 'precos' && !modo.recolhido)) toast(`<b>Preços na tela</b><br>${esc(msg)}`, 'dica', 6000); });
window.olho.inicio().then(async (s) => {
  ehPrint = !!s.print;
  tc = { ...tc, ...s.teclas };
  if (s.folga) folga = s.folga;
  aba = s.aba || 'atos';
  categorias = s.categorias || [];
  precosLigado = s.precos !== false;
  if (aba === 'precos' || ehPrint) carregarTabela();
  document.body.classList.toggle('print', ehPrint);
  modo = { mover: !!s.mover, compacto: !!s.compacto, recolhido: !!s.recolhido };
  est = { ...est, ...s };
  await carregarProg();
  render(true);
  if (!ehPrint) {
    if (s.primeira) {
      toast('<b>Bem-vindo ao Olho de Gato</b><br>1. Deixe o PoE2 em <b>Windowed Fullscreen</b> (Options › Graphics › Display Mode).<br>2. Passe o mouse num item e aperte <b>Ctrl+C</b> pra ver o preço.<br>3. O menu fica no <b>olho perto do relógio</b> do Windows (botão direito).', '', 40000);
    } else toast('<b>O Olho de Gato está de olho</b><br><b>Arraste</b> pelo topo e <b>clique</b> nas tarefas pra marcar.', '', 9000);
    const r = acharArea(est.area, est.nome);
    avisoAtoAnterior(r ? r.ato : atoAtual());
  }
});
