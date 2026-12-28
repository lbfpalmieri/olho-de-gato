// Olho de gato: jogo em português.
// O Ctrl+C no jogo em português copia o item com os textos em português, e o poe.ninja e a busca do trade usam os
// nomes em inglês. Aqui os rótulos ("Classe do Item", "Raridade"...) viram os do inglês, pro resto do programa ler
// igual; os nomes das bases, moedas e únicos vêm de dados/nomes-pt.json, e os mods do próprio site de trade em
// português (preco.js, carregarStatsPt).
'use strict';
const fs = require('fs');
const path = require('path');

const simples = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`]/g, "'").replace(/\s+/g, ' ').trim();
const ehPt = (txt) => /^Classe do Item: .+\r?\nRaridade: /m.test(String(txt || '').slice(0, 300));

const RARIDADE = { normal: 'Normal', magico: 'Magic', raro: 'Rare', unico: 'Unique', gema: 'Gem', moeda: 'Currency', missao: 'Quest' };
// começo da linha em português -> em inglês
const COMECO = [
  ['Classe do Item: ', 'Item Class: '], ['Nível do Item: ', 'Item Level: '], ['Tamanho da Pilha: ', 'Stack Size: '],
  ['Nível da Pedra-guia: ', 'Waystone Tier: '], ['Nível: ', 'Level: '], ['Qualidade: ', 'Quality: '],
  ['Dano Físico: ', 'Physical Damage: '], ['Dano Elemental: ', 'Elemental Damage: '], ['Dano Elétrico: ', 'Lightning Damage: '],
  ['Dano de Raio: ', 'Lightning Damage: '], ['Dano de Frio: ', 'Cold Damage: '], ['Dano de Gelo: ', 'Cold Damage: '], ['Dano de Fogo: ', 'Fire Damage: '],
  ['Dano de Caos: ', 'Chaos Damage: '], ['Chance de Golpe Crítico: ', 'Critical Hit Chance: '], ['Ataques por Segundo: ', 'Attacks per Second: '],
  ['Armadura: ', 'Armour: '], ['Evasão: ', 'Evasion Rating: '], ['Escudo de Energia: ', 'Energy Shield: '],
  ['Encaixes: ', 'Sockets: '], ['Requer: ', 'Requires: '], ['Nota: ', 'Note: '], ['Concede Habilidade: ', 'Grants Skill: '],
];
const INTEIRA = {
  corrompido: 'Corrupted', 'corrompido duas vezes': 'Twice Corrupted', espelhado: 'Mirrored', 'nao modificavel': 'Unmodifiable', santificado: 'Sanctified',
};
// "{ Modificador Implícito — Patuá }" -> "{ Implicit Modifier }"; o tier e o lado (prefixo ou sufixo) vão junto
function cabecalho(l) {
  const t = simples(l), nt = /\([^()]*: (\d+)\)/.exec(t), tier = nt ? ` (Tier: ${nt[1]})` : '', lado = t.includes('sufixo') ? ' Suffix' : t.includes('prefixo') ? ' Prefix' : '';
  if (t.includes('implicito')) return '{ Implicit Modifier }';
  if (t.includes('rompido')) return `{ Fractured${lado} Modifier${tier} }`;
  if (t.includes('profanado')) return `{ Desecrated${lado} Modifier${tier} }`;
  if (t.includes('criou') || t.includes('criado')) return `{ Crafted${lado} Modifier${tier} }`;
  if (t.includes('melhoria')) return '{ Enchant Modifier }';
  if (/\bruna|nucleo de alma|aumento/.test(t)) return '{ Rune Modifier }';
  return `{${lado || ' Unknown'} Modifier${tier} }`;
}
// o texto do item com os rótulos em inglês; os nomes e os mods continuam em português
function rotulosEmIngles(txt) {
  return String(txt).replace(/\r/g, '').split('\n').map((l) => {
    const s = l.trim();
    if (s.startsWith('{')) return cabecalho(s);
    if (s.startsWith('Raridade: ')) return `Rarity: ${RARIDADE[simples(s.slice(10))] || s.slice(10)}`;
    if (/^Sem Identificação/.test(s)) return 'Unidentified';
    const ig = INTEIRA[simples(s)];
    if (ig) return ig;
    // número com vírgula ("1,65") vira ponto
    const n = s.replace(/(\d),(\d{1,2})(?!\d)/g, '$1.$2');
    for (const [pt, en] of COMECO) if (n.startsWith(pt)) return en + n.slice(pt.length);
    return n;
  }).join('\n');
}

// nomes: { bases: Map(pt -> { en, cat }), ordenadas: [pt, maior primeiro], unicos: Map(pt -> en) }
let tabela = null;
function nomes() {
  if (tabela) return tabela;
  const bases = new Map(), unicos = new Map();
  try {
    const j = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'dados', 'nomes-pt.json'), 'utf8'));
    for (const [cat, lista] of Object.entries(j.bases)) for (const [pt, en] of Object.entries(lista)) bases.set(pt, { en, cat: cat || null });
    for (const [pt, en] of Object.entries(j.unicos)) unicos.set(pt, en);
  } catch {}
  tabela = { bases, unicos, ordenadas: [...bases.keys()].sort((a, b) => b.length - a.length) };
  return tabela;
}
// acha a base pelo nome inteiro ou, no item mágico ("Cinto Pesado do Urso") e no Superior, pelo pedaço mais comprido
function acharBase(nome) {
  const { bases, ordenadas } = nomes();
  const k = simples(nome);
  if (bases.has(k)) return bases.get(k);
  const p = ` ${k} `;
  const achou = ordenadas.find((b) => b.length >= 4 && p.includes(` ${b} `));
  return achou ? bases.get(achou) : null;
}
// põe no item os nomes em inglês (pra buscar) e guarda os da tela (pra mostrar)
function traduzirNomes(item) {
  if (item.idioma !== 'pt' || item.nomeTela) return item;
  item.nomeTela = item.nome; item.baseTela = item.base;
  const b = acharBase(item.base) || acharBase(item.nome);
  const soUmNome = item.nome === item.base;
  if (b) { item.base = b.en; item.catPt = b.cat; if (soUmNome) item.nome = b.en; }
  if (!soUmNome && item.raridade === 'Unique') item.nome = nomes().unicos.get(simples(item.nome)) || item.nome;
  return item;
}

module.exports = { ehPt, rotulosEmIngles, traduzirNomes, nomes, simples };
