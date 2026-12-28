// A ficha do item: os números que importam (DPS, defesa, vida, resistência...) e a comparação com o que você está usando.
// Só contas, sem Electron: o preco.js faz a ficha, o painel (render.js) compara, e o teste usa os dois.
(function (raiz) {
  // [chave, nome na tela, casas decimais, sinal de %]
  const NUMEROS = [
    ['dps', 'DPS', 0, ''], ['pdps', 'DPS físico', 0, ''], ['edps', 'DPS elemental', 0, ''], ['cdps', 'DPS de caos', 0, ''],
    ['crit', 'crítico', 1, '%'], ['aps', 'ataques/s', 2, ''],
    ['ar', 'armadura', 0, ''], ['ev', 'evasão', 0, ''], ['es', 'escudo', 0, ''],
    ['vida', 'vida', 0, ''], ['mana', 'mana', 0, ''], ['espirito', 'espírito', 0, ''],
    ['res', 'resistência', 0, '%'], ['rescaos', 'res. de caos', 0, '%'], ['mov', 'velocidade', 0, '%'],
    ['forca', 'força', 0, ''], ['des', 'destreza', 0, ''], ['int', 'inteligência', 0, ''],
  ];
  // o que cada mod soma (o texto do mod com # no lugar dos números, em inglês)
  const SOMAS = [
    [/^# to maximum Life$/i, ['vida', 1]], [/^# to maximum Mana$/i, ['mana', 1]], [/^# to Spirit$/i, ['espirito', 1]],
    [/^#% to (Fire|Cold|Lightning) Resistance$/i, ['res', 1]],
    [/^#% to (Fire|Cold|Lightning) and (Fire|Cold|Lightning) Resistances$/i, ['res', 2]],
    [/^#% to (Fire|Cold|Lightning) and Chaos Resistances$/i, ['res', 1], ['rescaos', 1]],
    [/^#% to all Elemental Resistances$/i, ['res', 3]], [/^#% to Chaos Resistance$/i, ['rescaos', 1]],
    [/^#% increased Movement Speed$/i, ['mov', 1]],
    [/^# to Strength$/i, ['forca', 1]], [/^# to Dexterity$/i, ['des', 1]], [/^# to Intelligence$/i, ['int', 1]],
    [/^# to Strength and Dexterity$/i, ['forca', 1], ['des', 1]], [/^# to Strength and Intelligence$/i, ['forca', 1], ['int', 1]],
    [/^# to Dexterity and Intelligence$/i, ['des', 1], ['int', 1]], [/^# to all Attributes$/i, ['forca', 1], ['des', 1], ['int', 1]],
  ];
  const DE_VESTIR = /^(Normal|Magic|Rare|Unique)$/i;
  const NAO_VESTE = /waystone|map|jewel|flask|charm|gem|tablet|relic|currency|rune|soul core|quest|fragment|mapa|joia|frasco|gema/i;

  // item = o que o analisar() do preco.js devolve. null = não é coisa de equipar
  function fazer(item) {
    if (!item || !item.classe || !DE_VESTIR.test(item.raridade || '') || NAO_VESTE.test(item.classe)) return null;
    const p = item.props || {}, n = {};
    const por = (k, v) => { if (typeof v === 'number' && isFinite(v) && v) n[k] = Math.round(((n[k] || 0) + v) * 100) / 100; };
    if (p.aps) {
      por('dps', ((p.fis || 0) + (p.ele || 0) + (p.caos || 0)) * p.aps);
      por('pdps', (p.fis || 0) * p.aps); por('edps', (p.ele || 0) * p.aps); por('cdps', (p.caos || 0) * p.aps);
      por('crit', p.crit); por('aps', p.aps);
    }
    for (const k of ['ar', 'ev', 'es']) por(k, p[k]);
    for (const m of [...(item.mods || []), ...(item.modsUnico || [])]) {
      const s = SOMAS.find(([re]) => re.test(m.padrao || ''));
      if (s) for (const [k, vezes] of s.slice(1)) por(k, (m.vals && m.vals.length ? m.vals[0] : 0) * vezes);
    }
    return limpar({ classe: item.classe, nome: item.nome || item.base, n });
  }

  // confere a ficha que veio de fora (configuração gravada, painel): só os números conhecidos passam
  function limpar(f) {
    if (!f || typeof f !== 'object' || !f.classe || !f.n) return null;
    const n = {};
    for (const [k] of NUMEROS) if (typeof f.n[k] === 'number' && isFinite(f.n[k])) n[k] = f.n[k];
    return Object.keys(n).length ? { classe: String(f.classe).slice(0, 40), nome: String(f.nome || '').slice(0, 60), n } : null;
  }

  const numero = (v, casas) => Number(v).toLocaleString(raiz && raiz.idioma ? raiz.idioma.loc() : 'pt-BR', { maximumFractionDigits: casas, minimumFractionDigits: 0 });
  // os números da arma, pra mostrar em evidência: { dps: '412', partes: ['físico 380', 'elemental 32', 'crítico 10%'] }
  function arma(f) {
    if (!f || !f.n || !f.n.dps) return null;
    const n = f.n, partes = [], tipos = ['pdps', 'edps', 'cdps'].filter((k) => n[k]);
    if (tipos.length > 1) for (const k of tipos) partes.push(`${{ pdps: 'físico', edps: 'elemental', cdps: 'caos' }[k]} ${numero(n[k], 0)}`);
    else partes.push({ pdps: 'todo físico', edps: 'todo elemental', cdps: 'todo caos' }[tipos[0]]);
    if (n.crit) partes.push(`crítico ${numero(n.crit, 1)}%`);
    if (n.aps) partes.push(`${numero(n.aps, 2)} ataques/s`);
    return { dps: numero(n.dps, 0), partes };
  }

  // o item copiado contra o seu: [{ k, nome, txt: '+28%', bom }], só o que muda, o mais importante primeiro.
  // DPS e defesa mudam em % (é como se pensa neles); vida, resistência e atributo, no número.
  function comparar(novo, seu) {
    if (!novo || !seu || novo.classe !== seu.classe) return null;
    const out = [], temVarios = ['pdps', 'edps', 'cdps'].filter((k) => novo.n[k] || seu.n[k]).length > 1;
    for (const [k, nome, casas, sinal] of NUMEROS) {
      if (/^(pdps|edps|cdps)$/.test(k) && !temVarios) continue; // um tipo de dano só: já é o DPS
      const a = novo.n[k] || 0, b = seu.n[k] || 0, d = a - b;
      if (Math.abs(d) < (casas ? 0.05 : 0.5)) continue;
      const emPct = /^(dps|pdps|edps|cdps|ar|ev|es)$/.test(k) && a && b;
      const v = emPct ? Math.round((d / b) * 100) : d;
      if (emPct && !v) continue;
      out.push({ k, nome, bom: d > 0, txt: `${d > 0 ? '+' : '−'}${numero(Math.abs(v), emPct ? 0 : casas)}${emPct ? '%' : sinal}` });
    }
    const parte = (x) => /^(pdps|edps|cdps)$/.test(x.k); // de onde vem o DPS vai por último
    return [...out.filter((x) => !parte(x)), ...out.filter(parte)];
  }

  const ficha = { fazer, limpar, arma, comparar };
  if (typeof module !== 'undefined' && module.exports) module.exports = ficha;
  else raiz.ficha = ficha;
})(typeof window !== 'undefined' ? window : globalThis);
