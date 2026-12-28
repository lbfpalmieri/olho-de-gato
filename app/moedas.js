// O preço com a imagem da moeda no lugar de "ex", "div"... (28/12). O preço continua sendo texto em todo o programa
// ("4 ex a 18 ex"); só na hora de desenhar ele passa por aqui. Moeda sem imagem fica escrita. Sem Electron: o teste usa.
(function (raiz) {
  'use strict';
  const NOMES = { ex: 'Exalted Orb', div: 'Divine Orb', chaos: 'Chaos Orb', alch: 'Orb of Alchemy', regal: 'Regal Orb', vaal: 'Vaal Orb', annul: 'Orb of Annulment', aug: 'Orb of Augmentation', transmute: 'Orb of Transmutation', mirror: 'Mirror of Kalandra' };
  const SIGLAS = Object.keys(NOMES).join('|');
  const UM = new RegExp(`(\\d[\\d.,]*)\\s(${SIGLAS})(?![\\w-])(\\+?)`, 'g');
  const FAIXA = new RegExp(`(\\d[\\d.,]*)\\s(${SIGLAS}) a (\\d[\\d.,]*)\\s\\2(?![\\w-])`, 'g');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const img = (m) => `<img class="mo" src="ui/moeda-${m}.png" alt="${m}" title="${NOMES[m]}" draggable="false">`;
  // "≈ 187,5 ex" -> ≈ 187,5 [exalted] · "4 ex a 18 ex" -> 4 a 18 [exalted] (a mesma moeda aparece uma vez só)
  const html = (t) => esc(t).replace(FAIXA, '$1 a $3 $2').replace(UM, (_t, v, m, mais) => `${v}${mais}${img(m)}`);
  // o preço de uma casa do inventário, em pedaços: { v: '165', m: 'ex' }
  const partes = (t) => { const m = new RegExp(`^(\\d[\\d.,]*)\\s(${SIGLAS})(\\+?)$`).exec(String(t == null ? '' : t)); return m ? { v: m[1] + m[3], m: m[2] } : null; };
  const api = { html, img, partes, NOMES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.moedas = api;
})(typeof window !== 'undefined' ? window : globalThis);
