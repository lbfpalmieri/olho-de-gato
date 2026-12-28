// As melhorias da versão nova, um passo por vez. Mudou a versão? Troque os PASSOS, rode o teste\gerar-novidades.js (que
// fotografa o programa nos três idiomas e anota onde fica o destaque) e suba o NOVIDADE no main.js.
// Pouco texto de propósito: um título e uma frase. Quem explica é a imagem.
const PASSOS = [
  { id: 'centro', titulo: 'O painel abre no centro', frase: 'Clique no olho e leia sem forçar a vista. Prefere do lado? Escolha nos Ajustes.' },
  { id: 'atos', titulo: 'Os Atos, fáceis de ler', frase: 'O que fazer nesta área, o que falta e o ato inteiro.' },
  { id: 'preco', titulo: 'O preço do item com Ctrl+C', frase: 'Quer saber mais? Clique em Mods e lista.' },
  { id: 'lista', titulo: 'A lista do trade, sem sair do jogo', frase: 'Os mais baratos primeiro. Clique num deles pra ver os mods.' },
  { id: 'mapas', titulo: 'Quantos mapas por hora?', frase: 'A aba Mapas conta o tempo, as mortes e o seu ritmo.' },
  { id: 'waystone', titulo: 'Esse mod te mata?', frase: 'Marque uma vez. A próxima waystone com ele avisa na hora.' },
  { id: 'ajustes', titulo: 'Do seu jeito', frase: 'O lado, o tamanho, o idioma e o que o Olho pode ler.' },
];
const $ = (id) => document.getElementById(id);
const VERSAO = '1.5.0', ZOOM = 1.13;
let passo = 0, vez = 0;
$('trilho').innerHTML = PASSOS.map(() => '<i></i>').join('');

function mostrar(n) {
  passo = Math.max(0, Math.min(PASSOS.length - 1, n));
  const p = PASSOS[passo], modo = window.idioma.modo(), a = ((window.ALVOS || {})[modo] || {})[p.id], minha = ++vez, palco = $('palco');
  $('conta').textContent = `Novidades da ${VERSAO} · ${passo + 1} de ${PASSOS.length}`;
  $('titulo').textContent = p.titulo; $('frase').textContent = p.frase;
  [...$('trilho').children].forEach((x, i) => x.classList.toggle('foi', i <= passo));
  $('voltar').disabled = !passo;
  const fim = passo === PASSOS.length - 1;
  $('proximo').textContent = fim ? 'Entendi' : 'Próximo';
  $('pular').style.visibility = fim ? 'hidden' : '';
  palco.classList.add('chegando');
  const foto = $('foto'), pronta = () => {
    if (minha !== vez) return; // já passou pro próximo
    const por = (el, r) => { for (const [k, v] of Object.entries(r)) el.style[k] = `${v}%`; };
    $('luz').hidden = !a; $('mao').style.display = $('onda').style.display = a && a.mao ? '' : 'none';
    if (a) {
      $('luz').style.setProperty('--veu', a.veu || 0.56); $('luz').style.setProperty('--canto', `${a.canto || 11}px`);
      por($('luz'), { left: a.x, top: a.y, width: a.w, height: a.h });
      if (a.mao) for (const el of [$('mao'), $('onda')]) por(el, { left: a.mao[0], top: a.mao[1] });
      $('cena').style.transformOrigin = `${a.x + a.w / 2}% ${a.y + a.h / 2}%`;
      // chega perto do destaque, sem nunca empurrar ele pra fora do quadro
      $('cena').style.transform = `scale(${a.w * ZOOM > 96 || a.h * ZOOM > 96 ? 1 : ZOOM})`;
    }
    void palco.offsetWidth; // o quadro nasce no começo do movimento
    palco.classList.remove('chegando');
  };
  foto.onload = pronta; foto.onerror = pronta;
  foto.src = `novidades/${modo}/${p.id}.webp`;
  if (PASSOS[passo + 1]) new Image().src = `novidades/${modo}/${PASSOS[passo + 1].id}.webp`; // a próxima já vem carregada
}
const fechar = () => { if (window.olho) window.olho.novidadeLida(); };
$('proximo').addEventListener('click', () => (passo === PASSOS.length - 1 ? fechar() : mostrar(passo + 1)));
$('voltar').addEventListener('click', () => mostrar(passo - 1));
$('pular').addEventListener('click', fechar);
addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') $('proximo').click();
  else if (e.key === 'ArrowLeft') mostrar(passo - 1);
  else if (e.key === 'Escape') fechar();
});
window.idioma.aoMudar(() => mostrar(passo));
if (window.olho && window.olho.ajustes) window.olho.ajustes().then((a) => document.body.classList.toggle('calmo', !!(a && a.calmo))).catch(() => {});
if (location.hash === '#cartaz') document.body.classList.add('cartaz');
mostrar(0);
