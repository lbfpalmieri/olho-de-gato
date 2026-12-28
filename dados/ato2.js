/* Ato 2 do PoE2 1.0 (Conquerors of Wraeclast). Pesquisa de 20/12/2026: poe2db (IDs das áreas, missões e o texto
   de cada passo), ConquestCapped (guia do Ato 2 e resistências, 1.0), pathofexile.gg (walkthrough 1.0), Output Lag
   (segredos do Ato 2 e Trial of the Sekhemas 1.0), Overgear, allthings.how, RaidDex, Game8, Polygon, Sportskeeda,
   GameSpot, TheGamer e Deltia's Gaming. Níveis das áreas e ordem real: o log do jogo (Client.txt). O layout muda a
   cada vez: direção é tendência. Formato das tarefas: veja o topo de ato5.js. Extras usados aqui:
   - tarefa sem "q" (Kabala, Sisters of Garukhan): não é missão no painel do jogo, então você marca com um clique;
   - "variante" na Halani Gates: portão fechado (G2_3a, dá pra ir antes ou depois da mina); depois da Traitor's
     Passage vem a luta (G2_3);
   - "ids" na Trial of the Sekhemas: cada corrida do primeiro andar gera uma área Sanctum_1_Foyer_1/2/3 (no log, uma
     corrida caiu na _1 e a outra na _3) e todas mostram a mesma ficha. A conquista FRAscend1 é gravada dentro dela. */
window.GUIA.atos[2] = {
  dica: 'Resistência **−10%** no Ato 2 (fogo, frio e raio): pra ficar em 75% precisa somar **85%**. O ato dá **primeira Ascendência, 4 pontos de arma, +1 espaço de Charm e +10% de raio**, tudo fora do marcador da história: **Balbala** (Traitor\'s Passage), **Kabala** (Keth), as **2 relíquias**, a **Final Letter** (Deshar) e as **Sisters of Garukhan** (Spires).',
  fim: 'FRAct2Complete',
  // nomes das missões como aparecem no painel do jogo (o OCR procura por eles)
  missoes: {
    main: { nome: 'The Trail of Corruption' },
    passagem: { nome: 'Earning Passage' },
    trial: { nome: 'Ascent to Power', premio: 'Primeira Ascendência (2 pontos)' },
    marfim: { nome: 'A Theft of Ivory' },
    agua: { nome: 'The City of Seven Waters' },
    coroa: { nome: 'A Crown of Stone' },
    reliquias: { nome: 'Ancient Vows', premio: '+1 espaço de Charm' },
    carta: { nome: "Tradition's Toll", premio: '+2 pontos de arma' },
    abismo: { nome: 'The Well of Souls', premio: 'revelar Desecrated' },
  },
  // missões que o overlay ignora: liga do Varric (Conquerors) e apresentação de mecânicas, sem prêmio permanente
  ignorar: ['A Call to Arms', 'Taming the Serpents', 'What Lies Sealed', 'Ancient Beacons', 'The Runeseeker', 'Desert Omens', 'Ash and Bone', 'The Trial of Time'],
  permanentes: [
    { t: "**Primeira Ascendência (2 pontos)**: Balbala (Traitor's Passage) › Balbala's Barya › Trial of the Sekhemas", perm: true, tarefa: 'ascendencia' },
    { t: '**+2 pontos de set de arma**: Kabala, Constrictor Queen (fosso em Keth) › livro', perm: true, tarefa: 'livro-kabala' },
    { t: '**+1 espaço de Charm** e um bônus de Charm: Sun Clan Relic + Kabala Clan Relic › altar da Valley of the Titans', perm: true, q: 'reliquias' },
    { t: '**+2 pontos de set de arma**: Final Letter (Deshar) › Shambrin › livro', perm: true, q: 'carta' },
    { t: '**+10% de resistência a raio**: santuário Sisters of Garukhan (Spires of Deshar)', perm: true, tarefa: 'garukhan' },
  ],
  ordem: ['G2_1', 'G2_town', 'G2_10_1', 'G2_10_2', 'G2_2', 'G2_3', 'G2_13', 'G2_5_1', 'Abyss_Intro', 'Abyss_Hub', 'G2_5_2', 'G2_4_1', 'G2_4_2', 'G2_4_3', 'G2_6', 'G2_7', 'G2_8', 'G2_9_1', 'G2_9_2', 'G2_12'],
  areas: {
    G2_1: {
      nome: 'Vastiri Outskirts', nivel: 16, curto: 'chefe Rathbreaker',
      resumo: 'Começo do Ato 2. Salve a caravana dos Maraketh pra ganhar passagem.',
      fazer: [
        { t: 'Fale com o **Hooded One**.', q: 'passagem', apos: 'G2_town', ocr: ['speak to the hooded one'] },
        { t: 'Ache a caravana na rota de comércio e mate os **Hyenic Raiders**.', q: 'passagem', apos: 'G2_town', ocr: ['earn passage on the caravan', 'defeat the hyenic raiders'] },
        { t: 'Mate o **Rathbreaker**.', q: 'passagem', apos: 'G2_town', ocr: ['defeat rathbreaker'], d: 'Líder das hienas (Sun Clan). Quando ele morre, vem mais uma leva.' },
        { t: 'Fale com a **Zarka** e entre na **Ardura Caravan**.', q: 'passagem', para: 'G2_town', apos: 'G2_town', ocr: ['speak to zarka', 'enter the ardura caravan'], d: 'Ela dá uma Uncut Skill Gem.' },
      ],
      caminho: ['A caravana atacada fica na **rota de comércio**: siga a estrada.'],
      chefe: {
        nome: 'Rathbreaker',
        dicas: [
          'Bate com **espada e garra** (dano físico).',
          '**Lanceiros** nas bordas jogam dardos: lute no **meio** da arena.',
          'Com uns **60% de vida** ele chama hienas; quando morre, vem mais uma leva: tenha uma skill de área pronta.',
        ],
      },
      recompensa: ['Zarka: Uncut Skill Gem.'],
    },
    G2_town: {
      nome: 'The Ardura Caravan', tipo: 'cidade', curto: 'cidade (anda com você)',
      resumo: 'A caravana é a cidade do ato e viaja com você. Pra ir a qualquer lugar: Desert Map.',
      fazer: [
        { t: 'Fale com o **Hooded One** e com a **Sekhema Asala**.', q: 'main', apos: 'G2_10_1', ocr: ['speak to the sekhema', 'consult with asala'] },
        { t: 'No **Desert Map**, vá pra **Mawdun Quarry**.', q: 'main', para: 'G2_10_1', apos: 'G2_10_1', ocr: ['investigate areas of corruption'], d: 'O lugar da missão tem um **cinzel dourado** em cima no Desert Map.' },
        'O jogo deixa ir antes à **Halani Gates**, mas ela está **fechada**: a Asala manda pra Mawdun Quarry do mesmo jeito.',
        'Depois da Halani Gates: **3 missões em qualquer ordem** no Desert Map: **Mastodon Badlands**, **Keth** e **Valley of the Titans**. Ordem boa: Mastodon › Keth › Valley (você chega no altar com as 2 relíquias).',
        'O nível dessas 3 missões **sobe** conforme a ordem em que você faz (tendência: de 21 até 27).',
        'Toda volta: entregue à **Zarka** (Tusks, Essence of Water, Flame Ruby) e à **Shambrin** (Final Letter) e **USE** os livros (botão direito).',
      ],
    },
    G2_10_1: {
      nome: 'Mawdun Quarry', nivel: 17, curto: 'caminho da mina',
      resumo: 'Pedreira. Não tem missão aqui: só ache a mina.',
      fazer: [
        { t: 'Atravesse a pedreira até a entrada da **Mawdun Mine**.', q: 'main', para: 'G2_10_2', ocr: ['explore the area'] },
        "Vale o desvio: **Faridun War Cache**, perto de um checkpoint depois de uma ponte, dá um **Artificer's Orb**.",
      ],
      caminho: ['Mistura de corredores estreitos e áreas abertas: procure a entrada da mina.'],
    },
    G2_10_2: {
      nome: 'Mawdun Mine', nivel: 18, curto: 'chefe Rudja',
      resumo: 'Mina estreita. Mate a Rudja e solte a Risu.',
      fazer: [
        { t: 'Siga pela mina até a **Rudja**.', q: 'main', ocr: ['investigate mawdun mine'] },
        { t: 'Mate a **Rudja, the Dread Engineer**.', q: 'main', ocr: ['defeat rudja'], d: 'Antes dela tem uma **Lesser Essence of Insulation** garantida.' },
        { t: 'Solte a **Risu** da jaula e fale com ela.', q: 'main', ocr: ['talk to the defector'], d: 'Depois ela fica na caravana e vende item por aposta (gamble).' },
        { t: 'Leve a **Risu** pra caravana › Desert Map › **Halani Gates**.', q: 'main', onde: 'G2_town', para: 'G2_3', apos: 'G2_2', ocr: ['return to the caravan with the defector'], d: 'Se você já viu o portão fechado antes, o jogo pode pular este passo.' },
        { t: "Portão ainda fechado: na caravana, fale com a **Risu** e a **Asala** › Desert Map › **Traitor's Passage**.", q: 'main', onde: 'G2_town', para: 'G2_2', apos: 'G2_2', ocr: ['talk to risu about the closed gates', 'talk to risu about the locked', "risu's information"], d: 'A entrada de verdade da Halani Gates é pela Traitor\'s Passage.' },
      ],
      caminho: ['Mina estreita e sinuosa: siga os **trilhos** (tendência).'],
      chefe: {
        nome: 'Rudja, the Dread Engineer',
        dicas: [
          'Joga **gás venenoso** e granadas em rajadas: não fique parado.',
          '**Óleo** no chão te deixa lento e baixa a resistência a fogo: saia dele.',
          'O **lança-chamas** acende o óleo e vira chão em chamas: nunca lute em cima do óleo.',
          'Leve um **Ruby Charm** ou resistência a fogo.',
        ],
      },
      pular: ['Liga: o **Blood Basin** do Varric (What Lies Sealed), atrás do marcador Entombed Acolyte: opcional.'],
    },
    G2_2: {
      nome: "Traitor's Passage", nivel: 19, curto: 'Balbala = Ascendência',
      resumo: 'Caverna escura. Aqui está a chave da primeira Ascendência: a Balbala.',
      alerta: "**Não pule a Balbala**: ela dá a **Balbala's Barya**, a chave da primeira Ascendência. Fica atrás de uma porta, fora do caminho da história. Chegue uns níveis acima da área.",
      toast: "Traitor's Passage: mate a <b>Balbala</b> (porta do Ancient Seal). Ela dá a chave da primeira Ascendência!",
      fazer: [
        { t: 'Ache a porta do **Ancient Seal** (marcador **Prison of the Disgraced**) e abra.', q: 'trial', apos: 'G2_13', d: 'Depois do primeiro checkpoint. Pista: a estátua **Decree of Imprisonment** e um corredor com **papéis de selo** nas paredes.' },
        { t: 'Tire os **3 Runic Seals** e mate a **Balbala, the Traitor**.', q: 'trial', apos: 'G2_13', d: 'A luta começa assim que você solta o último selo.' },
        { t: "Pegue a **Balbala's Barya** (cai dela).", q: 'trial', apos: 'G2_13', ocr: ["obtain another balbala's barya"], d: 'Se perder a Barya, matar a Balbala de novo dá outra.' },
        { t: 'Suba a passagem até a **Halani Gates**.', q: 'main', para: 'G2_3', ocr: ["ascend traitor's passage"] },
        '**Bell Chest**: Uncut Skill Gem garantida, se estiver no caminho.',
      ],
      caminho: [
        'A Balbala fica **fora do caminho**: depois do primeiro checkpoint, procure a estátua **Decree of Imprisonment** e o corredor com papéis de selo.',
        'A saída **sobe** pra Halani Gates.',
      ],
      chefe: {
        nome: 'Balbala, the Traitor',
        dicas: [
          'Mistura dano **físico, fogo e caos**: confira a resistência a fogo.',
          'Ela **pisca pras suas costas** e joga adagas de fogo que te seguem: continue andando.',
          'Ela some e um **gás venenoso** enche a arena: ache ela (de perto ela aparece) e bata, senão o gás mata.',
          'Lâminas giratórias voltam pra ela: não fique colado nela quando ela gira.',
        ],
      },
      recompensa: [{ t: "Balbala's Barya: abre a **Trial of the Sekhemas** (primeira Ascendência)", escolha: 'Leve pra Trial pelo Desert Map da caravana. Falhou? A Barya volta e você tenta de novo.' }],
      pular: ['Trilha de ouro (gold trail): só ouro, toma tempo.'],
    },
    G2_3: {
      nome: 'The Halani Gates', nivel: 20, curto: 'chefe Jamanra',
      resumo: 'Portões fechados pelos Faridun. Da primeira vez não tem luta: volte pra caravana.',
      fazer: [
        'Portão **fechado**: ainda não tem luta aqui. Fale com a **Asala** e volte pra caravana.',
        'Antes da mina? Vá pra **Mawdun Quarry**. Depois da mina? Fale com a **Risu** e vá pra **Traitor\'s Passage**: é a entrada de verdade.',
      ],
      variante: {
        quando: ['G2_2'],
        resumo: 'Agora sim: abra os 3 portões com a Asala e enfrente o Jamanra.',
        fazer: [
          { t: '**Summon Asala** e proteja ela enquanto abre os portões.', q: 'main', ocr: ['assist asala in opening', 'open the second gate', 'open the third gate'], d: '"Summon" é um marcador brilhante no chão. Ela puxa as alavancas; você segura os bichos.' },
          { t: 'Siga com a Asala e mate o **Jamanra, the Risen King**.', q: 'main', ocr: ['press on with asala', 'defeat jamanra the risen king'], d: 'Marcador no mapa: **Infested Tower**.' },
          { t: 'Com pouca vida ele foge pra **tempestade de areia**: volte pra caravana.', q: 'main', d: 'A tempestade não deixa passar por enquanto.' },
          { t: 'Na caravana: fale com a **Zarka** e a **Asala**.', q: 'main', onde: 'G2_town', d: 'A Zarka dá uma Uncut Skill Gem. A Asala abre as 3 missões do deserto.' },
          'Agora são **3 missões em qualquer ordem** no Desert Map: **Mastodon Badlands**, **Keth** e **Valley of the Titans**.',
        ],
        caminho: ['3 portões separados por trechos de deserto: siga a Asala.'],
        chefe: {
          nome: 'Jamanra, the Risen King',
          dicas: [
            'Investe rápido com cortes seguidos: role pro lado.',
            '**Tornado de obsidiana**: saia da área antes de estourar.',
            'Quando ele **finca a espada no chão**, corra até ela e fique no **círculo pequeno** do lado.',
            'No fim ele chama tempestade de areia e **escaravelhos que explodem**, e foge.',
          ],
        },
        pular: ["L'im the Impaler: opcional, só dá uma Uncut Skill Gem."],
      },
    },
    G2_13: {
      nome: 'Trial of the Sekhemas', nivel: 22, curto: 'Primeira Ascendência', desvio: true,
      ids: ['Sanctum_1', 'Sanctum_1_Foyer_1', 'Sanctum_1_Foyer_2', 'Sanctum_1_Foyer_3'],
      chegar: 'Waypoint › **The Ardura Caravan** › Desert Map › **Trial of the Sekhemas**',
      resumo: "Primeira Ascendência: use a Balbala's Barya e passe o primeiro andar (Test of Strength).",
      alerta: '**Honour** é uma segunda barra de vida: cada golpe tira. Frasco, regeneração e leech **não** devolvem; só shrine, boon e relíquia. Zerou = falhou (a Barya volta e dá pra tentar de novo).',
      toast: 'Trial of the Sekhemas: ponha a <b>Urn Relic</b> no altar antes de começar. No fim, escolha a <b>Ascendência</b>!',
      fazer: [
        { t: 'Na caravana: fale com a **Zarka** sobre a Barya.', q: 'trial', onde: 'G2_town', apos: 'G2_13', ocr: ['return to the ardura caravan'] },
        { t: 'Desert Map › **Trial of the Sekhemas**.', q: 'trial', onde: 'G2_town', para: 'G2_13', apos: 'G2_13' },
        { t: 'Ache o **Relic Altar**, ponha a **Barya** e fale com a **Balbala**.', q: 'trial', apos: ['Sanctum_1_Foyer_1', 'Sanctum_1_Foyer_2', 'Sanctum_1_Foyer_3'], ocr: ['find a relic altar', 'place your barya', 'speak to balbala'], d: 'O altar fica no meio do mapa. Aqui a Balbala é aliada.' },
        { t: 'Ponha a **Urn Relic** no altar e comece o **Test of Strength**.', q: 'trial', apos: ['Sanctum_1_Foyer_1', 'Sanctum_1_Foyer_2', 'Sanctum_1_Foyer_3'], ocr: ['use the relic altar', 'begin your test of strength'], d: 'A Urn Relic vem da missão. Relíquia não troca depois que a corrida começa.' },
        { t: 'Passe as salas sem zerar a **Honour**.', q: 'trial', conq: 'FRAscend1', ocr: ['complete the trial of the sekhemas'], d: 'Você escolhe as salas no mapa da Trial. Rápidas: Escape, Chalice e Ritual. Dano baixo? Evite Gauntlet e Hourglass.' },
        { t: 'Mate o **Rattlecage, the Earthbreaker**.', q: 'trial', conq: 'FRAscend1', ocr: ['defeat rattlecage'] },
        { id: 'ascendencia', t: 'No **Altar of Ascendancy**, escolha a Ascendência e use os **2 pontos**.', q: 'trial', conq: 'FRAscend1', ocr: ['altar of ascendancy'], d: 'Fica na sala de recompensa, atrás do chefe. Antes de sair: gaste a Sacred Water no Merchant e abra os baús.' },
      ],
      caminho: [
        'Entrada: o **Relic Altar** no meio do mapa, com a Balbala.',
        'Honour = vida + Energy Shield: melhore o equipamento antes de ir.',
        'Gaste a **Sacred Water** antes do chefe: compre Honour ou um Boon de defesa no último Merchant.',
      ],
      chefe: {
        nome: 'Rattlecage, the Earthbreaker',
        dicas: [
          'Tem **−50% de resistência a gelo**: dano de gelo rende muito.',
          'Abre com uma **pancada em 3 ondas**, cada uma maior: corra pra longe logo no começo.',
          '**Vulcõezinhos** ficam no chão e cospem pedra: puxe ele pra área limpa.',
          'Vento no chão = **estalactite** caindo: saia. No fim cai muito mais.',
          'Ataque de trás do **monte de pedras** do meio da arena.',
        ],
      },
      recompensa: [
        { t: '**Primeira Ascendência + 2 pontos de Ascendência**', perm: true, escolha: 'Escolha a Ascendência que combina com a sua build. Leia as duas com calma: é a escolha que mais muda o personagem.' },
        'Primeira vez: o Rattlecage dá uma **Uncut Spirit Gem**.',
      ],
      pular: ['Uma segunda Djinn Barya (Watchful Twins, em Deshar) dá outra corrida, mas **não** dá pontos de novo.'],
    },
    G2_5_1: {
      nome: 'Mastodon Badlands', nivel: 26, curto: 'caminho das Bone Pits',
      resumo: 'Missão A Theft of Ivory. Daqui sai também o desvio do Abismo.',
      fazer: [
        { t: 'Ache a entrada das **Bone Pits**.', q: 'marfim', para: 'G2_5_2', apos: 'G2_5_2', ocr: ['entrance to the bone pits'] },
        'Mate as **hienas** pelo caminho: a **Sun Clan Relic** pode cair aqui ou nas Bone Pits.',
        { t: 'Desvio do **Abismo**: no meio do mapa, entre na **Lightless Passage**.', q: 'abismo', opc: true, para: 'Abyss_Intro', apos: 'Abyss_Intro', ocr: ['source of the abyssal fissures', 'enter lightless passage'], d: 'Leva ao Well of Souls, que libera revelar Desecrated modifiers.' },
      ],
      caminho: [
        'Área aberta.',
        'A **Lightless Passage** (Abismo, opcional) sai do **meio** do mapa.',
      ],
    },
    Abyss_Intro: {
      nome: 'Lightless Passage', nivel: 22, curto: 'Abismo (opcional)', desvio: true,
      chegar: 'Waypoint › **Mastodon Badlands** › entrada no **meio** do mapa',
      resumo: 'Desvio opcional: caminho até o Well of Souls.',
      fazer: [
        { t: 'Atravesse até o **Well of Souls**.', q: 'abismo', opc: true, para: 'Abyss_Hub', apos: 'Abyss_Hub', ocr: ['explore the lightless passage', 'enter the well of souls'] },
      ],
    },
    Abyss_Hub: {
      nome: 'The Well of Souls', nivel: 22, curto: 'Desecrated (opcional)', desvio: true,
      resumo: 'Desvio opcional: libera revelar Desecrated modifiers (crafting).',
      fazer: [
        { t: 'Fale com a **Lurking Creature** e com o **Sin** e use o **Well of Souls**.', q: 'abismo', opc: true, ocr: ['use the well of souls'], d: 'Libera **revelar Desecrated modifiers** pro resto do jogo.' },
      ],
      caminho: ['Sem saída pra frente: volte pro Mastodon Badlands pelo waypoint.'],
      recompensa: ['Libera revelar **Desecrated modifiers** (crafting). Não é bônus de atributo.'],
    },
    G2_5_2: {
      nome: 'The Bone Pits', nivel: 27, curto: 'Tusks + Sun Clan Relic',
      resumo: 'Chefes Iktab e Ekbab: as Mastodon Tusks. Pegue também a Sun Clan Relic.',
      fazer: [
        { t: 'Ache e mate **Iktab, the Deathlord** e **Ekbab, Ancient Steed**.', q: 'marfim', apos: 'G2_8', ocr: ['search the bone pits', 'defeat ekbab'], d: 'Marcador no mapa: **Blackrib Pit**.' },
        { t: 'Pegue as **Mastodon Tusks**.', q: 'marfim', apos: 'G2_8', ocr: ['pick up the mastodon tusks'] },
        { t: 'Pegue a **Sun Clan Relic** (cai de monstro comum).', q: 'reliquias', ocr: ['find something that can be placed'], d: 'Não caiu? Mate mais bichos aqui ou no Mastodon Badlands antes de sair. Vale **+1 espaço de Charm**.' },
        { t: 'Na caravana: entregue as Tusks à **Zarka** e pegue a recompensa.', q: 'marfim', onde: 'G2_town', apos: 'G2_8', ocr: ['talk to zarka', 'take the reward'] },
      ],
      chefe: {
        nome: 'Iktab, the Deathlord e Ekbab, Ancient Steed',
        dicas: [
          'O Iktab solta **runas de raio e de meteoro**; o Ekbab investe e dá pancada.',
          'Matar um **deixa o outro mais forte**: mate o **Iktab primeiro**.',
          'Depois, cuidado com as pancadas maiores do Ekbab: role pra longe.',
        ],
      },
      recompensa: ['Zarka: Uncut Support Gem.'],
    },
    G2_4_1: {
      nome: 'Keth', nivel: 21, curto: '+2 pontos de arma',
      resumo: 'Cidade enterrada na areia. A Kabala (fora do caminho) dá +2 pontos de arma.',
      alerta: 'A **Kabala** é opcional pra história, mas dá **+2 pontos de arma**. Não pule.',
      toast: 'Keth: a <b>Kabala</b> (fosso com checkpoint) dá um livro de +2 pontos de arma. Pegue também a <b>Kabala Clan Relic</b>!',
      fazer: [
        { id: 'livro-kabala', t: 'Mate a **Kabala, Constrictor Queen** e **use** o **Book of Specialisation**.', selo: '+2 pontos de arma', d: 'Ela fica num **fosso subterrâneo com checkpoint**. Botão direito no livro. Clique aqui quando pegar.' },
        { t: 'Pegue a **Kabala Clan Relic** (cai de monstro comum).', q: 'reliquias', ocr: ['find another relic'], d: 'Cai em Keth (às vezes na Lost City ou nas Buried Shrines). Não saia sem ela.' },
        { t: 'Ache a entrada da **Lost City**.', q: 'agua', para: 'G2_4_2', apos: 'G2_4_2', ocr: ['search for access to keth'] },
      ],
      caminho: [
        'Área aberta de deserto.',
        'A Kabala fica num **fosso subterrâneo com checkpoint**, fora do caminho.',
      ],
      chefe: {
        nome: 'Kabala, Constrictor Queen',
        dicas: [
          'Fraca a **gelo**.',
          'A chicotada de cauda **alcança mais longe** quanto menos vida ela tem.',
          'Quando ela **mergulha**, paredes de osso fecham as saídas menos uma: **saia pela abertura** (ou quebre uma parede) antes da explosão.',
        ],
      },
      recompensa: [{ t: 'Book of Specialisation: **+2 pontos de set de arma**', perm: true, escolha: 'Gaste nos pontos de set de arma da árvore. Dá pra guardar e gastar depois.' }],
      pular: ['**Looted Vault**: vazio, pule.', '**Abandoned shrine** com emboscada de areia: só um Magic Amulet.'],
    },
    G2_4_2: {
      nome: 'The Lost City', nivel: 22, curto: 'caminho das Shrines',
      resumo: 'Cidade subterrânea, sem chefe. Siga até as Buried Shrines.',
      fazer: [
        { t: 'Ache a entrada das **Buried Shrines**.', q: 'agua', para: 'G2_4_3', apos: 'G2_4_3', ocr: ['search for the buried shrines'] },
        'Vale: **Golden Tomb** (sarcófago numa área afundada, com emboscada de escaravelhos) dá uma **Uncut Spirit Gem** na primeira vez.',
      ],
      caminho: ['Subterrâneo e sem chefe: siga em frente.'],
      pular: ['**Ninth Treasure of Keth** (besouro raro num corredor longo): dá uma joia; vale só se aparecer no caminho.'],
    },
    G2_4_3: {
      nome: 'Buried Shrines', nivel: 25, curto: 'chefe Azarian',
      resumo: 'Santuários enterrados: chefe Azarian e a Essence of Water.',
      alerta: 'O Azarian bate **fogo**. Antes da luta, pegue o **Ruby Ring** na Elemental Offering.',
      fazer: [
        'Antes do chefe: **Elemental Offering** (sala com 2 portas) › escolha o **Ruby Ring** (resistência a fogo).',
        { t: 'Mate o **Azarian, the Forsaken Son**.', q: 'agua', apos: 'G2_8', ocr: ['search for the essence of water', 'defeat azarian'] },
        { t: 'Fale com a **Water Goddess** e use as **Everburning Cinders** nela.', q: 'agua', apos: 'G2_8', ocr: ['talk to the water goddess', "end the water goddess' suffering", 'witness the water goddess'], d: 'É o pedido dela: o fogo deixa ela descansar.' },
        { t: 'Pegue a **Essence of Water**.', q: 'agua', apos: 'G2_8', ocr: ['pick up the essence of water'] },
        { t: 'Na caravana: entregue à **Zarka** e pegue a recompensa.', q: 'agua', onde: 'G2_town', apos: 'G2_8', ocr: ['talk to zarka', 'take the reward'] },
      ],
      chefe: {
        nome: 'Azarian, the Forsaken Son',
        dicas: [
          'Gira pra cima de você, joga **bombas de fogo** e deixa **paredes de chamas**.',
          '**4 potes** nos cantos da arena: cada um que quebra vira chão em chamas. Não deixe ele (nem você) quebrar.',
          'Se os 4 quebrarem, só o **meio** fica seguro.',
        ],
      },
      recompensa: ['Zarka: Uncut Support Gem.'],
    },
    G2_6: {
      nome: 'Valley of the Titans', nivel: 22, curto: '+1 espaço de Charm',
      resumo: 'Vale dos titãs. Aqui ficam o altar das relíquias e os 3 selos da Grotto.',
      toast: 'Valley of the Titans: ponha as <b>2 relíquias</b> no altar perto do waypoint. Vale +1 espaço de Charm!',
      fazer: [
        { t: 'No **Relic Altar** (perto do waypoint), ponha as **2 relíquias** e escolha o bônus.', q: 'reliquias', ocr: ['insert the relics', 'insert the kabala clan relic', 'insert the sun clan relic', 'place the relic in the altar', 'find a use for the relic'], d: 'Dá **+1 espaço de Charm** pra sempre. Falta uma? Volte depois: o altar espera.' },
        { t: 'Ache e ative os **3 Ancient Seals**.', q: 'coroa', apos: 'G2_7', ocr: ['find a way into the titan grotto', 'activate additional ancient seals'] },
        { t: 'Entre na **Titan Grotto** (Clasped Entry).', q: 'coroa', para: 'G2_7', apos: 'G2_7', ocr: ['clasped entry'] },
      ],
      caminho: [
        'O **Relic Altar** fica **perto do waypoint**.',
        'Os 3 Ancient Seals ficam espalhados: no terceiro, a entrada da Grotto abre.',
      ],
      recompensa: [{ t: 'Ancient Vows: **+1 espaço de Charm** e **30% de Charm Charges gained** (Kabala) **ou 30% de Charm Effect Duration** (Sun)', perm: true, escolha: 'Charges = o charm dispara mais vezes; Duration = cada uso dura mais. Dá pra trocar depois no mesmo altar.' }],
    },
    G2_7: {
      nome: 'The Titan Grotto', nivel: 23, curto: 'chefe Zalmarath',
      resumo: 'Caverna embaixo do vale: chefe Zalmarath e a Flame Ruby.',
      fazer: [
        { t: 'Ache o altar azul e invoque o **Rite of Flame**.', q: 'coroa', apos: 'G2_8', ocr: ['search for the rite of flame'] },
        { t: 'Mate o **Zalmarath, the Colossus**.', q: 'coroa', apos: 'G2_8', ocr: ['defeat zalmarath'] },
        { t: 'Pegue a **Flame Ruby**.', q: 'coroa', apos: 'G2_8', ocr: ['pick up the flame ruby'] },
        { t: 'Na caravana: entregue a Flame Ruby à **Zarka** e pegue a recompensa.', q: 'coroa', onde: 'G2_town', apos: 'G2_8', ocr: ['take the flame ruby to town', 'take the reward from zarka'] },
        { t: 'Com as 3 peças entregues, pegue a **Horn of the Vastiri** com a Zarka.', q: 'main', onde: 'G2_town', ocr: ['recreate the horn', 'take the horn of the vastiri'], d: 'Só sai depois das 3 missões: Tusks, Essence of Water e Flame Ruby.' },
        { t: 'Desert Map › volte à **tempestade de areia**. Na **frente da caravana**, use a **Horn of the Vastiri**.', q: 'main', onde: 'G2_town', ocr: ['return to the sandstorm', 'use the horn of the vastiri'] },
        { t: 'Fale com a **Asala** › Desert Map › **Deshar**.', q: 'main', onde: 'G2_town', para: 'G2_8' },
      ],
      chefe: {
        nome: 'Zalmarath, the Colossus',
        dicas: [
          'Fraco a **gelo**. Corpo difícil de mirar? Bata na **mão**.',
          'Pancadas, adaga arrastada e **pedras do teto**: saia de onde elas caem.',
          'Com metade da vida ele solta um **feixe na arena toda**: se esconda **atrás da adaga** fincada no chão.',
          'Depois entram **construtos voadores** pelas bordas: destrua antes de explodirem.',
        ],
      },
      recompensa: ['Zarka: Uncut Support Gem e a **Horn of the Vastiri** (quando as 3 peças estiverem entregues).'],
      pular: ["**Titan's Sword** cravada num titã caído: dá uma runa, só se estiver perto."],
    },
    G2_8: {
      nome: 'Deshar', nivel: 28, curto: '+2 pontos de arma',
      resumo: 'Cidade dos mortos. A Final Letter daqui vale +2 pontos de arma.',
      toast: 'Deshar: ache o corpo da <b>Fallen Dekhara</b> (pé das torres) e leve a <b>Final Letter</b> pra Shambrin. Vale +2 pontos de arma!',
      fazer: [
        { t: 'Ache o corpo da **Fallen Dekhara** e pegue a **Final Letter**.', q: 'carta', ocr: ['search for a recent corpse', "evidence of lailuma's fate"], d: 'Procure no **pé de cada torre**. O rhoa abandonado no começo do mapa é a pista.' },
        { t: 'Na caravana: entregue a carta à **Shambrin**, pegue o **Book of Specialisation** e **use**.', q: 'carta', onde: 'G2_town', ocr: ['return to the caravan', 'return the final letter', 'speak to shambrin', 'use the book of specialisation'], d: 'Botão direito no livro: **+2 pontos de arma** pra sempre.' },
        { t: 'Suba Deshar até o **Path of Mourning**.', q: 'main', para: 'G2_9_1', ocr: ['ascend deshar'] },
      ],
      caminho: [
        'Área aberta e grande: a saída sobe pro **Path of Mourning**.',
        'A Fallen Dekhara fica no **pé de uma das torres** (tendência).',
      ],
      recompensa: [{ t: 'Book of Specialisation: **+2 pontos de set de arma**', perm: true, escolha: 'Gaste nos pontos de set de arma da árvore. Dá pra guardar e gastar depois.' }],
      pular: [
        '**Watchful Twins** (Hunin e Mugin): dão uma segunda Djinn Barya, que **não** dá pontos de Ascendência de novo.',
        "**The Unremembered** (esqueleto na borda do mapa): Artificer's Orb, só se estiver perto.",
      ],
    },
    G2_9_1: {
      nome: 'Path of Mourning', nivel: 29, curto: 'caminho das Spires',
      resumo: 'Passarelas em cima de Deshar. Sem chefe.',
      fazer: [
        { t: 'Atravesse até as **Spires of Deshar**.', q: 'main', para: 'G2_9_2', ocr: ['travel through the path of mourning'] },
      ],
      caminho: ['Salas ligadas por passarelas estreitas: siga em frente.'],
      pular: ['Encontro da **urna**: Uncut Support Gem, só se estiver no caminho.'],
    },
    G2_9_2: {
      nome: 'The Spires of Deshar', nivel: 30, curto: 'Tor Gul + 10% raio',
      resumo: 'Torres de Deshar: chefe Tor Gul e o santuário de +10% de raio.',
      alerta: 'Antes do Tor Gul: reze nas **Sisters of Garukhan** (+10% de resistência a raio pra sempre). Ele bate **fogo**: confira a resistência.',
      toast: 'Spires of Deshar: reze nas <b>Sisters of Garukhan</b>. Vale +10% de resistência a raio!',
      fazer: [
        { t: 'Suba as torres até o topo, atrás do **Jamanra**.', q: 'main', ocr: ['defeat jamanra the abomination'], d: 'Lá em cima os Faridun fogem com a Besta e o **Tor Gul** fica no caminho.' },
        { id: 'garukhan', t: 'Reze no santuário **Sisters of Garukhan**.', selo: '+10% resist. a raio', d: 'As estátuas pelas quais você passou ganham vida e atacam: esteja pronto. Clique aqui quando pegar.' },
        { t: 'Mate o **Tor Gul, the Defiler**.', q: 'main', ocr: ['defeat tor gul'] },
        { t: 'Na caravana: fale com a **Asala** › Desert Map › **Dreadnought**.', q: 'main', onde: 'G2_town', para: 'G2_12' },
      ],
      chefe: {
        nome: 'Tor Gul, the Defiler',
        dicas: [
          'Bate **físico, fogo e veneno**.',
          '**Bafo de fogo** cobre 1/3 da arena: fique do lado pra onde a cabeça **não** está virada.',
          'Cospe veneno que levanta **esqueletos**: mate rápido.',
          'Abaixo da metade, as runas de fogo viram **tornados**: continue andando.',
        ],
      },
      recompensa: [{ t: 'Sisters of Garukhan: **+10% de resistência a raio**', perm: true }],
    },
    G2_12: {
      nome: 'Dreadnought', nivel: 31, curto: 'CHEFE: Jamanra',
      resumo: 'Chefe final do Ato 2: Jamanra, the Abomination.',
      alerta: 'Luta mais difícil do ato: **resistência a raio** alta, vida alta e frascos cheios. Os bandos daqui são densos: bom lugar pra subir nível antes.',
      toast: '<b>CHEFE DO ATO 2.</b> Resistência a raio alta e frascos cheios. Na tempestade, fique atrás do escudo da Asala!',
      fazer: [
        { t: 'Abra caminho até o **trono** (o carro da frente).', q: 'main', ocr: ['fight your way to the throne'] },
        { t: 'Mate o **Jamanra, the Abomination**.', q: 'main', ocr: ['defeat jamanra the abomination'] },
        { t: 'Fale com a **Asala** (ela dá o golpe final) e volte pra caravana.', q: 'main' },
        { t: 'Na caravana: fale com o **Hooded One** (santuário a noroeste) e com a **Asala** › **Sandswept Marsh** (Ato 3).', q: 'main', onde: 'G2_town', ocr: ['shrine to the northwest', 'ramp northwest', 'travel south to the sandswept marsh'], d: 'A saída fica por uma rampa a noroeste do meio da caravana.' },
      ],
      chefe: {
        nome: 'Jamanra, the Abomination',
        dicas: [
          'Tempestade na arena toda: o único lugar seguro é **atrás do escudo da Asala**.',
          'Depois, 2 portais dividem a arena em 4: fique na **parte maior**.',
          'Guarde carga de frasco pro fim; matar os bichos que aparecem recarrega.',
          'Vida alta e **resistência a raio** ajudam mais que tudo.',
        ],
      },
      recompensa: ['Fim do Ato 2.'],
    },

    /* batalhas da liga Conquerors (Varric). Opcionais: ficam fora da rota, das tarefas e do %. */
    Conquerors_Caravan: {
      nome: 'Bandit Caravan', nivel: 20, tipo: 'liga', curto: 'liga',
      resumo: 'Batalha da liga (Varric). Opcional: não conta no %.',
      fazer: [
        'Faça os preparativos e derrote as tropas.',
        'Mate o comandante **Drakkan, Faridun Dekhari**.',
        'Pegue a **Bandit Key** e abra o tesouro.',
      ],
      caminho: ['Pouco soldado? Junte suprimentos e fale com o Varric antes de ir.'],
    },
    Conquerors_FaridunGates: {
      nome: 'Fortified Gate', nivel: 23, tipo: 'liga', curto: 'liga',
      resumo: 'Batalha da liga (Varric). Opcional: não conta no %.',
      fazer: [
        'Faça os preparativos e derrote as tropas.',
        'Mate o comandante **Vornas, the Fell Flame**.',
        'Pegue a **Gate Key** e abra o tesouro.',
      ],
      caminho: ['Pouco soldado? Junte suprimentos e fale com o Varric antes de ir.'],
    },
    Conquerors_SerpentClan: {
      nome: 'Serpent Clan Stronghold', nivel: 24, tipo: 'liga', curto: 'liga',
      resumo: 'Batalha da liga (Varric, missão Taming the Serpents). Opcional: não conta no %.',
      fazer: [
        'Faça os preparativos e derrote as tropas.',
        'Mate o comandante **Elzarah, the Cobra Lord**.',
        'Pegue a **Serpent Key** e abra o tesouro.',
      ],
      caminho: ['Pouco soldado? Junte suprimentos e fale com o Varric antes de ir.'],
    },
    Conquerors_WaterTemple: {
      nome: 'Sacred Temple', nivel: 28, tipo: 'liga', curto: 'liga',
      resumo: 'Batalha da liga (Varric). Opcional: não conta no %.',
      fazer: [
        'Faça os preparativos e derrote as tropas e o comandante.',
        'Abra os **baús de recompensa**.',
      ],
      caminho: ['Pouco soldado? Junte suprimentos e fale com o Varric antes de ir.'],
    },
    Conquerors_FaridunQimah: {
      nome: 'Arid Reservoir', nivel: 32, tipo: 'liga', curto: 'liga',
      resumo: 'Última batalha da liga no Ato 2 (Varric). Opcional: não conta no %.',
      fazer: [
        'Faça os preparativos e derrote as tropas.',
        'Mate o comandante **Azmadi, the Faridun Prince**.',
        'Pegue a **Reservoir Key** e abra o tesouro.',
      ],
      caminho: ['Nível 32, acima do fim do ato: deixe pro fim.'],
    },
  },
};
