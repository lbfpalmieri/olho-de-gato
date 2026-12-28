/* Ato 3 do PoE2 1.0 (Conquerors of Wraeclast). Pesquisa de 20/12/2026: poe2db (IDs, ligações das áreas, marcadores
   do mapa, chefes com resistência e o texto de cada passo das missões), pathofexile.gg (walkthrough 1.0),
   Output Lag (segredos e lista de bônus permanentes do Ato 3), Overgear (walkthrough e chefes), ConquestCapped
   (resistência por nível de área e chefes da Trial of Chaos), timesaver.gg, RaidDex, poe2wiki (Vaal Ruins,
   Mystic Refuge), Game8 e Sportskeeda. O layout muda a cada vez: direção é tendência.
   - Sem missão no painel do jogo: Mighty Silverfist, Blackjaw e o Sacrificial Heart (Blood Sacrifice). As chaves
     "silverfist", "chama" e "coracao" em missoes só servem pro selo do prêmio: essas tarefas se marcam à mão.
   - Fora da rota: G3_13 não aparece na 1.0 e G3_15 (Library of Kamasa) é dado sem uso no jogo.
   - Batalhas da liga: Azak Village = Conquerors_Carver (poe2db); as outras três foram casadas pelo nível (tendência).
   Formato das tarefas: veja o topo de ato5.js. */
window.GUIA.atos[3] = {
  dica: 'Resistência **−20%** (vira **−30%** na Black Chambers, a última área): pra ficar em 75% precisa somar **95%**. O ato dá **4 pontos de arma, +30 de Espírito, +10% de fogo, 2 de Ascensão** e um **Venom Draught**, quase tudo fora da história. **Silverfist** (Jungle Ruins), **Blackjaw** (Machinarium) e o **Sacrificial Heart** (Aggorat) não aparecem no painel de missões: procure no mapa.',
  fim: 'FRAct3Complete',
  // nomes das missões como aparecem no painel do jogo (o OCR procura por eles)
  missoes: {
    main: { nome: 'Legacy of the Vaal' },
    veneno: { nome: 'The Slithering Dead', premio: 'bônus permanente' },
    caos: { nome: 'The Trials of Chaos', premio: '+2 de Ascensão' },
    bruxa: { nome: 'Tribal Vengeance', premio: '+30 de Espírito' },
    utzaal: { nome: 'Treasures of Utzaal' },
    // sem missão no painel: o nome é o do chefe ou do objetivo no mapa (marque à mão)
    silverfist: { nome: 'Mighty Silverfist', premio: '+2 pontos de arma' },
    chama: { nome: 'Blackjaw, the Remnant', premio: '+10% de fogo' },
    coracao: { nome: 'Blood Sacrifice', premio: '+2 pontos de arma' },
  },
  // missões que o overlay ignora: liga do Varric e mecânicas opcionais, sem prêmio permanente
  ignorar: ['A Call to Arms', 'Leading the Lost', 'Blood Among the Filth', 'Ancient Beacons', 'The Runeseeker', 'Savage Wilds', 'Blood Offerings'],
  permanentes: [
    { t: '**+2 pontos de arma**: Jungle Ruins › Mighty Silverfist › livro', perm: true, q: 'silverfist' },
    { t: '**Venom Draught** (bônus à escolha): Venom Crypts › veneno do corpo › Servi', perm: true, q: 'veneno' },
    { t: '**+2 pontos de Ascensão**: Xyclucian › Ultimatum › Temple of Chaos › Trial of Chaos', perm: true, q: 'caos' },
    { t: '**+10% de resistência a fogo**: Machinarium › Oubliette (Blackjaw) › Flame Core', perm: true, q: 'chama' },
    { t: '**+30 de Espírito**: Azak Bog (saída da Matlan) › Ignagduk › Gemrot Skull', perm: true, tarefa: 'a3-gemrot' },
    { t: '**+2 pontos de arma**: Aggorat › Sacrificial Heart (Vaal Goliath) › altar', perm: true, q: 'coracao' },
  ],
  ordem: ['G3_1', 'G3_town', 'G3_3', 'G3_4', 'G3_2_1', 'G3_5', 'G3_10_Airlock', 'G3_10', 'G3_6_1', 'G3_6_2', 'G3_2_2', 'G3_7', 'G3_8', 'G3_9', 'G3_11', 'G3_12', 'G3_14', 'G3_16', 'G3_17'],
  areas: {
    G3_1: {
      nome: 'Sandswept Marsh', nivel: 33, curto: 'chegada',
      resumo: 'Chegada no Ato 3. Pântano até o acampamento.',
      fazer: [
        { t: 'Fale com o **Hooded One**.', q: 'main', ocr: ['speak to hooded one'] },
        { t: 'Siga até o **Ziggurat Encampment** (a cidade).', q: 'main', para: 'G3_town', ocr: ['find ziggurat'] },
      ],
      caminho: ['Área de passagem: siga a trilha principal até o acampamento.'],
      pular: [
        '**Rootdredge** (marcador **Foul Ritual**): **resiste 90% a gelo** e dá só uma Uncut Skill Gem nível 9.',
        "**Orok Campfire**: tem um baú com **Lesser Jeweller's Orb**; vale se estiver no caminho.",
        'Hanging Tree: só loot.',
      ],
    },
    G3_town: {
      nome: 'Ziggurat Encampment', tipo: 'cidade', curto: 'cidade',
      resumo: 'Acampamento do Ato 3. Volte aqui pra entregar missões e pegar recompensas.',
      fazer: [
        { t: 'Fale com o **Hooded One** e com os NPCs novos.', q: 'main', ocr: ['explore ziggurat encampment', 'talk to hooded one'] },
        'Toda volta: entregue as missões ao **Servi**, à **Alva** e ao **Oswald** e **USE** o que ganhar (botão direito).',
        'Liga (Varric): **A Call to Arms**, **Leading the Lost** e **Blood Among the Filth** são opcionais e não dão nada permanente.',
        { t: 'Saída: **Jungle Ruins**.', q: 'main', para: 'G3_3' },
      ],
    },
    G3_3: {
      nome: 'Jungle Ruins', nivel: 34, curto: '+2 pontos de arma',
      resumo: 'Selva. Tem o Silverfist (+2 pontos de arma) e a entrada da Venom Crypts.',
      fazer: [
        { t: 'Ache o **altar de pedra**, **Summon Alva** e fale com ela.', q: 'main', ocr: ['search for matlan waterways', 'summon alva', 'talk to servi'], d: 'Ela diz que a Matlan Waterways só abre com uma **Large Soul Core**. O painel pode pedir **Talk to Servi** (na cidade).' },
        { t: 'Mate o **Mighty Silverfist** e use o **Book of Specialisation**.', q: 'silverfist', d: 'Macaco prateado grande. Marcador no mapa: **Temple Ruins**. Não aparece no painel: marque aqui. Botão direito no livro: **+2 pontos de arma**.' },
        { t: 'Entre na **Venom Crypts** (desvio, bônus permanente).', q: 'veneno', para: 'G3_4', apos: 'G3_4', ocr: ['source of orok poison'] },
        { t: 'Ache a saída pra **Infested Barrens**.', q: 'main', para: 'G3_2_1' },
      ],
      caminho: [
        'Saídas: **Venom Crypts** (desvio), **Infested Barrens** (história) e **Matlan Waterways** (fechada até você trazer a Large Soul Core).',
        'Pegue o **waypoint**: o altar de pedra fica perto dele e você volta aqui depois.',
      ],
      chefe: {
        nome: 'Mighty Silverfist',
        dicas: [
          'Sem resistência e só **físico**: qualquer dano serve.',
          'Os golpes com o pilar (giro e pancada) vão **reto pra frente**: role **pro lado**.',
          'Bata **depois da pancada final** da sequência.',
        ],
      },
      recompensa: [{ t: 'Book of Specialisation: **+2 pontos de set de arma**', perm: true, escolha: 'Use nos nós de set de arma da sua árvore.' }],
      pular: ['Troubled Camp: só loot.', 'Vaal Beacon: liga (Vaal Ruins), opcional.', 'Pedra **A Warning**: runa da The Runeseeker (Mystic Refuge), opcional.'],
    },
    G3_4: {
      nome: 'The Venom Crypts', nivel: 35, curto: 'bônus permanente', desvio: true,
      resumo: 'Desvio que vale: um Venom Draught (bônus permanente à escolha).',
      toast: 'Venom Crypts: pegue o veneno do <b>corpo</b> e leve ao <b>Servi</b>. Vale um bônus permanente!',
      fazer: [
        { t: 'Ache o corpo e pegue o **Corpse-snake Venom**.', q: 'veneno', ocr: ['explore venom crypts', 'search corpse', 'take corpse snake venom'], d: 'Marcador no mapa: **Den of the Serpent Priestess**.' },
        { t: 'Na cidade: **Servi** › escolha um **Venom Draught** e **beba**.', q: 'veneno', onde: 'G3_town', ocr: ['talk to servi', 'take venom draught', 'consume venom draught'], d: 'Botão direito no frasco: o bônus fica pra sempre.' },
      ],
      caminho: ['Só liga à Jungle Ruins: volte por ela ou pelo waypoint.'],
      recompensa: [
        { t: 'Venom Draught: **um bônus à escolha**', perm: true, escolha: '**Stone**: 25% increased Stun Threshold (atordoa menos). **Veil**: 30% increased Elemental Ailment Threshold (congela e queima menos). **Clarity**: 25% increased Mana Regeneration Rate. Vive sem mana? **Clarity**. Senão, **Stone**. Uma fonte diz que dá pra trocar depois, na tela da árvore.' },
        "Servi também dá um **Artificer's Orb**.",
      ],
      pular: ['Abyss: opcional.', 'Vaal Beacon: liga (Vaal Ruins), opcional.', 'Pedra **A Reprieve**: runa da The Runeseeker, opcional.'],
    },
    G3_2_1: {
      nome: 'Infested Barrens', nivel: 35, curto: 'passagem',
      resumo: 'Passagem pra Chimeral Wetlands.',
      fazer: [{ t: 'Ache a saída pra **Chimeral Wetlands**.', q: 'main', para: 'G3_5', ocr: ['find chimeral wetlands'] }],
      caminho: ['Saídas: **Chimeral Wetlands** (história) e **Mystic Refuge** (runas, opcional).'],
      pular: ["Troubled Camp e Ant's Nest: opcionais.", 'Vaal Beacon: liga (Vaal Ruins), opcional.'],
    },
    G3_5: {
      nome: 'Chimeral Wetlands', nivel: 36, curto: 'chefe Xyclucian',
      resumo: 'Pântano do Xyclucian. Daqui saem o Machinarium (história) e o Temple of Chaos (Ascensão).',
      fazer: [
        { t: 'Mate o **Xyclucian, the Chimera** e pegue o **Chimeral Inscribed Ultimatum**.', q: 'main', ocr: ['search for machinarium', 'defeat xyclucian'], d: 'Marcador no mapa: **Deadly Nest**. O Ultimatum que ele solta abre a Trial of Chaos.' },
        { t: 'Entre no **Temple of Chaos** (desvio, +2 pontos de Ascensão).', q: 'caos', para: 'G3_10_Airlock', apos: 'G3_10_Airlock', ocr: ['find a use for inscribed ultimatum'], d: 'Tem waypoint: dá pra fazer agora ou voltar depois, com mais nível.' },
        { t: "Entre no **Jiquani's Machinarium**.", q: 'main', para: 'G3_6_1' },
      ],
      caminho: ['Três saídas: **Infested Barrens** (volta), **Temple of Chaos** (desvio) e **Machinarium** (história).'],
      chefe: {
        nome: 'Xyclucian, the Chimera',
        dicas: [
          'Resiste só **15%** a fogo, gelo e raio: qualquer dano serve.',
          'Bafos de fogo, gelo, raio e caos em cone: vá **pro lado**.',
          'Quando ele sobe num dos **3 pilares** e ataca de longe, **quebre o pilar**: ele cai atordoado.',
          'Atordoado = hora de soltar todo o seu dano.',
        ],
      },
      pular: ['Ravaged Camp e Toxic Bloom: só loot.', 'Vaal Beacon e Ritual of the Lost: opcionais.'],
    },
    G3_10_Airlock: {
      nome: 'The Temple of Chaos', nivel: 38, curto: '+2 de Ascensão', desvio: true,
      resumo: 'Entrada da Trial of Chaos (tem waypoint). Vale +2 pontos de Ascensão.',
      toast: 'Temple of Chaos: ponha o <b>Inscribed Ultimatum</b> na Temple Offering. Vale +2 pontos de Ascensão!',
      fazer: [
        { t: 'Ponha o **Inscribed Ultimatum** na **Temple Offering** e entre na **Trial of Chaos**.', q: 'caos', para: 'G3_10', apos: 'G3_10', ocr: ['place inscribed ultimatum', 'temple offering', 'take new inscribed ultimatum'], d: 'Sem o Ultimatum? Ele cai do **Xyclucian**. Perdeu? Pegue outro com o **Trialmaster**.' },
      ],
      caminho: ['Liga só à Chimeral Wetlands e à Trial of Chaos.'],
    },
    G3_10: {
      nome: 'The Trial of Chaos', nivel: 38, curto: '+2 de Ascensão', desvio: true,
      chegar: 'Waypoint › **The Temple of Chaos** › Temple Offering (com o Ultimatum)',
      resumo: 'Desafio do Trialmaster: 4 salas, chefe na última. Vale +2 pontos de Ascensão.',
      alerta: 'Antes de cada sala o **Trialmaster** oferece modificadores: escolha **1** (eles se somam). Fuja dos que mexem com o chão e com a sua velocidade.',
      toast: 'Trial of Chaos: escolha bem os modificadores. Morreu? Pegue outro Ultimatum com o <b>Trialmaster</b>.',
      fazer: [
        { t: 'Complete as **4 salas** e mate o chefe da última.', q: 'caos', conq: 'FRAscend2', ocr: ['complete trialmaster s challenges'], d: 'Ao terminar: **+2 pontos de Ascensão**. Abra a tela de Ascensão e gaste na hora.' },
      ],
      chefe: {
        nome: 'Uxmal, Chetza ou Bahlak (sorteado)',
        dicas: [
          '**Uxmal** (parecido com o Xyclucian): role pra longe da pancada que **pisca vermelho**; o bafo de gelo congela.',
          '**Chetza**: quando bate as asas, vem uma chuva de sangue atrás de você: **continue andando**, não role.',
          '**Bahlak**: no mergulho que pisca vermelho, ande e role quando ele cair. Depois do loop no ar vêm 5 linhas retas: **fique atrás dele**.',
        ],
      },
      recompensa: [{ t: '**+2 pontos de Ascensão**', perm: true, escolha: 'Gaste na árvore da sua Ascendência.' }],
    },
    G3_6_1: {
      nome: "Jiquani's Machinarium", nivel: 37, curto: '+10% de fogo',
      resumo: 'Fábrica Vaal. Tem a sala do Blackjaw (+10% de resistência a fogo).',
      fazer: [
        { t: 'Ache o altar de pedra, **Summon Alva** e fale com ela.', q: 'main', ocr: ['search for large soul core', 'summon alva'] },
        { t: 'Ache uma **Small Soul Core** e ative o **Stone Altar**.', q: 'main', ocr: ['search for small soul core', 'activate stone altar'], d: 'Pegue todas as Small Soul Cores que achar: uma abre a porta do Sanctum e outra, a sala do Blackjaw.' },
        { t: 'Abra a **Oubliette** com uma Small Soul Core e mate o **Blackjaw, the Remnant**.', q: 'chama', d: 'Marcador no mapa: **The Oubliette**. Não aparece no painel: marque aqui.' },
        { t: 'Pegue a **Flame Core** e **use**.', q: 'chama', d: 'Botão direito: **+10% de resistência a fogo** pra sempre.' },
        { t: "Ache a entrada do **Jiquani's Sanctum** e entre.", q: 'main', para: 'G3_6_2', ocr: ['find jiquani s sanctum'] },
      ],
      caminho: ['Pegue o **waypoint**: o Blackjaw é um desvio dentro da própria área.'],
      chefe: {
        nome: 'Blackjaw, the Remnant',
        dicas: [
          '**Fraco contra gelo** (−15%) e resiste **90% a fogo**.',
          'Bafo de fogo em cone: vá pro lado.',
          'Três pancadas seguidas abrem **rachaduras** no chão: saia da linha.',
          'Anel de fogo (**Fire Lacerate**): fique **fora do anel**.',
        ],
      },
      recompensa: [{ t: 'The Flame Core: **+10% de resistência a fogo**', perm: true, escolha: 'Use antes do **Ketzuli** (Temple of Kopec), que só bate fogo.' }],
    },
    G3_6_2: {
      nome: "Jiquani's Sanctum", nivel: 38, curto: 'chefe Zicoatl',
      resumo: 'Oficina do Jiquani. Aqui está a Large Soul Core que abre a Matlan Waterways.',
      fazer: [
        { t: '**Summon Alva** e fale com ela.', q: 'main', ocr: ['explore jiquani s sanctum', 'summon alva', 'speak to alva'] },
        { t: 'Ative os **2 Generators**.', q: 'main', ocr: ['activate two generators'] },
        { t: 'Mate o **Zicoatl, Warden of the Core** e pegue a **Large Soul Core**.', q: 'main', ocr: ['retrieve large soul core', 'defeat zicoatl', 'pick up large soul core'], d: 'Arena: marcador **Grand Soul Core Nexus**.' },
        { t: 'Volte pra **Jungle Ruins** (waypoint), ponha a Large Soul Core no **altar de pedra** e entre na **Matlan Waterways**.', q: 'main', onde: 'G3_3', para: 'G3_2_2', ocr: ['return to jungle ruins', 'activate stone altar'], d: 'O altar fica perto do waypoint da Jungle Ruins.' },
      ],
      chefe: {
        nome: 'Zicoatl, Warden of the Core',
        dicas: [
          'Resiste **45% a gelo** e também a fogo. É **fraco contra raio**.',
          'Raios em linha: saia da linha.',
          'Onda em **triângulo**: fique perto de uma ponta ou role pra trás dele.',
          'Charm de **Topaz** ajuda contra os raios.',
        ],
      },
      pular: [
        "**Paquate's Mechanism**: corrompe um item (arriscado, pode estragar). Pule.",
        'Colossus of Corruption e Vaal Beacon: opcionais.',
      ],
    },
    G3_2_2: {
      nome: 'The Matlan Waterways', nivel: 39, curto: 'baixar a água',
      resumo: 'Canais de Utzaal. Baixe a água pra revelar a cidade. Daqui sai a Azak Bog (+30 de Espírito).',
      fazer: [
        { t: 'Baixe a água e puxe a **Canal Lever** no fim.', q: 'main', ocr: ['activate matlan waterways'], d: 'Placas de pressão e alavancas no caminho vão baixando a água. A alavanca grande fica no fim (marcador **Canal Lever**).' },
        { t: 'Entre na **Azak Bog** (desvio, +30 de Espírito).', q: 'bruxa', para: 'G3_7', apos: 'G3_7', ocr: ['find azak village'] },
        { t: 'Na cidade: fale com a **Alva** e desça a escada a **sudoeste** pra **Drowned City**.', q: 'main', onde: 'G3_town', para: 'G3_8', ocr: ['talk to alva'] },
      ],
      caminho: [
        'Duas saídas: **Azak Bog** (desvio) e a volta pra **Jungle Ruins**.',
        'A Drowned City se entra **pela cidade**: depois da alavanca, volte pelo waypoint.',
      ],
      pular: ["Narag's Hut, Chained Beast e Grave Findings: opcionais.", 'Vaal Beacon: liga (Vaal Ruins), opcional.'],
    },
    G3_7: {
      nome: 'The Azak Bog', nivel: 40, curto: '+30 de Espírito', desvio: true,
      resumo: 'Desvio que vale: +30 de Espírito. Sem saída: volte pelo waypoint.',
      toast: 'Azak Bog: mate a <b>Ignagduk</b> e use a <b>Gemrot Skull</b>. Vale +30 de Espírito!',
      fazer: [
        { t: 'Ache e mate a **Ignagduk, the Bog Witch**.', q: 'bruxa', ocr: ['kill ignagduk'], d: 'Marcador no mapa: **Gor-gor Mog**.' },
        { t: 'Pegue a **Gemrot Skull** e **use**. Pegue também a **Ghastly Spear**.', q: 'bruxa', id: 'a3-gemrot', conq: 'FRGemSkull2', ocr: ['pick up ignagduk s ghastly spear'], d: 'Botão direito na Skull: **+30 de Espírito** pra sempre.' },
        { t: 'Na cidade: leve a lança ao **Servi** e escolha um **charm**.', q: 'bruxa', onde: 'G3_town', opc: true, ocr: ['talk to servi', 'take reward'], d: 'Thawing, Staunching, Antidote, Dousing ou Grounding: escolha o que mais te atrapalha (ex.: Thawing contra congelamento).' },
      ],
      caminho: ['Área sem saída: volte pela Matlan ou pelo waypoint.'],
      chefe: {
        nome: 'Ignagduk, the Bog Witch',
        dicas: [
          '**Fraca contra gelo** (−15%), resiste 90% a fogo.',
          'Bate **fogo**: Ruby Charm ou resistência a fogo alta.',
          'Túnel de fogo: saia antes das chamas chegarem no fim.',
          'Círculos vermelhos estouram; ela voa pela borda e investe: saia da linha.',
        ],
      },
      recompensa: [
        { t: 'Gemrot Skull: **+30 de Espírito**', perm: true, escolha: 'Cabe mais uma gema de Espírito ou mais suporte nas que você já usa.' },
        'A Ignagduk também solta uma **Uncut Spirit Gem** nível 10.',
      ],
      pular: ['Pedra **A Travesty**: runa da The Runeseeker, opcional.'],
    },
    G3_8: {
      nome: 'The Drowned City', nivel: 40, curto: 'duas saídas',
      resumo: "A cidade que estava debaixo d'água. Daqui saem o Apex of Filth (história) e a Molten Vault (opcional).",
      fazer: [
        { t: 'Ache a entrada da **Molten Vault** e **Summon Oswald**.', q: 'utzaal', opc: true, para: 'G3_9', apos: 'G3_9', ocr: ['search for molten vault', 'summon oswald', 'speak to oswald'], d: 'Desvio opcional: ouro, gema e o Reforging Bench. Nada permanente.' },
        { t: 'Ache a entrada do **Apex of Filth** e entre.', q: 'main', para: 'G3_11', ocr: ['explore drowned city'] },
      ],
      caminho: ['Duas saídas: **Apex of Filth** (história) e **Molten Vault** (opcional).'],
      pular: ["Parasite's Lair: só loot."],
    },
    G3_9: {
      nome: 'The Molten Vault', nivel: 41, curto: 'opcional', desvio: true,
      resumo: 'Desvio opcional: o Mektul e o martelo do Oswald. Nada permanente.',
      alerta: 'Luta com **tempo**: o ouro derretido sobe (menos de 4 minutos). Vá direto no Mektul.',
      fazer: [
        { t: 'Mate o **Mektul, the Forgemaster**.', q: 'utzaal', opc: true, ocr: ['defeat mektul'], d: 'Marcador no mapa: **The Aureaduct**.' },
        { t: 'Pegue o **Hammer of Kamasa** e leve ao **Oswald** na cidade.', q: 'utzaal', opc: true, onde: 'G3_town', ocr: ['pick up hammer of kamasa', 'speak to oswald in ziggurat', 'bring hammer of kamasa'] },
      ],
      caminho: ['Área sem saída: volte pela Drowned City.'],
      chefe: {
        nome: 'Mektul, the Forgemaster',
        dicas: [
          '**Fraco contra gelo** (−15%), resiste 90% a fogo.',
          'Tem tempo: não enrole, solte todo o seu dano.',
          'No **Heat Burst**, fique longe dos pilares.',
        ],
      },
      recompensa: ["Oswald: **1000 de ouro**, Uncut Skill Gem nível 11 e um **Artificer's Orb**.", 'Libera o **Reforging Bench**.'],
      pular: ['Molten Flow e Cooled Bridge: loot do outro lado da lava; arriscado.'],
    },
    G3_11: {
      nome: 'Apex of Filth', nivel: 41, curto: 'chefe Queen',
      resumo: 'Subida imunda até a Queen of Filth. Ela solta o Idol que abre o templo.',
      fazer: [
        { t: 'Suba até a **Queen of Filth** e mate.', q: 'main', ocr: ['explore apex of filth', 'defeat queen of filth'], d: 'Marcador no mapa: **Stenchpools**.' },
        { t: 'Pegue o **Temple Door Idol**.', q: 'main', ocr: ['pick up temple door idol'] },
        { t: 'Na cidade: leve o Idol à **Alva** e entre no **Temple of Kopec**.', q: 'main', onde: 'G3_town', para: 'G3_12', ocr: ['alva with temple door idol', 'open door to temple of kopec'] },
      ],
      chefe: {
        nome: 'The Queen of Filth',
        dicas: [
          'Sem resistência: qualquer dano serve.',
          'Bate **físico e caos** e se mexe muito: ataque quando ela parar.',
          'Cogumelos explodem: estoure **de longe**.',
          'Círculos amaldiçoados no chão: saia deles.',
        ],
      },
      pular: ['Bubbling Respite: só loot.', 'Gnawing Alcove: parece ser a missão da liga **Blood Among the Filth** (Varric). Opcional.'],
    },
    G3_12: {
      nome: 'Temple of Kopec', nivel: 42, curto: 'sem waypoint',
      chegar: 'Waypoint › **Ziggurat Encampment** (a cidade) › porta do templo',
      resumo: 'Templo do Sol, 3 andares. Chefe Ketzuli no topo.',
      alerta: '**Sem waypoint**: suba de uma vez. O **sol** queima nas partes abertas: ande pela **sombra**.',
      fazer: [
        { t: 'Suba os **3 andares** até o **Altar of the Sun**.', q: 'main', ocr: ['explore temple of kopec'] },
        { t: 'Mate o **Ketzuli, High Priest of the Sun**.', q: 'main', ocr: ['defeat ketzuli'] },
        { t: '**Summon Alva**, complete o ritual e fale com ela.', q: 'main', ocr: ['summon alva', 'complete ritual', 'speak to alva'] },
        { t: 'Desça pelo **elevador** e, na cidade, entre no **Time Portal** pra **Utzaal**.', q: 'main', para: 'G3_14', ocr: ['ride elevator', 'enter time portal'], d: 'Utzaal é a mesma cidade, só que no passado.' },
      ],
      caminho: ['Os andares ficam em triângulo: procure a subida de cada um (tendência).'],
      chefe: {
        nome: 'Ketzuli, High Priest of the Sun',
        dicas: [
          '**Fraco contra gelo** (−30%). Só bate **fogo**: use a **Flame Core** antes.',
          '**Blazing Salvo**: continue andando, **não role**. Dois buracos negros deixam lento: fique longe deles.',
          'Depois da sequência de investidas ele **para um pouco**: hora de bater.',
          'Na chuva de projéteis ele fica imune: só desvie.',
        ],
      },
    },
    G3_14: {
      nome: 'Utzaal', nivel: 43, curto: 'chefe Napuatzi',
      resumo: 'Utzaal no passado, antes da queda. Chefe: Viper Napuatzi.',
      fazer: [
        { t: 'Atravesse a cidade e mate a **Viper Napuatzi**.', q: 'main', ocr: ['explore utzaal', 'defeat viper napuatzi'], d: 'Marcador no mapa: **Legion Blockade**.' },
        'Mate os **Vaal Goliaths**: eles soltam o **Sacrificial Heart** (+2 pontos de arma, no altar de Aggorat).',
        { t: 'Entre em **Aggorat**.', q: 'main', para: 'G3_16', ocr: ['rescue alva'] },
      ],
      chefe: {
        nome: 'Viper Napuatzi',
        dicas: [
          'Resiste só **15%** a gelo.',
          'Bate físico, caos e fogo, em **2 fases**.',
          'Os soldados jogam **lanças dos lados**: role pra sair da faixa.',
          'A arena **encolhe**: não fique na borda.',
        ],
      },
      pular: ["**Chaos Statue** (Trialmaster's Gift): dá outro Inscribed Ultimatum, opcional.", 'Idols de ouro (**Peculiar Fortunes**): venda pro Oswald.'],
    },
    G3_16: {
      nome: 'Aggorat', nivel: 44, curto: '+2 pontos de arma',
      resumo: 'Cidade Vaal do sacrifício. Tem o altar do Sacrificial Heart (+2 pontos de arma).',
      toast: 'Aggorat: ponha o <b>Sacrificial Heart</b> no altar e apunhale. Vale +2 pontos de arma!',
      fazer: [
        { t: 'Pegue um **Sacrificial Heart**.', q: 'coracao', d: 'Cai dos **Vaal Goliaths** (Utzaal e Aggorat). Não aparece no painel: marque aqui.' },
        { t: 'No **altar de sacrifício**, ponha o coração e apunhale com a **Sacrificial Dagger**.', q: 'coracao', d: 'Marcador no mapa: **Blood Sacrifice**. Dá **+2 pontos de arma** na hora. Faça antes da Black Chambers.' },
        { t: 'Atravesse Aggorat e entre na **Black Chambers**.', q: 'main', para: 'G3_17' },
      ],
      recompensa: [{ t: 'Blood Sacrifice: **+2 pontos de set de arma**', perm: true, escolha: 'Use nos nós de set de arma da sua árvore.' }],
      pular: ['Undamaged Core: só loot.', 'Idols de ouro (**Peculiar Fortunes**): venda pro Oswald.'],
    },
    G3_17: {
      nome: 'The Black Chambers', nivel: 45, curto: 'CHEFE: Doryani',
      resumo: 'Laboratório do Doryani. Chefe final do Ato 3, em 2 partes.',
      alerta: 'Resistência agora **−30%** (precisa somar **105%** pra ficar em 75%). O Doryani bate **fogo, gelo e raio**: equilibre as três. Ideal: **nível 45**.',
      toast: '<b>CHEFE DO ATO 3.</b> Resistência −30% aqui: fogo, gelo e raio equilibrados e frascos cheios.',
      fazer: [
        { t: 'Ache o **Doryani** no fundo e mate.', q: 'main', ocr: ['find doryani in black chambers'], d: "Arena: marcador **The Testing Pit**. Na metade da vida vem o **Doryani's Triumph** e a luta continua." },
        { t: 'Na cidade: fale com o **Doryani**, use o **Gateway** e sobreviva ao **Cataclysm**.', q: 'main', onde: 'G3_town', ocr: ['speak to doryani in ziggurat', 'use gateway', 'survive cataclysm'] },
        { t: 'Fale com a **Alva** e viaje pra **Kingsmarch** (Ato 4).', q: 'main', onde: 'G3_town', ocr: ['travel to kingsmarch'] },
      ],
      chefe: {
        nome: 'Doryani, Royal Thaumaturge',
        dicas: [
          'Resiste 45% a fogo e raio, **0% a gelo**.',
          "Em **50%** de vida ele chama o **Doryani's Triumph** (vida cheia, sem resistência): é a segunda parte.",
          'Gemas vermelhas soltam raios quando você chega perto: lute longe delas.',
          '**Magnetism Slam**: não pare de andar.',
        ],
      },
      recompensa: ['Fim do Ato 3. A missão dá um **Waystone** tier 1.'],
    },

    /* mecânicas opcionais do ato: ficam fora da rota, das tarefas e do % */
    IncursionHub: {
      nome: 'Vaal Ruins', nivel: 40, curto: 'opcional',
      resumo: 'Templo Vaal da missão Ancient Beacons. Opcional: não conta no % e não dá nada permanente.',
      fazer: [
        "Abre depois dos **6 Vaal Beacons** do ato: Jungle Ruins, Venom Crypts, Infested Barrens, Chimeral Wetlands, Jiquani's Sanctum e Matlan Waterways.",
        'Aqui, use o **Temple Console** pra montar o primeiro templo.',
      ],
      caminho: ['Bug conhecido (12/12): entre no portal **logo depois do sexto beacon**, senão a missão trava em "activate an Ancient Beacon".'],
    },
    ExpeditionSubArea_Kalguur_Act3: {
      nome: 'Mystic Refuge', nivel: 35, curto: 'opcional',
      resumo: 'Refúgio das runas (missão The Runeseeker). Opcional: não conta no %.',
      fazer: [
        'Abre depois das 3 pedras de runa: **A Warning** (Jungle Ruins), **A Reprieve** (Venom Crypts) e **A Travesty** (Azak Bog).',
        'Libera a forja de runas em armas e armaduras **únicas**.',
      ],
      caminho: ['A entrada fica na **Infested Barrens**.'],
    },

    /* batalhas da liga Conquerors (Varric). Opcionais: ficam fora da rota, das tarefas e do %. */
    Conquerors_Ziggurat: {
      nome: 'Imperilled Encampment', nivel: 35, tipo: 'liga', curto: 'liga',
      resumo: 'Batalha da liga (Varric). Opcional: não conta no %.',
      fazer: [
        'Batalha de defesa: segure as ondas junto com as tropas.',
        'Não tem comandante nem chave.',
      ],
    },
    Conquerors_Carver: {
      nome: 'Azak Village', nivel: 38, tipo: 'liga', curto: 'liga',
      resumo: 'Batalha da liga (Varric). Opcional: não conta no %.',
      fazer: [
        'Faça os preparativos e derrote as tropas.',
        'Mate os comandantes **Ixlitzi, the Blood Drinker** e **Jikatzi, the Flesh Tearer**.',
        'Pegue a **Azak Key** e abra o tesouro.',
      ],
      caminho: ['Pouco soldado? Contrate mais com o Varric antes de ir.'],
    },
    Conquerors_Picts_Ritual: {
      nome: 'Menacing Ritual Site', nivel: 40, tipo: 'liga', curto: 'liga',
      resumo: 'Batalha da liga (Varric, missão Leading the Lost). Opcional: não conta no %.',
      fazer: [
        'Faça os preparativos e derrote as tropas.',
        'Mate o comandante **Rakkar, the Frozen Talon**.',
        'Pegue a **Ritual Key** e abra o tesouro.',
      ],
      caminho: ['Pouco soldado? Contrate mais com o Varric antes de ir.'],
    },
    Conquerors_Picts_Village: {
      nome: 'Foreboding Village', nivel: 44, tipo: 'liga', curto: 'liga',
      resumo: 'Batalha da liga (Varric, missão Leading the Lost). Opcional: não conta no %.',
      fazer: [
        'Faça os preparativos e derrote as tropas.',
        'Mate o comandante **Lythara, the Wayward Spear**.',
        "Pegue a **Cultist's Key** e abra o tesouro.",
      ],
      caminho: ['Nível 44: deixe pro fim do ato.'],
    },
  },
};
