/* Ato 6 do PoE2 1.0 (Conquerors of Wraeclast). Pesquisa de 16/12/2026: poe2db (IDs, chefes e o texto de cada
   passo das missões), Game8, RaidDex, ConquestCapped, Output Lag, Sportskeeda, games.gg. Layout de mapa muda
   a cada vez: as direções são tendência, não regra. Formato das tarefas: veja o topo de ato5.js. */
window.GUIA.atos[6] = {
  dica: 'Resistência cai pra **−50%** no Ato 6 inteiro (fogo, frio e raio): pra ficar em 75% precisa somar **125%**. Nível bom pro Beast: **62 a 64**.',
  fim: ['FRAct6Complete', 'FRCampaignComplete'],
  missoes: {
    main: { nome: 'The Edge of Oblivion' },
    doryani: { nome: 'Saving the Thaumaturge' },
    tavakai: { nome: 'Saving the Chieftain' },
    asala: { nome: 'Saving the Sekhema' },
  },
  ignorar: ['A Call to Arms', 'Eternal Servants'],
  permanentes: [
    { t: "Oriana's Dream: livro de **+2 pontos de set de arma**", perm: true, tarefa: 'livro-oriana' },
    { t: 'Ziggurat Refuge (depois do Beast): **+2 pontos de set de arma** com o Doryani', perm: true, tarefa: 'livro-refuge' },
    { t: 'Kaladi (Asala\'s Dream): **1 Único de graça**', tarefa: 'kaladi' },
  ],
  ordem: ['G6_town', 'G6_1', 'G6_3', 'G6_4', 'G6_2', 'G6_5', 'G6_6_1', 'G6_6_2', 'G_Endgame_Town'],
  areas: {
    G6_town: {
      nome: 'All That Remains', nivel: 64, tipo: 'cidade', curto: 'cidade',
      resumo: 'Cidade do Ato 6. A resistência agora é −50%.',
      fazer: [
        { t: 'Fale com **The Hooded One** (começa a missão).', q: 'main' },
        "Abra o baú **Lumerius's Loot**, perto da Forgemaster's Bench.",
        'Venda, troque item e confira as resistências (**−50%** daqui pra frente).',
        { t: 'Saia pela passagem brilhante a **noroeste**.', q: 'main', para: 'G6_1' },
      ],
    },
    G6_1: {
      nome: 'Corrupted Expanse', nivel: 61, curto: 'hub dos sonhos',
      resumo: 'Hub dos 4 sonhos. Você passa aqui umas 4 vezes: pegue o Waypoint.',
      fazer: [
        { t: 'Vá até o **Waypoint no meio** e fale com o **Hooded One**.', q: 'main', apos: ['G6_3', 'G6_4', 'G6_2'], ocr: ["access oriana s dream"], d: 'Ele explica os sonhos. Pegue o waypoint: você volta aqui entre um sonho e outro.' },
        'Faça os 3 sonhos, em qualquer ordem: **Doryani**, **Tavakai** e **Asala**.',
        'Seu dano é de gelo? Deixe a **Asala** por último: ela resiste 30%.',
      ],
      caminho: [
        'Waypoint e Hooded One no **centro** do mapa.',
        '**Doryani**: caminho que sobe pro **norte** do Waypoint.',
        '**Tavakai**: **extremo leste**. **Asala**: fim do caminho longo a **oeste**.',
        'O mapa muda a cada vez: use como tendência.',
      ],
      pular: ['Raros do mapa (Wicked Amalgam, Twisted Brute…): só loot.'],
      variante: {
        quando: ['G6_2', 'G6_3', 'G6_4'],
        resumo: 'Os 3 sonhos feitos: agora é a vez da Oriana.',
        fazer: [
          { t: 'Volte ao **Waypoint** e fale com o **Hooded One**.', q: 'main', ocr: ['return to the hooded one'] },
          { t: "Entre em **Oriana's Dream**, ao lado do Waypoint.", q: 'main', para: 'G6_5', d: 'O Hooded One quebra a barreira. Não abriu? Faltou abrir um **Cocoon** ou falar com quem você salvou.' },
        ],
        caminho: ["Oriana's Dream fica **ao lado do Waypoint**. Também tem ícone no mapa do mundo."],
        pular: [],
      },
    },
    G6_3: {
      nome: "Doryani's Dream", nivel: 61, curto: 'chefe Doryani', desvio: true,
      chegar: 'Waypoint › **Corrupted Expanse** › caminho que sobe pro **norte**',
      resumo: 'Saving the Thaumaturge · labirinto escuro Vaal.',
      fazer: [
        { t: 'Atravesse o sonho até a arena **Dream of Eternity**.', q: 'doryani', apos: 'G6_5', ocr: ['explore doryani s dream', 'free doryani'] },
        { t: 'Mate **Doryani, the Prodigium**.', q: 'doryani', apos: 'G6_5', ocr: ['defeat doryani'] },
        { t: 'Abra o **Cocoon** e fale com o Doryani.', q: 'doryani', apos: 'G6_5', ocr: ['open the cocoon', 'speak to doryani'], d: 'Sem isso o sonho não conta. Depois volte ao Expanse.' },
      ],
      caminho: [
        'Waypoint na chegada, do lado **leste**.',
        'Contorne a grande câmara redonda indo pro **oeste**.',
        'Arena do chefe no canto **noroeste** (pode variar).',
      ],
      chefe: {
        nome: 'Doryani, the Prodigium',
        dicas: [
          'Resiste a fogo e raio, mas **não a gelo**: gelo bate cheio.',
          'Laser giratório de raio: role **através** dele.',
          'Cristais que ele joga explodem: se afaste de cada um.',
          'Chest Blast: primeiro perto dele, segundo num anel longe. Fique longe no primeiro, entre no anel no segundo.',
          'Lança-chamas em cone: vá pra trás dele. Mate rápido os minions que ele chama.',
        ],
      },
      recompensa: ['Só avança a missão. Nada permanente.'],
      pular: ['Discarded Prototype (raro): só loot e pode estar bugado.'],
    },
    G6_4: {
      nome: "Tavakai's Dream", nivel: 61, curto: 'chefe Tavakai', desvio: true,
      chegar: 'Waypoint › **Corrupted Expanse** › **extremo leste**',
      resumo: 'Saving the Chieftain · uma frota de navios.',
      fazer: [
        { t: 'Fale com o **Hooded One** na chegada.', q: 'tavakai', apos: 'G6_5', ocr: ['explore tavakai s dream', 'speak to hooded one'] },
        { t: 'Atravesse os navios até o convés largo **Dream of Legacy**.', q: 'tavakai', apos: 'G6_5', ocr: ['free tavakai'], d: 'Convés por convés: o último, mais largo, é a arena.' },
        { t: 'Mate **Tavakai, the Ngakuramakoi**.', q: 'tavakai', apos: 'G6_5', ocr: ['defeat tavakai'] },
        { t: 'Abra o **Cocoon** e fale com ele.', q: 'tavakai', apos: 'G6_5', ocr: ['open the cocoon', 'speak to tavakai'], d: 'O Cocoon fica a sudoeste da arena, perto do checkpoint.' },
      ],
      caminho: [
        'Waypoint no **primeiro navio**.',
        'Siga sempre de convés em convés: o último convés largo é a arena.',
      ],
      chefe: {
        nome: 'Tavakai, the Ngakuramakoi',
        dicas: [
          'Sem resistência, mas **bate forte de perto**: fique longe.',
          'Jade que cresce e explode: saia antes e **não pise** no chão de jade que fica.',
          'Pulo com terremoto: role pra longe logo depois que ele cair.',
          'Combo longo de golpes: se afaste até acabar.',
          'Totens de jade soltam fileiras de espinhos: não fique entre ele e os totens.',
        ],
      },
      recompensa: ['Itens e uma Greater Resolve Rune. Nada permanente.'],
      pular: ['Jade Legacy (raro num dos navios): só loot.'],
    },
    G6_2: {
      nome: "Asala's Dream", nivel: 61, curto: 'chefe Asala + Único grátis', desvio: true,
      chegar: 'Waypoint › **Corrupted Expanse** › fim do caminho longo a **oeste**',
      resumo: 'Saving the Sekhema · jardins de mármore.',
      alerta: 'No meio do mapa está a **Kaladi**: ela dá **1 Único de graça**. Não pule!',
      toast: 'Asala\'s Dream: procure a <b>Kaladi</b> perto da cachoeira. Ela dá um Único de graça!',
      fazer: [
        { t: 'Suba pro **norte** pelos jardins.', q: 'asala', apos: 'G6_5', ocr: ['explore asala s dream', 'free asala'] },
        { id: 'kaladi', t: 'Fale com a **Kaladi** e escolha **1 Único grátis**.', q: 'asala', opc: true, selo: 'Único grátis', d: 'No meio, perto da cachoeira (Court of Sacred Waters). Clique aqui quando pegar.' },
        { t: 'Mate **Asala, the Divine Sekhema**.', q: 'asala', apos: 'G6_5', ocr: ['defeat asala'], d: 'No extremo norte (Dream of Worship).' },
        { t: 'Abra o **Cocoon** e fale com a Asala.', q: 'asala', apos: 'G6_5', ocr: ['open the cocoon', 'speak to asala'] },
      ],
      caminho: [
        'Waypoint no **extremo sul**.',
        'Caminho sinuoso pro **norte**; o chefe fica no **extremo norte**.',
        'A Kaladi fica um pouco fora do caminho, no meio (cachoeira).',
      ],
      chefe: {
        nome: 'Asala, the Divine Sekhema',
        dicas: [
          'Resiste **30% a gelo**: outro dano rende mais.',
          'Paredes de gelo dos lados **explodem**: saia de perto delas.',
          'Chuva de flechas num círculo: saia do círculo (não dá pra aparar).',
          'Lanças saem do chão e o chão congela: saia da área marcada.',
          'Ela chama um escorpião gigante: ande pelas bordas da praça.',
        ],
      },
      recompensa: [{ t: 'Único grátis da Kaladi (você escolhe)', escolha: 'Pegue o que você vai usar agora: vida ou a resistência que mais falta.' }],
      pular: ['Ivory Allegiance (raro a oeste): só loot.'],
    },
    G6_5: {
      nome: "Oriana's Dream", nivel: 63, curto: 'chefe Oriana · +2 pontos',
      chegar: 'Waypoint › **Corrupted Expanse** › entrada ao lado do Waypoint',
      resumo: 'Igreja em ruínas. Aqui cai um livro de +2 pontos de arma.',
      toast: 'A Oriana solta um <b>LIVRO de +2 pontos de arma</b>. Espere cair (até 30 s) e use com o botão direito!',
      fazer: [
        { t: 'Siga pro **norte**: ache, fale e escute a Oriana.', q: 'main', ocr: ['find oriana', 'speak to oriana', 'listen to oriana'] },
        { t: 'Na **Church of the Fractured**, mate **Oriana, the Fractured**.', q: 'main', ocr: ['defeat oriana'] },
        { id: 'livro-oriana', t: 'Espere o **Book of Specialisation** cair e **use**.', q: 'main', d: 'Pode levar até 30 s pra cair. Botão direito: **+2 pontos de arma**.' },
        { t: 'Saia pela **parede quebrada** da igreja e siga a **ponte de ossos**.', q: 'main', para: 'G6_6_1' },
      ],
      caminho: [
        'Waypoint no **extremo sul**.',
        'Sempre pro **norte**: a igreja fica no fim.',
        'A saída pro Domain of the Beast fica logo depois da igreja.',
      ],
      chefe: {
        nome: 'Oriana, the Fractured',
        dicas: [
          'Sem resistência: tudo bate cheio.',
          'Fique **de lado** dela: quase todo golpe vai pra frente.',
          'Espadas saem dos **portais** também: não fique alinhado com um portal.',
          'World Splitter racha o chão numa linha: saia da linha (não dá pra aparar).',
          'Os vitrais estouram: fique longe das janelas. Ela muda de lugar pelos portais.',
        ],
      },
      recompensa: [{ t: 'Book of Specialisation: **+2 pontos de set de arma**', perm: true, escolha: 'Use nos nós de set de arma da sua árvore.' }],
      pular: ['Raros (Seraph of Blind Faith e outros, 200 a 500 mil de vida): pule se o dano estiver baixo.'],
    },
    G6_6_1: {
      nome: 'Domain of the Beast', nivel: 64, curto: 'caminho do chefe final',
      resumo: 'Dentro da carapaça do Beast. Prepare-se pro chefe final.',
      alerta: 'Antes do Beast: resistências em **75%** (com −50%), frascos cheios e vida no máximo.',
      fazer: [
        { t: 'Ache a entrada do **Nexus of Nightmare**.', q: 'main', para: 'G6_6_2', d: 'Uma **abertura vermelha brilhante** na parede.' },
        'No caminho, abra os **2 cristais de Essence** (melhoram equipamento).',
      ],
      caminho: [
        'Caverna de carne e osso, com poços vermelhos.',
        'A entrada do Nexus é uma **abertura vermelha brilhante** na parede, no **extremo oeste** (pode variar).',
      ],
      pular: ['Raros com uns 500 mil de vida (Dread Abomination e outros): pule se o dano estiver baixo.'],
    },
    G6_6_2: {
      nome: 'Nexus of Nightmare', nivel: 64, curto: 'CHEFE FINAL: The Beast',
      resumo: 'Chefe final da campanha: The Beast, com 3 barras de vida.',
      alerta: 'Abra as **Strongboxes ANTES** de matar o Beast: depois a missão te leva embora.',
      toast: '<b>CHEFE FINAL.</b> Abra as Strongboxes antes da luta e confira resistência e frascos.',
      fazer: [
        'Abra as **Strongboxes** do caminho.',
        { t: 'Mate **The Beast** (3 fases).', q: 'main', ocr: ['defeat the beast'] },
        { t: 'Veja a cena do Hooded One e **fale com o Doryani**.', q: 'main', ocr: ['witness the hooded one', 'speak to doryani'] },
        'Olhe a **bolsa** (pode ter caído um livro) e o baú na praia.',
        { t: 'Mapa do mundo › **The Ziggurat Refuge**.', q: 'main', para: 'G_Endgame_Town', d: 'Abra o mapa do mundo do Ato 6 e clique no Refuge.' },
      ],
      caminho: ['Siga o objetivo "Locate the Beast" até a arena.'],
      chefe: {
        nome: 'The Beast',
        dicas: [
          'Sem resistência a gelo e fogo. O dano dele é quase todo **físico**: vida e armadura contam.',
          '**Fase 1** (coração parado): a melhor hora de soltar todo o seu dano. Feixe vermelho: atravesse cedo e pare num vão entre os feixes.',
          '**Fase 2**: marcas no chão viram espinhos; feixes de fogo, gelo e raio: só desvie, bata depois.',
          '**Fase 3** (rápida): ele afunda e sai embaixo de você. Corra quando afundar, role quando sair e ataque **logo depois**.',
          'Guarde a rolagem pro golpe grande com projéteis em círculo.',
        ],
      },
      recompensa: [{ t: 'Livro de **+2 pontos de set de arma** (o Doryani entrega no Refuge)', perm: true }],
    },
    G_Endgame_Town: {
      nome: 'The Ziggurat Refuge', nivel: 65, tipo: 'cidade', curto: 'FIM DA CAMPANHA',
      resumo: 'Fim da campanha! Cidade do endgame.',
      alerta: '**Não saia sem falar com o Doryani**: ele dá o último livro (+2 pontos de arma) e a primeira Waystone.',
      fazer: [
        { t: 'Fale com o **Doryani** até acabar as falas.', q: 'main', ocr: ['travel to utzaal', 'enter the ziggurat refuge'] },
        { id: 'livro-refuge', t: 'Use o **Book of Specialisation** (+2 pontos de arma).', q: 'main', d: 'Botão direito no livro que o Doryani deu.' },
        'A resistência agora é **−60%**: precisa somar 135% pra ficar em 75%.',
        'Ponha a Waystone no **Map Device**: começa o Atlas.',
      ],
    },
  },
};
