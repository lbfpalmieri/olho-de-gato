/* Ato 5 do PoE2 1.0 (Conquerors of Wraeclast). Pesquisa de 16/12/2026: poe2db (IDs, missões, chefes e o texto
   de cada passo das missões), ConquestCapped, RaidDex, pathofexile.gg, ExileCompanion, Exiles Base, etalongame,
   showgamer, games.gg e a live do HandsomeD (youtube UyrmkWKNpcw). O layout muda a cada vez: direção é tendência.

   Cada item de "fazer" pode ser:
   - texto simples: uma observação (não conta no %);
   - tarefa { t, d, q, ocr, para, apos, inicio, opc, conq }:
       t = o que fazer; d = explicação curta (aparece embaixo, em itálico);
       q = de qual missão ('main' = história; as outras estão em "missoes");
       ocr = pedaços do texto do passo no painel de missões do jogo (inglês), pra marcar sozinho;
       para = área pra onde a tarefa leva ("Enter X" no jogo marca);
       apos = área que, visitada, prova que a tarefa foi feita;
       inicio = feita assim que a missão aparece no painel;
       opc = opcional (não conta no %); conq = conquista do log que prova (ex.: FRGemSkull);
       onde = área onde a tarefa acontece, se não for a área dela (ex.: entregar na cidade): a lista
              "o que falta" manda você pra lá. */
window.GUIA.atos[5] = {
  dica: 'Resistência **−40%** (vira **−50%** na Noble Terraces). O ato dá **+5% de vida, +40 de Espírito e 4 pontos de arma**, quase tudo em **desvios**: o marcador da história passa direto. Fale com todo NPC novo na hora e não demore fora de uma área (ela reseta).',
  fim: 'FRAct5Complete',
  // nomes das missões como aparecem no painel do jogo (o OCR procura por eles)
  missoes: {
    main: { nome: 'The Siege of Oriath' },
    vida: { nome: 'Restoring the Supply', premio: '+5% de vida' },
    veronica: { nome: 'Dear Veronica', premio: '+2 pontos de arma' },
    blighted: { nome: 'The Blighted', premio: '+40 de Espírito' },
    den: { nome: 'Pleasure and Pain', premio: '+2 pontos de arma' },
  },
  // missões que o overlay ignora (liga do Varric: opcionais, sem prêmio permanente)
  ignorar: ['A Call to Arms', 'Eternal Servants', 'Blood Beneath the Tombs', 'The Rat Eater', 'Pinned Down'],
  permanentes: [
    { t: '**+5% de vida**: Roach Nests na Waterwheel (Cisterns) › Elwynian › beba o Vial', perm: true, q: 'vida' },
    { t: '**+2 pontos de arma**: Thrax na Grand Arena › Veronica › Cedrus › livro', perm: true, q: 'veronica' },
    { t: '**+40 de Espírito**: Blighted Crypt › Heart of the Blight › Gemcrust Skull', perm: true, q: 'blighted' },
    { t: '**+2 pontos de arma**: Armando no Den of Pleasure › livro', perm: true, q: 'den' },
  ],
  ordem: ['G5_1', 'G5_town', 'G5_2', 'G5_3_1', 'G5_5', 'G5_6', 'G5_7', 'G5_8_1', 'G5_8_2', 'G5_9', 'G5_10', 'G5_11', 'G5_12', 'G5_4', 'G5_13', 'G5_14', 'G5_15', 'G5_16'],
  areas: {
    G5_1: {
      nome: 'Oriath Harbour', nivel: 54, curto: 'chegada',
      resumo: 'Chegada em Oriath. Caminho até o esconderijo do Cedrus.',
      fazer: [
        { t: 'Siga pro interior, rumo às **muralhas da cidade**.', q: 'main', ocr: ['travel inland', 'reach the city walls'] },
        { t: 'Solte o homem preso perto da muralha (**Cedrus**) e fale com ele.', q: 'main', ocr: ['free the stranded man'], d: 'Ele está preso numa cruz. É o dono do esconderijo.' },
        { t: 'Mate **Odyg, the Watch Sergeant**.', q: 'main', ocr: ['odyg', 'reach cedrus hideaway'], d: 'Obrigatório: ele fica no caminho do esconderijo.' },
        { t: 'Entre na **Hideaway**.', q: 'main', para: 'G5_town' },
      ],
      caminho: [
        'Sempre pro interior, em direção à muralha.',
        'Cole numa parede: a saída costuma ficar na borda do mapa.',
      ],
      chefe: {
        nome: 'Odyg, the Watch Sergeant',
        dicas: [
          'Investida de escudo deixa o chão em chamas: role pro lado e saia do fogo.',
          'Lança-chamas em cone: vá pro lado ou pras costas dele.',
          'O escudo divino volta a cada 40 s: espere passar ou quebre com dano.',
        ],
      },
      pular: ['The Admiral (num navio vazio) e o baú da Fair Marylene: só loot.'],
    },
    G5_town: {
      nome: 'The Hideaway', tipo: 'cidade', curto: 'cidade',
      resumo: 'Esconderijo do Cedrus. Volte aqui pra pegar as recompensas.',
      fazer: [
        { t: 'Fale com o **Cedrus** e com o **Hooded One**.', q: 'main', ocr: ['follow cedrus'] },
        { t: 'Fale com a **Elwynian** sobre o **poço**.', q: 'vida', inicio: true, ocr: ['speak to elwynian'], d: 'Começa a missão de **+5% de vida** (Restoring the Supply).' },
        'Toda volta: entregue as missões à **Elwynian** e ao **Cedrus** e **USE** o que ganhar (botão direito).',
        { t: 'Saída: **Slums of Theopolis**.', q: 'main', para: 'G5_2' },
      ],
    },
    G5_2: {
      nome: 'Slums of Theopolis', nivel: 54, curto: 'sem waypoint',
      resumo: 'Favelas. A ÚNICA área do ato sem waypoint.',
      alerta: '**Sem waypoint**: atravesse de uma vez. Se voltar pra cidade, anda tudo de novo.',
      fazer: [{ t: 'Ache a entrada das **Cisterns** e entre.', q: 'main', para: 'G5_3_1', ocr: ['entrance to cisterns'], d: 'É uma escada descendo, rumo à água.' }],
      caminho: [
        'A entrada das Cisterns é uma **escada descendo**, rumo à água.',
        'As favelas vão pro **oeste**; a entrada fica perto da Ursea, ao lado de um checkpoint (pode variar).',
        'Tem subida difícil de ver: procure rampas e escadas.',
      ],
      pular: ['Ursea, Matron of the Slumborn, Humble Convent e Hanging Yard: só loot.'],
    },
    G5_3_1: {
      nome: 'The Cisterns', nivel: 55, curto: '+5% de vida',
      resumo: 'Esgotos de Oriath. Aqui está o +5% de vida.',
      fazer: [
        { t: 'Ache a **Waterwheel** e destrua os **Roach Nests** nela.', q: 'vida', ocr: ['search for the blockage', 'roach nests', 'explore the cisterns', 'search for the cisterns'], d: 'A Waterwheel é uma roda grande no canal; aparece marcada no mapa.' },
        { t: 'Mate o **Vermin Lord**.', q: 'main', ocr: ['vermin lord'], d: 'Obrigatório. Marcador no mapa: **Foul Oubliette**.' },
        { t: 'Entre na **Plaza of Patrons**.', q: 'main', para: 'G5_5', d: 'Antes, pegue o **waypoint**: é por ele que você volta pra cidade.' },
        { t: 'Na cidade: **Elwynian** › Mysterious Vial › **beba**.', q: 'vida', onde: 'G5_town', ocr: ['take the reward from elwynian', 'drink the mysterious vial'], d: 'Botão direito no Vial: **+5% de vida** pra sempre.' },
      ],
      caminho: [
        'A Waterwheel aparece marcada no mapa.',
        'Muitas entradas: siga o canal principal e cole numa parede.',
        'Pegue o **waypoint**: é por ele que você volta pra entregar o Vial.',
      ],
      chefe: {
        nome: 'The Vermin Lord',
        dicas: [
          'Ele demora pra virar: lute **pelo lado**.',
          '**Nunca fique na frente da cara dele** (vômito e jato).',
          'Rolada (não dá pra aparar): saia da linha dele.',
        ],
      },
      recompensa: [{ t: 'Mysterious Vial: **+5% de vida máxima**', perm: true, escolha: 'Pegue com a Elwynian na cidade e beba (botão direito).' }],
      pular: ["Smugglers' Stashes e Skittering Horror: só loot."],
    },
    G5_5: {
      nome: 'Plaza of Patrons', nivel: 55, curto: 'duas saídas',
      resumo: 'Praça com duas saídas: Grand Arena (desvio que vale) e Eternal Pantheon (história).',
      fazer: [
        { t: 'Perto da entrada da Grand Arena: **Summon Cedrus** e fale com ele.', q: 'veronica', inicio: true, ocr: ['summon cedrus'], d: '"Summon" é um **marcador brilhante no chão**: clique nele e o Cedrus aparece. Começa a missão **Dear Veronica**.' },
        { t: 'Entre na **Grand Arena** (desvio, +2 pontos de arma).', q: 'veronica', para: 'G5_6', apos: 'G5_6', ocr: ['locate the grand arena'] },
        { t: 'Ache a entrada do **Eternal Pantheon** e entre.', q: 'main', para: 'G5_7', ocr: ['entrance to the eternal pantheon'], d: 'É a saída da história. Faça a Arena antes: depois fica longe.' },
      ],
      caminho: [
        'Duas saídas: **Grand Arena** (desvio que vale) e **Eternal Pantheon** (história).',
        'O mapa tem bifurcação: se se perder, volte pro meio e procure a outra saída.',
      ],
      pular: ['Profane Colossus: **resiste 45% a gelo** e só dá loot. Gallery of Heroes: só loot.'],
    },
    G5_6: {
      nome: 'The Grand Arena', nivel: 56, curto: '+2 pontos de arma', desvio: true,
      resumo: 'Desvio que vale: +2 pontos de arma. Sem saída: volte pelo waypoint.',
      toast: 'Grand Arena: mate o <b>Thrax</b> e pegue a <b>Veronica</b>. Vale +2 pontos de arma!',
      fazer: [
        { t: 'Ache e mate o **Thrax, Cyclops of Trarthus**.', q: 'veronica', ocr: ['thrax'], d: 'Marcador no mapa: **Champion**.' },
        { t: 'Pegue a **Veronica** (adaga que cai dele).', q: 'veronica', ocr: ['pick up veronica'] },
        { t: 'Na **Hideaway**: fale com o **Cedrus**, pegue o **Book of Specialisation** e **use**.', q: 'veronica', onde: 'G5_town', ocr: ['take the book of specialisation', 'use the book of specialisation'], d: 'Botão direito no livro: **+2 pontos de arma** pra sempre.' },
      ],
      caminho: ['Área sem saída: pegue o **waypoint** e volte por ele.'],
      chefe: {
        nome: 'Thrax, Cyclops of Trarthus',
        dicas: [
          'Golpe que **pisca vermelho** não dá pra bloquear: **role**.',
          'Giro da bola com corrente: fique fora do círculo.',
          'Braço levantado = pancada grande: afaste-se.',
          'Na fase final a bola pega fogo: saia do chão em chamas.',
        ],
      },
      recompensa: [{ t: 'Book of Specialisation: **+2 pontos de set de arma**', perm: true, escolha: 'Use nos nós de set de arma da sua árvore.' }],
      pular: ['Cassius, o gladiador preso ("A Survivor"): só equipamento.'],
    },
    G5_7: {
      nome: 'Eternal Pantheon', nivel: 56, curto: 'cena da Innocence',
      resumo: 'Templo dos deuses. No vídeo, o jogador morreu aqui: dano alto e veneno.',
      alerta: 'Os bichos daqui batem forte e **envenenam**: não entre no meio do bando.',
      fazer: [
        { t: 'Ache o **Temple of Innocence**.', q: 'main', ocr: ['temple of innocence'], d: 'Fica dentro desta área: não é uma área nova.' },
        { t: 'No checkpoint: **Summon Cedrus and Hooded One** e siga os dois.', q: 'main', ocr: ['summon cedrus and hooded one', 'follow cedrus and hooded one'], d: 'Marcador brilhante no chão: clique e os dois aparecem.' },
        { t: 'Fale com a **Innocence** (cena).', q: 'main' },
        { t: 'Entre nas **Hallowed Tombs**.', q: 'main', para: 'G5_8_1' },
      ],
      caminho: ['Procure o checkpoint de invocar os dois e siga-os até o templo.'],
      pular: [
        'Puzzle das 8 estátuas: só loot e toma tempo. Se fizer: todas com o cajado **em pé**; 3 abaixadas seguidas › use só a do meio.',
        'Phanos (Temple of Wealth) e Dark Descent: só loot.',
      ],
    },
    G5_8_1: {
      nome: 'The Hallowed Tombs', nivel: 56, curto: 'desvio da Crypt',
      resumo: 'Tumbas. Daqui sai o desvio da Blighted Crypt (+40 de Espírito).',
      fazer: [
        'Pegue o **waypoint**: é por ele que você volta pra Crypt, se precisar.',
        { t: 'Ache a entrada da **Blighted Crypt** e entre.', q: 'blighted', para: 'G5_8_2', apos: 'G5_8_2', ocr: ['travel to the blighted crypt'], d: 'Desvio que vale **+40 de Espírito**. A história não passa por lá.' },
        { t: 'Ache a entrada dos **Gardens of Cecilia**.', q: 'main', para: 'G5_9', ocr: ['entrance to the gardens of cecilia'] },
      ],
      caminho: [
        'A saída da história **NÃO** passa pela Crypt: o desvio é de propósito.',
        'Duas saídas: **Blighted Crypt** (desvio) e **Gardens of Cecilia** (história).',
      ],
      pular: ['Caelus, Blighted Knight: só loot.', 'Liga: Blood Beneath the Tombs (Varric, na Sanguar Tomb): opcional.'],
    },
    G5_8_2: {
      nome: 'Blighted Crypt', nivel: 58, curto: '+40 de Espírito', desvio: true,
      resumo: 'Desvio que vale: +40 de Espírito. Área nível 58.',
      toast: 'Blighted Crypt: <b>Summon Elwynian</b> antes do waypoint. Vale +40 de Espírito!',
      fazer: [
        { t: '**Summon Elwynian** e fale com ela.', q: 'blighted', ocr: ['explore the blighted crypt', 'summon elwynian', 'speak to elwynian'], d: 'Marcador brilhante no chão, de preferência antes do waypoint.' },
        { t: 'Ache a fonte da praga.', q: 'blighted', ocr: ['source of the blight'], d: 'Marcador no mapa: **Plagued Core**.' },
        { t: 'Destrua o **Heart of the Blight** e mate o **Blighted Revulsion**.', q: 'blighted', ocr: ['swarming blighted', 'blighted revulsion'], d: 'Vêm ondas de bichos: fique de costas pra uma parede.' },
        { t: 'Pegue a **Gemcrust Skull** e **use**.', q: 'blighted', conq: 'FRGemSkull', ocr: ['gemcrust skull', 'take a reward from elwynian'], d: 'Fica em cima de um túmulo de pedra. Botão direito: **+40 de Espírito** pra sempre.' },
      ],
      caminho: ['Área sem saída: volte pras Tombs pelo waypoint.'],
      chefe: {
        nome: 'Heart of the Blight',
        dicas: [
          'Luta de defesa: fique **de costas pra uma parede** e acerte as ondas em área.',
          'O **Blighted Revulsion resiste a gelo**: outro dano rende mais.',
          'Fraco no nível 56? Volte depois pelo waypoint das Tombs.',
        ],
      },
      recompensa: [
        { t: 'Gemcrust Skull: **+40 de Espírito**', perm: true, escolha: 'Cabe mais uma gema de Espírito ou mais suporte nas que você já usa.' },
        'Elwynian, na cidade: Uncut Skill Gem nível 14.',
      ],
    },
    G5_9: {
      nome: 'Gardens of Cecilia', nivel: 57, curto: 'labirinto',
      resumo: 'Jardins com labirinto de cerca viva.',
      fazer: [{ t: 'Atravesse até a entrada das **Fallen Estates**.', q: 'main', para: 'G5_10', ocr: ['entrance to the fallen estates'], d: 'No labirinto, **siga a parede de fora**.' }],
      caminho: [
        'No labirinto (Hedge Maze), **siga a parede de fora**: não vá pro meio.',
        'O objetivo final é "chegue ao portão": procure a escada.',
      ],
      pular: ['Unfinished Match (xadrez): 2 baús com Greater Rune; vale se estiver perto.', 'Anatolia (rara): só loot.'],
    },
    G5_10: {
      nome: 'Fallen Estates', nivel: 57, curto: 'entrada do Den',
      resumo: 'Mansões caídas. Daqui sai o Den of Pleasure (+2 pontos de arma).',
      fazer: [
        { t: 'Chegue ao **Sealed Gate**, **Summon Cedrus and Elwynian** e fale com o Cedrus.', q: 'main', ocr: ['reach the gate', 'summon cedrus and elwynian'], d: 'Marcador brilhante no chão perto do portão.' },
        { t: "Leia o **Valora's Diary** (nas ruínas).", q: 'den', inicio: true, opc: true, ocr: ['locate the den of pleasure'], d: 'Só se for fazer o Den por aqui. Pela Undercroft (depois) dá no mesmo.' },
        { t: 'Entre na **Estate of the High Templar**.', q: 'main', para: 'G5_11', ocr: ["reach the high templar"] },
      ],
      caminho: [
        'Duas saídas: **Estate** (história) e **Den of Pleasure** (desvio).',
        'Dica: faça o Den pela **Undercroft**, depois. Você chega com mais nível (o Den é nível 59).',
      ],
      pular: ['Wine Cellar e Gemling Commander: só loot.'],
    },
    G5_11: {
      nome: 'Estate of the High Templar', nivel: 58, curto: 'puzzle dos bustos',
      resumo: 'Mansão do Alto Templário: o puzzle dos 4 bustos.',
      fazer: [
        { t: 'Fale com a **Elwynian**.', q: 'main' },
        { t: 'Ache os **4 bustos**.', q: 'main', ocr: ['search the estate for busts', 'busts'], d: '2 no térreo e 2 em cima: **"!" verde** no minimapa.' },
        { t: 'Na **Dining Room**, ponha cada busto no pedestal com a **placa do mesmo nome**.', q: 'main', ocr: ['dining room', 'place the busts', 'plinths'], d: 'O busto **dourado** em cima da lareira não é um dos 4.' },
        { t: 'Mate **Siro, the Tortured Beast** e desça pela lareira pra **Undercroft**.', q: 'main', ocr: ['siro'] },
      ],
      caminho: [
        'Dá pra pegar os 4 bustos numa volta só (térreo e andar de cima).',
        'O busto **dourado** em cima da lareira **não** é um dos 4.',
        "Vale: **Gemling Apparatus** (térreo) dá Gemcutter's Prism; **Exhibit of Wealth**: clique nas orbs de dentro, não no vidro.",
      ],
      chefe: {
        nome: 'Siro, the Tortured Beast',
        dicas: [
          'Físico com **sangramento**: leve charm contra sangramento.',
          'Depois do grito, o próximo golpe vem mais forte: afaste-se.',
          'Investida com rastro de sangue: role pro lado e saia do rastro.',
          'Bafo de gemas em cone: vá pro lado.',
        ],
      },
      pular: ["Hidden Room e Dominus' Bedchamber: só loot."],
    },
    G5_12: {
      nome: 'The Undercroft', nivel: 58, curto: 'entrada do Den',
      resumo: 'Porões. A segunda entrada do Den of Pleasure.',
      fazer: [
        { t: 'Entre no **Den of Pleasure** por aqui (+2 pontos de arma).', q: 'den', para: 'G5_4', apos: 'G5_4', ocr: ['travel to the den of pleasure'], d: 'Só se ainda não fez. O Den é nível 59.' },
        { t: 'Ache a saída pro **Cradle of the Nine**.', q: 'main', para: 'G5_13', ocr: ['undercroft for an exit'] },
      ],
      caminho: [
        'Labirinto: cole numa parede e siga.',
        'Duas saídas: **Den of Pleasure** (desvio) e **Cradle of the Nine** (história).',
      ],
      pular: [
        'Rafe, o "Deranged Man" da cela: só dá pistas (Crypt, Den e tesouro das Cisterns). Já fez os dois? Pule.',
        'Suspicious Vase e Shuddering Pit: só loot.',
      ],
    },
    G5_4: {
      nome: 'Den of Pleasure', nivel: 59, curto: '+2 pontos de arma', desvio: true,
      resumo: 'Desvio que vale: +2 pontos de arma. Área nível 59.',
      toast: 'Den of Pleasure: mate o <b>Armando</b> e pegue o livro de +2 pontos de arma!',
      fazer: [
        { t: 'Ache o **Armando, the Showman**.', q: 'den', ocr: ['locate armando'], d: 'Marcador no mapa: **Theater of Flesh** ou Stage of Debauchery.' },
        { t: 'Mate o Armando.', q: 'den', ocr: ['defeat armando'] },
        { t: 'Pegue o **Book of Specialisation** que cai dele e **use**.', q: 'den', ocr: ['book of specialisation'], d: 'Botão direito: **+2 pontos de arma** pra sempre.' },
      ],
      caminho: ['Liga a Fallen Estates à Undercroft: saia pela que estiver mais perto da história.'],
      chefe: {
        nome: 'Armando, the Showman',
        dicas: [
          'Dano de **fogo**: confira a resistência a fogo.',
          '**Holofote**: continue andando, não fique parado na luz.',
          'Clones de fumaça: não persiga clone, ache o Armando de verdade.',
          'Nuvens de fumaça e chamas no chão: saia das marcas antes de estourar.',
        ],
      },
      recompensa: [{ t: 'Book of Specialisation: **+2 pontos de set de arma**', perm: true, escolha: 'Use nos nós de set de arma da sua árvore. Dá pra guardar e gastar depois.' }],
      pular: ['Madam Valora (rara): só loot.'],
    },
    G5_13: {
      nome: 'Cradle of the Nine', nivel: 59, curto: 'chefe Paulius',
      resumo: 'Escola da Ordem. Cena com a Innocence.',
      fazer: [
        { t: 'Ative o waypoint e **Summon Cedrus** no checkpoint ao lado.', q: 'main', ocr: ['explore the cradle of the nine', 'summon cedrus'] },
        { t: 'Veja a cerimônia, chegue ao **Sarcophagus** e fale com a **Essie**.', q: 'main', ocr: ['choosing ceremony', 'reach the sarcophagus', 'speak to essie'] },
        { t: 'Mate **Paulius, Protector of the Nine**.', q: 'main', ocr: ['paulius'] },
        { t: 'Investigue o sarcófago, veja as cenas e entre no **Procession Hall**.', q: 'main', para: 'G5_14', ocr: ['ancient sarcophagus', 'witness the transference'] },
      ],
      caminho: [
        'Siga os objetivos da história: o Cedrus aponta o caminho.',
        "Atrasado de nível? A **Children's Library** tem a **Twilight Doctrine** (dá XP).",
      ],
      chefe: {
        nome: 'Paulius, Protector of the Nine',
        dicas: [
          'Pancada com barreiras: **não fique encurralado** entre elas.',
          'Maça espectral do céu: olhe a sombra e saia.',
          'Salto com pancada: role depois do primeiro impacto.',
          'Escudo arremessado: saia da linha. Fique longe da Essie.',
        ],
      },
      pular: ["Oriana's Office e Rector Austerus: só loot."],
    },
    G5_14: {
      nome: 'The Procession Hall', nivel: 59, curto: 'chefe Nero',
      resumo: 'Salão da procissão: chefe Nero.',
      fazer: [
        { t: 'Mate **Nero, Pontifex of Utopia**.', q: 'main', ocr: ['explore the procession hall', 'nero'], d: 'Arena redonda: marcador **Pulpit of Tomorrow**.' },
        { t: 'Siga pra **Noble Terraces**.', q: 'main', para: 'G5_15' },
      ],
      chefe: {
        nome: 'Nero, Pontifex of Utopia',
        dicas: [
          'Resiste a raio, não a gelo.',
          'Fatias de luz no chão: **fique numa fatia SEM luz**.',
          'Ele teleporta: não persiga, bata quando ele pousar.',
          'Orbe que puxa: saia antes de explodir. Mate os demônios rápido.',
        ],
      },
      pular: ['Sicarius (Display of Heresy) e Forgotten Tithings: só loot.'],
    },
    G5_15: {
      nome: 'Noble Terraces', nivel: 60, curto: 'chefe Magnus',
      resumo: 'Terraços nobres. Daqui pra frente a resistência é −50%.',
      alerta: 'Resistência agora **−50%**. O Magnus bate **gelo**; o Lumerius bate **raio e fogo**: confira antes.',
      fazer: [
        { t: 'Ache o **Sea Gate** e veja o discurso do Lumerius.', q: 'main', ocr: ['find the sea gate', 'lumerius speech'] },
        { t: 'Mate **Magnus, Gavel of the Saviour**.', q: 'main', ocr: ['magnus', 'order s gavel'], d: 'Arena redonda no alto da escadaria, acima da praia (marcador **Gatehouse**).' },
        { t: 'Puxe a **alavanca do Sea Gate**.', q: 'main', ocr: ['open the sea gate'], d: 'Fica na própria arena do Magnus.' },
        { t: 'Entre na **Square of the Saviour**.', q: 'main', para: 'G5_16' },
      ],
      caminho: [
        'O Magnus fica no **alto de uma escadaria**, acima da praia (marcador **Gatehouse**).',
        'Toque o **Bell of Hope** (perto de checkpoint): Orb of Chance garantida.',
      ],
      chefe: {
        nome: 'Magnus, Gavel of the Saviour',
        dicas: [
          '**Resiste a gelo**: outro dano rende mais.',
          '**Ciclone** (não dá pra aparar): corra pra longe.',
          'Linha de sinos: saia da linha. Sino levantado: saia da área.',
          'Projéteis de gelo: ande pro lado.',
        ],
      },
    },
    G5_16: {
      nome: 'Square of the Saviour', nivel: 60, curto: 'CHEFE: Lumerius',
      resumo: 'Chefe final do Ato 5: Lumerius, em 2 fases.',
      alerta: 'Luta mais difícil do ato. Ideal: **nível 60-61**, resistência a **raio** e **fogo** no máximo, frascos cheios. Esvazie a bolsa antes: tem baú depois.',
      toast: '<b>CHEFE DO ATO 5.</b> Raio e fogo no máximo, frascos cheios e bolsa vazia (tem baú depois da luta).',
      fazer: [
        { t: 'Fale com o **Hooded One** e siga até o Beast.', q: 'main', ocr: ['reach the beast'] },
        { t: 'Mate **Lumerius, the Saviour**.', q: 'main', ocr: ['lumerius'] },
        { t: 'Veja a cena e entre no **Ato 6** (All That Remains).', q: 'main', ocr: ['witness oriana and the beast'] },
      ],
      chefe: {
        nome: 'Lumerius, the Saviour',
        dicas: [
          '**Fase 1** (a pé): anéis que fecham e bombardeio em círculos: saia das marcas antes de cair. Mate os soldados rápido.',
          '**Fase 2** (voando): ele investe a cada 3 s. Não fique correndo à toa: role na hora certa.',
          'O **feixe combinado** (a cada 20 s) é o que mais mata: saia da linha do feixe.',
          'Anel de fogo e anel de raio: saia do anel antes de explodir.',
          'Pancada grande não dá pra aparar: guarde a rolagem.',
        ],
      },
      recompensa: ['Fim do Ato 5. Tem baú depois da luta.'],
    },

    /* batalhas da liga Conquerors (Varric). Opcionais: ficam fora da rota, das tarefas e do %. */
    Conquerors_QuarryCamp: {
      nome: 'Enslavement Quarry', nivel: 55, tipo: 'liga', curto: 'liga',
      resumo: 'Batalha da liga (Varric). Opcional: não conta no %.',
      fazer: [
        'Faça os preparativos e derrote as tropas.',
        'Mate o comandante **Valen, the Dread Carnifex**.',
        'Pegue a **Quarry Key** e abra o tesouro (fica num mapa à parte).',
      ],
      caminho: ['Pouco soldado? Contrate mais com o Varric antes de ir.'],
    },
    Conquerors_EstateSiege: {
      nome: 'Garrisoned Estate', nivel: 58, tipo: 'liga', curto: 'liga',
      resumo: 'Batalha da liga (Varric). Opcional: não conta no %.',
      fazer: [
        'Faça os preparativos e derrote as tropas.',
        'Mate o comandante **Tirox, Gemling Commander**.',
        'Pegue a **Estate Key** e abra o tesouro (fica num mapa à parte).',
      ],
      caminho: ['Pouco soldado? Contrate mais com o Varric antes de ir.'],
    },
    Conquerors_Temples: {
      nome: 'Heretical Temple', nivel: 60, tipo: 'liga', curto: 'liga',
      resumo: 'Batalha da liga (Varric). Opcional: não conta no %.',
      fazer: [
        'Faça os preparativos e derrote as tropas.',
        'Mate o comandante **Kyros, the Ruptured**.',
        'Pegue a **Temple Key** e abra o tesouro (fica num mapa à parte).',
      ],
      caminho: ['Pouco soldado? Contrate mais com o Varric antes de ir.'],
    },
    Conquerors_Lighthouse: {
      nome: 'Twilight Watchtower', nivel: 57, tipo: 'liga', curto: 'liga', ids: ['Conquerors_Lighthouse2', 'Conquerors_Docks'],
      resumo: 'Última batalha da liga no Ato 5 (Varric). Opcional: não conta no %.',
      fazer: [
        'Faça os preparativos e derrote as tropas.',
        'Mate o comandante **Pruvius, the Unbroken**.',
        'Pegue a **Watchtower Key** e abra o tesouro (fica num mapa à parte).',
      ],
      caminho: ['Comandantes com muita evasão: dano em área acerta mais fácil.'],
    },
  },
};
