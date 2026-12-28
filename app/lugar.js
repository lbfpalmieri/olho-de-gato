// Onde a janela do Olho de Gato fica na tela, pra nada sair cortado (23/12: com o olho embaixo na tela, o painel só usava
// o pedaço que sobrava abaixo dele e cortava o resto). Só contas, sem Electron: o main.js, o render.js e o teste usam daqui.
//
// São dois lugares separados: o do OLHO (a âncora, que só muda quando a pessoa arrasta o olho) e o do PAINEL.
// - painel aberto: abre no CENTRO da tela, como uma janela de leitura (28/12, pedido do Buzi: antes ele nascia em cima do
//   olho). Nos Ajustes dá pra escolher esquerda, centro ou direita. O topo fica sempre na mesma altura, pra as abas não
//   pularem quando o conteúdo muda; o que não cabe rola dentro dele.
// - painel que a pessoa arrastou: fica onde ela pôs, em QUALQUER lugar da tela ({ x, y, pe }).
// - recolhido: o olho não sai do lugar. O aviso abre do lado em que cabe e escorrega pra cima ou pra baixo.
(function (raiz) {
  const BEIRA = 4;          // respiro até a borda da tela
  const LARGURA = 500;      // da página do painel (o #raiz do style.css)
  // onde o painel abre: quanto da altura da tela fica livre em cima (barra de vida do chefe) e embaixo (globos e habilidades,
  // que ficam nos cantos: no centro sobra mais)
  const LADOS = { esq: { cima: 0.06, baixo: 0.2 }, centro: { cima: 0.09, baixo: 0.1 }, dir: { cima: 0.06, baixo: 0.2 } };
  const MARGEM = 12;
  const OLHO = 76;          // lado da caixa do olho recolhido (62 + 6 de cada lado, style.css)
  const LADO_AVISO = 12;    // entre o olho e o aviso
  const FOLGA_AVISO = 220;  // quanto a janela do olho já deixa livre em cima e embaixo pro aviso (transparente)
  const entre = (v, a, b) => Math.max(a, Math.min(b, v));

  // a âncora sempre com o olho inteiro dentro da tela
  function prender(area, ancora, tam) {
    const o = Math.ceil(OLHO * (tam || 1));
    return { x: entre(ancora.x, area.x, Math.max(area.x, area.x + area.width - o)), y: entre(ancora.y, area.y + BEIRA, Math.max(area.y + BEIRA, area.y + area.height - BEIRA - o)) };
  }

  // o lugar em que a pessoa soltou o painel. pe = ele está mais perto do pé da tela: guarda a borda de BAIXO, e o painel
  // cresce pra cima (solto no pé da tela, continua no pé, com pouco ou muito conteúdo)
  function solto(area, b) {
    const emCima = b.y - area.y, embaixo = area.y + area.height - (b.y + b.height), pe = embaixo < emCima;
    const y = pe ? Math.min(b.y + b.height, area.y + area.height - BEIRA) : Math.max(b.y, area.y + BEIRA);
    return { x: Math.round(entre(b.x, area.x, Math.max(area.x, area.x + area.width - b.width))), y: Math.round(y), pe };
  }

  const faixa = (area, lado) => { const l = LADOS[lado] || LADOS.centro; return { topo: area.y + Math.round(area.height * l.cima), limite: area.y + area.height - Math.round(area.height * l.baixo) }; };

  // o espaço em volta da âncora e a altura que o painel pode ter, em pixels da página (a tela dividida pelo tamanho escolhido)
  // painel = o lugar em que a pessoa soltou o painel (de solto()), ou null; lado = 'esq', 'centro' ou 'dir'
  function folgas(area, ancora, tam, painel, lado) {
    const t = tam || 1, fundo = area.y + area.height, { topo, limite } = faixa(area, lado);
    const { x: ax, y: ay } = prender(area, ancora, t);
    return {
      esq: Math.floor((ax - area.x) / t), dir: Math.floor((area.x + area.width - ax) / t),
      acima: Math.max(0, Math.floor((ay - area.y - BEIRA) / t)), abaixo: Math.floor((fundo - BEIRA - ay) / t),
      alto: Math.max(200, Math.floor((painel ? area.height - 2 * BEIRA : limite - topo) / t)),
    };
  }

  // recolhido: onde o olho e o aviso ficam DENTRO da janela. aviso = { w, h } ou null.
  // A janela já nasce com folga em cima e embaixo do olho, pra ele não tremer quando o aviso chega.
  function recolhido(f, aviso, largura) {
    const lado = f.dir >= largura || f.dir >= f.esq + OLHO ? 'dir' : 'esq';
    const h = aviso ? aviso.h : 0;
    const centro = OLHO / 2 - h / 2;                                     // topo do aviso contado do topo do olho
    const r = Math.max(0, Math.min(6, Math.floor((f.acima + f.abaixo - h - 2) / 2)));                // respiro pra sombra do aviso, se couber
    const topo = aviso ? Math.round(Math.max(-f.acima + r, Math.min(centro, f.abaixo - h - 2 - r))) : 0;    // 2 = o arredondamento do zoom
    const cima = Math.min(f.acima, Math.max(FOLGA_AVISO, r - topo));
    const baixo = Math.max(OLHO, Math.min(f.abaixo, Math.max(OLHO + FOLGA_AVISO, topo + h + r)));
    const dx = lado === 'dir' ? 0 : Math.max(0, largura - OLHO), dy = Math.max(0, Math.round(cima));
    return { lado, dx, dy, alt: Math.round(dy + baixo), avisoTopo: dy + topo };
  }

  // a janela na tela (pixels da tela). pos = { dx, dy } do olho dentro dela; aberto = painel aberto; lado e painel: iguais
  // aos de folgas()
  function janela(area, onde, tam, larg, alt, pos, aberto, lado, painel) {
    const t = tam || 1, w = Math.round(larg * t), fundo = area.y + area.height, ancora = prender(area, onde, t);
    if (!aberto) {
      const h = Math.max(60, Math.ceil(alt * t));
      return { x: Math.round(ancora.x - pos.dx * t), y: Math.round(ancora.y - pos.dy * t), width: w, height: h };
    }
    const h = Math.max(60, Math.min(Math.ceil(alt * t), area.height - 2 * BEIRA)), sobra = area.width - w;
    const y = painel ? (painel.pe ? painel.y - h : painel.y) : faixa(area, lado).topo;
    const x = painel ? painel.x : lado === 'esq' ? area.x + MARGEM : lado === 'dir' ? area.x + sobra - MARGEM : area.x + sobra / 2;
    return {
      x: Math.round(entre(x, area.x, Math.max(area.x, area.x + sobra))),
      y: Math.round(entre(y, area.y + BEIRA, Math.max(area.y + BEIRA, fundo - h - BEIRA))), width: w, height: h,
    };
  }

  // janelas de tamanho fixo (teclas, novidade, termos, atualização): menores que a tela, encolhem o conteúdo junto
  function caber(area, larg, alt) {
    const z = Math.max(0.5, Math.floor(Math.min(1, (area.width - 2 * BEIRA) / larg, (area.height - 2 * BEIRA) / alt) * 100) / 100);
    return { zoom: z, width: Math.floor(larg * z), height: Math.floor(alt * z) };
  }

  // os preços do inventário: a janela cobre a grade g e sobra espaço (transparente) acima e do lado pra caixinha da busca
  // detalhada. e = 1 px da página em pixels da tela. Sem espaço à esquerda da grade (Ritual), ela abre à direita
  const CAIXINHA = 340, ALTURA_INV = 740;
  function areaInv(J, g, e) {
    const dirG = g.x + g.s * g.colunas, peG = g.y + g.s * g.linhas, M = 6 * e;
    const naDir = g.x - J.x < CAIXINHA * e;
    const x0 = Math.max(J.x, g.x - (naDir ? 40 : CAIXINHA) * e), x1 = Math.min(J.x + J.width, dirG + (naDir ? CAIXINHA : 40) * e);
    const y1 = Math.min(J.y + J.height, peG + M), y0 = Math.max(J.y, Math.min(g.y - 170 * e, y1 - ALTURA_INV * e));
    return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
  }

  const lugar = { areaInv, prender, solto, folgas, recolhido, janela, caber, OLHO, LADO_AVISO, BEIRA, LARGURA, LADOS: Object.keys(LADOS) };
  if (typeof module !== 'undefined' && module.exports) module.exports = lugar;
  else raiz.lugar = lugar;
})(typeof window !== 'undefined' ? window : globalThis);
