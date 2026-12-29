// Olho de gato: price check.
// Você passa o mouse no item e aperta Ctrl+C: o próprio jogo copia o texto do item. Este módulo lê esse texto
// e busca o preço no poe.ninja (moedas, runas, ômens, únicos...) ou no site de trade oficial (itens raros).
// Não lê a memória do jogo, não aperta tecla e não clica em nada.
'use strict';
const fs = require('fs');
const path = require('path');
const pt = require('./idioma-pt.js');
const idioma = require('./idioma.js'); // o idioma do painel (número em 1.234,5 ou 1,234.5)
const fichas = require('./ficha.js');

const UA = `OlhoDeGato/${require('../package.json').version} (+https://github.com/lbfpalmieri/olho-de-gato)`;
const NINJA = 'https://poe.ninja/poe2/api';
const TRADE = 'https://www.pathofexile.com/api/trade2';
const TRADE_PT = 'https://br.pathofexile.com/api/trade2'; // a mesma lista de mods, em português
const SITE = 'https://pathofexile2.com/trade/search/poe2'; // a página que abre no navegador (no endereço antigo a busca ao vivo parou)
// o código da busca leva o filtro inteiro dentro dele: ~130 letras num filtro vazio, ~1000 com 40 mods
const ID_BUSCA = /^[A-Za-z0-9+/=_.~-]{4,1900}$/;
const URL_MAX = 2048; // o Windows não abre endereço com mais de ~2080 letras

// categorias do poe.ninja (aba "exchange"): [tipo da API, nome na tela]
const TROCA = [
  ['Currency', 'Moedas'], ['Runes', 'Runas'], ['Ritual', 'Ômens'], ['Expedition', 'Expedição'],
  ['Essences', 'Essências'], ['SoulCores', 'Núcleos'], ['Breach', 'Catalisadores'], ['Delirium', 'Delírio'],
  ['Fragments', 'Fragmentos'], ['Abyss', 'Abismo'], ['Idols', 'Ídolos'], ['UncutGems', 'Gemas'],
  ['LineageSupportGems', 'Linhagem'], ['Verisium', 'Verisium'], ['Forgemarks', 'Forgemarks'],
];
const UNICOS = ['UniqueWeapons', 'UniqueArmours', 'UniqueAccessories', 'UniqueFlasks', 'UniqueCharms', 'UniqueJewels', 'UniqueTablets'];

// classe do item (como o jogo escreve) -> categoria do site de trade (usada quando a base não é reconhecida)
const CATEGORIA = {
  'Daggers': 'weapon.dagger', 'Claws': 'weapon.claw', 'One Hand Swords': 'weapon.onesword', 'One Hand Axes': 'weapon.oneaxe',
  'One Hand Maces': 'weapon.onemace', 'Spears': 'weapon.spear', 'Flails': 'weapon.flail', 'Two Hand Swords': 'weapon.twosword',
  'Two Hand Axes': 'weapon.twoaxe', 'Two Hand Maces': 'weapon.twomace', 'Quarterstaves': 'weapon.warstaff', 'Talismans': 'weapon.talisman',
  'Bows': 'weapon.bow', 'Crossbows': 'weapon.crossbow', 'Wands': 'weapon.wand', 'Sceptres': 'weapon.sceptre', 'Staves': 'weapon.staff',
  'Traps': 'weapon.trap', 'Fishing Rods': 'weapon.rod',
  'Helmets': 'armour.helmet', 'Body Armours': 'armour.chest', 'Gloves': 'armour.gloves', 'Boots': 'armour.boots', 'Quivers': 'armour.quiver',
  'Shields': 'armour.shield', 'Foci': 'armour.focus', 'Bucklers': 'armour.buckler',
  'Amulets': 'accessory.amulet', 'Rings': 'accessory.ring', 'Belts': 'accessory.belt', 'Jewels': 'jewel',
  'Life Flasks': 'flask.life', 'Mana Flasks': 'flask.mana', 'Charms': 'flask.charm',
  'Waystones': 'map.waystone', 'Tablet': 'map.tablet', 'Relics': 'sanctum.relic',
};
// escudo tem mais de um nome no jogo ("Shields", "Crest Shields"...): todos são a mesma categoria no trade
const categoriaDe = (classe) => CATEGORIA[classe] || (/ Shields$/.test(classe) ? 'armour.shield' : null);
const ARMA_OU_ARMADURA = /weapon|armour/;
const MOEDA = { exalted: 'ex', divine: 'div', chaos: 'chaos', alch: 'alch', regal: 'regal', vaal: 'vaal', annul: 'annul', aug: 'aug', transmute: 'transmute' };

const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`]/g, "'").replace(/\s+/g, ' ').trim();
const soLetras = (s) => norm(s).replace(/[^a-z0-9]+/g, ' ').trim();
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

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

// número no jeito do idioma escolhido: 1.234 e 6,3 (ou 1,234 e 6.3)
function num(v, casas) {
  return Number(v).toLocaleString(idioma.loc(), { maximumFractionDigits: casas, minimumFractionDigits: 0 });
}

// ---------- ler o texto que o jogo copia ----------
// "+86(80-89) to maximum Life" (cópia avançada, Ctrl+Alt+C) vira "+86 to maximum Life"
const SUFIXO = /\s+\((implicit|rune|enchant|crafted|fractured|desecrated|augmented|unmet)\)$/i;
function ehItem(txt) {
  return /^Item Class: .+\r?\nRarity: /m.test(String(txt || '').slice(0, 200)) || pt.ehPt(txt);
}
// tem cara de item do jogo, mas em outro idioma ("Clase de objeto: ...")
function ehItemDeOutroIdioma(txt) {
  return !ehItem(txt) && /^[^\n:]{3,30}: .+\r?\n[^\n:]{3,30}: .+\r?\n[\s\S]{0,300}?\n-{8}\r?\n/.test(String(txt || ''));
}

// "{ Implicit Modifier — Charm }" → implicit; "{ Fractured Prefix Modifier ... }" → fractured; prefixo/sufixo/único → explicit
function tipoDoCabecalho(l) {
  const t = String(l).toLowerCase();
  for (const k of ['implicit', 'enchant', 'rune', 'fractured', 'desecrated', 'crafted']) if (t.includes(k)) return k;
  if (t.includes('soul core') || t.includes('augment')) return 'rune';
  return 'explicit';
}

// quanto cada número do mod rolou dentro da faixa que o jogo mostra ("86(80-89)" = 67%), na média; null = sem faixa
function rolagem(l) {
  const r = [];
  for (const m of l.matchAll(/([+-]?\d+(?:\.\d+)?)\(([+-]?\d+(?:\.\d+)?)-([+-]?\d+(?:\.\d+)?)\)/g)) {
    const a = +m[2], b = +m[3];
    if (a !== b) r.push(Math.max(0, Math.min(1, (+m[1] - a) / (b - a))));
  }
  return r.length ? Math.round((r.reduce((s, x) => s + x, 0) / r.length) * 100) : null;
}
// texto que vem junto dos mods e não é mod (o que é uma waystone, como usar uma joia...)
const EXPLICACAO = /^(Can be used in|Waystones can only|Travel to this Map|Place into|Right click|Pode ser usad|As Pedras-guia|Viaje até|Coloque|Clique com)/i;
// os números de cima da waystone, como o jogo escreve -> como o painel mostra
const DA_WAYSTONE = [[/^(Item Rarity|Raridade (?:de|dos) Itens?)$/i, 'raridade'], [/^(Monster Pack Size|Tamanho d[eo]s? (?:Grupos?|Bandos?).*)$/i, 'grupos'], [/^(Monster Rarity|Raridade d[eo]s? Monstros?)$/i, 'monstros raros'],
  [/^(Waystone Drop Chance|Chance de .*Pedras?-guia.*)$/i, 'waystones'], [/^(Monster Effectiveness|Eficácia d[eo]s? Monstros?)$/i, 'força dos monstros'], [/^(Revives Available|Revives|Ressurreições.*)$/i, 'vidas']];

function analisar(txt) {
  if (!ehItem(txt)) return null;
  const emPt = pt.ehPt(txt);
  const t = emPt ? pt.rotulosEmIngles(txt) : String(txt).replace(/\r/g, '');
  const blocos = t.split(/\n-{6,}\n?/).map((b) => b.split('\n').map((s) => s.trim()).filter(Boolean)).filter((b) => b.length);
  const cab = blocos[0];
  const item = { classe: '', raridade: '', nome: '', base: '', pilha: 1, nivelItem: null, nivelGema: null, corrompido: false, semId: false, mods: [], props: {}, texto: t, idioma: emPt ? 'pt' : 'en' };
  const nomes = [];
  for (const l of cab) {
    let m;
    if ((m = /^Item Class: (.+)$/.exec(l))) item.classe = m[1];
    else if ((m = /^Rarity: (.+)$/.exec(l))) item.raridade = m[1];
    else nomes.push(l);
  }
  if (nomes.length >= 2) { item.nome = nomes[0]; item.base = nomes[1]; } else { item.nome = nomes[0] || ''; item.base = nomes[0] || ''; }
  for (const b of blocos.slice(1)) {
    for (const l of b) {
      let m;
      if ((m = /^Stack Size: ([\d.,]+)\s*\//.exec(l))) item.pilha = +m[1].replace(/[.,]/g, '') || 1;
      else if ((m = /^Item Level: (\d+)/.exec(l))) item.nivelItem = +m[1];
      else if ((m = /^Level: (\d+)/.exec(l))) item.nivelGema = +m[1];
      else if (l === 'Corrupted' || l === 'Twice Corrupted') item.corrompido = true;
      else if (/^Unidentified( \(Tier \d+\))?$/.test(l)) item.semId = true;
      else if ((m = /^(Physical|Elemental|Chaos|Fire|Cold|Lightning) Damage: (.+)$/.exec(l))) {
        // "Elemental Damage: 10-20 (augmented), 5-50 (augmented)": soma a média de cada faixa
        const medias = [...m[2].matchAll(/(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)/g)].map((x) => (+x[1] + +x[2]) / 2);
        const k = m[1] === 'Physical' ? 'fis' : m[1] === 'Chaos' ? 'caos' : 'ele';
        item.props[k] = (item.props[k] || 0) + medias.reduce((s, x) => s + x, 0);
      } else if ((m = /^Attacks per Second: ([\d.]+)/.exec(l))) item.props.aps = +m[1];
      else if ((m = /^Critical Hit Chance: ([\d.]+)%/.exec(l))) item.props.crit = +m[1];
      else if ((m = /^(Armour|Evasion Rating|Energy Shield): (\d+)/.exec(l))) item.props[{ Armour: 'ar', 'Evasion Rating': 'ev', 'Energy Shield': 'es' }[m[1]]] = +m[2];
      else if ((m = /^Waystone Tier: (\d+)/.exec(l))) item.props.tier = +m[1];
    }
  }
  if (item.props.aps) {
    item.props.pdps = (item.props.fis || 0) * item.props.aps;
    item.props.edps = (item.props.ele || 0) * item.props.aps;
  }
  // mods: as linhas dos blocos depois do "Item Level" que não são propriedade ("Algo: valor") nem texto de efeito
  const iNivel = blocos.findIndex((b) => b.some((l) => /^Item Level: /.test(l)));
  if (iNivel >= 0) {
    // único: a busca não usa os mods dele (o nome basta), mas a comparação com o que você usa, sim
    const mods = /^(Unique)$/i.test(item.raridade) ? (item.modsUnico = []) : item.mods;
    for (const b of blocos.slice(iNivel + 1)) {
      if (b.some((l) => /^(Corrupted|Twice Corrupted|Unidentified|Mirrored|Unmodifiable|Sanctified|Split|Note: )/.test(l)) && b.length === 1) continue;
      // cópia detalhada (o jogo às vezes copia assim): cada mod vem depois de um cabeçalho "{ Implicit Modifier }",
      // "{ Prefix Modifier "Nome" (Tier: 1) }"... e SEM o "(implicit)" no fim. O cabeçalho diz o tipo das linhas de baixo
      // (21/12/2026: o implícito do Heavy Belt entrava como mod normal e a busca não achava nada)
      let secao = null, afixo = null;
      for (const bruto of b) {
        if (bruto.startsWith('{')) {
          secao = tipoDoCabecalho(bruto);
          const nt = /\(Tier: (\d+)\)/.exec(bruto);
          afixo = { tier: nt ? +nt[1] : null, lado: /\bSuffix\b/.test(bruto) ? 'sufixo' : /\bPrefix\b/.test(bruto) ? 'prefixo' : null };
          continue;
        }
        if (/^Note: /.test(bruto) || /^\(.*\)$/.test(bruto)) continue; // "(texto de lembrete)" da cópia detalhada
        if (/^\p{Lu}[\p{L}' ]{1,40}: /u.test(bruto) && !/^Grants Skill: /.test(bruto)) continue;
        const tipoM = (SUFIXO.exec(bruto) || [])[1] || secao;
        const limpa = bruto.replace(SUFIXO, '').replace(/\s+[\u2014\u2013\uFFFD-]\s+(Unscalable Value|Valor não escalável)$/i, '');
        let l = limpa.replace(/(\d+(?:\.\d+)?)\([+-]?\d+(?:\.\d+)?-[+-]?\d+(?:\.\d+)?\)/g, '$1');
        const vals = [];
        const padrao = l.replace(/[+-]?\d+(?:\.\d+)?/g, (x) => { vals.push(parseFloat(x)); return '#'; });
        const m = { texto: l, padrao, vals, tipo: (tipoM || 'explicit').toLowerCase() };
        if (afixo) { m.tier = afixo.tier; m.lado = afixo.lado; m.pc = rolagem(limpa); m.dono = afixo; } // dono: as linhas do mesmo mod
        mods.push(m);
      }
    }
  }
  return item;
}

// ---------- ler o item pra pessoa: o tier e a rolagem de cada mod, os espaços livres e os mods do mapa ----------
const VALIOSO = /(to maximum Life|to maximum Energy Shield|increased maximum (Life|Energy Shield)|Resistances?$|to Spirit|Movement Speed|to Level of all|increased .*Damage$|Critical|increased (Attack|Cast) Speed|^Adds # to #|as Extra|Rarity of Items|Penetrates|to all Attributes|Deflection)/i;
// medido em 28/12 com 280 itens à venda, metade cara e metade barata: energy shield fixo em joia aparece mais nos baratos
// (28% contra 40%), e regeneração de vida pesa só no amuleto (25% contra 12%). Atributo solto, mana, precisão, roubo e
// "por morte" já não entram na lista de cima.
function temValor(en, cat) {
  if (/^accessory/.test(cat || '') && /^# to maximum Energy Shield$/i.test(en)) return false;
  if (cat === 'accessory.amulet' && /^# Life Regeneration per second$/i.test(en)) return true;
  return VALIOSO.test(en);
}
function lerMods(item) {
  const fonte = item.modsUnico || item.mods;
  const mods = fonte.filter((m) => m.dono && !EXPLICACAO.test(m.texto))
    .map((m) => ({ t: m.texto, tier: m.tier, lado: m.lado, pc: m.pc, tipo: m.tipo }));
  if (!mods.length) return null;
  const out = { mods };
  // equipamento raro tem até 3 prefixos e 3 sufixos (mágico, 1 e 1). Corrompido não dá pra mexer: não conta espaço livre
  const cat = categoriaDe(item.classe) || item.catPt || '';
  const max = { Rare: 3, Magic: 1 }[item.raridade];
  if (max && /^(weapon|armour|accessory)/.test(cat) && !item.corrompido && !item.semId) {
    const donos = [...new Set(fonte.filter((m) => m.dono && m.dono.lado).map((m) => m.dono))];
    if (donos.length) out.livres = { prefixos: Math.max(0, max - donos.filter((d) => d.lado === 'prefixo').length), sufixos: Math.max(0, max - donos.filter((d) => d.lado === 'sufixo').length) };
  }
  return out;
}
// waystone: os mods dela, cada um com a chave que a pessoa marca como perigosa (o texto com # no lugar dos números)
const ehWaystone = (item) => !!item && (/^Waystones$/.test(item.classe) || !!item.props.tier || item.catPt === 'map.waystone');
function lerMapa(item) {
  if (!ehWaystone(item) || item.semId) return null;
  const numeros = [];
  for (const l of item.texto.split('\n')) {
    const m = /^([^:]{3,40}): ([+-]?\d+%?)/.exec(l.trim()), n = m && DA_WAYSTONE.find(([re]) => re.test(m[1]));
    if (n) numeros.push({ nome: n[1], txt: m[2] });
  }
  const mods = item.mods.filter((m) => /^(explicit|desecrated|crafted|fractured|implicit|enchant)$/.test(m.tipo) && !EXPLICACAO.test(m.texto) && m.texto.length < 140)
    .map((m) => ({ t: m.texto, k: norm(m.padrao).slice(0, 140) }));
  return { tier: item.props.tier || null, numeros, mods };
}

// ---------- estimar o preço pelos anúncios mais baratos ----------
// anuncios: [{ div, conta }] (div = o preço em divine). total: quantos parecidos o trade tem.
// Um anúncio sozinho lá embaixo (isca, erro de preço) não manda: vale o primeiro GRUPO de vendedores diferentes com
// preço parecido (até 30% entre o menor e o maior), e a estimativa é o meio dele. Vendedor com 10 anúncios conta um.
// poucos = não dá pra cravar um preço (menos de 5 parecidos, ou cada um pede uma coisa): vai a faixa.
// A faixa: com 5 vendedores ou mais, do 2º mais barato até o do meio (as pontas não dizem nada); com menos, do menor ao maior.
const GRUPO = 1.3, POUCOS = 5;
function estimar(anuncios, total) {
  const porConta = new Map();
  (anuncios || []).forEach((a, i) => {
    if (a.div == null || !(a.div > 0)) return;
    const k = a.conta || `sem nome ${i}`;
    if (!porConta.has(k) || a.div < porConta.get(k)) porConta.set(k, a.div);
  });
  const v = [...porConta.values()].sort((a, b) => a - b), n = v.length;
  if (!n) return null;
  const poucos = (total || 0) < POUCOS;
  const faixa = n >= 5 ? { min: v[1], max: v[Math.floor(n / 2)] } : { min: v[0], max: v[n - 1] };
  if (n < 3) return { div: v[0], ...faixa, poucos };
  const precisa = n >= 6 ? 3 : 2, pula = Math.max(1, Math.floor(n * 0.2)); // 2 de 10: com mais baratos que isso, eles são o mercado, não isca
  for (let i = 0; i <= pula; i++) {
    const g = v.filter((x, j) => j >= i && x <= v[i] * GRUPO + 1e-12);
    if (g.length >= precisa) return { div: g[Math.floor((g.length - 1) / 2)], ...faixa, poucos };
  }
  return { div: v[1], ...faixa, poucos: true }; // cada um pede uma coisa
}

// ---------- o módulo ----------
function criar(opcoes = {}) {
  const rede = opcoes.fetch || ((u, o) => fetch(u, o));
  // site que não responde não pode segurar a fila do trade: passou do limite, desiste (o sinal corta também o corpo da resposta)
  const LIMITE_REDE = opcoes.limiteRede || 15000;
  async function buscar(u, o) {
    let relogio = null;
    const fim = new Promise((_ok, nao) => { relogio = setTimeout(() => { const e = new Error('sem resposta'); e.name = 'TimeoutError'; nao(e); }, LIMITE_REDE); });
    try { return await Promise.race([rede(u, { ...o, signal: AbortSignal.timeout(LIMITE_REDE) }), fim]); } finally { clearTimeout(relogio); }
  }
  const pasta = opcoes.cache || null;
  let liga = opcoes.liga || null;
  const log = opcoes.log || (() => {});

  let troca = null, trocaEm = 0, trocaPromessa = null; // nome -> {div, cat, n}
  let unicos = null, unicosEm = 0, unicosPromessa = null; // lista de {nome, base, div, corrompido, n, variante}
  let taxas = { exalted: 300, chaos: 22 };
  let porCategoria = {}; // categoria -> lista ordenada
  let idsTroca = {}; // id do poe.ninja -> div (pra converter o preço dos anúncios do trade)
  let stats = null, statsPt = null, bases = null;
  let ligaFixa = !!opcoes.liga, ligasTrade = null, vez = 0; // vez: muda quando troca de liga (resposta atrasada da liga velha não vale)
  const cacheRes = new Map();

  async function json(url, opt = {}) {
    const r = await buscar(url, { ...opt, headers: { 'User-Agent': UA, Accept: 'application/json', ...(opt.headers || {}) } });
    if (!r.ok) { const e = new Error(`HTTP ${r.status}`); e.status = r.status; e.resposta = r; throw e; }
    return { j: await r.json(), r };
  }

  // as ligas do PoE2 que o site de trade tem agora
  async function ligas() {
    if (ligasTrade) return ligasTrade;
    const { j } = await json(`${TRADE}/data/leagues`);
    const l = (j.result || []).filter((x) => x.realm === 'poe2' && x.id).map((x) => String(x.id));
    if (l.length) ligasTrade = l;
    return l;
  }
  const arqLiga = () => (pasta ? path.join(pasta, 'liga.txt') : null);
  // a liga da vez: a que você escolheu no menu ou a liga nova normal (softcore). Sem internet, vale a última que deu
  // certo; nunca chuta "Standard", que tem outros preços.
  async function acharLiga() {
    if (liga) return liga;
    try {
      const l = await ligas();
      liga = l.find((x) => !/^(Standard|Hardcore)$/.test(x) && !/^HC |SSF|Hardcore/i.test(x)) || 'Standard';
      if (arqLiga()) try { fs.mkdirSync(pasta, { recursive: true }); fs.writeFileSync(arqLiga(), liga); } catch {}
      return liga;
    } catch {
      try { const l = fs.readFileSync(arqLiga(), 'utf8').trim(); if (l) return l; } catch {}
      throw new Error('sem resposta do site de trade: confira a internet e tente de novo');
    }
  }
  // troca de liga pelo menu (null = automática): tudo que é preço recomeça
  function trocarLiga(nova) {
    liga = nova || null; ligaFixa = !!nova; vez++;
    troca = null; trocaEm = 0; trocaPromessa = null; precosDe = 0; leuDisco = false; unicos = null; unicosEm = 0; unicosPromessa = null;
    porCategoria = {}; idsTroca = {}; cacheRes.clear(); guardados.clear();
  }

  // o erro da rede dito de um jeito que dá pra entender: é o site, é a internet ou é a pausa do limite
  function explicar(e) {
    const m = String((e && e.message) || e);
    if (e && e.calma) return m;
    if (e && /^(TimeoutError|AbortError)$/.test(e.name)) return 'o site de preços não respondeu: ele deve estar fora do ar, não é você. Tente daqui a pouco';
    if (/fetch failed|ERR_INTERNET_DISCONNECTED|ERR_NAME_NOT_RESOLVED|ERR_NETWORK|ENOTFOUND|ECONNREFUSED|ECONNRESET/.test(m)) return 'não consegui falar com o site de preços: confira a internet';
    const h = /HTTP (5\d\d)/.exec(m);
    if (h) return `o site de trade está fora do ar (erro ${h[1]}): não é você, tente daqui a pouco`;
    return m;
  }

  // ---------- poe.ninja ----------
  // Os preços ficam guardados no disco (precos.json, por liga): o app abre já com preço, sem esperar o site, e sem internet
  // vale o que tinha. Categoria que falhou fica com a lista de antes em vez de sumir.
  const VALE = 15 * 60000, VALE_DISCO = 12 * 3600000;
  const arqPrecos = () => (pasta ? path.join(pasta, 'precos.json') : null);
  function montar(cats) {
    const mapa = new Map(), ids = { divine: 1 };
    for (const [tipo] of TROCA) for (const e of cats[tipo] || []) { mapa.set(norm(e.nome), e); if (e.id) ids[e.id] = e.div; }
    return { mapa, ids };
  }
  function lerGuardados(L) {
    try {
      const g = JSON.parse(fs.readFileSync(arqPrecos(), 'utf8'));
      if (g.liga !== L || !g.cats || !(g.em > 0) || g.em > Date.now() || Date.now() - g.em > VALE_DISCO) return false;
      const { mapa, ids } = montar(g.cats);
      if (!mapa.size) return false;
      if (g.taxas && g.taxas.exalted > 0) taxas = { ...taxas, ...g.taxas };
      troca = mapa; idsTroca = ids; porCategoria = g.cats; trocaEm = g.em; precosDe = g.em;
      return true;
    } catch { return false; }
  }
  let precosDe = 0, leuDisco = false; // de quando são os preços na mão
  async function carregarTroca(forcar) {
    if (troca && !forcar && Date.now() - trocaEm < VALE) return troca;
    if (trocaPromessa) return troca && !forcar ? troca : trocaPromessa; // já está buscando: o que tem na mão serve
    const minha = vez;
    if (!troca && !leuDisco && arqPrecos()) {
      leuDisco = true;
      let L0 = liga; if (!L0) try { L0 = fs.readFileSync(arqLiga(), 'utf8').trim(); } catch {}
      if (L0 && lerGuardados(L0) && !forcar) { if (Date.now() - trocaEm >= VALE) carregarTroca(true).catch(() => {}); return troca; }
    }
    const p = (async () => {
      const nomeLiga = await acharLiga(), L = encodeURIComponent(nomeLiga);
      const cats = {}; let falhou = 0;
      for (let i = 0; i < TROCA.length; i += 4) {
        await Promise.all(TROCA.slice(i, i + 4).map(async ([tipo, rotulo]) => {
          try {
            const { j } = await json(`${NINJA}/economy/exchange/current/overview?league=${L}&type=${tipo}`);
            if (tipo === 'Currency' && j.core && j.core.rates && minha === vez) taxas = { exalted: j.core.rates.exalted || taxas.exalted, chaos: j.core.rates.chaos || taxas.chaos };
            const nomes = Object.fromEntries((j.items || []).map((x) => [x.id, x]));
            const lista = [];
            for (const l of j.lines || []) {
              const it = nomes[l.id];
              if (!it || typeof l.primaryValue !== 'number') continue;
              const e = { id: l.id, nome: it.name, div: l.primaryValue, cat: tipo, rotulo, volume: +l.volumePrimaryValue || 0, variacao: l.sparkline ? +l.sparkline.totalChange || 0 : null };
              lista.push(e);
            }
            cats[tipo] = lista.sort((a, b) => b.div - a.div);
          } catch (e) {
            log(`ninja ${tipo}: ${e.message}`); falhou++;
            if (minha === vez && porCategoria[tipo]) cats[tipo] = porCategoria[tipo];
          }
        }));
      }
      if (minha !== vez) return carregarTroca(); // trocou de liga no meio
      const tudo = falhou === TROCA.length;
      const { mapa, ids } = montar(cats);
      if (mapa.size) {
        troca = mapa; porCategoria = cats; idsTroca = ids;
        trocaEm = Date.now() - (falhou ? VALE - 2 * 60000 : 0); // faltou alguma: tenta de novo em 2 min
        if (!tudo) {
          precosDe = Date.now();
          if (arqPrecos()) try { fs.mkdirSync(pasta, { recursive: true }); fs.writeFileSync(arqPrecos(), JSON.stringify({ liga: nomeLiga, em: precosDe, taxas, cats })); } catch {}
        }
      }
      return troca || new Map();
    })();
    trocaPromessa = p;
    try { return await p; } finally { if (trocaPromessa === p) trocaPromessa = null; }
  }

  async function carregarUnicos() {
    if (unicos && Date.now() - unicosEm < 30 * 60000) return unicos;
    if (unicosPromessa) return unicosPromessa;
    const minha = vez;
    const p = (async () => {
      const L = encodeURIComponent(await acharLiga());
      const lista = []; let falhou = 0;
      await Promise.all(UNICOS.map(async (tipo) => {
        try {
          const { j } = await json(`${NINJA}/economy/stash/current/item/overview?league=${L}&type=${tipo}`);
          for (const l of j.lines || []) {
            if (typeof l.primaryValue !== 'number') continue;
            lista.push({ tipo, nome: l.name, base: l.baseType || '', div: l.primaryValue, corrompido: !!l.corrupted, n: +l.listingCount || 0, variante: l.variant || '', variacao: l.sparkLine ? +l.sparkLine.totalChange || 0 : null });
          }
        } catch (e) {
          log(`ninja ${tipo}: ${e.message}`); falhou++;
          if (minha === vez && unicos) lista.push(...unicos.filter((x) => x.tipo === tipo)); // o site falhou neste tipo: fica a lista de antes
        }
      }));
      if (minha !== vez) return carregarUnicos();
      if (lista.length) { unicos = lista; unicosEm = Date.now() - (falhou ? 28 * 60000 : 0); }
      return unicos || [];
    })();
    unicosPromessa = p;
    try { return await p; } finally { if (unicosPromessa === p) unicosPromessa = null; }
  }

  // valor em divine -> texto curto ("1,2 div", "37 ex", "0,4 ex")
  // moeda = a que a pessoa escolheu no menu do olho; null = automática (divine a partir de 1, exalted abaixo)
  const MOEDAS = ['divine', 'chaos', 'exalted'];
  let moeda = MOEDAS.includes(opcoes.moeda) ? opcoes.moeda : null;
  function txt(div) {
    if (div == null || !isFinite(div)) return '?';
    if (moeda) {
      const v = moeda === 'divine' ? div : div * taxas[moeda];
      const casas = v >= 10 ? 0 : v >= 1 ? 1 : v >= 0.1 ? 2 : v >= 0.01 ? 3 : 4; // coisa barata em divine: 0,003 div
      return `${num(v > 0 ? Math.max(v, 0.0001) : 0, casas)} ${MOEDA[moeda]}`;
    }
    const ex = div * taxas.exalted;
    if (div >= 1) return `${num(div, div >= 10 ? 0 : 1)} div`;
    if (ex >= 10) return `${num(ex, 0)} ex`;
    if (ex >= 1) return `${num(ex, 1)} ex`;
    return `${num(ex, 2)} ex`;
  }

  // ---------- dados do site de trade (mods e bases), guardados no disco por 2 dias ----------
  async function dadosTrade(nome, idioma) {
    const arq = pasta ? path.join(pasta, `trade-${nome}${idioma ? '-' + idioma : ''}.json`) : null;
    if (arq) {
      try {
        const s = fs.statSync(arq);
        if (Date.now() - s.mtimeMs < 2 * 86400000) return JSON.parse(fs.readFileSync(arq, 'utf8'));
      } catch {}
    }
    let j;
    try {
      await limite('dados');
      ({ j } = await json(`${idioma === 'pt' ? TRADE_PT : TRADE}/data/${nome}`));
    } catch (e) {
      if (arq) try { return JSON.parse(fs.readFileSync(arq, 'utf8')); } catch {} // site fora do ar: a lista velha ainda serve
      throw e;
    }
    if (arq) { try { fs.mkdirSync(pasta, { recursive: true }); fs.writeFileSync(arq, JSON.stringify(j)); } catch {} }
    return j;
  }
  const chaveMod = (texto) => norm(texto.replace(/ \(Local\)$/, '').replace(/\+#/g, '#'));
  function mapaDeMods(j) {
    const mapa = new Map();
    for (const g of j.result || []) {
      for (const e of g.entries || []) {
        if (e.option) continue;
        const k = `${g.id}|${chaveMod(e.text)}`;
        if (!mapa.has(k)) mapa.set(k, []);
        mapa.get(k).push({ id: e.id, local: / \(Local\)$/.test(e.text) });
      }
    }
    return mapa;
  }
  async function carregarStats() {
    if (!stats) stats = mapaDeMods(await dadosTrade('stats'));
    return stats;
  }
  // jogo em português: a lista de mods do site de trade em português (os ids são os mesmos) e, de cada texto em
  // português, o texto em inglês (as regras de quais mods entram na busca são pelo inglês)
  async function carregarStatsPt() {
    if (statsPt) return statsPt;
    const [en, br] = [await dadosTrade('stats'), await dadosTrade('stats', 'pt')];
    const porId = new Map();
    for (const g of en.result || []) for (const e of g.entries || []) porId.set(`${g.id}|${e.id}`, chaveMod(e.text));
    const paraIngles = new Map();
    for (const g of br.result || []) for (const e of g.entries || []) {
      const k = chaveMod(e.text), i = porId.get(`${g.id}|${e.id}`);
      if (i && !paraIngles.has(k)) paraIngles.set(k, i);
    }
    statsPt = { mapa: mapaDeMods(br), paraIngles };
    return statsPt;
  }
  // painel em português: do nome e do mod em inglês pro texto do jogo em português, tudo do site de trade
  let nomesDoJogo = null;
  async function nomesPt() {
    if (nomesDoJogo) return nomesDoJogo;
    const nomes = {}, mods = {}, tab = pt.nomes();
    const porId = (j) => { const r = new Map(); for (const g of j.result || []) for (const e of g.entries || []) r.set(`${g.id}|${e.id}`, e.text); return r; };
    for (const g of (await dadosTrade('items', 'pt')).result || []) for (const e of g.entries || []) {
      const b = e.type && tab.bases.get(pt.simples(e.type)); if (b) nomes[b.en] = e.type;
      const u = e.name && tab.unicos.get(pt.simples(e.name)); if (u) nomes[u] = e.name;
    }
    const moedas = porId(await dadosTrade('static', 'pt'));
    for (const [id, en] of porId(await dadosTrade('static'))) if (moedas.get(id)) nomes[en] = moedas.get(id);
    const br = porId(await dadosTrade('stats', 'pt'));
    for (const [id, en] of porId(await dadosTrade('stats'))) if (br.get(id)) { const [k, v] = idioma.parDeMod(en, br.get(id)); if (!mods[k]) mods[k] = v; }
    return (nomesDoJogo = { nomes, mods });
  }
  async function carregarBases() {
    if (bases) return bases;
    const j = await dadosTrade('items');
    const tipos = new Set();
    for (const g of j.result || []) for (const e of g.entries || []) if (e.type && !e.name) tipos.add(e.type);
    bases = [...tipos].sort((a, b) => b.length - a.length); // maior primeiro: "Ornate Knife" antes de "Knife"
    return bases;
  }

  // ---------- respeitar o limite do site de trade (ele bloqueia quem faz busca demais) ----------
  // Um "cooldown" pra nunca tomar o bloqueio do trade (passou do limite, o site
  // castiga: 1 min, 5 min ou até 30 min sem buscar). Como funciona:
  //   - FILA: as buscas do trade vão uma de cada vez (Ctrl+C em vários itens seguidos esperam a vez, não falham);
  //   - MARGEM: o site diz em cada resposta quantas buscas já foram em cada janela de tempo (as do navegador
  //     também contam, é o mesmo IP). Chegou a 70% de alguma janela, o programa ESPERA a janela passar;
  //   - espera até 1 min mostrando "esperando o trade: N s"; mais que isso, avisa pra tentar depois.
  // Antes de a 1ª resposta chegar, vale a conta local (JANELAS), já com folga.
  const JANELAS = { busca: [[3, 10], [9, 60], [20, 300]], anuncios: [[6, 10], [20, 60]], dados: [[3, 10]] };
  const MARGEM = 0.7;
  const ESPERA_MAX = 60000;
  const hist = { busca: [], anuncios: [], dados: [] };
  const bloqueadoAte = { busca: 0, anuncios: 0, dados: 0 };
  const segs = (ms) => Math.max(1, Math.ceil(ms / 1000));
  async function limite(tipo) {
    for (;;) {
      const agora = Date.now();
      let esperar = Math.max(0, (bloqueadoAte[tipo] || 0) - agora);
      for (const [n, s] of JANELAS[tipo]) {
        const dentro = hist[tipo].filter((t) => agora - t < s * 1000);
        if (dentro.length >= n) esperar = Math.max(esperar, s * 1000 - (agora - dentro[0]) + 300);
      }
      if (!esperar) break;
      if (esperar > ESPERA_MAX) {
        const e = new Error(`pausa pra não tomar bloqueio do trade: tente de novo em ${segs(esperar)} s`);
        e.calma = true; e.espera = segs(esperar); throw e;
      }
      if (avisoAtual) try { avisoAtual({ espera: segs(esperar) }); } catch {}
      await espera(esperar);
    }
    hist[tipo].push(Date.now());
    hist[tipo] = hist[tipo].filter((t) => Date.now() - t < 300000);
  }
  // lê o que o servidor diz do limite (regras "max:janela:castigo" e o uso "usado:janela:castigo") e para antes
  let regrasTrade = {}; // o que o site disse por último, por tipo (pro teste)
  function lerLimite(r, tipo) {
    try {
      const reg = r.headers.get('x-rate-limit-ip'), est = r.headers.get('x-rate-limit-ip-state');
      if (!reg || !est) return;
      regrasTrade[tipo] = { regras: reg, uso: est, em: Date.now() };
      const rs = reg.split(','), es = est.split(',');
      rs.forEach((x, i) => {
        const [max, periodo] = x.split(':').map(Number);
        const [usado, , castigo] = (es[i] || '').split(':').map(Number);
        let ms = 0;
        if (castigo > 0) ms = castigo * 1000;
        else if (usado >= Math.max(1, Math.floor(max * MARGEM))) ms = periodo * 1000;
        if (ms) bloqueadoAte[tipo] = Math.max(bloqueadoAte[tipo] || 0, Date.now() + ms);
      });
    } catch {}
  }
  async function trade(url, opt, tipo) {
    for (let vez = 0; ; vez++) {
      await limite(tipo);
      const r = await buscar(url, { ...opt, headers: { 'User-Agent': UA, Accept: 'application/json', 'Content-Type': 'application/json', ...(opt && opt.headers) } });
      lerLimite(r, tipo);
      if (r.status === 429) {
        const ra = +(r.headers.get('retry-after') || 60);
        bloqueadoAte[tipo] = Math.max(bloqueadoAte[tipo] || 0, Date.now() + ra * 1000);
        // castigo curto: espera e tenta UMA vez de novo; longo: avisa
        if (vez === 0 && ra * 1000 <= ESPERA_MAX) continue;
        const e = new Error(`o site de trade pediu uma pausa: tente de novo em ${ra} s`); e.calma = true; e.espera = ra; throw e;
      }
      if (!r.ok) { let m = ''; try { m = (await r.json()).error.message; } catch {} throw new Error(`site de trade: ${m || 'HTTP ' + r.status}`); }
      return r.json();
    }
  }
  // fila: uma busca do trade de cada vez. aviso({ fila }) = quantas estão na frente; aviso({ espera }) = segundos
  // esperando o limite do site (chamado de dentro do limite(), pela busca que está rodando)
  let filaTrade = Promise.resolve(), naFila = 0, avisoAtual = null;
  function emFila(fn, aviso) {
    const frente = naFila;
    naFila++;
    if (frente > 0 && aviso) try { aviso({ fila: frente }); } catch {}
    const p = filaTrade.then(async () => {
      avisoAtual = aviso || null;
      try { return await fn(); } finally { avisoAtual = null; naFila--; }
    });
    filaTrade = p.catch(() => {});
    return p;
  }

  // converte o preço de um anúncio pra divine (usa o poe.ninja; moeda desconhecida fica de fora)
  function paraDiv(p) {
    if (!p || typeof p.amount !== 'number') return null;
    const v = idsTroca[p.currency];
    return typeof v === 'number' ? p.amount * v : null;
  }

  // mods que a busca não usa: o dano da arma e a defesa da armadura entram pelo DPS e pela defesa total do item,
  // e uns de pouco valor (precisão, raio de luz...) só atrapalham achar item parecido
  const NA_ARMA = /^(#% increased physical damage|adds # to # (physical|fire|cold|lightning|chaos) damage|#% increased attack speed)$/;
  const NA_ARMADURA = /^(#% increased (armour|evasion rating|energy shield)( and (armour|evasion rating|energy shield))?|# to (armour|evasion rating|maximum energy shield))$/;
  const POUCO_VALOR = /^(# to accuracy rating|# to light radius|#% increased light radius|#% reduced attribute requirements|# to stun threshold|#% increased stun threshold)$/;

  // os mods do item que dão pra buscar no trade: [{ ids (1 ou mais, quando o texto é igual pra mod local e global), valor, texto }]
  async function modsBuscaveis(item, cat) {
    const emPt = item.idioma === 'pt' ? await carregarStatsPt() : null;
    const mapa = emPt ? emPt.mapa : await carregarStats();
    const ehArma = !!(cat && cat.startsWith('weapon')), ehArmadura = !!(cat && cat.startsWith('armour'));
    const local = cat ? ARMA_OU_ARMADURA.test(cat) : false;
    const out = [];
    for (const m of item.mods) {
      if (!['explicit', 'fractured', 'desecrated', 'crafted'].includes(m.tipo)) continue;
      const chave = chaveMod(m.padrao);
      const en = emPt ? emPt.paraIngles.get(chave) || '' : chave;
      const noTotal = (ehArma && item.props.aps && NA_ARMA.test(en)) || (ehArmadura && NA_ARMADURA.test(en));
      let cands = mapa.get(`${m.tipo}|${chave}`) || mapa.get(`explicit|${chave}`) || [];
      if (!cands.length) continue;
      const locais = cands.filter((c) => c.local);
      if (locais.length && local) cands = locais; else if (cands.length > locais.length) cands = cands.filter((c) => !c.local);
      const v = m.vals.length ? m.vals.reduce((s, x) => s + x, 0) / m.vals.length : null;
      out.push({ ids: cands.map((c) => c.id), v, texto: m.texto, en, tier: m.tier || null, noTotal, pouco: noTotal || POUCO_VALOR.test(en) });
    }
    return out;
  }
  // valor mínimo arredondado pra baixo: 10 ou mais vira inteiro; abaixo de 10, duas casas
  const arred = (x) => (x == null || !isFinite(x) ? null : Math.abs(x) >= 10 ? Math.floor(x) : Math.floor(x * 100) / 100);

  // o que dá pra buscar do item: a base, a categoria e a lista de filtros (DPS/defesa e mods), cada um com o valor do item.
  // Fica guardado com um número (ref) pra você ajustar o filtro no painel e buscar de novo sem copiar o item outra vez.
  const guardados = new Map();
  let proxRef = 1;
  async function prepararItem(item) {
    const listaBases = await carregarBases();
    const base = listaBases.find((b) => b === item.base) || listaBases.find((b) => item.base.includes(b)) || listaBases.find((b) => item.nome.includes(b)) || null;
    const cat = categoriaDe(item.classe) || item.catPt || null;
    const mods = await modsBuscaveis(item, cat);
    const p = item.props;
    const filtros = [];
    // a arma entra pelo DPS e a armadura pela defesa
    if (cat && cat.startsWith('weapon') && p.aps) {
      if (p.pdps >= 20) filtros.push({ tipo: 'eq', chave: 'pdps', texto: 'DPS físico', v: p.pdps });
      if (p.edps >= 20) filtros.push({ tipo: 'eq', chave: 'edps', texto: 'DPS elemental', v: p.edps });
    }
    if (cat && cat.startsWith('armour')) for (const [k, rot] of [['ar', 'Armadura'], ['ev', 'Evasão'], ['es', 'Escudo de energia']]) if (p[k] >= 20) filtros.push({ tipo: 'eq', chave: k, texto: rot, v: p[k] });
    // os mods que dão o preço (vida, resistência, nível de skill, dano, velocidade...) e não são tier baixo.
    // Nenhum deles? Vale o de melhor tier
    const uteis = mods.filter((m) => !m.pouco);
    const bons = uteis.filter((m) => temValor(m.en, cat) && (!m.tier || m.tier <= 5));
    if (!bons.length && !filtros.length && uteis.length) bons.push([...uteis].sort((a, b) => (a.tier || 9) - (b.tier || 9))[0]);
    // equipamento raro começa SÓ com os que dão valor (28/12: "Mana por morte" e destreza na busca deixavam a arma sem
    // parecidos e o preço errado). Os outros aparecem no painel, desligados. Joia, mágico e único: todos, como antes.
    const soBons = item.raridade === 'Rare' && /^(weapon|armour|accessory)/.test(cat || '');
    for (const m of mods) filtros.push({ tipo: 'mod', ids: m.ids, texto: m.texto, v: m.v, tier: m.tier, bom: bons.includes(m), noTotal: m.noTotal, padrao: soBons ? bons.includes(m) : !m.pouco });
    // item BASE (normal, sem mod: tem gente que paga pela base): o que vale é a base e
    // o nível do item (define quais mods dá pra criar nele). Busca só itens normais da mesma base, com nível igual ou
    // maior que o seu; o implícito ("Has 1 Charm Slot") não entra. Só equipamento: waystone normal segue pelo tier.
    const ehBase = item.raridade === 'Normal' && !!cat && /^(weapon|armour|accessory)/.test(cat);
    // item de Fenda (os Wombgifts): o que nasce dele depende do nível do item
    const ehFenda = /Wombgift$/.test(base || '');
    const comNivel = (ehBase || ehFenda) && !!item.nivelItem;
    if (comNivel) filtros.push({ tipo: 'ilvl', chave: 'ilvl', texto: 'Nível do item', v: item.nivelItem });
    // a base de item mágico ou raro é um filtro que liga e desliga (pedido dos comentários, 26/12). Arma e armadura já vêm
    // com ela desligada: quem compra olha o DPS, a defesa e os mods, e a busca vai em todas as bases do mesmo tipo.
    // Anel, amuleto e cinto vêm com ela ligada, porque o que a base dá sozinha não entra nos outros filtros.
    if (base && /^(Magic|Rare)$/.test(item.raridade) && /^(weapon|armour|accessory)/.test(cat || '')) {
      filtros.push({ tipo: 'base', texto: `Só a base ${item.baseTela || base}`, v: null, padrao: /^accessory/.test(cat) || !filtros.length });
    }
    const prep = { ref: proxRef++, item, base, cat, filtros, nMods: filtros.filter((f) => f.tipo === 'mod' && f.padrao).length, soBons, ehBase, comNivel };
    guardados.set(prep.ref, prep);
    if (guardados.size > 30) guardados.delete(guardados.keys().next().value);
    return prep;
  }

  // o corpo da busca do trade. estados: [{ ativo, min }] na ordem dos filtros. precisa: quantos mods ligados o item tem que ter (vazio = todos)
  // só compra automática ('securable', o "Instant Buyout" do site): no anúncio de quem vende pessoalmente mora a isca de
  // preço baixo. todos = conta também esses ('available'), pra quando não tem nenhum automático
  function corpoBusca(prep, estados, precisa, todos) {
    const { item, base, cat } = prep;
    const ligados = prep.filtros.map((f, i) => ({ f, e: estados[i] })).filter((x) => x.e && x.e.ativo);
    const valor = (min) => (min == null ? undefined : { min });
    const mods = ligados.filter((x) => x.f.tipo === 'mod');
    const stats = [];
    if (precisa == null || precisa >= mods.length) {
      stats.push({ type: 'and', filters: mods.filter((x) => x.f.ids.length === 1).map((x) => ({ id: x.f.ids[0], value: valor(x.e.min), disabled: false })) });
      for (const x of mods.filter((y) => y.f.ids.length > 1)) stats.push({ type: 'count', value: { min: 1 }, filters: x.f.ids.map((id) => ({ id, value: valor(x.e.min), disabled: false })) });
    } else if (mods.length) {
      stats.push({ type: 'count', value: { min: precisa }, filters: mods.flatMap((x) => x.f.ids.map((id) => ({ id, value: valor(x.e.min), disabled: false }))) });
    }
    const query = { status: { option: todos ? 'available' : 'securable' }, stats, filters: {} };
    const misc = {};
    if (item.raridade === 'Unique' && item.nome && item.nome !== item.base) query.name = item.nome;
    const iBase = prep.filtros.findIndex((f) => f.tipo === 'base');
    const comBase = !!base && (iBase < 0 || !!(estados[iBase] && estados[iBase].ativo));
    if (comBase) query.type = base;
    const tipo = {};
    if (!comBase && cat) {
      tipo.category = { option: cat };
      if (/^(Magic|Rare)$/.test(item.raridade)) tipo.rarity = { option: 'nonunique' }; // sem a base, os únicos do mesmo tipo entrariam no meio
    }
    if (prep.ehBase) tipo.rarity = { option: 'normal' }; // item base: só normais (o raro/mágico da mesma base é outro preço)
    if (Object.keys(tipo).length) query.filters.type_filters = { filters: tipo };
    const eq = {};
    for (const x of ligados) if (x.f.tipo === 'eq' && x.e.min != null) eq[x.f.chave] = { min: x.e.min };
    if (Object.keys(eq).length) query.filters.equipment_filters = { filters: eq };
    for (const x of ligados) if (x.f.tipo === 'ilvl' && x.e.min != null) misc.ilvl = { min: x.e.min };
    if (item.props.tier) query.filters.map_filters = { filters: { map_tier: { min: item.props.tier, max: item.props.tier } } };
    if (!item.corrompido && item.raridade !== 'Unique') misc.corrupted = { option: 'false' };
    if (Object.keys(misc).length) query.filters.misc_filters = { filters: misc };
    return { query, sort: { price: 'asc' } };
  }

  // um anúncio do trade, do jeito que o painel mostra: o preço, há quanto tempo, os números e os mods do item à venda.
  // Nada de quem vende é guardado. seu = o mod que o item copiado também tem
  const semMarca = (s) => String(s || '').replace(/\[([^\]|]*\|)?([^\]]*)\]/g, '$2');
  const MODS_DO_ANUNCIO = ['enchant', 'rune', 'implicit', 'fractured', 'explicit', 'desecrated', 'crafted'];
  function lerAnuncio(x, prep) {
    const p = x && x.listing && x.listing.price;
    if (!p) return null;
    const it = x.item || {}, e = it.extended || {}, em = Date.parse(x.listing.indexed || ''), mods = [], n = {}, iguais = new Set();
    for (const tipo of MODS_DO_ANUNCIO) for (const m of it[`${tipo}Mods`] || []) {
      const o = typeof m === 'string' ? { description: m } : m || {}, id = String(o.hash || '').replace(/^stat\./, ''), t = semMarca(o.description);
      if (!t) continue;
      const f = prep.filtros.findIndex((y) => y.tipo === 'mod' && y.ids.some((i) => i === id || i.split('.')[1] === id.split('.')[1]));
      if (f >= 0) iguais.add(f);
      mods.push({ t: t.slice(0, 160), tier: +(/\d+/.exec(((o.mods || [])[0] || {}).tier || '') || [])[0] || null, seu: f >= 0, extra: /^(enchant|rune|implicit)$/.test(tipo) });
    }
    for (const k of ['dps', 'pdps', 'edps', 'ar', 'ev', 'es']) if (+e[k] > 0) n[k] = Math.round(+e[k]);
    return { txt: `${num(p.amount, 2)} ${MOEDA[p.currency] || p.currency}`, valor: p.amount, moeda: p.currency, div: paraDiv(p), em: em > 0 ? em : null,
      nome: String(it.name || it.typeLine || '').slice(0, 60), base: String(it.baseType || '').slice(0, 60), nivel: +it.ilvl || null, n, mods, iguais: iguais.size };
  }
  const buscarAnuncios = (ids, busca) => trade(`${TRADE}/fetch/${ids.join(',')}?query=${encodeURIComponent(busca)}&realm=poe2`, { method: 'GET' }, 'anuncios');

  // faz a busca e pega os 10 mais baratos
  async function executar(prep, estados, precisa, todos) {
    const L = encodeURIComponent(await acharLiga());
    const corpo = corpoBusca(prep, estados, precisa, todos);
    ultimaConsulta = corpo;
    const res = await trade(`${TRADE}/search/poe2/${L}`, { method: 'POST', body: JSON.stringify(corpo) }, 'busca');
    const todosIds = res.result || [], ids = todosIds.slice(0, 10);
    let lista = [];
    const anuncios = [];
    if (ids.length) {
      const f = await buscarAnuncios(ids, res.id);
      for (const x of (f.result || []).filter(Boolean)) {
        const a = lerAnuncio(x, prep);
        if (!a) continue;
        lista.push(a);
        anuncios.push({ div: a.div, conta: x.listing.account && x.listing.account.name }); // a conta só separa os vendedores: não é guardada
      }
    }
    prep.lista = { id: res.id, ids: todosIds, lidos: ids.length };
    const precos = lista.map(({ valor, moeda: m, div, em, txt: t }) => ({ valor, moeda: m, div, em, txt: t }));
    const e = estimar(anuncios, +res.total || 0), est = e ? e.div : null;
    const faixaTxt = e && e.poucos && txt(e.min) !== txt(e.max) ? `${txt(e.min)} a ${txt(e.max)}` : null;
    return {
      fonte: 'trade', total: +res.total || 0, precos, anuncios: lista, restam: Math.max(0, todosIds.length - ids.length), estimativa: est, estimativaTxt: est != null ? txt(est) : null,
      poucos: !!(e && e.poucos), faixaTxt, todos: !!todos,
      id: res.id, base: prep.base || prep.item.base, ref: prep.ref,
      // os filtros como foram usados, pro painel mostrar e deixar ajustar
      filtros: prep.filtros.map((f, i) => ({ tipo: f.tipo, texto: f.texto, v: f.v, tier: f.tier || null, bom: f.tipo !== 'mod' || !!f.bom, noTotal: !!f.noTotal, min: estados[i] ? estados[i].min : null, ativo: !!(estados[i] && estados[i].ativo) })),
    };
  }

  // a busca automática do Ctrl+C: no máximo 2 buscas por item (menos buscas = longe do bloqueio do trade).
  // Tentativa 0: os mods que dão valor, a 90% (pedido dos comentários, 23/12: com 85% e 70% vinha item bem mais fraco).
  // 1 (só se a 0 achou menos de 3): 80% do valor, faltando no máximo 1 mod (2 se são 5 ou mais). Se a 0 não achou nada,
  // conta também quem vende pessoalmente (o painel avisa). O nível do item fica nas duas: item de nível menor é outro preço.
  async function buscarNoTrade(item) {
    const prep = await prepararItem(item);
    const n = prep.nMods;
    let r = null, antes = null;
    for (let tentativa = 0; tentativa < 2; tentativa++) {
      const f = [0.9, 0.8][tentativa];
      const precisa = tentativa === 0 ? null : Math.max(1, n - (n >= 5 ? 2 : 1));
      const estados = prep.filtros.map((x) => (x.tipo === 'base' ? { ativo: x.padrao, min: null } : x.tipo === 'ilvl' ? { ativo: true, min: x.v }
        : { ativo: x.tipo !== 'mod' || x.padrao, min: x.tipo === 'eq' ? Math.floor(x.v * f) : arred(x.v == null ? null : x.v * f) }));
      if (tentativa && antes && n < 2 && !prep.filtros.some((x) => x.tipo === 'eq')) break; // sem o que afrouxar
      r = await executar(prep, estados, precisa, tentativa > 0 && !antes);
      r.tentativa = tentativa;
      r.regra = prep.ehBase || prep.comNivel || !n ? [prep.ehBase ? 'base normal' : '', prep.comNivel ? `nível ${prep.item.nivelItem} ou mais` : ''].filter(Boolean).join(', ')
        : `com ${tentativa === 0 || precisa >= n ? (n === 1 ? '1 mod' : `${n} mods`) : `${precisa} dos ${n} mods`}${prep.soBons ? ' de valor' : ''}, a ${Math.round(f * 100)}%`;
      if (r.total >= 3) break;
      if (r.total) antes = r;
    }
    return r;
  }

  // você ajustou o filtro no painel (ligou/desligou mods, mudou o mínimo): uma busca, com todos os ligados. Se não
  // tiver nenhum com compra automática, mais uma, contando quem vende pessoalmente
  async function rebuscar(ref, ajustes, aviso) {
    const prep = guardados.get(+ref);
    if (!prep) { const e = new Error('esse item saiu da memória: aperte Ctrl+C nele de novo'); throw e; }
    const lista = Array.isArray(ajustes) ? ajustes : [];
    const estados = prep.filtros.map((f, i) => {
      const a = lista[i] || {};
      const min = typeof a.min === 'number' && isFinite(a.min) && a.min !== 0 ? a.min : null;
      return { ativo: a.ativo !== false, min };
    });
    const r = await emFila(async () => {
      const auto = await executar(prep, estados, null);
      return auto.total ? auto : executar(prep, estados, null, true);
    }, aviso);
    const semBase = estados.filter((_e, i) => prep.filtros[i].tipo !== 'base');
    r.regra = `com o seu filtro (${semBase.filter((e) => e.ativo).length} de ${semBase.length} ligados)`;
    r.editado = true;
    r.item = resumoItem(prep.item);
    return r;
  }

  // mais 10 anúncios da mesma busca (a pessoa clicou em "mais"): só lê a lista que o site já deu, sem buscar de novo
  async function maisAnuncios(ref, aviso) {
    const prep = guardados.get(+ref), l = prep && prep.lista;
    if (!l) throw new Error('esse item saiu da memória: aperte Ctrl+C nele de novo');
    return emFila(async () => {
      const ids = l.ids.slice(l.lidos, l.lidos + 10);
      if (!ids.length) return { anuncios: [], restam: 0 };
      const f = await buscarAnuncios(ids, l.id);
      l.lidos += ids.length;
      return { anuncios: (f.result || []).filter(Boolean).map((x) => lerAnuncio(x, prep)).filter(Boolean), restam: Math.max(0, l.ids.length - l.lidos) };
    }, aviso);
  }

  // ---------- o preço de um item copiado ----------
  // opc.aviso: recebe { fila } / { espera } enquanto a busca do trade espera a vez (ver emFila)
  // nome e base como estão no jogo (em português, se o jogo for); nomeEn = o nome em inglês, que é o do poe.ninja
  const resumoItem = (i) => ({ nome: i.nomeTela || i.nome, base: i.baseTela || i.base, nomeEn: i.nome, raridade: i.raridade, classe: i.classe, pilha: i.pilha, corrompido: i.corrompido, ficha: fichas.fazer(i), leitura: lerMods(i), mapa: lerMapa(i) });
  async function precificar(texto, opc = {}) {
    const item = analisar(texto);
    if (!item) return null;
    pt.traduzirNomes(item);
    const chave = texto;
    const c = cacheRes.get(chave);
    if (c && Date.now() - c.em < 3 * 60000) return c.r;
    const r = { item: resumoItem(item), em: Date.now() };
    try {
      await carregarTroca();
      // 1) moedas, runas, ômens, essências... (poe.ninja)
      let nomeTroca = item.nome;
      if (/^Uncut /.test(item.nome) && item.nivelGema) nomeTroca = `${item.nome} (Level ${item.nivelGema})`;
      const t = !/^(Rare|Magic|Unique)$/.test(item.raridade) && troca ? troca.get(norm(nomeTroca)) || troca.get(norm(item.nome)) : null;
      if (t) {
        Object.assign(r, { fonte: 'ninja', unit: t.div, unitTxt: txt(t.div), total: t.div * item.pilha, totalTxt: txt(t.div * item.pilha), categoria: t.rotulo, variacao: t.variacao });
      } else if (item.raridade === 'Unique') {
        // 2) únicos (poe.ninja); sem identificar: mostra os únicos que podem ser daquela base
        const us = await carregarUnicos();
        if (item.semId || item.nome === item.base) {
          const daBase = us.filter((u) => norm(u.base) === norm(item.base) && !u.corrompido).sort((a, b) => b.div - a.div);
          r.fonte = 'ninja-base';
          r.possiveis = daBase.slice(0, 5).map((u) => ({ nome: u.nome, div: u.div, txt: txt(u.div) }));
        } else {
          const doNome = us.filter((u) => norm(u.nome) === norm(item.nome) && (!u.base || norm(u.base) === norm(item.base)));
          const escolha = doNome.filter((u) => u.corrompido === item.corrompido).sort((a, b) => b.n - a.n)[0] || doNome.sort((a, b) => b.n - a.n)[0];
          if (escolha) Object.assign(r, { fonte: 'ninja', unit: escolha.div, unitTxt: txt(escolha.div), total: escolha.div, totalTxt: txt(escolha.div), categoria: 'Únicos', variacao: escolha.variacao, anuncios: escolha.n });
        }
        if (!r.fonte) Object.assign(r, await emFila(() => buscarNoTrade(item), opc.aviso));
      } else {
        // 3) itens raros, mágicos e o resto: site de trade, com os mods do item
        Object.assign(r, await emFila(() => buscarNoTrade(item), opc.aviso));
      }
    } catch (e) {
      r.erro = explicar(e); r.calma = !!e.calma;
    }
    guardarHistorico(texto, r);
    if (!r.erro) cacheRes.set(chave, { em: Date.now(), r });
    if (cacheRes.size > 60) cacheRes.delete(cacheRes.keys().next().value);
    return r;
  }

  // as 10 últimas buscas do Ctrl+C ficam em dados/cache/ultimas-buscas.json: o texto do item (sem nada da conta),
  // o que foi buscado e o que voltou. Serve pra conferir quando um preço sai estranho ou não sai (21/12/2026).
  let ultimaConsulta = null;
  function guardarHistorico(texto, r) {
    if (!pasta) return;
    const arq = path.join(pasta, 'ultimas-buscas.json');
    let lista = [];
    try { lista = JSON.parse(fs.readFileSync(arq, 'utf8')); } catch {}
    lista.unshift({ em: new Date().toISOString(), texto: String(texto).slice(0, 1500), fonte: r.fonte || null, total: r.total ?? null, preco: r.estimativaTxt || r.unitTxt || null, regra: r.regra || null, erro: r.erro || null, consulta: r.fonte === 'trade' ? ultimaConsulta : null });
    try { fs.mkdirSync(pasta, { recursive: true }); fs.writeFileSync(arq, JSON.stringify(lista.slice(0, 10), null, 1)); } catch {}
  }

  // tabela de uma categoria (pra Expedição, Ritual etc.): os mais caros primeiro
  async function tabela(cat, n = 14) {
    await carregarTroca();
    const lista = porCategoria[cat] || [];
    return { cat, rotulo: (TROCA.find((x) => x[0] === cat) || [])[1] || cat, itens: lista.slice(0, n).map((e) => ({ nome: e.nome, div: e.div, txt: txt(e.div), variacao: e.variacao })), total: lista.length, ex: taxas.exalted, em: precosDe };
  }

  // preços do que está escrito na tela agora (ex.: a lista de combinações da Expedição: "1x Ancient Rune of Splinters").
  // O "Nx" pode vir depois de lixo (o OCR lê os ícones das runas como letras), e o "1x" às vezes sai como "lx" ou "IX" (telas menores que 1080p).
  // Cada linha com "Nx Nome" ganha a posição do texto na tela, pra pôr o preço do lado (como no vídeo do Divine Flow).
  const QTD = /(?:^|\s)([\dIl|]{1,3})\s?[xX×]\s+(.+)$/;
  const PALAVRA_QTD = /^[\dIl|]{1,3}[xX×]$/;
  const limpo = (s) => norm(s).replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const qtdDe = (s) => +String(s).replace(/[Il|]/g, '1') || 1;
  // escala: a altura do jogo dividida por 1080 (as folgas em pixels foram medidas em 1080p)
  async function precosNaTela(linhas, escala = 1) {
    const mapa = await carregarTroca();
    if (!mapa || !mapa.size) return [];
    const nomes = [...mapa.keys()];
    // jogo em português: o nome lido na tela, em português, leva ao preço do nome em inglês
    if (!mapa.pt) {
      mapa.pt = new Map();
      for (const [k, b] of pt.nomes().bases) { const e = mapa.get(norm(b.en)); if (e) mapa.pt.set(limpo(k), e); }
    }
    const achar = (nome) => {
      let e = mapa.get(nome) || mapa.pt.get(nome);
      if (!e && nome.length >= 8) {
        let melhor = null, dist = 99;
        for (const k of [...nomes, ...mapa.pt.keys()]) {
          if (Math.abs(k.length - nome.length) > 2) continue;
          const d = lev(k, nome);
          if (d < dist) { dist = d; melhor = k; }
        }
        if (melhor && dist <= Math.max(2, Math.floor(nome.length * 0.12))) e = mapa.get(melhor) || mapa.pt.get(melhor);
      }
      return e || null;
    };
    const out = [];
    for (const l of linhas || []) {
      const bruto = String(l.t || '').trim();
      if (bruto.length < 4) continue;
      const m = QTD.exec(bruto);
      if (m && !/\d/.test(m[1]) && !/^[Il|]{1}$/.test(m[1])) continue; // "ll x" não é quantidade
      const qtd = m ? qtdDe(m[1]) : 1;
      const nome = limpo(m ? m[2] : bruto);
      const e = achar(nome);
      if (!e) continue;
      let pos = null;
      if (m) {
        // do "Nx" até o fim da linha: os ícones antes dele (e qualquer preço já desenhado ali) ficam de fora
        const ws = [].concat(l.ws || []).filter((w) => w && typeof w.x === 'number');
        let i = ws.findIndex((w) => PALAVRA_QTD.test(String(w.t || '')));
        if (i < 0) i = ws.findIndex((w, j) => /^[\dIl|]{1,3}$/.test(String(w.t || '')) && ws[j + 1] && /^[x×]$/i.test(String(ws[j + 1].t || '')));
        if (i >= 0) {
          const resto = ws.slice(i);
          pos = { x: resto[0].x, y: Math.min(...resto.map((w) => w.y)), r: Math.max(...resto.map((w) => w.r)), b: Math.max(...resto.map((w) => w.b)) };
        } else if (typeof l.x === 'number') pos = { x: l.x, y: l.y || 0, r: l.r || l.x, b: l.b || (l.y || 0) + 16 * escala };
      } else if (typeof l.x === 'number' && typeof l.r === 'number') {
        // o leitor não pegou o "3x" (colado no ícone): a linha ganha preço do mesmo jeito, de UM ("cada"),
        // e o main.js tenta ler a quantidade de perto (semQtd + linha)
        pos = { x: l.x, y: l.y || 0, r: l.r, b: l.b || (l.y || 0) + 16 * escala };
      }
      out.push({ nome: e.nome, qtd, div: e.div * qtd, txt: txt(e.div * qtd), unitTxt: txt(e.div), y: l.y || 0, pos, temQtd: !!m, linha: l });
    }
    // Linha sem "Nx" alinhada à direita com as linhas "Nx" (mesma lista da Expedição): é uma linha da lista em que o
    // leitor não pegou a quantidade. Ela leva "cada" e o main.js lê a quantidade de perto. Fora da lista (ex.: nome
    // de item no chão), vale o preço de um, sem "cada".
    const comQtd = out.filter((x) => x.temQtd && x.pos);
    const rs = comQtd.map((x) => x.pos.r).sort((a, b) => a - b), rMed = rs.length ? rs[Math.floor(rs.length / 2)] : null;
    const yMin = comQtd.length ? Math.min(...comQtd.map((x) => x.pos.y)) - 70 * escala : 0, yMax = comQtd.length ? Math.max(...comQtd.map((x) => x.pos.b)) + 70 * escala : 0;
    for (const x of out) {
      x.semQtd = !x.temQtd && !!x.pos && rMed != null && Math.abs(x.pos.r - rMed) <= 14 * escala && x.pos.y >= yMin && x.pos.y <= yMax;
      if (!x.semQtd) delete x.linha;
      delete x.temQtd;
    }
    return out.sort((a, b) => b.div - a.div);
  }

  // Preço de cada casa do inventário reconhecida pelo desenho (inventario.js). casas: [{ nomes, qtd, ... }].
  // Desenho igual pra mais de um item (ex.: Chaos Orb, Greater e Perfect): vale o preço do comum, marcado "?"
  // (ambiguo), e o Ctrl+C nele diz qual é.
  async function precosDasCasas(casas) {
    const mapa = await carregarTroca();
    const out = [];
    for (const c of casas || []) {
      const achados = c.nomes.map((n) => mapa.get(norm(n))).filter(Boolean);
      if (!achados.length) continue;
      const e = achados.sort((a, b) => a.div - b.div)[0];
      const qtd = c.qtd || 1;
      out.push({
        ...c, nome: e.nome, qtd, div: e.div * qtd, txt: txt(e.div * qtd), unitTxt: txt(e.div),
        ambiguo: achados.length > 1 || c.nomes.length > 1,
        // pilha cujo número não deu pra ler: o preço é de um só
        cada: !!c.numero && !c.qtd,
      });
    }
    return out.sort((a, b) => b.div - a.div);
  }

  // Linhas da Expedição em que o leitor não pegou o "3x" (colado no ícone): lê de perto, com mais aumento,
  // o pedaço logo antes do nome (lerPerto({x,y,w,h}) → linhas) e refaz os preços com a quantidade.
  // cache (Map): texto + altura → a palavra "3x" achada (ou null), pra não ler de novo a cada 2 s.
  async function completarQtd(linhas, itens, lerPerto, cache, escala = 1) {
    const faltam = itens.filter((x) => x.semQtd && x.linha).slice(0, 6);
    if (!faltam.length) return itens;
    let mudou = false;
    for (const it of faltam) {
      const l = it.linha;
      const chave = `${norm(l.t)}|${Math.round((l.y || 0) / (6 * escala))}`;
      let w = cache && cache.has(chave) ? cache.get(chave) : undefined;
      if (w === undefined) {
        const h = Math.max(14 * escala, (l.b || (l.y || 0) + 16 * escala) - (l.y || 0));
        const z = await lerPerto({ x: l.x - 80 * escala, y: (l.y || 0) - 8 * escala, w: 115 * escala, h: h + 16 * escala });
        const ws = [].concat(...(z || []).map((q) => [].concat(q.ws || [])));
        w = null;
        for (let i = 0; i < ws.length && !w; i++) {
          const p = ws[i], q = ws[i + 1];
          if (!p || typeof p.x !== 'number' || p.r > l.x + 6 * escala) continue;
          if (PALAVRA_QTD.test(String(p.t || ''))) w = p;
          else if (/^[\dIl|]{1,3}$/.test(String(p.t || '')) && q && /^[x×]$/i.test(String(q.t || ''))) w = { t: `${p.t}x`, x: p.x, y: p.y, r: q.r, b: Math.max(p.b, q.b) };
        }
        if (cache && z) cache.set(chave, w);
      }
      if (w) { l.t = `${w.t} ${l.t}`; l.ws = [w, ...[].concat(l.ws || [])]; l.x = Math.min(l.x, w.x); mudou = true; }
    }
    return mudou ? precosNaTela(linhas, escala) : itens;
  }

  return {
    ehItem, analisar, resumoItem, precificar, rebuscar, maisAnuncios, nomesPt, tabela, precosNaTela, completarQtd, precosDasCasas, txt,
    precosDe: () => precosDe, explicar, // de quando são os preços do poe.ninja (0 = ainda não tem)
    exPorDiv: () => taxas.exalted, // quantos ex vale 1 divine (poe.ninja)
    categorias: () => TROCA.map(([id, rotulo]) => ({ id, rotulo })),
    // a moeda dos preços: 'divine', 'chaos', 'exalted' ou null (automática)
    moeda: () => moeda, usarMoeda: (m) => { moeda = MOEDAS.includes(m) ? m : null; cacheRes.clear(); },
    liga: () => liga, ligaFixa: () => ligaFixa, acharLiga, ligas, trocarLiga, carregarTroca,
    // o endereço da busca pra abrir no navegador; null = código que não dá pra abrir
    urlBusca: (id) => {
      if (!ID_BUSCA.test(String(id || ''))) return null;
      const u = `${SITE}/${encodeURIComponent(liga || 'Standard')}/${encodeURIComponent(id)}`;
      return u.length <= URL_MAX ? u : null;
    },
    // como está o limite do trade: o que o site disse por último, quantas buscas na fila e até quando espera
    estadoTrade: () => ({ regras: regrasTrade, naFila, esperaAte: { ...bloqueadoAte } }),
    _interno: { trade, emFila }, // só pro teste (teste\limite-teste.js)
  };
}

module.exports = { criar, analisar, estimar, ehItem, ehItemDeOutroIdioma, norm, soLetras };
