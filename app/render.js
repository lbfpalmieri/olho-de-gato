/* Olho de gato: tela do overlay. Os dados de cada área ficam em dados/ato1.js a ato6.js */
const G = window.GUIA || { atos: {}, nomes: {}, arvore: [] };
const $ = (id) => document.getElementById(id);

let est = { vistas: [], conquistas: [] };
let modo = { mover: false, recolhido: false };
let fechados = new Set(); // os quadros que a pessoa fechou clicando no título (abas Mapas e Preços)
let previa = null;
let ultimaChave = '';
let ehPrint = false;
// progresso do personagem: feitos[id] = 'm' (você marcou), 'o' (o jogo mostrou), 0 (você desmarcou)
let prog = { feitos: {}, atual: {} };
let persoCarregado = undefined;
let faltouIds = null;   // tarefas que faltavam quando a lista "O que falta" abriu (o que você marcar fica riscado, pra poder desfazer)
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
let verMods = false;       // a lista dos mods do último item (tier e rolagem) aberta
let diario = null;         // diário de mapas (mapas.js): null = desligado nos Ajustes
let perigos = new Set();   // mods de waystone que você marcou como perigosos
let versao = '';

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
  const n = (G.nomes && G.nomes[id] && G.nomes[id].nome) || id;
  return ehMapa(id) && n === id ? id.replace(/^Map/, '').replace(/_.*$/, '').replace(/([a-z])([A-Z])/g, '$1 $2') : n; // mapa sem nome no guia: MapVaalFoundry vira Vaal Foundry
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
  const naoAchei = () => { if (!ehPrint) toast('<b>Missões</b><br>Não achei a lista de missões na tela. Ela fica embaixo do minimapa, e o jogo precisa estar em inglês.', 'dica so-pt', 7000); };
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
  if (!ehPrint) toast(`<b>Missões lidas</b><br>${abertas.size === 1 ? '1 missão na tela' : `${abertas.size} missões na tela`}: o guia foi atualizado.`, 'dica so-pt', 4000);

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
      if (novas.some((t) => t.q === q && numAtoDaTarefa(t) === partes(k).atoN)) toast(`<b>Missão concluída ✓</b><br>${esc(m.nome)}${m.premio ? ` · <span class="premio">${esc(m.premio)}</span>` : ''}`, 'dica so-pt', 9000);
    }
  }
  nomeDaAba();
}

// ---------- pedaços de tela ----------
const ic = (nome) => `<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><use href="#i-${nome}"/></svg>`;
const marca = (sim) => `<span class="marca${sim ? ' on' : ''}">${ic('ok')}</span>`;
// quadro: ícone (os desenhos estão no index.html), título, conteúdo e uma palavra à direita
function cartao(cls, icone, titulo, corpo, extra) {
  return `<section class="cartao ${cls}"><h3>${icone ? ic(icone) : ''}${esc(titulo)}${extra ? `<span class="extra">${extra}</span>` : ''}</h3>${corpo}</section>`;
}
// quadro que abre e fecha no título. chave = o nome dele na lista guardada dos fechados
const soNoItem = new Set(), itemNaFrente = () => aba === 'precos' && !!precoAtual && precoAtual.fonte === 'trade' && !!precoAtual.ref;
const estaFechado = (k) => (k.startsWith('abre') ? !abertos.has(k) : fechados.has(k) || (itemNaFrente() && !soNoItem.has(k)));
const abertos = new Set(); // os que nascem fechados ("abre...") e a pessoa abriu
function dobra(chave, cls, icone, titulo, corpo, extra) {
  const f = estaFechado(chave);
  return `<section class="cartao ${cls} dobra${f ? ' fechado' : ''}"><h3 class="clic" data-dobra="${chave}">${icone ? ic(icone) : ''}${esc(titulo)}${extra ? `<span class="extra">${extra}</span>` : ''}${ic('seta').replace('class="i"', 'class="i vira"')}</h3>${f ? '' : corpo}</section>`;
}
const lista = (itens) => `<ul class="pontinhos">${itens.map((i) => `<li>${fmt(typeof i === 'string' ? i : i.t)}</li>`).join('')}</ul>`;

// lista de tarefas: a caixinha, o texto, o prêmio e a explicação. A linha inteira marca.
// curta (na lista "O que falta") = a explicação fica atrás do botão com a setinha
function listaTarefas(itens, atoN, curta) {
  const missoes = (G.atos[atoN] || {}).missoes || {};
  const tarefas = itens.filter((x) => !x.nota);
  const atuais = new Set(Object.values(prog.atual || {}));
  const proxima = curta ? null : tarefas.find((t) => !estaFeito(t, atoN) && atuais.has(t.id)) || tarefas.find((t) => !estaFeito(t, atoN));
  const comSelo = new Set(); // o prêmio aparece uma vez por missão, na primeira tarefa que falta
  const lis = itens.map((it) => {
    if (it.nota) return `<li class="nota">${ic('info')}<span>${fmt(it.t)}</span></li>`;
    const feito = estaFeito(it, atoN), aberta = curta && explicadas.has(it.id);
    const m = missoes[it.q], premio = m && m.premio && !comSelo.has(it.q);
    if (!feito && premio) comSelo.add(it.q);
    const selo = feito ? '' : it.selo ? `<span class="selo">${esc(it.selo)}</span>` : it.opc && !curta ? '<span class="selo opc">opcional</span>' : premio ? `<span class="selo">${esc(m.premio)}</span>` : '';
    const cls = ['tarefa', 'clic', feito ? 'feito' : '', it === proxima ? 'proxima' : '', aberta ? 'aberta' : ''].filter(Boolean).join(' ');
    const temD = it.d && !feito;
    return `<li class="${cls}" data-id="${esc(it.id)}">${marca(feito)}<span class="tt">${fmt(it.t)}${selo ? ` ${selo}` : ''}</span>${temD && curta ? `<span class="botao ico peq abre clic" data-explica="${esc(it.id)}" title="${aberta ? 'Fechar a explicação' : 'Ver a explicação'}">${ic('seta')}</span>` : ''}${temD && (!curta || aberta) ? `<span class="d">${fmt(it.d)}</span>` : ''}</li>`;
  });
  return `<ul class="tarefas">${lis.join('')}</ul>`;
}
const explicadas = new Set(); // tarefas com a explicação aberta na lista "O que falta"

function itemRecompensa(r) {
  if (typeof r === 'string') return `<li>${ic('premio')}<span class="txt">${fmt(r)}</span></li>`;
  return `<li>${ic('premio')}<span class="txt">${fmt(r.t)}${r.perm ? ' <span class="selo">permanente</span>' : ''}${r.escolha ? `<div class="escolha">Escolha: ${fmt(r.escolha)}</div>` : ''}</span></li>`;
}
// permanentes do ato: com ✓ quando a missão (ou a tarefa) daquele prêmio já foi feita
function itemPermanente(r, atoN) {
  let feito = false;
  if (r.q) { const ts = tarefasDoAto(atoN).filter((t) => t.q === r.q); feito = ts.length > 0 && ts.every((t) => estaFeito(t, atoN)); }
  if (r.tarefa) { const x = tarefaPorId(r.tarefa); feito = !!(x && estaFeito(x.t, x.ato)); }
  return `<li class="${feito ? 'feito' : ''}">${ic(feito ? 'ok' : 'premio')}<span class="txt">${fmt(r.t)}</span></li>`;
}

// o ato numa linha: um pedaço por área, e quanto já foi feito
function trilha(atoN, aqui) {
  const ato = G.atos[atoN], p = pctAto(atoN);
  if (!ato || !ato.ordem || !p) return '';
  const pontos = ato.ordem.map((id) => `<i class="ponto${id === aqui ? (previa ? ' previa' : ' aqui') : vistoArea(ato, id) ? ' vista' : ''}" title="${esc(nomeDe(id))}"></i>`).join('');
  return `<div class="pontos">${pontos}</div><span><b>${p.p}%</b> do Ato ${atoN}</span>`;
}

// um texto corrido vira uma frase por linha (ponto final fora de parênteses, seguido de maiúscula)
const frases = (t) => t.split(/(?<=[.!?])\s+(?=[A-ZÀ-Ú+*])/).filter(Boolean);
// a vista "Ato inteiro": a dica, os prêmios que ficam pra sempre e as áreas na ordem (clicar numa abre o guia dela)
function resumoAto(atoN, aquiId) {
  const ato = G.atos[atoN];
  if (!ato) return '';
  let h = '';
  if (ato.permanentes && ato.permanentes.length) h += cartao('c-premio', '', 'Prêmios que ficam pra sempre', `<ul class="linhas">${ato.permanentes.map((r) => itemPermanente(r, atoN)).join('')}</ul>`);
  if (ato.dica) h += cartao('c-dica', '', 'Bom saber', lista(frases(ato.dica)));
  if (ato.ordem) {
    const itens = ato.ordem.map((id, n) => {
      const a = ato.areas[id] || {}, visto = vistoArea(ato, id);
      const falta = tarefasDaArea(a).filter((t) => !t.opc && !estaFeito(t, atoN)).length;
      const pronto = visto && !falta && id !== aquiId, sub = [a.curto ? esc(a.curto) : '', visto && falta && id !== aquiId ? `<span class="sobra">falta ${falta}</span>` : ''].filter(Boolean).join(' · ');
      return `<li class="clic ${id === aquiId ? 'agora' : pronto ? 'feito' : ''}" data-area="${esc(id)}"><span class="n">${pronto ? ic('ok') : n + 1}</span><span class="txt">${esc(a.nome || id)}${sub ? `<small>${sub}</small>` : ''}</span>${ic('seta').replace('class="i"', 'class="i ir"')}</li>`;
    });
    h += cartao('c-rota', '', 'Áreas, na ordem', `<ol class="rota">${itens.join('')}</ol>`);
  }
  return h;
}

function cartaoFazer(a, atoN, titulo) {
  if (!a.fazer || !a.fazer.length) return '';
  const ts = a.fazer.filter((x) => !x.nota), feitas = ts.filter((t) => estaFeito(t, atoN)).length;
  return cartao('c-fazer', '', titulo || 'O que fazer aqui', listaTarefas(a.fazer, atoN), ts.length ? `${feitas} de ${ts.length}` : '');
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
// como chegar no mapa, quando não é só abrir o waypoint dele (aí volta vazio)
function comoIr(atoN, id, a) {
  const ato = G.atos[atoN], outro = atoN !== atoAtual();
  if (a.chegar) return a.chegar.replace(/^Waypoint › /, outro ? `Waypoint, aba do Ato ${atoN} › ` : 'Waypoint › ');
  if (/sem waypoint/i.test(a.curto || '') && a.tipo !== 'cidade') {
    const i = ato.ordem.indexOf(id), antes = i > 0 ? ato.ordem[i - 1] : null;
    return `Não tem waypoint: entre por **${nomeDe(antes)}**${outro ? ` (aba do Ato ${atoN})` : ''}`;
  }
  return '';
}
function grupoFaltou(atoN, g) {
  const resolvido = g.ts.every((t) => estaFeito(t, atoN)), como = resolvido ? '' : comoIr(atoN, g.id, g.a);
  return cartao('c-lugar', resolvido ? 'ok' : 'pino', g.a.nome || g.id, `${como ? `<p class="dizer">${fmt(como)}</p>` : ''}${listaTarefas(g.ts, atoN, true)}`, resolvido ? 'feito' : como ? '' : g.a.tipo === 'cidade' ? 'cidade' : 'waypoint');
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
// a vista "O que falta": por lugar, uma linha por tarefa. As opcionais ficam fechadas num quadro só
function telaFaltou(atoN, aqui) {
  const atual = atoN === atoAtual() && !noEndgame();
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
  const pr = [...new Set(obrig.flatMap((g) => g.ts).filter((t) => t.q && t.q !== 'main' && !estaFeito(t, atoN)).map((t) => (G.atos[atoN].missoes || {})[t.q]).filter((m) => m && m.premio).map((m) => m.premio))];
  let h = '';
  if (pr.length) h += cartao('c-premio', 'premio', 'Prêmios que você ainda não pegou', `<div class="selos">${pr.map((x) => `<span class="selo">${esc(x)}</span>`).join('')}</div>`);
  h += obrig.map((g) => grupoFaltou(atoN, g)).join('');
  if (opc.length) h += dobra(`abre-opc${atoN}`, 'c-opc', '', 'Opcionais', opc.map((g) => `<p class="dizer lugar"><b>${esc(g.a.nome || g.id)}</b>${comoIr(atoN, g.id, g.a) ? `<br>${fmt(comoIr(atoN, g.id, g.a))}` : ''}</p>${listaTarefas(g.ts, atoN, true)}`).join(''), String(opc.reduce((s, g) => s + g.ts.length, 0)));
  const dizer = !falta ? (atual ? 'Nada ficou pra trás até aqui.' : `Tudo do Ato ${atoN} está feito.`) : `${falta === 1 ? 'Ficou 1 tarefa' : `Ficaram ${falta} tarefas`} ${atual ? 'nas áreas por onde você já passou' : 'pra trás'}.`;
  return { corpo: h, dizer: dizer + (atual && adiante ? ` Mais ${adiante} nas próximas áreas.` : '') };
}
// ao entrar num ato novo: avisa se o anterior ficou com tarefa (uma vez por ato, por sessão)
function avisoAtoAnterior(atoN) {
  if (!atoN || ehPrint) return;
  for (const x of atosComFalta()) {
    if (x.n >= atoN || avisados.has(x.n)) continue;
    avisados.add(x.n);
    const pr = premiosQueFaltam(x.n);
    toast(`<b>${x.falta === 1 ? 'Ficou 1 tarefa' : `Ficaram ${x.falta} tarefas`} pra trás no Ato ${x.n}</b>${pr.length ? `<div class="premio">${pr.map(esc).join(', ')}</div>` : ''}<div class="acoes"><span class="botao peq forte clic" data-faltou="${x.n}">Ver o que falta</span></div>`, 'so-pt', 14000);
  }
}

// a vista "Nesta área"
function telaArea(a, atoN) {
  let h = '';
  if (a.alerta) h += cartao('c-alerta', 'aviso', 'Atenção', `<p>${fmt(a.alerta)}</p>`);
  h += cartaoFazer(a, atoN, a.tipo === 'cidade' ? 'O que fazer na cidade' : '');
  if (a.caminho && a.caminho.length) h += cartao('c-caminho', 'rota', 'Como achar o caminho', lista(a.caminho));
  if (a.chefe) for (const b of [].concat(a.chefe)) h += cartao('c-chefe', 'chefe', b.nome, lista(b.dicas || []), 'chefe');
  if (a.recompensa && a.recompensa.length) h += cartao('c-recompensa', '', 'O que você ganha', `<ul class="linhas">${a.recompensa.map(itemRecompensa).join('')}</ul>`);
  if (a.depois) h += cartao('c-depois', 'seta', 'Depois', `<p>${fmt(a.depois)}</p>`);
  if (a.pular && a.pular.length) h += dobra('abre-pular', 'c-pular', '', 'Pode pular', lista(a.pular), String(a.pular.length));
  return h;
}

// o nível da área e o seu, com aviso quando a diferença tira experiência
function chips() {
  let h = '';
  const id = previa || est.area || '';
  const r = acharArea(id);
  const cidade = /^Hideout|_town$|Town$/i.test(id) || (r && r.a.tipo === 'cidade');
  const nA = cidade ? null : previa ? (r || {}).a?.nivel : est.nivelArea;
  if (nA) h += `<span>Área nível <b>${nA}</b></span>`;
  if (est.nivel) {
    let cls = '', nota = '';
    if (nA) {
      const margem = 3 + Math.floor(est.nivel / 16), d = est.nivel - nA;
      if (d < -margem) { cls = 'ruim'; nota = ', abaixo'; } else if (d > margem) { cls = 'medio'; nota = ', acima'; }
    }
    h += `<span class="${cls}">Você <b>${est.nivel}</b>${nota}</span>`;
  }
  $('chips').innerHTML = h;
}

// ---------- a aba Atos: três vistas (Nesta área, O que falta, Ato inteiro) ----------
let vista = 'agora', atoVisto = null; // atoVisto = o ato escolhido nas vistas "O que falta" e "Ato inteiro"
const listaDosAtos = () => Object.keys(G.atos).map(Number).sort((a, b) => a - b);
// a área de agora no guia, e o ato que vale quando a pessoa não escolheu nenhum
function ondeEstou() {
  const id = previa || est.area || '';
  const fora = !id || est.semLog || (noEndgame() && !previa && foraDaCampanha(id));
  const r = fora && !previa ? null : acharArea(id, previa ? null : est.nome);
  const ns = listaDosAtos(), n = r ? r.ato : fora ? null : numAto(id) || atoAtual();
  return { r, ato: ns.includes(n) ? n : (atosComFalta()[0] || {}).n || (ns.includes(atoAtual()) ? atoAtual() : ns[0]) };
}
const daArea = () => (previa ? null : (acharArea(est.area, est.nome) || {}).id);
// quantas tarefas ficaram pra trás: no ato de agora, só as áreas que você já deixou; nos outros, tudo
function pendentes(n) {
  if (n === atoAtual() && !noEndgame()) return contarTras(n, daArea());
  return (atosComFalta().find((x) => x.n === n) || {}).falta || 0;
}
function abrirVista(v, n) {
  vista = v;
  if (v === 'agora') { atoVisto = null; previa = null; } else {
    const d = ondeEstou().ato;
    atoVisto = n || (v === 'falta' && !pendentes(d) ? listaDosAtos().find(pendentes) : null) || d;
    faltouIds = idsFaltando(atoVisto); // o que você marcar com a lista aberta fica riscado, pra poder desfazer
  }
  render(true);
}
function telaAtos() {
  const { r, ato } = ondeEstou(), v = vista === 'agora' && !r ? 'ato' : vista;
  const n = v === 'agora' ? ato : atoVisto || ato, aqui = daArea();
  const total = listaDosAtos().reduce((s, x) => s + pendentes(x), 0);
  const aba3 = (k, nome, conta) => `<span class="clic${v === k ? ' on' : ''}" data-vista="${k}">${nome}${conta ? `<i class="conta">${conta}</i>` : ''}</span>`;
  $('vistas').innerHTML = `<div class="seg">${r ? aba3('agora', 'Nesta área') : ''}${aba3('falta', 'O que falta', total)}${aba3('ato', 'Ato inteiro')}</div>`;
  $('trilha').innerHTML = trilha(n, r ? r.id : null);
  if (v === 'agora') {
    const a = comVariante(r.a), ordem = (G.atos[r.ato] || {}).ordem || [], i = ordem.indexOf(r.id);
    const tag = previa ? `Ato ${r.ato} · você não está aqui` : `Ato ${r.ato}${a.tipo === 'cidade' ? ' · Cidade' : a.tipo === 'liga' ? ' · Batalha da liga' : i >= 0 ? ` · Área ${i + 1} de ${ordem.length}` : ''}`;
    return { tag, nome: a.nome, sub: a.resumo || '', corpo: (previa ? '<div class="acoes"><span class="botao clic" data-vista="agora">Voltar para onde estou</span></div>' : '') + telaArea(a, r.ato) };
  }
  const atos = `<div class="seg atos">${listaDosAtos().map((x) => `<span class="clic${x === n ? ' on' : ''}${v === 'falta' && pendentes(x) ? ' tem' : ''}" data-ato="${x}">Ato ${x}</span>`).join('')}</div>`;
  if (v === 'falta') { const f = telaFaltou(n, aqui); return { nome: `O que falta no Ato ${n}`, sub: f.dizer, corpo: atos + f.corpo }; }
  const p = pctAto(n);
  const cego = est.semLog ? '<div class="cartao c-aviso"><p>O Olho não está lendo o registro do jogo, então ele não sabe em que área você está. Marque as tarefas à mão ou ligue a leitura.</p><div class="acoes"><span class="botao bt clic" data-b="ajustes">Abrir os Ajustes</span></div></div>' : '';
  return { nome: `Ato ${n}`, sub: p ? `${p.f} de ${p.n} tarefas feitas` : '', corpo: atos + cego + resumoAto(n, aqui) };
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
// o balãozinho do olho: some com o menu aberto, porque o Windows põe ele em cima do menu
function dicaDoOlho() { $('bolha').title = menuEl ? '' : `${noEndgame() ? 'Endgame (Atlas) · c' : 'C'}lique pra abrir · arraste pra mover`; }
// a gema (painel recolhido): na campanha, a % do ato no aro; no endgame, só a gema
function bolha(p) {
  const b = $('bolha');
  const fim = noEndgame();
  b.classList.toggle('endgame', fim);
  dicaDoOlho();
  $('bolha-pct').textContent = fim || !p ? '' : `${p.p}%`;
  b.style.setProperty('--p', !fim && p ? p.p : 0);
}

// a fenda da gema responde ao price check: abre enquanto procura, fecha e brilha quando acha
let fendaTimer = null;
function fenda(p) {
  const c = document.body.classList, busca = p.estado === 'buscando';
  clearTimeout(fendaTimer);
  c.toggle('procurando', busca); c.toggle('achou', !busca && !p.erro);
  fendaTimer = setTimeout(() => c.remove('procurando', 'achou'), busca ? 40000 : 1600);
}
function aplicarVista(v) {
  if (!v) return;
  document.documentElement.style.setProperty('--fundo', v.fundo);
  document.body.classList.toggle('calmo', !!v.calmo);
}

// as teclas em uso (dá pra trocar nos Ajustes)
let tc = { precos: 'Ctrl+Shift+E', missoes: 'Ctrl+Shift+Q', mover: 'Ctrl+Shift+M' };
window.olho.aoTeclas((d) => { tc = { ...tc, ...d }; render(false); });
function rodape() {
  const r = $('rodape');
  const dica = modo.mover ? `Arraste pelo olho lá em cima. <kbd>${esc(tc.mover)}</kbd> trava aqui.`
    : aba === 'precos' || aba === 'mapas' || vista === 'ato' ? '' : 'Clique na tarefa pra marcar';
  r.innerHTML = `<span>${dica}</span><span class="versao">Olho de Gato ${esc(versao)}</span>`;
}

// ---------- diário de mapas (endgame): o tempo, as mortes e o ritmo, pelo arquivo de log do jogo ----------
function relogio(ms) {
  const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), dois = (n) => String(n).padStart(2, '0');
  return h ? `${h}:${dois(Math.floor(s / 60) % 60)}:${dois(s % 60)}` : `${Math.floor(s / 60)}:${dois(s % 60)}`;
}
// relógio que anda sozinho: tempo já contado + desde quando está correndo (0 = parado)
const tempoDe = (base, desde) => relogio(+base + (+desde ? Date.now() - desde : 0));
const andando = (base, desde) => `<span data-rel="${base},${desde}">${tempoDe(base, desde)}</span>`;
const mortesTxt = (n) => `<span class="mortes">${n} ${n === 1 ? 'morte' : 'mortes'}</span>`;
// mapa, esconderijo, cidade ou área que o guia não conhece: aí a aba Atos mostra o ato que a pessoa escolher
function foraDaCampanha(id) {
  if (ehMapa(id) || /^Hideout/i.test(id)) return true;
  const r = acharArea(id, est.nome);
  return !r || r.a.tipo === 'cidade';
}
function telaMapas(id) {
  const d = diario || {}, a = d.atual, s = d.sessao, dentro = !!(a && a.desde && ehMapa(id));
  const nome = dentro && a.nome ? a.nome : /^Hideout/i.test(id) ? 'Seu esconderijo' : est.nome || nomeDe(id);
  let h = '';
  if (!diario) h = cartao('c-mapa', 'info', 'O diário está desligado', '<p>Ele conta o tempo e as mortes de cada mapa lendo o registro do jogo, e essa leitura está desligada.</p><div class="acoes"><span class="botao forte bt clic" data-b="ajustes">Abrir os Ajustes</span></div>');
  else if (!s) h = cartao('c-mapa', 'info', 'Entre num mapa', '<p>O tempo, as mortes e o seu ritmo aparecem aqui sozinhos.</p>');
  else {
    if (a) {
      const lado = [dentro ? 'neste mapa' : `em <b>${esc(a.nome || 'mapa')}</b>`, a.mortes ? mortesTxt(a.mortes) : '', dentro ? (s.media ? `sua média: ${relogio(s.media)}` : '') : `fora há ${andando(0, a.fora)}`].filter(Boolean);
      h += `<section class="cartao c-mapa"><div class="mp-agora"><div class="mp-tempo${dentro ? '' : ' parado'}">${andando(a.dentro, dentro ? a.desde : 0)}</div><div class="mp-lado">${lado.join('<br>')}</div></div></section>`;
    }
    const conta = (v, n) => `<div><b>${v}</b><span>${n}</span></div>`;
    h += dobra('sessao', 'c-sessao', '', s.fim ? 'Última sessão' : 'Esta sessão',
      `<div class="mp-contas">${conta(s.mapas, s.mapas === 1 ? 'mapa' : 'mapas')}${conta(s.media ? relogio(s.media) : '–', 'por mapa')}${conta(s.porHora ? numBR(s.porHora) : '–', 'por hora')}${conta(s.mortes ? `<span class="mortes">${s.mortes}</span>` : 0, s.mortes === 1 ? 'morte' : 'mortes')}</div>`,
      `desde ${new Date(s.em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`);
    if (d.lista && d.lista.length) {
      const maior = Math.max(...d.lista.map((m) => m.dentro));
      const linhas = d.lista.slice(0, 8).map((m) => `<li class="${s.media && m.dentro <= s.media ? 'rapido' : ''}"><span class="nm">${esc(m.nome || 'mapa')} ${m.nivel ? `<i>${m.nivel}</i>` : ''}${m.mortes ? ` ${mortesTxt(m.mortes)}` : ''}</span><span class="br"><i style="transform:scaleX(${(m.dentro / maior).toFixed(3)})"></i></span><span class="tp">${relogio(m.dentro)}</span></li>`);
      h += dobra('ultimos', 'c-ultimos', '', 'Últimos mapas', `<ol class="mp-lista">${linhas.join('')}</ol>`, s.espera ? `${relogio(s.espera)} entre um e outro` : '');
    }
  }
  if (diario && (s || d.desfaz)) h += `<div class="acoes"><span class="botao clic" data-diario="${d.desfaz ? 'volta' : 'zerar'}">${d.desfaz ? 'Desfazer o recomeço' : 'Recomeçar a contagem'}</span></div>`;
  if (!diario) return { nome: 'Diário de mapas', corpo: h };
  return { tag: dentro ? 'No mapa' : a ? 'Entre um mapa e outro' : 'Endgame', nome, sub: '', corpo: h };
}

// ---------- desenha o painel ----------
function render(animar) {
  document.body.classList.toggle('mover', !!modo.mover);
  document.body.classList.toggle('recolhido', !!modo.recolhido);
  const casa = modo.recolhido ? $('raiz') : $('palco');
  if ($('toasts').parentElement !== casa) casa.appendChild($('toasts'));
  rodape();

  const aviso = $('aviso-jogo');
  if (est.jogo === false && !ehPrint) {
    aviso.textContent = 'O PoE2 está fechado: eu me escondo em instantes e volto sozinho quando o jogo abrir.';
    aviso.classList.remove('escondido');
  } else aviso.classList.add('escondido');

  const semJogo = !est.log && !est.semLog, atos = aba !== 'precos' && aba !== 'mapas';
  document.body.classList.toggle('aba-precos', aba === 'precos');
  document.body.classList.toggle('guia-atos', atos && !semJogo); // o guia é sempre em português (idioma.js)
  for (const el of document.querySelectorAll('[data-aba]')) el.classList.toggle('on', el.dataset.aba === aba);

  $('vistas').innerHTML = ''; $('trilha').innerHTML = ''; $('chips').innerHTML = '';
  let t;
  if (aba === 'precos') t = { corpo: telaPrecos() };
  else if (semJogo) {
    t = { nome: 'Abra o PoE2', sub: 'Assim que o jogo abrir eu acho a pasta dele sozinho.',
      corpo: cartao('c-alerta', 'info', 'O jogo já está aberto?', '<p>Mostre onde está o arquivo <b>Client.txt</b>. Ele fica na pasta do jogo, dentro de <b>logs</b>.</p><div class="acoes"><span class="botao forte clic" data-log="1">Mostrar o arquivo</span></div>') };
  } else if (aba === 'mapas') { t = telaMapas(est.area || ''); chips(); } else { t = telaAtos(); if (vista === 'agora') chips(); }
  const n = atoAtual(); bolha(n && G.atos[n] ? pctAto(n) : null);

  $('ato-tag').textContent = t.tag || '';
  $('ato-tag').classList.toggle('previa', !!previa && atos);
  $('area-nome').textContent = t.nome || '';
  $('area-sub').textContent = t.sub || '';

  const c = $('conteudo'), antes = c.scrollTop;
  c.innerHTML = t.corpo;
  c.scrollTop = animar ? 0 : antes;
  if (animar) { c.classList.remove('entrando'); void c.offsetWidth; c.classList.add('entrando'); }
  medir();
}

// ---------- aba Preços (price check) ----------
const COR_RARIDADE = { Unique: 'unico', Rare: 'raro', Magic: 'magico', Currency: 'moeda', Gem: 'gema', Normal: 'normal' };
const pct = (v) => `<span class="${v >= 0 ? 'sobe' : 'desce'}">${v >= 0 ? '+' : ''}${Math.round(v)}%</span>`;
const preco = (t) => window.moedas.html(t); // o preço escrito ("4 ex") vira número + imagem da moeda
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
  if (!modo.recolhido) for (const el of document.querySelectorAll('[data-rel]')) { const [b, d] = el.dataset.rel.split(','); if (+d) el.textContent = tempoDe(b, d); }
}, 1000);
// ---------- a ficha do item: DPS da arma e a comparação com o que você usa (contas no ficha.js) ----------
let equipados = {}; // por tipo de item (classe): os números do que você marcou com "uso este"
const fichaDe = (p) => (p && p.item && p.item.ficha) || null;
const meuDaClasse = (f) => (f ? equipados[f.classe] || null : null);
function ehMeu(f) { const m = meuDaClasse(f); return !!m && m.nome === f.nome && Object.keys({ ...m.n, ...f.n }).every((k) => m.n[k] === f.n[k]); }
function linhaArma(p) {
  const a = window.ficha.arma(fichaDe(p));
  return a ? `<div class="fi-arma"><b>${a.dps} DPS</b> <span>${esc(a.partes.join(' · '))}</span></div>` : '';
}
// o que você ganha e o que perde se trocar o seu por este: duas linhas, separadas do preço por um risco (28/12). curto = o
// balão ao lado do olho: os 3 mais importantes de cada lado e quantos ficaram de fora; no painel vai tudo
function linhaComparar(p, curto) {
  const f = fichaDe(p), m = meuDaClasse(f);
  if (!m) return '';
  if (ehMeu(f)) return '<div class="fi-comp"><div class="fi-tit">É o que você usa</div></div>';
  const d = (window.ficha.comparar(f, m) || []).filter((x) => !curto || !/^(pdps|edps|cdps)$/.test(x.k));
  const linha = (nome, cls, l) => {
    if (!l.length) return '';
    const fica = curto && l.length > 4 ? l.slice(0, 3) : l, resto = l.length - fica.length;
    return `<b class="${cls}">${nome}</b><div>${fica.map((x) => `<span><b class="${cls}">${esc(x.txt.slice(1))}</b> ${esc(window.idioma.t(x.nome))}</span>`).join('')}${resto ? `<span class="fi-mais">e mais ${resto}</span>` : ''}</div>`;
  };
  const g = linha('Ganha', 'sobe', d.filter((x) => x.bom)), q = linha('Perde', 'desce', d.filter((x) => !x.bom));
  return `<div class="fi-comp"><div class="fi-tit">No lugar de ${esc(m.nome)}</div>${g || q ? `<div class="fi-lados">${g}${q}</div>` : '<div>dá no mesmo</div>'}</div>`;
}
// "Eu uso este" guarda os números deste item; se ele já é o seu, o mesmo botão esquece
function botaoUso(p) {
  const f = fichaDe(p);
  return f ? `<span class="botao peq clic" data-uso="1">${ehMeu(f) ? 'Não uso mais' : 'Eu uso este'}</span>` : '';
}
async function marcarUso() {
  const f = fichaDe(precoAtual);
  if (!f) return;
  equipados = (await window.olho.equipar(f.classe, ehMeu(f) ? null : f)) || {};
  if (toastPrecoEl && toastPrecoEl.isConnected) toastPreco(precoAtual);
  render(false);
}

// ---------- o que o item tem: o tier de cada mod, quanto da faixa ele rolou, e os espaços livres ----------
const seloTier = (n) => (n ? `<span class="tier t${Math.min(n, 9)}">T${n}</span>` : '');
const plural = (n, um, mais) => `${n} ${n === 1 ? um : mais}`;
function blocoMods(p) {
  const l = p.item && p.item.leitura;
  if (!l || (p.item && p.item.mapa)) return '';
  const tiers = l.mods.filter((m) => m.tier).map((m) => m.tier).sort((a, b) => a - b), pcs = l.mods.filter((m) => m.pc != null).map((m) => m.pc);
  let h = tiers.map(seloTier).join('');
  if (!tiers.length && pcs.length) h = `<span class="p-sub">rolagem média: <b>${Math.round(pcs.reduce((a, b) => a + b, 0) / pcs.length)}%</b></span>`;
  if (!h) return '';
  const v = l.livres, livre = v ? [v.prefixos && plural(v.prefixos, 'prefixo', 'prefixos'), v.sufixos && plural(v.sufixos, 'sufixo', 'sufixos')].filter(Boolean) : [];
  if (livre.length) h += `<span class="md-livre">livre: ${livre.join(' e ')}</span>`;
  // no item do trade o tier já está em cada mod da busca: aqui fica só o que falta (os espaços livres)
  if (p.fonte === 'trade' && ajusteDe(p)) h = livre.length ? `<span class="md-livre">livre: ${livre.join(' e ')}</span>` : '';
  if (h) h = `<div class="md-resumo">${h}</div>`;
  if (verMods) h += `<ul class="md-lista${tiers.length ? '' : ' sem'}">${l.mods.map((m) => `<li>${tiers.length ? `<span>${seloTier(m.tier)}</span>` : ''}<span>${esc(m.t)}</span><span class="rl">${m.pc == null ? '' : `<i><s style="width:${m.pc}%"></s></i>${m.pc}%`}</span></li>`).join('')}</ul>`;
  return h;
}
// o botão que abre a lista de mods, com quanto cada um rolou
function botaoMods(p) {
  const l = p.item && p.item.leitura;
  if (!l || p.item.mapa || !l.mods.some((m) => m.tier || m.pc != null)) return '';
  return `<span class="botao peq clic" data-mods="1">${verMods ? 'Esconder a rolagem' : 'Quanto cada mod rolou'}</span>`;
}
// waystone: os números dela e os mods. Clicar num mod marca como perigoso pra VOCÊ; a próxima com ele avisa na hora
const mausDe = (mp) => mp.mods.filter((m) => perigos.has(m.k));
function avisoMapa(mp, curto) {
  const maus = mausDe(mp);
  if (maus.length) return `<div class="wy-aviso">Cuidado: ${maus.slice(0, 3).map((m) => esc(m.t)).join(' · ')}${maus.length > 3 ? ` e mais ${maus.length - 3}` : ''}</div>`;
  return perigos.size && mp.mods.length ? `<div class="wy-aviso bom">${curto ? 'Nada do que você marcou' : 'Nenhum mod que você marcou como perigoso'}</div>` : '';
}
function blocoMapa(p) {
  const mp = p.item && p.item.mapa;
  if (!mp) return '';
  let h = '<div class="wy">';
  if (mp.numeros.length) h += `<div class="wy-num">${mp.numeros.map((n) => `<span>${esc(n.nome)} <b>${esc(n.txt)}</b></span>`).join('')}</div>`;
  h += avisoMapa(mp);
  if (mp.mods.length) h += `<ul class="wy-mods">${mp.mods.map((m) => `<li class="clic${perigos.has(m.k) ? ' mau' : ''}" data-perigo="${esc(m.k)}">${marca(perigos.has(m.k))}<span>${esc(m.t)}</span></li>`).join('')}</ul><div class="p-sub">Marque o que é perigoso pra você: a próxima waystone com ele avisa na hora.</div>`;
  return `${h}</div>`;
}
// preços iguais viram um só ("10 ex ×4"), com a idade do anúncio mais novo
function idade(em) {
  const m = Math.max(0, Math.round((Date.now() - em) / 60000));
  return m < 1 ? 'agora' : m < 60 ? `${m} min` : m < 2880 ? `${Math.round(m / 60)} h` : `${Math.round(m / 1440)} dias`;
}
// os anúncios da busca, do mais barato pro mais caro. Clicar num deles mostra os mods, com os que o seu item também tem acesos.
// Tudo veio na busca que já foi feita: abrir um anúncio não pede nada ao site. Só o "ver mais", no fim, lê os 10 seguintes.
let anuncioAberto = -1, maisBuscando = false;
function numeroDoAnuncio(p, a) { // o número que mais pesa naquele tipo de item, e se é melhor que o do seu
  const f = fichaDe(p), n = (f && f.n) || {};
  if (n.dps) return a.n.dps ? { txt: numBR(a.n.dps, 0), melhor: a.n.dps - n.dps } : null;
  const soma = (x) => (x.ar || 0) + (x.ev || 0) + (x.es || 0);
  return soma(n) && soma(a.n) ? { txt: numBR(soma(a.n), 0), melhor: soma(a.n) - soma(n) } : null;
}
function listaAnuncios(p) {
  const l = p.anuncios || [];
  if (!p.total) return p.id ? `<div class="acoes">${botaoTrade(p)}</div>` : '';
  if (!l.length) return `${p.precos && p.precos.length ? `<div class="p-chips">${p.precos.map((x) => `<span>${preco(x.txt)}</span>`).join('')}</div>` : ''}${p.id ? `<div class="acoes">${botaoTrade(p)}</div>` : ''}`;
  const f = fichaDe(p), n = (f && f.n) || {}, col = n.dps ? 'DPS' : n.ar || n.ev || n.es ? 'Defesa' : '', mods = (p.filtros || []).filter((x) => x.tipo === 'mod').length;
  let h = `<div class="an${col ? '' : ' sem-num'}"><div class="an-cab"><span>Preço</span>${col ? `<span title="verde: melhor que o seu">${col}</span>` : ''}<span>${mods ? 'Mods iguais' : ''}</span><span>Nível</span><span>Há</span></div><div class="an-lista">`;
  h += l.map((a, i) => {
    const x = col ? numeroDoAnuncio(p, a) : null;
    const dela = `<div class="an-linha clic${i === anuncioAberto ? ' on' : ''}" data-anuncio="${i}"><b>${preco(a.txt)}</b>${col ? `<span class="${!x || Math.abs(x.melhor) < 1 ? '' : x.melhor > 0 ? 'sobe' : 'desce'}">${x ? x.txt : '-'}</span>` : ''}<span>${mods ? `${a.iguais} de ${mods}` : ''}</span><span>${a.nivel || ''}</span><span>${a.em ? idade(a.em).replace('agora', '1 min') : ''}</span></div>`;
    if (i !== anuncioAberto) return dela;
    const corpo = a.mods.length ? `<ul>${a.mods.map((m) => `<li class="${m.seu ? 'seu' : ''}${m.extra ? ' extra' : ''}">${seloTier(m.tier)}<span>${esc(m.t)}</span></li>`).join('')}</ul>` : '<p class="p-sub">sem mods</p>';
    return `${dela}<div class="an-item"><div class="an-nome">${esc(a.nome)}${a.base && a.base !== a.nome ? ` <i>${esc(a.base)}</i>` : ''}</div>${corpo}</div>`;
  }).join('');
  const mais = p.restam ? `<span class="botao peq${maisBuscando ? ' quieto' : ' clic'}" data-mais="1">${maisBuscando ? 'Buscando…' : 'Ver mais 10'}</span>` : '';
  return `${h}</div><div class="an-pe"><span>${l.length} mais baratos de ${quantos(p)}</span>${mais}${botaoTrade(p)}</div></div>`;
}
const botaoTrade = (p) => (p.id ? `<span class="botao peq clic" data-trade="${esc(p.id)}">Abrir no trade${ic('fora')}</span>` : '');
async function maisAnuncios() {
  const p = precoAtual;
  if (!p || !p.ref || maisBuscando) return;
  maisBuscando = true; render(false);
  let r = null;
  try { r = await window.olho.maisAnuncios(p.ref); } catch (e) { r = { erro: e.message }; }
  maisBuscando = false;
  if (r && !r.erro) { p.anuncios = [...(p.anuncios || []), ...(r.anuncios || [])]; p.restam = r.restam || 0; }
  if (precoAtual !== p) return;
  if (!r || r.erro) { const a = ajusteDe(p); if (a) a.erro = (r && r.erro) || 'não deu pra buscar agora'; }
  render(false);
}

// o cartão do último item: nome à esquerda, preço à direita, de onde veio o preço e a ficha. No item do site de trade, os
// mods da busca e a lista de anúncios ficam sempre à vista (28/12): tudo se resolve aqui, e o navegador só abre no botão.
function blocoPreco(p) {
  const it = p.item || {}, cor = COR_RARIDADE[it.raridade] || 'normal';
  const duasLinhas = it.nome && it.base && it.nome !== it.base && it.raridade !== 'Currency';
  let valor = '', sub = '', avisos = '', resto = '';
  if (p.estado === 'buscando') {
    // a busca do trade espera a vez (fila) ou o limite do site (cooldown, pra não tomar bloqueio)
    sub = p.esperaAte > Date.now() ? `<span class="u-busca buscando" data-ate="${p.esperaAte}">${esc(textoEspera(p.esperaAte))}</span>`
      : `<span class="u-busca">${p.fila ? `na fila do trade (${p.fila} na frente)…` : 'procurando o preço…'}</span>`;
  } else if (p.erro) resto = `<div class="p-erro">${esc(p.erro)}</div>`;
  else if (p.fonte === 'ninja') {
    valor = preco(it.pilha > 1 ? p.totalTxt : p.unitTxt);
    sub = `<span>${it.pilha > 1 ? `${it.pilha} juntos · <b>${preco(p.unitTxt)}</b> cada · ` : ''}poe.ninja${p.variacao != null ? ` · 7 dias: ${pct(p.variacao)}` : ''}${p.anuncios ? ` · ${p.anuncios} à venda` : ''}</span>`;
  } else if (p.fonte === 'ninja-base') {
    sub = '<span>Único sem identificar. Pode ser:</span>';
    resto = `<ul class="p-lista">${(p.possiveis || []).map((x) => `<li><span>${esc(x.nome)}</span><b>${preco(x.txt)}</b></li>`).join('')}</ul>`;
  } else if (p.fonte === 'trade') {
    if (p.total) {
      valor = preco(valorTrade(p));
      sub = `<span>${quantos(p)} à venda ${esc(p.regra || '')}</span>`;
      if (p.poucos) avisos += `<div class="p-aviso">${p.total < 5 ? `Só ${p.total} ${p.total === 1 ? 'parecido' : 'parecidos'} à venda` : 'Cada vendedor pede um preço'}: não dá pra cravar o valor.</div>`;
      if (p.todos) avisos += '<div class="p-aviso">Nenhum com compra automática: conta também quem vende pessoalmente, e aí pode ter isca.</div>';
    } else sub = '<span>Nenhum parecido à venda. Desligue ou abaixe algum mod e busque de novo.</span>';
    resto = editorFiltro(p) + listaAnuncios(p);
  } else sub = '<span>sem preço</span>';
  const botoes = p.estado === 'buscando' ? '' : botaoMods(p) + botaoUso(p);
  return `<div class="u r-${cor}"><div class="u-topo"><div class="u-nome">${esc(it.nome || it.base || 'item')}${duasLinhas ? `<span class="base">${esc(it.base)}</span>` : ''}</div>${valor ? `<div class="u-valor">${valor}</div>` : ''}</div>`
    + `${sub ? `<div class="u-sub">${sub}</div>` : ''}${avisos}${linhaArma(p)}${linhaComparar(p)}${blocoMods(p)}${blocoMapa(p)}${botoes ? `<div class="acoes">${botoes}</div>` : ''}${resto}</div>`;
}

// ---------- ajustar o filtro da busca: ligar/desligar cada mod e mudar o mínimo, depois "Buscar de novo" ----------
// Os botões + e − só mudam o filtro aqui no painel; a busca no site de trade só acontece no "Buscar de novo"
// (o site bloqueia quem busca demais).
const numBR = (v, c = 1) => Number(v).toLocaleString(window.idioma.loc(), { maximumFractionDigits: c });
// mod de número inteiro (ex.: +3 nível) ou de 10 pra cima anda de 1 em 1 (ou 10% do valor); abaixo de 10 com vírgula, de 0,1
const casasDe = (v) => (Math.abs(v || 0) >= 10 || Number.isInteger(v) ? 0 : 1);
const passoDe = (v) => { const a = Math.abs(v || 0); return casasDe(v) === 0 ? Math.max(1, Math.round(a * 0.1)) : Math.max(0.1, Math.round(a * 0.1 * 10) / 10); };
const arredMin = (x, v) => { const k = 10 ** casasDe(v); const r = Math.round(x * k) / k; return r > 0 ? r : null; };
function ajusteDe(p) {
  if (!p || p.fonte !== 'trade' || !p.ref || !Array.isArray(p.filtros) || !p.filtros.length) return null;
  if (!ajuste || ajuste.ref !== p.ref) {
    const inicial = p.filtros.map((f) => ({ ativo: f.ativo !== false, min: f.min }));
    ajuste = { ref: p.ref, origem: null, linhas: [], original: inicial, buscando: false, erro: null };
  }
  if (ajuste.origem !== p) {
    ajuste.origem = p;
    ajuste.linhas = p.filtros.map((f) => ({ ativo: f.ativo !== false, min: f.min }));
    ajuste.buscando = false; ajuste.erro = null; ajuste.pct = 0;
  }
  return ajuste;
}
// a porcentagem da busca, igual pra todos os mods (pedido dos comentários, 23/12): 50 a 100, de 5 em 5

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
  return `<div class="aj-pct"><span>Pelo menos <b>${v}%</b> de cada</span><div class="aj-barra clic" data-barra="1"><div class="aj-trilho"><span class="aj-cheio" style="width:${x}%"></span><span class="aj-pino" style="left:${x}%"></span></div>`
    + '</div></div>';
}
// os três jeitos prontos de buscar: só os mods que dão o preço (é como o Ctrl+C busca), todos, ou igualzinho ao item
const KITS = [['bons', 'Que dão valor'], ['tudo', 'Todos'], ['exato', 'Exato']];
// qual dos três está valendo agora (o Ctrl+C já começa no primeiro, quando o item tem mod que dá valor)
function kitAtual(a, p) {
  if (a.kit) return a.kit;
  const m = p.filtros.map((f, i) => ({ f, l: a.linhas[i] })).filter((x) => x.f.tipo === 'mod');
  const todos = m.every((x) => x.l.ativo === !x.f.noTotal);
  if (todos && pctAtual(a, p) === 100) return 'exato';
  return m.every((x) => x.l.ativo === !!x.f.bom) ? 'bons' : todos ? 'tudo' : '';
}
function porKit(k) {
  const p = precoAtual, a = ajusteDe(p);
  if (!a || a.buscando) return;
  a.linhas = p.filtros.map((f, i) => ({ min: a.original[i].min, ativo: f.tipo !== 'mod' ? a.original[i].ativo : k === 'bons' ? !!f.bom : !f.noTotal }));
  a.pct = 0;
  if (k === 'exato') porPct(100);
  a.kit = k; a.erro = null;
  render(false);
}
function porPct(n) {
  const p = precoAtual, a = ajusteDe(p);
  if (!a || a.buscando) return;
  a.pct = pctRedondo(n); a.kit = '';
  p.filtros.forEach((f, i) => {
    if (temPct(f)) a.linhas[i].min = f.tipo === 'eq' ? Math.floor((f.v * a.pct) / 100) : arredMin((f.v * a.pct) / 100, f.v);
  });
  a.erro = null;
  render(false);
}
const mudou = (a) => a.linhas.some((l, i) => l.ativo !== a.original[i].ativo || l.min !== a.original[i].min);
function editorFiltro(p) {
  const a = ajusteDe(p);
  if (!a) return p.filtros && p.filtros.length ? `<div class="p-filtros">busquei: ${p.filtros.map((f) => esc(f.texto || f)).join(' · ')}</div>` : '';
  let h = '<div class="aj">';
  if (p.filtros.filter((f) => f.tipo === 'mod').length > 1) h += `<div class="seg">${KITS.map(([k, n]) => `<span class="clic${kitAtual(a, p) === k ? ' on' : ''}" data-aj="kit:${k}">${n}</span>`).join('')}</div>`;
  h += barraPct(a, p);
  p.filtros.forEach((f, i) => {
    const l = a.linhas[i];
    const valor = l.min == null ? 'qualquer' : numBR(l.min, 2);
    const seu = f.tipo === 'eq' || f.tipo === 'ilvl' ? ` <i>(o seu: ${numBR(f.v, 0)})</i>` : f.noTotal && !l.ativo ? ` <i>(já conta no ${(p.filtros[0] || {}).tipo === 'eq' && /DPS/.test(p.filtros[0].texto) ? 'DPS' : 'total'})</i>` : '';
    const nums = f.v == null ? `<span class="aj-num vazio">${f.tipo !== 'base' ? 'tem o mod' : l.ativo ? '' : 'qualquer uma'}</span>`
      : `<span class="aj-num"><span class="botao aj-bt clic" data-aj="m:${i}">−</span><b>${valor}</b><span class="botao aj-bt clic" data-aj="p:${i}">+</span></span>`;
    h += `<div class="aj-linha${l.ativo ? '' : ' off'}"><span class="clic" data-aj="x:${i}">${marca(l.ativo)}</span><span class="aj-texto clic" data-aj="x:${i}">${seloTier(f.tier)}<span>${esc(f.texto)}${seu}</span></span>${nums}</div>`;
  });
  const txtBusca = !a.buscando ? 'Buscar de novo' : a.esperaAte > Date.now() ? textoEspera(a.esperaAte) : a.fila ? `na fila do trade (${a.fila} na frente)…` : 'Buscando…';
  h += `<div class="acoes"><span class="botao ${a.buscando ? 'quieto' : 'forte clic'}${a.buscando && a.esperaAte > Date.now() ? ' buscando" data-ate="' + a.esperaAte : ''}" data-aj="buscar">${esc(txtBusca)}</span>${mudou(a) && !a.buscando ? '<span class="botao clic" data-aj="voltar">Desfazer</span>' : ''}</div>`;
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
  if (c === 'kit') { porKit(n); return; }
  if ('xmp'.includes(c) || c === 'voltar') a.kit = '';
  const i = +n;
  const f = p.filtros[i], l = a.linhas[i];
  if (c === 'x' && l) l.ativo = !l.ativo;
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
function cartaoTela() {
  const t = telaAtual || {};
  const linhas = (l) => `<ol class="p-tab tela">${l.map((x, i) => `<li class="${i === 0 ? 'melhor' : ''}"><span>${x.qtd > 1 ? `${x.qtd}x ` : ''}${esc(x.nome)}</span><b>${preco(x.txt)}</b></li>`).join('')}</ol>`;
  let corpo = '';
  if (t.lendo) corpo = '<p class="p-sub">Lendo a tela…</p>';
  else if (t.erro) corpo = `<p class="p-erro">${esc(t.erro)}</p>`;
  else if (t.itens) {
    const vistos = new Set();
    const itens = t.itens.filter((x) => { const k = `${x.qtd}x ${x.nome}`; if (vistos.has(k)) return false; vistos.add(k); return true; });
    if (t.mostrando) corpo += `<p class="p-sub">${t.ritual ? `Ritual: o preço está em cima de cada recompensa. Mudou a janela? Aperte ${esc(tc.precos)} de novo.` : `O preço está ao lado de cada linha. Rolou a lista? Aperte ${esc(tc.precos)} de novo.`}</p>`;
    corpo += itens.length ? linhas(itens.slice(0, 8)) : invAtual ? '' : '<p class="p-sub">Não achei nome de item com preço na tela.</p>';
  }
  // inventário aberto: o que o desenho reconheceu (moeda, runa...) e o total
  if (invAtual) {
    const it = invAtual.itens || [];
    corpo += `<p class="p-sub">O preço está em cima de cada casa do inventário e sai sozinho.${invAtual.marcas ? ` ${invAtual.marcas} pelo Ctrl+C.` : ''}</p>`;
    if (it.length) {
      corpo += linhas(it.slice(0, 6));
      if (it.length > 1 && invAtual.totalTxt) corpo += `<p>Total: <b>${preco(invAtual.totalTxt)}</b></p>`;
    } else if (!invAtual.marcas) corpo += '<p class="p-sub">Nenhuma moeda ou runa reconhecida. Item raro é no Ctrl+C.</p>';
  }
  if (!corpo) return '';
  // ler é só pela tecla (uma leitura por aperto): aqui o botão só tira os preços da tela
  if (t.mostrando || invAtual) corpo += '<div class="acoes"><span class="botao clic" data-ler="1">Tirar os preços da tela</span></div>';
  return dobra('tela', 'c-tela', '', 'Preços na tela', corpo);
}
function cartaoTabela() {
  let corpo = `<div class="seg cats">${categorias.map((c) => `<span class="clic${c.id === catAtual ? ' on' : ''}" data-cat="${esc(c.id)}">${esc(c.rotulo)}</span>`).join('')}</div>`;
  if (!tabelaAtual || tabelaAtual.cat !== catAtual) corpo += '<p class="p-sub">Carregando…</p>';
  else if (!tabelaAtual.itens.length) corpo += `<p class="p-erro">${esc(tabelaAtual.erro || 'sem preços agora (o poe.ninja não respondeu)')}</p>`;
  else corpo += `<ol class="p-tab">${tabelaAtual.itens.slice(0, 10).map((x) => `<li><span>${esc(x.nome)}</span><b>${preco(x.txt)}</b></li>`).join('')}</ol>`;
  const em = tabelaAtual && tabelaAtual.cat === catAtual && tabelaAtual.em;
  return dobra('tabela', 'c-tabela', '', 'Os mais caros de cada tipo', corpo, em ? `poe.ninja, ${idade(em) === 'agora' ? 'agora' : `há ${idade(em)}`}` : 'poe.ninja');
}
function carregarTabela() {
  const cat = catAtual;
  window.olho.tabela(cat).then((t) => { if (t && cat === catAtual) { tabelaAtual = { ...t, cat }; if (aba === 'precos') render(false); } });
}
function telaPrecos() {
  let h = '';
  if (!precosLigado) h += cartao('c-alerta', 'aviso', 'O preço está desligado', '<p>Ligue nos Ajustes pra o Ctrl+C mostrar o preço do item.</p><div class="acoes"><span class="botao forte bt clic" data-b="ajustes">Abrir os Ajustes</span></div>');
  if (precoAtual) h += `<section class="cartao c-preco r-${COR_RARIDADE[(precoAtual.item || {}).raridade] || 'normal'}">${blocoPreco(precoAtual)}</section>`; // sem título: o topo já diz o que é
  else if (precosLigado) {
    h += cartao('c-como', '', 'Veja o preço sem sair do jogo', `<ul class="teclas-de"><li><kbd>Ctrl+C</kbd><span><b>Preço de um item</b><small>Com o mouse em cima dele.</small></span></li><li><kbd>${esc(tc.precos)}</kbd><span><b>Preço de tudo na tela</b><small>Com o inventário, a Expedição ou o Ritual aberto.</small></span></li></ul>`);
  }
  h += cartaoTela() + cartaoTabela();
  if (historico.length > 1) {
    h += dobra('hist', 'c-hist', '', 'Últimos itens', `<ul class="p-hist">${historico.slice(1, 6).map((p, i) => `<li class="clic" data-hist="${i + 1}"><span>${esc(nomeItem(p))}</span><b>${preco(valorCurto(p))}</b>${ic('seta')}</li>`).join('')}</ul>`);
  }
  return h;
}
// o aviso do preço (painel recolhido ou na aba Atos): pequeno, meio transparente e some logo
// (o preço já aparece em cima do item). Nome do item numa linha, o preço e quantos à
// venda na outra; o botão "Mods e lista" abre o painel com os mods da busca e os anúncios.
function blocoPrecoCurto(p) {
  const it = p.item || {};
  const cor = COR_RARIDADE[it.raridade] || 'normal';
  let valor = '', sub = '';
  if (p.estado === 'buscando') {
    const espera = p.esperaAte > Date.now();
    valor = `<span class="pc-busca${espera ? ' buscando" data-ate="' + p.esperaAte : ''}">${esc(espera ? textoEspera(p.esperaAte) : p.fila ? `na fila do trade (${p.fila} na frente)…` : 'procurando o preço…')}</span>`;
  } else if (p.erro) valor = `<span class="pc-erro">${esc(p.erro)}</span>`;
  else if (p.fonte === 'ninja') { valor = preco(it.pilha > 1 ? p.totalTxt : p.unitTxt); if (it.pilha > 1) sub = `${preco(p.unitTxt)} cada`; }
  else if (p.fonte === 'ninja-base') {
    const v = p.possiveis || [];
    valor = !v.length ? '<span class="pc-nada">sem preço</span>' : v.length > 1 ? preco(`${v[v.length - 1].txt} a ${v[0].txt}`) : preco(v[0].txt);
    sub = 'sem identificar';
  } else if (p.fonte === 'trade') {
    if (p.total) { valor = preco(valorTrade(p)); sub = p.poucos && p.total < 5 ? `só ${p.total} à venda` : `${quantos(p)} à venda`; if (p.todos) sub += ', sem automática'; }
    else valor = '<span class="pc-nada">nada parecido à venda</span>';
  } else valor = '<span class="pc-nada">sem preço</span>';
  const abre = p.fonte === 'trade' && p.ref && !p.erro && p.estado !== 'buscando' ? '<span class="botao peq forte clic" data-detalhe="1">Mods e lista</span>' : '';
  const uso = p.estado !== 'buscando' ? botaoUso(p) : '';
  return `<div class="pc r-${cor}"><div class="pc-nome">${esc(it.nome || it.base || 'item')}</div><div class="pc-linha"><b class="pc-valor">${valor}</b>${sub ? `<span class="pc-sub">${sub}</span>` : ''}</div>${linhaArma(p)}${linhaComparar(p, true)}${it.mapa ? avisoMapa(it.mapa, true) : ''}${abre || uso ? `<div class="acoes">${abre}${uso}</div>` : ''}</div>`;
}
// o preço chegou (ou começou a procurar): na aba Preços entra no painel; na aba Atos (ou recolhido) vira o aviso
// pequeno, que some em 6 s (o erro em 8 s; com o mouse em cima, espera ele sair)
let toastPrecoEl = null, toastPrecoTimer = null, toastPrecoMs = 0;
function sumirToastPreco(el, ms) {
  clearTimeout(toastPrecoTimer);
  toastPrecoTimer = setTimeout(() => { el.classList.add('saindo'); setTimeout(() => { el.remove(); medir(); }, 220); }, ms);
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
  const mesmo = (h) => h && h.item && p.item && h.item.nome === p.item.nome && h.item.base === p.item.base;
  // dois Ctrl+C seguidos: o preço do primeiro chegou depois. Ele entra nos últimos itens, sem tomar o lugar do item novo
  if (p.atrasado && precoAtual) {
    if (p.erro || mesmo(precoAtual)) return;
    const resto = historico.filter((h) => !mesmo(h));
    historico = (precoAtual.estado === 'buscando' ? [p, ...resto] : [resto[0], p, ...resto.slice(1)].filter(Boolean)).slice(0, 8);
    if (aba === 'precos' && !modo.recolhido) render(false);
    else toast(blocoPrecoCurto(p), 'preco compacto', 6000);
    return;
  }
  precoAtual = p; verMods = false; anuncioAberto = -1; soNoItem.clear();
  fenda(p);
  fecharMenu();
  if (p.estado !== 'buscando') historico = [p, ...historico.filter((h) => !mesmo(h))].slice(0, 8);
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

// ---------- o menu do olho (26/12): clicou no olho, abre um menu pequeno do lado dele, e o olho não sai do lugar ----------
// Em cima, o que abre o painel e o último item; embaixo, as buscas salvas (um clique = a busca vai pra caixa de procurar do
// baú ou da loja). Fecha sozinho: ao escolher, ao clicar no olho de novo, ou quando o mouse sai de perto.
let buscas = [], menuEl = null, menuTimer = null, menuPag = 0;
const BUSCAS_POR_PAG = 7;
let porPag = BUSCAS_POR_PAG;
// tela pequena ou letra grande: cabem menos buscas por vez, e o resto fica no botão "Mais buscas". Nada passa do pé da tela.
// A quantidade é uma só pra todas as páginas (cada página com a sua pularia ou repetiria busca).
function desenharMenu() {
  if (!menuEl) return;
  const quero = menuPag, cabe = () => {
    for (let p = 0; p * porPag < Math.max(1, buscas.length); p++) { menuPag = p; menuEl.innerHTML = htmlMenu(); if (menuEl.offsetHeight > folga.acima + folga.abaixo) return false; }
    return true;
  };
  porPag = BUSCAS_POR_PAG;
  while (!cabe() && porPag > 1) porPag--;
  menuPag = quero; menuEl.innerHTML = htmlMenu();
}
function htmlMenu() {
  const pags = Math.max(1, Math.ceil(buscas.length / porPag)); menuPag %= pags;
  const lista = buscas.slice(menuPag * porPag, (menuPag + 1) * porPag);
  let h = `<div class="mn-abas">${[['abrir:atos', 'Atos'], ['abrir:mapas', 'Mapas'], ['abrir:precos', 'Preços'], ['ajustes', 'Ajustes']].map(([k, n]) => `<span class="botao clic" data-menu="${k}">${n}</span>`).join('')}</div>`;
  if (precoAtual && precoAtual.estado !== 'buscando') {
    const cor = COR_RARIDADE[(precoAtual.item || {}).raridade] || 'normal';
    h += `<div class="mn-item mn-ultimo clic r-${cor}" data-menu="abrir:precos"><span>${esc(nomeItem(precoAtual))}</span><b>${esc(valorCurto(precoAtual))}</b></div>`;
  }
  h += `<div class="mn-tit">Buscas salvas${buscas.length ? '<span class="botao peq clic" data-menu="buscas">Editar</span>' : ''}</div>`;
  if (!lista.length) return `${h}<div class="mn-dica">Guarde aqui os textos que você usa pra procurar no baú e na loja.</div><span class="botao clic" data-menu="buscas">Criar a primeira</span>`;
  h += lista.map((b) => `<div class="mn-item clic" data-busca="${esc(b.id)}" translate="no">${esc(b.nome)}</div>`).join('');
  if (pags > 1) h += `<span class="botao peq clic" data-menu="pagina">Mais buscas (${menuPag + 1} de ${pags})</span>`;
  return `${h}<div class="mn-dica">Com a loja ou o baú aberto, clique na busca.</div>`;
}
function fecharMenu(noOlho) { // noOlho: o mouse está em cima do olho, que continua pegando o clique
  clearTimeout(menuTimer);
  if (!menuEl) return;
  menuEl.remove(); menuEl = null; dicaDoOlho();
  $('toasts').classList.remove('com-menu');
  if (!noOlho) setSobre(false); // o que estava embaixo do mouse sumiu: o clique volta a passar pro jogo
  medir();
}
function fecharMenuEm(ms) { clearTimeout(menuTimer); menuTimer = setTimeout(() => fecharMenu(), ms); }
function abrirMenu() {
  if (!modo.recolhido || menuEl) return;
  if (toastPrecoEl) { toastPrecoEl.remove(); toastPrecoEl = null; }
  menuPag = 0;
  menuEl = document.createElement('div');
  menuEl.className = 'toast menu';
  menuEl.addEventListener('mouseenter', () => clearTimeout(menuTimer));
  menuEl.addEventListener('mouseleave', () => fecharMenuEm(2500));
  $('toasts').classList.add('com-menu'); // os outros avisos esperam o menu fechar
  $('toasts').prepend(menuEl); desenharMenu(); dicaDoOlho();
  window.olho.botao('menu');
  fecharMenuEm(12000);
  medir();
}
function acaoMenu(cmd) {
  if (cmd === 'pagina') { menuPag++; desenharMenu(); medir(); return; }
  fecharMenu();
  window.olho.botao(cmd);
}
const RECADO_BUSCA = {
  ok: ['Busca colada na caixa de procurar.', 2600],
  fora: ['Clique no jogo, abra a loja ou o baú e escolha a busca de novo.', 7000],
  presa: ['Solte o Ctrl, o Alt e o Shift e clique de novo.', 6000],
};
window.olho.aoBuscas((l) => { buscas = l || []; if (menuEl) { desenharMenu(); medir(); } });
window.olho.aoBuscaFeita((d) => {
  const [txt, ms] = RECADO_BUSCA[d.r] || ['Não deu pra colar sozinho. O texto já está copiado: clique na caixa de procurar e aperte Ctrl+V.', 9000];
  toast(`<b translate="no">${esc(d.nome)}</b><br>${esc(txt)}`, d.r === 'ok' ? 'dica' : '', ms);
});

// ---------- avisos ----------
// Os avisos saem da frente durante a foto e enquanto a lista está com os preços: um deles tapava as primeiras linhas da
// Expedição, na foto e na tela. Depois voltam. Aviso novo (ex.: o preço do Ctrl+C) aparece normal.
let tirandoFoto = false;
function guardarAvisos() {
  const guardar = tirandoFoto || !!(telaAtual && (telaAtual.lendo || telaAtual.mostrando));
  for (const t of $('toasts').children) t.classList.toggle('guardado', guardar);
  medir();
}
window.olho.aoFoto((sim) => { tirandoFoto = !!sim; if (sim) fecharMenu(); guardarAvisos(); });
function toast(html, cls, ms) {
  const t = document.createElement('div');
  t.className = `toast ${cls || ''}`;
  t.innerHTML = html;
  $('toasts').appendChild(t);
  medir();
  setTimeout(() => { t.classList.add('saindo'); setTimeout(() => { t.remove(); medir(); }, 220); }, ms || 9000);
}

// aviso ao entrar numa área: o que tem pra fazer aqui, em uma olhada
function avisoEntrada(r) {
  const a = comVariante(r.a);
  const ato = G.atos[r.ato] || {};
  const ts = (a.fazer || []).filter((t) => !t.nota);
  const falta = ts.filter((t) => !estaFeito(t, r.ato));
  const partes = [];
  if (ts.length) partes.push(falta.length ? `${falta.length} ${falta.length > 1 ? 'tarefas' : 'tarefa'} aqui` : 'tudo feito aqui');
  const premios = [...new Set(falta.filter((t) => t.q && t.q !== 'main' && !t.opc).map((t) => (ato.missoes || {})[t.q]).filter((m) => m && m.premio).map((m) => m.premio))];
  if (premios.length) partes.push(`prêmio: <span class="premio">${premios.map(esc).join(', ')}</span>`);
  const chefe = a.chefe ? [].concat(a.chefe).map((b) => b.nome.split(',')[0]).join(', ') : '';
  if (chefe) partes.push(`chefe: ${esc(chefe)}`);
  const linha2 = partes.length ? `<br><span class="mini">${partes.join(' · ')}</span>` : '';
  if (a.toast) return `${fmt(a.toast.replace(/<\/?b>/g, '**'))}${linha2}`;
  return `<b>${esc(a.nome)}</b>${a.resumo ? `<br>${fmt(a.resumo)}` : ''}${linha2}`;
}

// o painel não passa da altura que a tela dá (folga.alto): o que não cabe rola dentro dele, pela roda do mouse ou pelo botão
// "Mais", que no fim vira "Topo". Nada é escondido nem encolhido (até a 1.4 o texto apertava em degraus)
// folga = o espaço em volta do olho e a altura do painel (main.js e lugar.js)
let folga = { esq: 0, dir: 2000, acima: 0, abaixo: 2000, alto: 800 };
const BORDAS = 20; // o respiro do #raiz em volta do painel (8 + 10) e o arredondamento do zoom
function ajustarAltura() {
  if (modo.recolhido) return;
  document.body.classList.toggle('baixinho', folga.alto < 560); // tela pequena ou painel grande: sai o que é enfeite
  $('painel').style.setProperty('--alto', `${folga.alto - BORDAS}px`);
  const c = $('conteudo'), rola = c.scrollHeight > c.clientHeight + 1, fim = c.scrollTop + c.clientHeight >= c.scrollHeight - 2;
  c.classList.toggle('rola', rola);
  c.parentElement.classList.toggle('tem-mais', rola && !fim);
  $('mais').classList.toggle('escondido', !rola);
  if (rola) { const txt = fim ? 'Topo' : 'Mais'; $('mais').classList.toggle('sobe', fim); if ($('mais-txt').textContent !== txt) $('mais-txt').textContent = txt; }
}
$('conteudo').addEventListener('scroll', () => requestAnimationFrame(ajustarAltura));
function rolar() {
  const c = $('conteudo'), fim = c.scrollTop + c.clientHeight >= c.scrollHeight - 2;
  c.scrollTo({ top: fim ? 0 : c.scrollTop + c.clientHeight - 60, behavior: document.body.classList.contains('calmo') ? 'auto' : 'smooth' });
}

// recolhido, o aviso sai ao lado da gema; com o painel aberto, ele ocupa o lugar do nome da área (nada fica tapado)
function medir() {
  requestAnimationFrame(() => {
    ajustarAltura();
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
      $('bolha').style.setProperty('--olhar', !temAviso ? '0px' : l.lado === 'esq' ? '-12px' : '12px');
      alt = l.alt; pos = { dx: l.dx, dy: l.dy, aberto: false };
      vista = { x: l.dx, y: l.dy, r: l.dx + raiz.offsetWidth, b: l.dy + raiz.offsetHeight };
      if (temAviso) {
        const a = { x: l.dx + ts.offsetLeft, y: l.avisoTopo };
        vista = { x: Math.min(vista.x, a.x), y: Math.min(vista.y, a.y), r: Math.max(vista.r, a.x + ts.offsetWidth), b: Math.max(vista.b, a.y + ts.offsetHeight) };
      }
    } else {
      corpo.remove('aviso-esq');
      raiz.style.left = ''; raiz.style.top = '';
      ts.style.top = '';
      $('bolha').style.setProperty('--olhar', '0px');
      alt = raiz.offsetHeight + 2;
      pos = { dx: 0, dy: 0, aberto: true };
      vista = { x: 0, y: 0, r: raiz.offsetWidth, b: alt };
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
const PEGA = '.clic, .conteudo.rola'; // o miolo que rola também pega o mouse, senão a roda iria pro jogo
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
  fecharMenu(true);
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
  setSobre(!!perto(e, PEGA));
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
  if (arrastando) { pararArrasto(); ultimoSoltar = Date.now(); setSobre(!!perto(e, PEGA)); return; }
  if (Date.now() - ultimoSoltar < 150) return;
  ultimoSoltar = Date.now();
  const bt = perto(e, '.bt');
  if (bt) { window.olho.botao(bt.dataset.b); return; }
  if (perto(e, '#bolha')) { if (menuEl) fecharMenu(true); else abrirMenu(); return; }
  const mb = perto(e, '[data-busca]');
  if (mb) { fecharMenu(); window.olho.botao(`busca:${mb.dataset.busca}`); return; }
  const mn = perto(e, '[data-menu]');
  if (mn) { acaoMenu(mn.dataset.menu); return; }
  if (perto(e, '[data-uso]')) { marcarUso(); return; }
  if (perto(e, '[data-rola]')) { rolar(); return; }
  if (perto(e, '[data-log]')) { window.olho.botao('log'); return; }
  if (perto(e, '[data-mods]')) { verMods = !verMods; render(false); return; }
  const di = perto(e, '[data-diario]');
  if (di) { window.olho.botao(`diario-${di.dataset.diario}`); return; }
  const pg = perto(e, '[data-perigo]');
  if (pg) { const k = pg.dataset.perigo, sim = !perigos.has(k); if (sim) perigos.add(k); else perigos.delete(k); window.olho.marcarPerigo(k, sim); render(false); return; }
  const ab = perto(e, '[data-aba]');
  if (ab) { if (ab.dataset.aba !== aba) window.olho.botao(`aba:${ab.dataset.aba}`); else if (aba === 'atos') abrirVista('agora'); return; }
  const barra = perto(e, '[data-barra]');
  if (barra) { const r = barra.querySelector('.aj-trilho').getBoundingClientRect(); porPct(50 + ((e.clientX - r.left) / r.width) * 50); return; }
  const aj = perto(e, '[data-aj]');
  if (aj) { acaoAjuste(aj.dataset.aj); return; }
  if (perto(e, '[data-detalhe]')) {
    if (aba !== 'precos' || modo.recolhido) window.olho.botao('aba:precos'); else render(false);
    return;
  }
  const an = perto(e, '[data-anuncio]');
  if (an) { const i = +an.dataset.anuncio; anuncioAberto = anuncioAberto === i ? -1 : i; render(false); const q = document.querySelector('.an-item'); if (q) q.scrollIntoView({ block: 'nearest' }); return; }
  if (perto(e, '[data-mais]')) { maisAnuncios(); return; }
  const tr = perto(e, '[data-trade]');
  if (tr) { window.olho.botao(`trade:${tr.dataset.trade}`); return; }
  const ct = perto(e, '[data-cat]');
  if (ct) { catAtual = ct.dataset.cat; carregarTabela(); render(false); return; }
  if (perto(e, '[data-ler]')) { window.olho.botao('tela-parar'); return; }
  const hs = perto(e, '[data-hist]');
  if (hs) { const p = historico[+hs.dataset.hist]; if (p) { historico = [p, ...historico.filter((h) => h !== p)]; precoAtual = p; anuncioAberto = -1; soNoItem.clear(); render(true); } return; }
  const db = perto(e, '[data-dobra]');
  if (db) { const k = db.dataset.dobra, f = !estaFechado(k); if (k.startsWith('abre')) { if (f) abertos.delete(k); else abertos.add(k); render(false); return; } if (itemNaFrente()) { if (f) soNoItem.delete(k); else { soNoItem.add(k); fechados.delete(k); } render(false); return; } if (f) fechados.add(k); else fechados.delete(k); window.olho.ajustar('fechados', [...fechados]); render(false); return; }
  const vs = perto(e, '[data-vista]');
  if (vs) { abrirVista(vs.dataset.vista); return; }
  const at = perto(e, '[data-ato]');
  if (at) { abrirVista(vista === 'falta' ? 'falta' : 'ato', +at.dataset.ato); return; }
  const ar = perto(e, '[data-area]');
  if (ar) { const id = ar.dataset.area; previa = id === daArea() ? null : id; vista = 'agora'; atoVisto = null; render(true); return; }
  const fx = perto(e, '[data-faltou]'); // no aviso "ficou tarefa pra trás": abre o painel na lista
  if (fx) { const t = fx.closest('.toast'); if (t) t.remove(); if (modo.recolhido || aba !== 'atos') window.olho.botao('abrir:atos'); abrirVista('falta', +fx.dataset.faltou); return; }
  const ex = perto(e, '[data-explica]');
  if (ex) { const k = ex.dataset.explica; if (explicadas.has(k)) explicadas.delete(k); else explicadas.add(k); render(false); return; }
  const li = perto(e, '.tarefa');
  if (li && li.dataset.id) alternarTarefa(li.dataset.id);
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
    vista = 'agora'; atoVisto = null; faltouIds = null;
    if (ehPrint && est.faltou) { vista = 'falta'; atoVisto = est.faltou; faltouIds = idsFaltando(atoVisto); }
    const r = acharArea(est.area, est.nome);
    const chave = est.area;
    render(true);
    if (r && r.a.tipo !== 'liga' && chave !== ultimaChave && !ehPrint && modo.recolhido && !noEndgame()) toast(avisoEntrada(r), 'dica so-pt', 11000);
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
  vista = 'agora'; atoVisto = null;
  render(true);
}

window.olho.aoEstado(aplicar);
window.olho.aoModo((m) => {
  if (m.folga) { folga = m.folga; desenharMenu(); }
  aplicarVista(m.vista);
  const abriu = modo.recolhido && !m.recolhido;
  modo = { ...modo, mover: m.mover, recolhido: !!m.recolhido };
  if (!modo.recolhido) fecharMenu();
  if (abriu) { const p = $('painel'); p.classList.remove('abrindo'); void p.offsetWidth; p.classList.add('abrindo'); }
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
window.olho.aoDiario((d) => { diario = d || null; if (aba === 'mapas' && !modo.recolhido) render(false); });
window.olho.aoPerigos((l) => { perigos = new Set(l || []); if (aba === 'precos' && !modo.recolhido) render(false); });
window.idioma.aoMudar(() => { desenharMenu(); render(false); }); // número e nome mudam junto com o idioma
window.olho.aoPrecosLigado((v) => { precosLigado = v; if (aba === 'precos') render(false); });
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
  buscas = s.buscas || []; equipados = s.equipados || {};
  diario = s.diario || null; perigos = new Set(s.perigos || []); versao = s.versao || '';
  aplicarVista(s.vista);
  if (aba === 'precos' || ehPrint) carregarTabela();
  document.body.classList.toggle('print', ehPrint);
  modo = { mover: !!s.mover, recolhido: !!s.recolhido };
  fechados = new Set(s.fechados || []);
  est = { ...est, ...s };
  await carregarProg();
  render(true);
  if (!ehPrint) {
    if (s.primeira) {
      toast('<b>Bem-vindo ao Olho de Gato</b><br>1. Deixe o PoE2 em <b>Windowed Fullscreen</b> (Options › Graphics › Display Mode).<br>2. Passe o mouse num item e aperte <b>Ctrl+C</b> pra ver o preço.<br>3. Clique no <b>olho</b> pra abrir o painel. As opções ficam nos <b>Ajustes</b>.', '', 40000);
    }
    const r = acharArea(est.area, est.nome);
    avisoAtoAnterior(r ? r.ato : atoAtual());
  }
});
