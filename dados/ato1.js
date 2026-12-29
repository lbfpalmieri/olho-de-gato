/* Ato 1 do PoE2 1.0 (Conquerors of Wraeclast). Pesquisa de 20/12/2026: poe2db (IDs, áreas, missões, chefes e o
   texto de cada passo das missões), ConquestCapped (guia do Ato 1 e missões da liga, 1.0), Overgear (Ato 1, 1.0),
   pathofexile.gg (Ato 1, 1.0), Output Lag (prêmios permanentes 1.0), Game8, gamertagmythras, egamersworld,
   domistae (pistas de caminho), epiccarry e RaidDex/poe2ref (penalidade de resistência). O layout muda a cada vez:
   direção é tendência. Formato das tarefas: veja o topo de ato5.js.

   A história do Ato 1 são 6 missões: Reaching Clearfell › Secrets in the Dark › The Mysterious Shade ›
   Sorrow Among Stones › The Trail of Corruption › The Mad Wolf of Ogham. O overlay aceita um nome por missão:
   "main" é a ÚLTIMA (o "Quest Complete" dela é o fim do ato; com outra, o "Quest Complete" marcaria a história
   toda no meio do ato). As outras 5 ficam em "ignorar" pro texto delas não cair noutra missão; o "ocr" das
   tarefas delas já está pronto pra quando o overlay aceitar vários nomes.
   Beira, Crowbell e Candlemass não têm missão no painel: a "missão" leva o nome do chefe e a tarefa se marca
   clicando. */
window.GUIA.atos[1] = {
  dica: 'Resistência **sem penalidade** no Ato 1 (no Ato 2 cai **−10%**). O ato dá **+10% de resistência a frio, +30 de Espírito, +20 de vida e 4 pontos de arma**, tudo em chefes e missões **opcionais**: a história passa direto. Freythorn (+30 de Espírito) é o desvio mais esquecido.',
  // nomes das missões como aparecem no painel do jogo (o OCR procura por eles)
  missoes: {
    main: { nome: 'The Mad Wolf of Ogham' },
    beira: { nome: 'Beira of the Rotten Pack', premio: '+10% de resistência a frio' },
    devorador: { nome: 'Treacherous Ground' },
    crowbell: { nome: 'The Crowbell', premio: '+2 pontos de arma' },
    altares: { nome: 'Ominous Altars', premio: '+30 de Espírito' },
    alaude: { nome: 'The Lost Lute', premio: '+2 pontos de arma' },
    forja: { nome: 'Finding the Forge' },
    candlemass: { nome: 'Candlemass, the Living Rite', premio: '+20 de vida' },
  },
  // missões que o overlay ignora: as outras 5 da história (veja o topo), as da liga do Varric e as de
  // apresentação de mecânica (Expedition, Ritual, espíritos, runas). Nenhuma dá prêmio permanente.
  ignorar: [
    'Reaching Clearfell', 'Secrets in the Dark', 'The Mysterious Shade', 'Sorrow Among Stones', 'The Trail of Corruption',
    'A Call to Arms', 'The Restless Dead', 'Forged in Blood',
    'The Hunt Begins', 'Blank Runes', 'Cracks in the Earth', 'Ancient Beacons', 'The Runeseeker', 'Grim Portents', 'Grave Tidings', "Prospero's Offer",
  ],
  permanentes: [
    { t: '**+10% de resistência a frio**: Beira of the Rotten Pack em Clearfell › Head of the Winter Wolf', perm: true, q: 'beira' },
    { t: '**+2 pontos de arma**: The Crowbell nos Hunting Grounds › livro', perm: true, q: 'crowbell' },
    { t: '**+30 de Espírito**: Freythorn › King in the Mists › Gembloom Skull', perm: true, tarefa: 'caveira' },
    { t: "**+2 pontos de arma**: Una's Lute na Ogham Farmlands › Una › livro", perm: true, q: 'alaude' },
    { t: "**+20 de vida**: Candlemass na Ogham Manor (primeiro andar) › Candlemass' Essence", perm: true, q: 'candlemass' },
    { t: 'Salvage Bench: ferramentas do Renly na Ogham Village', q: 'forja' },
  ],
  ordem: ['G1_1', 'G1_town', 'G1_2', 'G1_3', 'G1_4', 'G1_5', 'G1_6', 'G1_7', 'G1_9', 'G1_8', 'G1_11', 'G1_12', 'G1_13_1', 'G1_13_2', 'G1_14', 'G1_15'],
  areas: {
    G1_1: {
      nome: 'The Riverbank', nivel: 1, curto: 'início',
      resumo: 'Começo do jogo.',
      fazer: [
        { t: 'Siga o **rio** até o acampamento.', q: 'main', ocr: ['find clearfell'] },
        { t: 'Mate **The Bloated Miller**.', q: 'main', ocr: ['slay the bloated miller'] },
        { t: 'Entre no **Clearfell Encampment** (a cidade).', q: 'main', para: 'G1_town', ocr: ['enter town'] },
      ],
      caminho: ['Siga o rio: o acampamento fica no fim.'],
      chefe: {
        nome: 'The Bloated Miller',
        dicas: [
          'Corte que **brilha vermelho** não dá pra bloquear: **role pro lado**.',
          'Pancada que solta uma onda reta pra frente: saia da linha.',
          'Quando ele grita, vêm os **Drowned**: mate eles primeiro.',
        ],
      },
    },
    G1_town: {
      nome: 'Clearfell Encampment', tipo: 'cidade', curto: 'cidade',
      resumo: 'Cidade do Ato 1. Volte aqui pra entregar missões e pegar recompensas.',
      fazer: [
        { t: 'Fale com o **Renly** (o ferreiro) e pegue a recompensa.', q: 'main', ocr: ['talk to the blacksmith', "take renly s reward"], d: 'Uncut Skill Gem.' },
        'Toda volta: entregue as missões (**Renly**, **Una**, **Finn**, **Leitis**) e **USE** o que ganhar (botão direito).',
        { t: 'Saída: **Clearfell**.', q: 'main', para: 'G1_2' },
      ],
    },
    G1_2: {
      nome: 'Clearfell', nivel: 2, curto: '+10% resist. a frio',
      resumo: 'Floresta aberta. Aqui está a Beira (+10% de resistência a frio).',
      toast: 'Clearfell: mate a <b>Beira</b> (meio do mapa) e use a cabeça dela. Vale +10% de resistência a frio!',
      fazer: [
        { t: 'Mate **Beira of the Rotten Pack** e use a **Head of the Winter Wolf**.', q: 'beira', d: 'Fica perto do **centro**: dá pra ouvir ela cantando. Botão direito na cabeça: **+10% de resistência a frio** pra sempre. Clique aqui quando usar.' },
        { t: 'Entre na **Mud Burrow** (desvio opcional: ouro e gema).', q: 'devorador', opc: true, para: 'G1_3', apos: 'G1_3', ocr: ['find the mud burrow'], d: 'Entrada no lado **direito** do mapa.' },
        { t: 'Ache a saída pro **Grelwood** e entre.', q: 'main', para: 'G1_4', ocr: ['travel to the grelwood'] },
      ],
      caminho: [
        'A **Beira** fica perto do **centro**.',
        'Mud Burrow no lado **direito**; a saída pro Grelwood costuma ficar no **alto à direita** (tendência).',
        'Vale: **Abandoned Stash**, no **Mysterious Campsite**: Uncut Skill Gem.',
      ],
      chefe: {
        nome: 'Beira of the Rotten Pack',
        dicas: [
          'Resiste a **frio** e é fraca a **fogo**.',
          'Gelo que se espalha devagar em volta dela: ande pra fora.',
          'Espinhos de gelo saem de **círculos no chão**: saia do círculo antes.',
          'Ela levanta lobos mortos: mate eles pra encher os frascos. Fraco? Volte com 1 ou 2 níveis a mais.',
        ],
      },
      recompensa: [{ t: 'Head of the Winter Wolf: **+10% de resistência a frio**', perm: true, escolha: 'Botão direito na cabeça, assim que pegar.' }],
    },
    G1_3: {
      nome: 'Mud Burrow', nivel: 3, curto: 'opcional', desvio: true,
      chegar: 'Waypoint › **Clearfell** › entrada no lado direito do mapa',
      resumo: 'Toca do Devourer. Opcional: só ouro e gema.',
      fazer: [
        { t: 'Ache e mate **The Devourer**.', q: 'devorador', opc: true, ocr: ['search the mud burrow', 'kill the devourer'] },
        { t: 'Na cidade: fale com o **Renly** (ouro e gema).', q: 'devorador', opc: true, onde: 'G1_town', ocr: ['talk to renly for your reward'] },
      ],
      chefe: {
        nome: 'The Devourer',
        dicas: [
          'Só a **cabeça** toma dano.',
          '**Marca vermelha no chão** = ele vai sair dali: saia da marca.',
          'Rajada de veneno depois de piscar vermelho: **role** através dela.',
        ],
      },
    },
    G1_4: {
      nome: 'The Grelwood', nivel: 4, curto: 'Tree of Souls',
      resumo: 'Floresta central do ato. Aqui fica a Tree of Souls, com o Hooded One preso.',
      fazer: [
        { t: 'Procure a **Tree of Souls**.', q: 'main', ocr: ['search the grelwood'], d: 'As **raízes brilhantes** do chão levam até ela.' },
        { t: 'Na árvore: **Summon Una** e fale com ela.', q: 'main', ocr: ['ask una for help'], d: 'Ela pede as runas do **Red Vale**.' },
        'Pegue o **waypoint**: você volta aqui com os Rune Spikes.',
        { t: 'Ache a entrada do **Red Vale** e entre.', q: 'main', para: 'G1_5', ocr: ['find the red vale'], d: 'Siga o **rio** correnteza acima: ele leva à entrada (tendência).' },
      ],
      caminho: [
        '**Raízes brilhantes** levam à Tree of Souls.',
        'O **rio**, correnteza acima, leva ao Red Vale.',
        '**Cogumelos** perto da entrada do Grim Tangle.',
        'Vale: **Witch Hut** (cabana da bruxa): o caldeirão dá frascos médios de vida e mana, mesmo sem matar a Areagne.',
      ],
      pular: [
        'Gerung, the Brambleghast e Areagne, Forgotten Witch: opcionais. A Areagne é a luta mais difícil do começo.',
        'Lost Catacombs (Expedition, nível 12): opcional.',
      ],
      variante: {
        quando: ['G1_5'],
        resumo: 'Volta com os Rune Spikes: solte o Hooded One.',
        fazer: [
          { t: 'Na **Tree of Souls**, crave os **Rune Spikes**.', q: 'main', apos: 'G1_6', ocr: ['use the rune spikes', 'use the last rune spike', 'find a use for the rune spikes'], d: 'Um por vez, até o último.' },
          { t: 'Fale com a **Una**.', q: 'main', apos: 'G1_6', ocr: ['speak to una', 'meet una in clearfell'], d: 'O Hooded One sai da árvore. Desde a 1.0 dá pra chamar a Una no Grim Tangle logo depois, sem voltar à cidade.' },
          { t: 'Entre no **Grim Tangle**.', q: 'main', para: 'G1_6', apos: 'G1_6', d: 'Perto da entrada tem **cogumelos** (tendência).' },
        ],
        caminho: [
          'Waypoint › Grelwood › Tree of Souls (marcada no mapa).',
          '**Cogumelos** perto da entrada do Grim Tangle.',
        ],
      },
    },
    G1_5: {
      nome: 'The Red Vale', nivel: 5, curto: 'chefe Rust King',
      resumo: '3 obeliscos com as runas pro Hooded One.',
      fazer: [
        { t: 'Ache os 3 **Obelisks of Rust** e ative cada um.', q: 'main', ocr: ['search for runes of power', 'search the red vale', 'investigate the obelisks', 'activate the obelisk', 'collect runes of power'], d: 'Mate os bichos que aparecem e pegue a runa.' },
        { t: 'Mate **The Rust King**.', q: 'main', ocr: ['defeat the rust king', 'defeat the monsters'] },
        { t: 'Na cidade: entregue as runas ao **Renly** e pegue os **Rune Spikes**.', q: 'main', onde: 'G1_town', ocr: ['bring the runes to renly', 'take the rune spikes'], d: 'Depois volte ao Grelwood pelo waypoint.' },
      ],
      caminho: [
        'Obeliscos espalhados. Num dos layouts eles ficam numa **ilha no meio**: não fique só pela borda.',
        'Vale: clique nos **suportes de armas** (weapon racks): saem armas melhores que as suas.',
      ],
      chefe: {
        nome: 'The Rust King',
        dicas: [
          'Espadas caem do céu numa fileira: **um passo pro lado** basta.',
          'Chuva grande de espadas na frente dele: vá pras **costas** ou bem pro lado.',
          'Ele chama guerreiros (Ancient Ezomytes): limpe eles antes de voltar no chefe.',
        ],
      },
    },
    G1_6: {
      nome: 'The Grim Tangle', nivel: 6, curto: 'raízes',
      resumo: 'Túnel de raízes e cogumelos. A Una abre o caminho.',
      fazer: [
        { t: 'Siga até as **raízes** que bloqueiam o caminho.', q: 'main', ocr: ['roots are impassable', 'travel through the grim tangle'] },
        { t: '**Summon Una** e fale com ela: ela abre as raízes.', q: 'main', ocr: ['clearing the roots', 'about the roots'] },
        { t: 'Siga até o **Cemetery of the Eternals**.', q: 'main', para: 'G1_7', ocr: ['continue through the grim tangle'] },
      ],
      pular: ['Ervig, the Rotten Druid: opcional pela maioria dos guias.'],
    },
    G1_7: {
      nome: 'Cemetery of the Eternals', nivel: 7, curto: 'chefe Lachlann',
      resumo: 'Cemitério aberto. O Lachlann precisa das 2 peças da chave do Memorial Gate.',
      fazer: [
        { t: 'Fale com o **Lachlann the Lost**.', q: 'main', ocr: ['find draven and his consort'], d: 'Ele pede as 2 peças da chave: uma no **Tomb**, outra no **Mausoleum**.' },
        { t: 'Entre no **Tomb of the Consort**.', q: 'main', para: 'G1_9', apos: 'G1_9', ocr: ['enter the tomb of the consort'] },
        { t: 'Entre no **Mausoleum of the Praetor**.', q: 'main', para: 'G1_8', apos: 'G1_8', ocr: ['enter the mausoleum'], d: 'A ordem tanto faz. Um dos dois fica nível 9.' },
      ],
      caminho: ['Vale: **Ancient Ruins**: um **anel** garantido.'],
      chefe: {
        nome: 'Lachlann of Endless Lament',
        dicas: [
          'O **terremoto** em cone na frente dele pode matar de uma vez: **role** sempre.',
          'Pancada dupla: primeiro na frente, depois atrás. Nem as costas são seguras.',
          'Deixa **chão gelado**: lute fora dessas marcas.',
          'Fantasma que anda por baixo da terra: saia de cima dele.',
        ],
      },
      variante: {
        quando: ['G1_8', 'G1_9'],
        resumo: 'Com as 2 peças: abra o portão e enfrente o Lachlann.',
        fazer: [
          { t: 'Volte e abra o **Memorial Gate**, perto do Lachlann.', q: 'main', apos: 'G1_11', ocr: ['return to the cemetery'] },
          { t: 'Siga o **Lachlann** e mate o **Lachlann of Endless Lament**.', q: 'main', apos: 'G1_11', ocr: ['follow lachlann', 'lachlann s suffering'] },
          { t: "Pegue o **Count Lachlann's Ring**.", q: 'main', apos: 'G1_11', ocr: ['count lachlann s ring', 'count s grave'], d: 'É o anel que a Una precisa pra curar o Hooded One.' },
          { t: 'Siga pros **Hunting Grounds**.', q: 'main', para: 'G1_11', ocr: ['enter the hunting grounds'] },
        ],
      },
    },
    G1_9: {
      nome: 'Tomb of the Consort', nivel: 8, curto: 'chefe Asinia',
      resumo: 'Tumba subterrânea: a Asinia guarda uma peça da chave.',
      fazer: [
        { t: 'Ache e mate a **Asinia**.', q: 'main', apos: 'G1_11', ocr: ['explore the tomb of the consort', 'defeat asinia'] },
        { t: "Pegue a **Asinia's Memorial Key Piece** e volte ao Cemetery.", q: 'main', apos: 'G1_11', ocr: ['asinia s memorial key piece'] },
      ],
      chefe: {
        nome: "Asinia, the Praetor's Consort",
        dicas: [
          'Ela te prende numa **prisão de ossos**: **quebre uma parede** e saia.',
          '3 explosões seguidas: a terceira é maior e demora mais. Saia pra longe.',
          'Encoste nos **espíritos** antes que ela absorva eles.',
        ],
      },
      pular: ['Embattled Trove: opcional.'],
    },
    G1_8: {
      nome: 'Mausoleum of the Praetor', nivel: 9, curto: 'chefe Draven',
      resumo: 'Mausoléu: o Draven guarda a outra peça da chave.',
      fazer: [
        { t: 'Ache e mate o **Draven**.', q: 'main', apos: 'G1_11', ocr: ['search the mausoleum', 'defeat praetor draven'] },
        { t: "Pegue a **Draven's Memorial Key Piece** e volte ao Cemetery.", q: 'main', apos: 'G1_11', ocr: ['draven s memorial key piece'] },
      ],
      chefe: {
        nome: 'Draven, the Eternal Praetor',
        dicas: [
          'Combo de 4 golpes e investida: fique fora da frente dele.',
          'Fileira de energia no chão: ande **ao longo** da fileira, não atravesse.',
          'Leque de projéteis: vá pro lado.',
          'Quando absorve espíritos fica mais rápido; um **Eternal Knight** entra na luta.',
        ],
      },
      pular: ['Forgotten Riches: opcional.'],
    },
    G1_11: {
      nome: 'Hunting Grounds', nivel: 10, curto: '+2 pontos de arma',
      resumo: 'Campo de caça. Daqui saem Freythorn (+30 de Espírito) e a Ogham Farmlands.',
      alerta: 'Ache o **Crowbell** e a entrada de **Freythorn** antes de seguir.',
      toast: 'Hunting Grounds: siga as pegadas até o <b>Crowbell</b> (+2 pontos de arma) e ache <b>Freythorn</b> (+30 de Espírito)!',
      fazer: [
        { t: 'Pegue o **waypoint**, vá à cidade e dê o **anel** à **Una**.', q: 'main', onde: 'G1_town', ocr: ['bring count lachlann s ring', 'revival of the hooded one'], d: 'Ela cura o **Hooded One**. Depois o **Renly** pede as ferramentas dele (Ogham Village).' },
        { t: 'Ache e mate **The Crowbell** e use o **Book of Specialisation**.', q: 'crowbell', d: 'Siga as **pegadas e o rastro de sangue** até a arena (**Hunt Stone**). Botão direito no livro: **+2 pontos de arma**. Clique aqui quando usar.' },
        { t: 'Entre em **Freythorn** (desvio, +30 de Espírito).', q: 'altares', para: 'G1_12', apos: 'G1_12', ocr: ['find freythorn'], d: 'Termine o **ritual pequeno** daqui: os **gafanhotos** correm até a entrada.' },
        { t: 'Ache a entrada da **Ogham Farmlands**.', q: 'main', para: 'G1_13_1', ocr: ['entrance to the village'], d: 'Siga a estrada de terra até a **placa**.' },
      ],
      caminho: [
        'Estrada de terra com **placa** apontando a saída.',
        'Ritual pequeno: ao terminar, **gafanhotos** correm até a entrada de Freythorn.',
        '**Pegadas** e **rastro de sangue** levam ao Crowbell.',
      ],
      chefe: {
        nome: 'The Crowbell',
        dicas: [
          'Luta em **3 fases**: começa num pilar e desce. Na metade da vida arranca o **sino** e muda de arena: vá atrás.',
          'Pulo com pancada e socos que soltam **rachaduras** na sua direção: saia da linha.',
          'Com o **sino** o golpe pega largo na frente: fique **dos lados**.',
          'As pancadas podem matar de uma vez: **role** sempre.',
        ],
      },
      recompensa: [{ t: 'Book of Specialisation: **+2 pontos de set de arma**', perm: true, escolha: 'Use nos nós de **arma** da sua árvore.' }],
      pular: [
        'Delwyn (The Hunt Begins): apresenta uma mecânica. Opcional.',
        'Dryadic Ritual: opcional.',
      ],
    },
    G1_12: {
      nome: 'Freythorn', nivel: 11, curto: '+30 de Espírito', desvio: true,
      chegar: 'Waypoint › **Hunting Grounds** › entrada de Freythorn (siga os gafanhotos)',
      resumo: 'Desvio que vale: +30 de Espírito.',
      toast: 'Freythorn: limpe os <b>3 altares</b> e mate o <b>King in the Mists</b>. A Gembloom Skull dá +30 de Espírito!',
      fazer: [
        { t: 'Ache e purifique os 3 **Ritual Altars**.', q: 'altares', ocr: ['cleanse the ritual altars'], d: 'Clique no altar: vem uma onda de bichos.' },
        { t: 'No **altar grande**: mate **The King in the Mists**.', q: 'altares', ocr: ['defeat the king in the mists'], d: 'O altar grande fica atrás de um **vórtice preto** até você limpar os outros 3.' },
        { id: 'caveira', t: 'Pegue a **Gembloom Skull** e **use**.', q: 'altares', d: 'Botão direito: **+30 de Espírito** pra sempre e uma **Uncut Spirit Gem** nível 4.' },
        { t: 'Na cidade: **Finn** › escolha 1 charm (Ruby, Sapphire ou Topaz).', q: 'altares', opc: true, onde: 'G1_town', ocr: ['talk to finn for your reward'] },
      ],
      chefe: {
        nome: 'The King in the Mists',
        dicas: [
          'Ícone **vermelho**: fique **parado**. A outra cor: **não pare de andar**.',
          'Quebre os **totens** dele rápido.',
          'Com pouca vida ele vira uma **árvore**.',
        ],
      },
      recompensa: [
        { t: 'Gembloom Skull: **+30 de Espírito**', perm: true, escolha: 'Também cria uma **Uncut Spirit Gem** nível 4.' },
        'Finn, na cidade: 1 charm à escolha (Ruby, Sapphire ou Topaz).',
      ],
    },
    G1_13_1: {
      nome: 'Ogham Farmlands', nivel: 12, curto: '+2 pontos de arma',
      resumo: 'Fazendas de Ogham. Na cabana da Una está o alaúde (+2 pontos de arma).',
      toast: 'Ogham Farmlands: pegue o <b>alaúde da Una</b> na cabana dela. Vale +2 pontos de arma!',
      fazer: [
        { t: "Ache a **cabana da Una** e pegue o **Una's Lute** (no baú).", q: 'alaude', ocr: ['travel to ogham farmlands', 'search for una s lute', 'retrieve una s lute'], d: 'Perto de um checkpoint, ao **sul e um pouco a leste** do waypoint (tendência).' },
        { t: 'Na cidade: dê o alaúde à **Una** e fale com ela.', q: 'alaude', onde: 'G1_town', ocr: ['return the lute to una', 'speak to una'] },
        { t: 'Use o **Book of Specialisation** que ela dá.', q: 'alaude', onde: 'G1_town', ocr: ['use the book of specialisation'], d: 'Botão direito: **+2 pontos de arma** pra sempre.' },
        { t: 'Ache a entrada da **Ogham Village**.', q: 'main', para: 'G1_13_2', ocr: ['entrance to the village'] },
      ],
      caminho: ['Cabana da Una perto de um checkpoint, ao sul e um pouco a leste do waypoint (tendência).'],
      recompensa: [{ t: 'Book of Specialisation: **+2 pontos de set de arma**', perm: true, escolha: 'A Una dá o livro na cidade. Use nos nós de arma da sua árvore.' }],
      pular: ['Crop Circle: opcional.'],
    },
    G1_13_2: {
      nome: 'Ogham Village', nivel: 13, curto: 'chefe Executioner',
      resumo: 'Vila de Ogham. Chefe obrigatório e as ferramentas do Renly.',
      fazer: [
        { t: 'Ache as **ferramentas** do Renly, na forja dele.', q: 'forja', opc: true, ocr: ['travel to ogham village', 'find renly s tools'], d: "Liberam a **Salvage Bench** (desmanchar itens). Ao lado: **Blacksmith's Chest** (Artificer's Orb e uma Blank Rune)." },
        { t: 'Procure a **Seed of Corruption** e mate **The Executioner**.', q: 'main', ocr: ['search for the seed of corruption', 'kill the executioner'] },
        { t: 'Solte a prisioneira (**Leitis**) e fale com ela.', q: 'main', ocr: ['free the prisoner', 'talk to leitis'] },
        { t: 'Na cidade: entregue as ferramentas ao **Renly**.', q: 'forja', opc: true, onde: 'G1_town', ocr: ['bring the tools back to renly'] },
        { t: 'Ache a saída pras **Manor Ramparts**.', q: 'main', para: 'G1_14' },
      ],
      chefe: {
        nome: 'The Executioner',
        dicas: [
          'Vento marcando o seu lugar = **lâmina gigante** vai cair: saia.',
          'Quando ele **grita** ou o machado **brilha vermelho**, vem pancada grande em volta: saia de perto.',
          'Tem **besteiros** nas paredes: lute no **meio** da arena.',
          'Ele chama soldados: mate eles também.',
        ],
      },
      recompensa: [
        'Renly: **Salvage Bench** em toda cidade (desmanchar itens).',
        'Leitis, na cidade: Uncut Skill Gem nível 5.',
      ],
    },
    G1_14: {
      nome: 'The Manor Ramparts', nivel: 14, curto: 'caminho da mansão',
      resumo: 'Muralhas da mansão do Conde. Sem missão nem chefe.',
      fazer: [
        'Pegue o waypoint. Na cidade, a **Leitis** dá uma Uncut Skill Gem nível 5.',
        { t: 'Atravesse as muralhas até a **Ogham Manor**.', q: 'main', para: 'G1_15', ocr: ['infiltrate the manor'] },
      ],
      pular: ['**The Gallows** (perto do checkpoint): Uncut Support Gem.'],
    },
    G1_15: {
      nome: 'Ogham Manor', nivel: 15, curto: 'CHEFE: Count Geonor',
      resumo: 'Mansão de vários andares. Candlemass (+20 de vida) no primeiro andar; o Conde lá embaixo.',
      alerta: 'Chefe final do ato (guias pedem nível **14 a 16**). O Conde bate **frio** e congela: resistência a frio e frascos cheios. Faça o **Candlemass** no primeiro andar antes de descer.',
      toast: 'Ogham Manor: leia o <b>Psalm of Madness</b> no primeiro andar e mate o <b>Candlemass</b>. Vale +20 de vida!',
      fazer: [
        { t: 'No primeiro andar: leia o **Psalm of Madness** (Fallen Altar) e mate o **Candlemass**.', q: 'candlemass', d: "Pegue a **Candlemass' Essence** e use (botão direito): **+20 de vida** pra sempre. Ele bate **fogo** (resistência a fogo ajuda): o sopro segue você e caem morteiros, alguns atrás. Clique aqui quando usar." },
        { t: 'Atravesse a mansão e desça até o fim.', q: 'main', ocr: ['search the manor', 'find your way down'] },
        { t: 'Mate o **Count Geonor**.', q: 'main', ocr: ['face the mad wolf', 'kill the mad wolf'] },
        { t: 'Na cidade: fale com o **Hooded One** e siga pro **Ato 2** (Vastiri Outskirts).', q: 'main', onde: 'G1_town', ocr: ['return to town', 'travel east'] },
      ],
      caminho: ['Candlemass no **primeiro andar** (Fallen Altar). O Conde fica no **último andar**, lá embaixo.'],
      chefe: {
        nome: 'Count Geonor',
        dicas: [
          'Dano **físico e frio**, congela rápido: resistência a frio ajuda muito.',
          'Duas paredes de gelo e pancada no meio: **role através** das paredes.',
          'Com 75% de vida ele finca a espada e vira lobo: fique **fora dos círculos de gelo** em volta da espada.',
          'Com 50% a vida **enche de novo**. Na **névoa** ele não toma dano: mate os bichos pra encher os frascos e role quando ele pular.',
          'Com 25% caem **feixes de sangue**: continue andando entre eles.',
        ],
      },
      recompensa: [
        { t: "Candlemass' Essence: **+20 de vida**", perm: true, escolha: 'Botão direito na essência, assim que pegar.' },
        'Antes do Ato 2: confira as resistências. Lá elas caem **−10%**.',
      ],
    },

    /* batalhas da liga Conquerors (Varric). Opcionais: ficam fora da rota, das tarefas e do %. */
    Conquerors_ForestCamp: {
      nome: 'Forest Outpost', nivel: 5, tipo: 'liga', curto: 'liga',
      resumo: 'Batalha da liga (Varric). Opcional: não conta no %.',
      fazer: [
        'Faça os preparativos e derrote as tropas.',
        'Mate o comandante **Tormund, Vanguard Officer**.',
        'Pegue a **Outpost Key** e abra o tesouro.',
      ],
    },
    Conquerors_Village_Offense: {
      nome: 'Corrupted Hamlet', nivel: 7, tipo: 'liga', curto: 'liga',
      resumo: 'Batalha da liga (Varric). Opcional: não conta no %.',
      fazer: [
        'Faça os preparativos e derrote as tropas.',
        'Mate o comandante **Bortol, Raider Captain**.',
        'Pegue a **Hutch Key** e abra o tesouro.',
      ],
    },
    Conquerors_NobleCemetery: {
      nome: 'Crimson Cemetery', nivel: 8, tipo: 'liga', curto: 'liga',
      resumo: 'Batalha da liga (Varric, missão The Restless Dead). Opcional: não conta no %.',
      fazer: [
        'Faça os preparativos e derrote as tropas.',
        'Mate a dupla **Stenor, the Dusk Bringer** e **Trivian, the Dawn Caller**.',
        'Pegue a **Crypt Key** e abra o tesouro.',
      ],
    },
    Conquerors_Village_Defence: {
      nome: 'Threatened Village', nivel: 13, tipo: 'liga', curto: 'liga',
      resumo: 'Defesa da liga (Varric). Opcional: não conta no %.',
      fazer: [
        'Defenda a vila: derrote as tropas inimigas (não tem comandante).',
        'Abra os **baús de recompensa** no acampamento.',
      ],
    },
    Conquerors_Prison: {
      nome: 'Ogham Prison', nivel: 15, tipo: 'liga', curto: 'liga',
      resumo: 'Última batalha da liga no Ato 1 (Varric). Opcional: não conta no %.',
      fazer: [
        'Faça os preparativos e derrote as tropas.',
        'Mate o comandante **Moricar, the Fell Warden**.',
        'Na cidade: pegue a recompensa do **Varric** e use a **Treasury Key**.',
      ],
      caminho: ['Fecha a missão A Call to Arms do Ato 1.'],
    },
  },
};
