/* Ato 4 do PoE2 1.0 (Conquerors of Wraeclast). Pesquisa de 20/12/2026: poe2db (IDs das áreas, lista das 27
   missões, chefes, resistências e o texto de cada passo), poe2wiki (G4_8a/G4_8b), Output Lag (segredos e prêmios
   permanentes do Ato 4, 1.0), Overgear (walkthrough 1.0, 14/12), Odealo (walkthrough, 03/12), pathofexile.gg
   (walkthrough 1.0, 11/12), ConquestCapped (Ato 4, 1.0), RaidDex, Maxroll, poe2ref, Game8, Fextralife, wikily e
   orbwise. Níveis das áreas: os do log do jogo (o nível das ilhas sobe na ordem em que você faz). O layout muda a
   cada vez: direção é tendência. Formato das tarefas: veja o topo de ato5.js. Extras usados aqui:
   - as ilhas não seguem ordem: cada ilha de chefe tem a própria missão (Land of the Kin, Whakapanu Island...),
     e a história (main) só tem tarefas na cidade e no trecho final (Arastas em diante);
   - tarefa sem "q" (Goddess of Justice, Navali's Rest, Golden Bells): não é missão no painel, você marca com um clique;
   - "ids" em Arastas e Ngakanu: só a versão da história conta (G4_8b, G4_11_1b). A primeira visita, pacífica
     (G4_8a, G4_11_1a), mostra a mesma ficha mas não marca nada. */
window.GUIA.atos[4] = {
  dica: 'Resistência **−30%** no Ato 4 (fogo, frio e raio): pra ficar em 75% precisa somar **105%**. O ato é de ilhas: o **Makoru** leva de barco e o **nível sobe na ordem em que você faz**. Precisa de **3 peças da arma**; a quarta ilha de chefe prende o **Matiki**. O ato dá **4 pontos de arma, +5% de mana, +10% de raio, 3 tatuagens**, Lesson e frascos, quase tudo fora da história. Hartlin, Great White, Diamora e Prisoner resistem **60% a gelo**: se o seu dano é de gelo, leve outro junto.',
  fim: 'FRAct4Complete',
  // nomes das missões como aparecem no painel do jogo (o OCR procura por eles)
  missoes: {
    main: { nome: 'The Search' },
    kin: { nome: 'Land of the Kin' },
    whakapanu: { nome: 'Whakapanu Island' },
    prisao: { nome: 'Abandoned Prison' },
    shrike: { nome: 'Shrike Island' },
    fera: { nome: 'The Blind Beast', premio: '+10% resist. a raio' },
    nevoa: { nome: 'Dark Mists', premio: '+2 pontos de arma' },
    ancestrais: { nome: 'Trial of the Ancestors', premio: '+2 pontos de arma' },
    tawhoa: { nome: "Tawhoa's Test", premio: '+5 Des ou +5% raio' },
    tasalio: { nome: "Tasalio's Test", premio: '+5 Int ou +5% gelo' },
    ngamahu: { nome: "Ngamahu's Test", premio: '+5 For ou +5% fogo' },
    medicina: { nome: 'Tribal Medicine', premio: 'Lesson de defesa' },
  },
  // missões que o overlay ignora: liga do Varric (Conquerors) e opcionais sem prêmio permanente
  ignorar: ['A Call to Arms', 'March of the Kinfolk', 'The Way of War', 'Blood Behind Bars', 'Blood in the Water', 'Tidal Omens', 'The Runeseeker', 'Hostile Takeover', 'Siren Pearl', 'Greater Blank Runes', 'Utopia', 'Fate of the Vaal'],
  permanentes: [
    { t: '**+10% de resistência a raio**: Blind Beast (Primal Arena, Isle of Kin) › beba a Sulphite Potion', perm: true, q: 'fera' },
    { t: '**+30% de recuperação dos frascos**: Chapel Key › Goddess of Justice (Abandoned Prison)', perm: true, tarefa: 'deusa-justica' },
    { t: "**Kaom's ou Rakiata's Lesson** (defesa): Great White One (Whakapanu) › Shark Fin › Kaimana", perm: true, q: 'medicina' },
    { t: "**+5% de mana**: Navali's Rest (Eye of Hinekora, depois do terceiro teste)", perm: true, tarefa: 'navali-mana' },
    { t: "**+5 Des ou +5% raio**: Tawhoa's Test (Halls of the Dead)", perm: true, q: 'tawhoa' },
    { t: "**+5 Int ou +5% gelo**: Tasalio's Test (Halls of the Dead)", perm: true, q: 'tasalio' },
    { t: "**+5 For ou +5% fogo**: Ngamahu's Test (Halls of the Dead)", perm: true, q: 'ngamahu' },
    { t: '**+2 pontos de set de arma**: Yama the White › Silver Coin › Navali (Trial of the Ancestors)', perm: true, q: 'ancestrais' },
    { t: "**+2 pontos de set de arma**: Hartlin › Dannig › Freya › Tujen › Mist-shrouded Tome (Journey's End)", perm: true, q: 'nevoa' },
  ],
  ordem: ['G4_town', 'G4_1_1', 'G4_1_2', 'G4_3_1', 'G4_3_2', 'G4_4_1', 'G4_4_2', 'G4_4_3', 'G4_2_1', 'G4_2_2', 'G4_5_1', 'G4_5_2', 'G4_7', 'G4_8', 'G4_10', 'G4_11_1', 'G4_11_2'],
  areas: {
    G4_town: {
      nome: 'Kingsmarch', tipo: 'cidade', curto: 'cidade',
      resumo: 'Cidade do Ato 4. Daqui o Makoru leva de barco pra cada ilha.',
      fazer: [
        { t: 'Fale com o **Doryani** e com a **Alva**.', q: 'main', apos: ['G4_1_1', 'G4_2_1', 'G4_3_1', 'G4_5_1', 'G4_7'], ocr: ['talk to doryani', 'meet up with alva', 'talk to alva'] },
        { t: 'Pegue a **Boat Charter** com o **Rog** e entregue ao **Makoru** (o capitão).', q: 'main', apos: ['G4_1_1', 'G4_2_1', 'G4_3_1', 'G4_5_1', 'G4_7'], ocr: ['boat charter', 'talk to makoru'] },
        { t: 'Fale com o **Tujen** (começa a **Dark Mists**).', q: 'nevoa', inicio: true, apos: 'G4_2_1', ocr: ['speak to makoru to travel to kedge bay'], d: 'Vale **+2 pontos de arma** na Journey\'s End (Kedge Bay).' },
        'Fale também com o **Farrow** (The Runeseeker): 4 pedaços de mapa nas ilhas abrem a **Plunder\'s Point** e a Verisium Anvil. Opcional.',
        { t: 'No barco do **Makoru**, escolha uma ilha e **zarpe**.', q: 'main', apos: ['G4_1_1', 'G4_2_1', 'G4_3_1', 'G4_5_1', 'G4_7'], ocr: ['pick an island', 'explore the islands'], d: 'As peças e o Matiki mudam de ilha a cada liga: veja os **ícones no mapa do mundo** antes de zarpar.' },
        'Ordem desta rota: **Kin › Whakapanu › Eye of Hinekora › Kedge Bay › Prison › Shrike**. Pode trocar: o nível de cada ilha sobe conforme você faz as outras.',
        'Toda volta: entregue as missões (**Dannig**, **Tujen**, **Rog**) e **USE** o que ganhar (botão direito).',
        { t: 'Com as **3 peças**: fale com o **Hooded One** e o **Makoru** e zarpe pra **Arastas**.', q: 'main', para: 'G4_8', apos: 'G4_8', ocr: ['final weapon piece', 'obtained all weapon pieces'] },
        'A **Kaimana** fica em **Ngakanu** (ilha da tribo, pacífica antes do fim do ato) e, depois do Tavakai, no **cais de Kingsmarch**: é pra ela o **Shark Fin**.',
      ],
      pular: ['**Ange** (Hostile Takeover, Shoreline Hideout): dá o esconderijo. Opcional.'],
    },
    G4_1_1: {
      nome: 'Isle of Kin', nivel: 46, curto: '+10% raio',
      chegar: 'Kingsmarch › barco do **Makoru** › **Isle of Kin**',
      resumo: 'Ilha dos Kin (os goblins). O chefe Krutog fica na Volcanic Warrens.',
      toast: 'Isle of Kin: a <b>Blind Beast</b> (Primal Arena) solta a <b>Sulphite Potion</b>. Vale +10% de resistência a raio!',
      fazer: [
        { t: 'Ache a **Primal Arena** e mate a **Blind Beast**.', q: 'fera', ocr: ['blind beast', 'primal arena'], d: 'Chefe opcional, marcado no mapa. Faça antes do Krutog: a poção ajuda nele.' },
        { t: 'Pegue a **Sulphite Potion** e **beba**.', q: 'fera', ocr: ['sulphite potion'], d: 'Botão direito: **+10% de resistência a raio** pra sempre.' },
        'A Blind Beast também solta uma **Greater Blank Rune**: o **Dannig**, na cidade, troca por uma Greater Rune à escolha.',
        { t: 'Ache a entrada da **Volcanic Warrens** e entre.', q: 'kin', para: 'G4_1_2', apos: 'G4_1_2', ocr: ['explore the isle of kin'] },
      ],
      caminho: [
        'Saia do cais pela **pedreira** e siga a parede do fundo: a entrada da Volcanic Warrens tende a ficar do **lado oposto** ao barco.',
        'A **Primal Arena** costuma ficar na **borda** do mapa.',
      ],
      chefe: {
        nome: 'The Blind Beast',
        dicas: [
          'Bate **físico e raio** e resiste a raio.',
          'Ele não te enxerga e bate pra todo lado: lute **perto da borda**, assim o chão de sulfite cai longe do meio.',
          'Aos **75%**: rugido e **4 pancadas** que deixam chão de sulfite (dano contínuo). Saia e bata depois do combo.',
        ],
      },
      recompensa: [
        { t: 'Sulphite Potion: **+10% de resistência a raio**', perm: true, escolha: 'Beba na hora (botão direito).' },
        'Greater Blank Rune (troque com o Dannig) e Uncut Skill Gem nível 12.',
      ],
      pular: [
        'Beast Pen (raro): só uma Uncut Support Gem.',
        "Flayed Sailor: pedaço de mapa da The Runeseeker (opcional, Plunder's Point).",
        'Voltaxic Spire: buff que só vale enquanto você está na ilha.',
      ],
    },
    G4_1_2: {
      nome: 'Volcanic Warrens', nivel: 47, curto: 'chefe Krutog',
      resumo: 'Caverna vulcânica: chefe Krutog.',
      fazer: [
        { t: 'Mate **Krutog, Lord of Kin**.', q: 'kin', ocr: ['explore the volcanic warrens', 'slay krutog', 'krutog'], d: 'Depois, veja a cena do **Hooded One**: é uma **peça da arma**.' },
        'Se o **Matiki** estiver preso numa jaula aqui: solte e fale com ele. Ele abre o **Eye of Hinekora**.',
      ],
      caminho: ['Caverna sinuosa: o Krutog fica no **fundo**. Siga as passagens largas, mesmo quando voltam pra perto da entrada.'],
      chefe: {
        nome: 'Krutog, Lord of Kin',
        dicas: [
          'Resiste só a raio (30%): os outros batem cheio.',
          '**3 pancadas seguidas** que não dá pra bloquear: o golpe pega nos pés, **role por entre as pernas** dele.',
          'Vômito deixa poça de sulfite: saia dela. A **Sulphite Potion** (+10% raio) ajuda aqui.',
        ],
      },
      recompensa: ['Peça da arma (ou o Matiki, se ele estiver aqui).'],
      pular: ['Volcanic Nest (2 raros elementais): só um anel.'],
    },
    G4_3_1: {
      nome: 'Whakapanu Island', nivel: 47, curto: 'Shark Fin',
      chegar: 'Kingsmarch › barco do **Makoru** › **Whakapanu Island**',
      resumo: 'Ilha de praias. Aqui está o Shark Fin (Lesson de defesa).',
      toast: 'Whakapanu: mate o <b>Great White One</b> no Shark Pit e guarde o <b>Shark Fin</b>. Vale uma Lesson de defesa!',
      fazer: [
        { t: 'No **Shark Pit**, mate o **Great White One** e pegue o **Shark Fin**.', q: 'medicina', ocr: ['great white one', 'shark fin'], d: 'Guarde o fin: ele vai pra **Kaimana** (Ngakanu, ou o cais de Kingsmarch no fim do ato).' },
        { t: 'Ache a entrada das **Singing Caverns** e entre.', q: 'whakapanu', para: 'G4_3_2', apos: 'G4_3_2', ocr: ['explore whakapanu island'] },
      ],
      caminho: [
        'Ilha confusa: comece pela **borda oposta** ao checkpoint da chegada e veja pra onde a costa vira.',
        'A saída nem sempre fica do outro lado: às vezes a costa faz um **U** ou um **S**.',
      ],
      chefe: {
        nome: 'The Great White One',
        dicas: [
          '**Resiste 60% a gelo** e é **fraco a raio**.',
          'Bate **físico e gelo**: confira a resistência a gelo.',
        ],
      },
      recompensa: [{ t: "Shark Fin › Kaimana: **Kaom's Lesson** ou **Rakiata's Lesson**", perm: true, escolha: "**Kaom's**: +30% de Armadura, Evasão e Escudo de Energia (a escolha geral). **Rakiata's**: parte da Armadura vale contra elemental, Deflection e recarga do Escudo de Energia." }],
      pular: ['Petrified Pirate: pedaço de mapa (The Runeseeker, opcional).', 'Crabshell Cavern (raro): só uma Uncut Support Gem.'],
    },
    G4_3_2: {
      nome: 'Singing Caverns', nivel: 48, curto: 'chefe Diamora',
      resumo: 'Caverna em volta de um lago: chefe Diamora, a sereia.',
      fazer: [
        { t: 'Mate **Diamora, Song of Death** (arena **Chamber of Echoes**).', q: 'whakapanu', ocr: ['explore the singing caverns', 'kill diamora', 'diamora'], d: 'Depois, veja a cena do **Hooded One**: é uma **peça da arma** (ou o Matiki).' },
        'Se o **Matiki** estiver preso aqui: solte e fale com ele. Ele abre o **Eye of Hinekora**.',
        'Vale: **Beckoning Clam** (fim de um corredor em forma de cauda) › **Humming Pearl** › leve ao **Rog** › **Pearlescent Amulet** (+7 a 10% em todas as resistências).',
      ],
      caminho: ['Siga uma das **bordas do lago** até o lado **oposto** à entrada: a Diamora fica ali.'],
      chefe: {
        nome: 'Diamora, Song of Death',
        dicas: [
          '**Resiste 60% a gelo** e é **fraca a raio**.',
          'O canto e o olhar **petrificam**: leve o **Thawing Charm**.',
          'Fase imune: leque de luz e 4 espelhos d\'água. **Fique fora da luz** e mate as **Ghastly Sirens** primeiro.',
        ],
      },
      recompensa: ['Peça da arma (ou o Matiki).', 'Humming Pearl › Rog: Pearlescent Amulet (+7 a 10% em todas as resistências).'],
      pular: ['Egg Cave: só uma Uncut Support Gem.'],
    },
    G4_4_1: {
      nome: 'Eye of Hinekora', nivel: 48, curto: '+5% de mana', desvio: true,
      chegar: 'Kingsmarch › barco do **Makoru** › **Eye of Hinekora** (abre depois de soltar o Matiki)',
      resumo: 'Ilha dos ancestrais: 3 testes e o +5% de mana.',
      toast: "Eye of Hinekora: depois do terceiro teste, pegue o lado da <b>Navali's Rest</b>. Vale +5% de mana!",
      fazer: [
        { t: 'Solte o **Matiki** (preso numa jaula numa ilha de chefe) e fale com ele.', q: 'ancestrais', para: 'G4_4_1', apos: 'G4_4_1', ocr: ['speak to matiki'], d: 'A ilha dele muda por liga: veja o ícone no mapa do mundo. Ele abre esta ilha.' },
        { t: 'Fale com o **Matiki** e a **Navali** e olhe o **Well of Passing**.', q: 'ancestrais', ocr: ['meet up with matiki', 'well of passing'] },
        { t: 'Passe os 3 **Tests of Mettle** (Kaom, Maata e Rakiata).', q: 'ancestrais', ocr: ['tests of mettle', 'test of mettle'], d: 'Cada teste abre o próximo trecho.' },
        { id: 'navali-mana', t: "No desvio depois do terceiro teste, ache **Navali's Rest** e preste homenagem.", selo: '+5% de mana', d: 'É a **primeira Navali** (o corpo, no Silent Hall), não a do fim. Clique aqui quando pegar.' },
        { t: 'Entre nos **Halls of the Dead**.', q: 'ancestrais', para: 'G4_4_2', apos: 'G4_4_2', ocr: ['locate the halls of the dead'] },
      ],
      caminho: [
        'Corredores estreitos e sinuosos: cada **Test of Mettle** abre o próximo.',
        "Depois do terceiro teste o caminho **bifurca**: um lado vai pros Halls, o outro pra **Navali's Rest**.",
        'Vale: o baú da **cachoeira** dá uma **Uncut Spirit Gem** nível 12.',
      ],
      recompensa: [{ t: "Navali's Rest: **+5% de mana máxima**", perm: true }, 'Baú da cachoeira: Uncut Spirit Gem nível 12.'],
    },
    G4_4_2: {
      nome: 'Halls of the Dead', nivel: 49, curto: '3 tatuagens', desvio: true,
      resumo: 'Salões dos mortos: 3 tatuagens e o chefe Yama.',
      toast: 'Halls of the Dead: faça os <b>3 testes</b> (Tawhoa, Tasalio, Ngamahu) antes do Yama. Cada um vale +5 de atributo ou +5% de resistência!',
      fazer: [
        { t: "Faça o **Tawhoa's Test**, leve a Blank Tattoo ao **Hinekora Totem**, escolha e **use**.", q: 'tawhoa', ocr: ['complete tawhoa s test', 'tattoo of tawhoa'], d: '**+5 de Destreza** ou **+5% de resistência a raio**.' },
        { t: "Faça o **Tasalio's Test**, leve a Blank Tattoo ao **Hinekora Totem**, escolha e **use**.", q: 'tasalio', ocr: ['complete tasalio s test', 'tattoo of tasalio'], d: '**+5 de Inteligência** ou **+5% de resistência a gelo**.' },
        { t: "Faça o **Ngamahu's Test**, leve a Blank Tattoo ao **Hinekora Totem**, escolha e **use**.", q: 'ngamahu', ocr: ['complete ngamahu s test', 'tattoo of ngamahu'], d: '**+5 de Força** ou **+5% de resistência a fogo**.' },
        { t: 'Mate **Yama the White** e pegue a **Silver Coin**.', q: 'ancestrais', ocr: ['explore the halls of the dead', 'defeat yama', 'silver coin'] },
        { t: 'Entre no portal pro **Trial of the Ancestors**.', q: 'ancestrais', para: 'G4_4_3', apos: 'G4_4_3', ocr: ['explore further into the halls', 'enter the portal'] },
      ],
      caminho: [
        'Pense num **retângulo**: os 3 testes e o Yama ficam nos **cantos**.',
        'Siga a parede da **esquerda** e dê a volta inteira.',
      ],
      chefe: {
        nome: 'Yama the White',
        dicas: [
          'Sem resistência a fogo, gelo e raio: tudo bate cheio.',
          'Arena com **pilares**: use pra bloquear os ataques dele.',
          'Totens clones, nuvem de caos e raio do olho (com atraso): saia das marcas.',
          'Bug: se ele ficar **invisível**, saia e entre de novo.',
        ],
      },
      recompensa: [{ t: 'Cada teste: **+5 de atributo ou +5% de resistência**', perm: true, escolha: 'Na dúvida, pegue a **resistência**. Atributo só se faltar pra item ou gema. As fontes divergem se dá pra trocar depois: escolha com calma.' }],
    },
    G4_4_3: {
      nome: 'Trial of the Ancestors', nivel: 51, curto: '+2 pontos de arma', desvio: true,
      chegar: 'Waypoint › **Halls of the Dead** › portal depois do Yama',
      resumo: 'Desvio que vale: +2 pontos de arma com a Navali.',
      fazer: [
        { t: 'Fale com a **Navali**, pegue a **Tattoo of Hinekora** e **use**.', q: 'ancestrais', ocr: ['speak to navali', 'reward from navali', 'tattoo of hinekora'], d: 'Botão direito: **+2 pontos de set de arma** pra sempre.' },
      ],
      recompensa: [{ t: 'Tattoo of Hinekora: **+2 pontos de set de arma**', perm: true, escolha: 'Gaste nos pontos de set de arma da sua árvore.' }],
    },
    G4_2_1: {
      nome: 'Kedge Bay', nivel: 49, curto: 'praia', desvio: true,
      chegar: 'Kingsmarch › barco do **Makoru** › **Kedge Bay**',
      resumo: 'Praia com névoa. Caminho pra Journey\'s End (+2 pontos de arma).',
      fazer: [
        { t: "Siga a costa até a **Journey's End** e entre.", q: 'nevoa', para: 'G4_2_2', apos: 'G4_2_2', ocr: ['explore kedge bay'] },
      ],
      caminho: ['Siga a **costa** pra longe do barco: as enseadas pequenas são desvios.'],
      pular: ["Dead Man's Chest: pedaço de mapa (The Runeseeker, opcional).", "Abandoned Ship: um Lesser Jeweller's Orb."],
    },
    G4_2_2: {
      nome: "Journey's End", nivel: 50, curto: '+2 pontos de arma', desvio: true,
      resumo: 'Desvio que vale: +2 pontos de arma (Dark Mists).',
      toast: "Journey's End: mate o <b>Captain Hartlin</b> e pegue os <b>Verisium Ingots</b>. Vale +2 pontos de arma!",
      fazer: [
        { t: 'Perto da **Freya** presa: **Summon Tujen** e fale com ele.', q: 'nevoa', ocr: ['explore journey s end', 'summon tujen'], d: '"Summon" é um **marcador brilhante no chão**: clique e o Tujen aparece.' },
        { t: 'Mate o **Captain Hartlin** e pegue os **Verisium Ingots**.', q: 'nevoa', ocr: ['find captain hartlin', 'kill captain hartlin', 'pick up the verisium ingots'] },
        { t: 'Em Kingsmarch: leve os Ingots ao **Dannig** e pegue os **Verisium Spikes**.', q: 'nevoa', onde: 'G4_town', ocr: ['bring the verisium ingots', 'take the verisium spikes'] },
        { t: 'Volte à **Freya Hartlin** e crave os Spikes nos **totens**.', q: 'nevoa', ocr: ['return to freya', 'free freya'] },
        { t: 'Sobreviva e mate **Omniphobia, Fear Manifest**.', q: 'nevoa', ocr: ['survive the madness', 'omniphobia'], d: 'A "Freya" era o Omniphobia.' },
        { t: 'Em Kingsmarch: **Tujen** › **Mist-shrouded Tome** › **use**.', q: 'nevoa', onde: 'G4_town', ocr: ['speak to tujen in kingsmarch', 'use the tome', 'mist shrouded tome'], d: 'Botão direito: **+2 pontos de set de arma** pra sempre.' },
      ],
      caminho: [
        'A **Freya** presa fica logo no começo: o Summon do Tujen é ali.',
        'O Hartlin fica no **fundo** da praia sinuosa. Os naufrágios dos lados são só loot.',
      ],
      chefe: {
        nome: 'Captain Hartlin',
        dicas: [
          '**Resiste 60% a gelo**: qualquer outro dano rende mais.',
          'A onda (Tidal Wave) empurra e **congela**: leve o **Thawing Charm**.',
          'Caveira que gira: **verde** = âncoras caem, **roxa** = afogados entram, **vermelha** = canhões na praia. Saia das marcas.',
          'Depois, o **Omniphobia**: golpes fortes de perto e vômito. Fique longe.',
        ],
      },
      recompensa: [
        { t: 'Mist-shrouded Tome: **+2 pontos de set de arma**', perm: true, escolha: 'Gaste nos pontos de set de arma da sua árvore.' },
        'Tujen: 7.500 de ouro e Uncut Skill Gem nível 13.',
      ],
    },
    G4_5_1: {
      nome: 'Abandoned Prison', nivel: 50, curto: 'frascos +30%',
      chegar: 'Kingsmarch › barco do **Makoru** › **Abandoned Prison**',
      resumo: 'Prisão abandonada. Aqui está a Goddess of Justice (frascos).',
      toast: 'Abandoned Prison: a <b>Chapel Key</b> cai dos Spined Necromancers e abre a <b>Goddess of Justice</b>. Vale +30% nos frascos!',
      fazer: [
        { id: 'deusa-justica', t: 'Pegue a **Chapel Key**, abra a **Chapel** e use a **Goddess of Justice**.', selo: 'frascos +30%', d: 'A chave cai dos **Spined Necromancers**. Mate o guarda (Forael) antes da estátua. Clique aqui quando pegar.' },
        { t: 'Ache a entrada da **Solitary Confinement** e entre.', q: 'prisao', para: 'G4_5_2', apos: 'G4_5_2', ocr: ['explore the prison'] },
      ],
      caminho: [
        'Comece pela **parede de fora**, do lado do barco. A Chapel e a Armoury mudam de lugar.',
        'Mate tudo no caminho até cair a **Chapel Key**.',
      ],
      recompensa: [{ t: 'Goddess of Justice: **+30% de recuperação de vida** (ou de mana) dos frascos', perm: true, escolha: 'Pegue **vida**. Dá pra trocar depois, voltando na estátua.' }],
      pular: ['The Armoury e Forgotten Cells: só loot.'],
    },
    G4_5_2: {
      nome: 'Solitary Confinement', nivel: 51, curto: 'chefe Prisoner',
      resumo: 'Celas inundadas: chefe The Prisoner.',
      alerta: 'A água **inunda o chão por 10 s a cada 20 s** e deixa você **33% mais lento**: atravesse entre as ondas.',
      fazer: [
        { t: 'Abra a **Fortified Door** e mate **The Prisoner**.', q: 'prisao', ocr: ['explore solitary confinement', 'open the fortified door', 'slay the prisoner', 'use a ballista'], d: 'Depois, veja a cena do **Hooded One**: é uma **peça da arma** (ou o Matiki).' },
        'Se o **Matiki** estiver preso aqui: solte e fale com ele. Ele abre o **Eye of Hinekora**.',
      ],
      caminho: ['Siga a **parede de fora**, onde as ondas batem: é quase reto. Ative o checkpoint antes da arena.'],
      chefe: {
        nome: 'The Prisoner',
        dicas: [
          '**Resiste 60% a gelo**: qualquer outro dano rende mais.',
          'Em **50%, 25% e 10%** ele fica imune e se cura: corra pra **Ballista** na borda e dispare (no último, 3 tiros).',
          'Anéis que se espalham dão lentidão e sangram: saia do **círculo vermelho**.',
          'A cada tiro de Ballista ele ganha um ataque novo: fique atento.',
        ],
      },
      recompensa: ['Peça da arma (ou o Matiki).', 'Amuleto à escolha (Amber, Jade ou Lapis) e Uncut Skill Gem nível 12.'],
      pular: ['Celas inundadas dos lados: só loot.'],
    },
    G4_7: {
      nome: 'Shrike Island', nivel: 51, curto: 'chefe Scourge',
      chegar: 'Kingsmarch › barco do **Makoru** › **Shrike Island**',
      resumo: 'Ilha dos ninhos: chefe Scourge of the Skies.',
      fazer: [
        { t: 'Mate o **Scourge of the Skies** (nos **Corrupted Nests**, no fim).', q: 'shrike', ocr: ['explore shrike island', 'kill the scourge', 'scourge of the skies'], d: 'Depois, veja a cena do **Hooded One**: é uma **peça da arma** (ou o Matiki).' },
        'Se o **Matiki** estiver preso aqui: solte e fale com ele. Ele abre o **Eye of Hinekora**.',
      ],
      caminho: ['Caminho que sobe pelos ninhos: siga o corredor principal. Os galhos curtos voltam pro caminho ou são só loot.'],
      chefe: {
        nome: 'Scourge of the Skies',
        dicas: [
          'Resiste 30% a gelo e é **fraco a fogo**.',
          'Giro do bico dá **sangramento**: role pro lado.',
          'Pancada de cara deixa poça: saia. O **Birdstorm** não dá pra desviar: frasco pronto.',
          'Aos **75%** chama um **Plagueling**: mate rápido.',
        ],
      },
      recompensa: [
        'Peça da arma (ou o Matiki).',
        { t: 'Anel à escolha (Ruby, Sapphire, Topaz ou Amethyst) e Uncut Skill Gem nível 12', escolha: 'Pegue o da resistência que mais falta: Ruby fogo, Sapphire gelo, Topaz raio.' },
      ],
      pular: ['Corpse Nest: pedaço de mapa (The Runeseeker, opcional).'],
    },
    G4_8: {
      nome: 'Arastas', nivel: 52, curto: 'chefe Torvian', ids: ['G4_8b'],
      chegar: 'Kingsmarch › barco do **Makoru** › **Arastas** (com as 3 peças)',
      resumo: 'Ilha da Twilight Order. Começa a reta final do ato.',
      alerta: 'Se vier **antes** das 3 peças, Arastas é **pacífica** (missão Utopia): a luta só abre depois.',
      fazer: [
        { t: 'Fale com o **Missionary Lorandis** e siga o pregador.', q: 'main', ocr: ['ask someone about the weapon', 'follow the preacher'] },
        { t: 'Investigue a confusão, quebre o **forcefield** e sobreviva à emboscada.', q: 'main', ocr: ['investigate the commotion', 'destroy the forcefield', 'survive the ambush'] },
        { id: 'sinos-arastas', t: 'Toque os **Golden Bells**: **Evening Bell** (3 Exalted) e **Morning Bell** (3 Regal).', opc: true, selo: '3 Exalted + 3 Regal', d: 'O Evening fica no **penhasco**; o Morning, do outro lado. Clique aqui quando tocar.' },
        { t: 'Mate **Torvian, Hand of the Saviour**.', q: 'main', ocr: ['defeat torvian'] },
        { t: 'Entre na **Excavation**.', q: 'main', para: 'G4_10' },
      ],
      caminho: [
        'Depois da emboscada, saia da vila e siga a **parede de cima** da encosta até o checkpoint do **Evening Bell**.',
        'O **Morning Bell** fica do outro lado. Depois volte ao caminho rumo ao Torvian.',
      ],
      chefe: {
        nome: 'Torvian, Hand of the Saviour',
        dicas: [
          'Sem resistência: tudo bate cheio.',
          '3 plataformas de magos dão buffs a ele (imune a stun, escudo, golpes com efeito).',
          'Quando ele pegar a **pedra**, pare perto de uma plataforma e saia na hora do arremesso: a pedra derruba o buff.',
          'Segunda metade: raio de sol girando, pancada em 3 etapas e parede de escudo. Não pare de andar.',
        ],
      },
      recompensa: ['Golden Bells: 3 Exalted e 3 Regal Orbs.'],
    },
    G4_10: {
      nome: 'The Excavation', nivel: 52, curto: 'chefe Benedictus',
      resumo: 'Escavação: chefe Benedictus e a arma reforjada.',
      fazer: [
        { t: 'Atravesse e mate **Benedictus, First Herald of Utopia**.', q: 'main', ocr: ['confront kanu', 'defeat benedictus'] },
        { t: 'Entre no **Excavated Site** e veja a cena.', q: 'main', ocr: ['enter the excavated site'] },
        { t: 'Em Kingsmarch fale com o **Rhodri**; volte aqui e veja o **Hooded One** reforjar a arma.', q: 'main', ocr: ['hooded one reforge'], d: 'O Rhodri é o novo capitão do barco.' },
        { t: 'Fale com o **Hooded One**; em Kingsmarch, o **Rhodri** leva pra **Ngakanu**.', q: 'main', onde: 'G4_town', para: 'G4_11_1', ocr: ['sail to ngakanu', 'pursue tavakai'] },
      ],
      caminho: [
        'Duas partes grandes ligadas por um **centro** pequeno: vá pro canto oposto da primeira e pegue o checkpoint do centro.',
        'Na segunda parte, procure o Benedictus nas **bordas**.',
      ],
      chefe: {
        nome: 'Benedictus, First Herald of Utopia',
        dicas: [
          'Resiste **60% a raio**; gelo bate normal.',
          'Labirintos de anéis e paredes: saia antes de fecharem.',
          'Aos **50%** a arena encolhe. Chicote de raio em linha: saia da linha.',
          'Explosão em rosca: o **centro** é seguro.',
        ],
      },
    },
    G4_11_1: {
      nome: 'Ngakanu', nivel: 53, curto: 'vila hostil', ids: ['G4_11_1b'],
      chegar: 'Kingsmarch › barco do **Rhodri** › **Ngakanu**',
      resumo: 'Vila da tribo, tomada pela febre de sangue.',
      fazer: [
        { t: 'Atravesse a vila e ache a entrada do **Heart of the Tribe**.', q: 'main', para: 'G4_11_2', ocr: ['find the heart of the tribe'] },
        'Antes do fim do ato, Ngakanu é **pacífica**: é lá que a **Kaimana** pede o Shark Fin.',
      ],
      caminho: [
        'Passe pelo primeiro prédio grande e ache a **abertura na cerca**.',
        'Depois siga o **muro de fora** da vila até o Heart of the Tribe. As cabanas do meio são desvio.',
      ],
      pular: ['Mad Butcher (raro): só se precisar de outra Uncut Spirit Gem ou de equipamento.', 'Abyss: só loot.'],
    },
    G4_11_2: {
      nome: 'Heart of the Tribe', nivel: 53, curto: 'CHEFE: Tavakai',
      resumo: 'Chefe final do Ato 4: Tavakai, em 3 fases.',
      alerta: 'Luta mais difícil do ato. Resistências **equilibradas** (fogo, gelo e raio), frascos cheios e os prêmios das ilhas já pegos.',
      toast: '<b>CHEFE DO ATO 4.</b> Fogo, gelo e raio equilibrados e frascos cheios. A Meeting House tem baús antes da luta.',
      fazer: [
        { t: 'Ache e mate **Tavakai**.', q: 'main', ocr: ['find tavakai', 'defeat tavakai', 'follow tavakai'] },
        { t: 'Veja o **Hooded One** curar o Tavakai e o Makoru.', q: 'main', ocr: ['cure tavakai'] },
        { t: 'Em Kingsmarch, entregue o **Shark Fin** à **Kaimana**, escolha a Lesson e **use**.', q: 'medicina', onde: 'G4_town', ocr: ['return to kaimana', 'take a reward from kaimana', 'lesson'], d: 'Ela fica no **cais**. Se já foi a Ngakanu antes e entregou lá, está feito. Não dá pra trocar depois.' },
        { t: 'Em Kingsmarch: **Hooded One** › **Makoru** › zarpe pra **Oriath** (Ato 5).', q: 'main', onde: 'G4_town', apos: 'G5_1', ocr: ['set sail to oriath'] },
      ],
      caminho: [
        'Vá sempre pro **norte**. Num checkpoint com desvio ao lado, siga pro lado **contrário**.',
        'A **Meeting House** tem baús: bom pra trocar frasco.',
      ],
      chefe: {
        nome: 'Tavakai, the Chieftain',
        dicas: [
          'Aos **50%** vira "the Fallen": arena nova e vida cheia. Aos **20%** vira "the Consumed": imune um instante, depois combo e espinhos no chão.',
          "**Tawhoa's Blessing** faz um anel de plantas onde o dano dele cai muito: **fique dentro**.",
          'Ramako põe fogo no chão; Arohongui solta um raio de gelo: saia da linha.',
          'Gancho e pancadas de perto: mantenha distância.',
        ],
      },
      recompensa: ['Fim do Ato 4: o Makoru leva pra **Oriath** (Ato 5).'],
    },

    /* batalhas da liga Conquerors (Varric). Opcionais: ficam fora da rota, das tarefas e do %. */
    Conquerors_GoblinCamp: {
      nome: 'Kinfolk Bestiary', nivel: 47, tipo: 'liga', curto: 'liga',
      resumo: 'Batalha da liga (Varric, missão March of the Kinfolk). Opcional: não conta no %.',
      fazer: [
        'Faça os preparativos e derrote as tropas.',
        'Mate o comandante **Gilgakire**.',
        'Pegue a chave e abra o tesouro (fica num mapa à parte).',
      ],
      caminho: ['Pouco soldado? Contrate mais com o Varric antes de ir.'],
    },
    Conquerors_Karui_Defence: {
      nome: 'Embattled Tribe', nivel: 49, tipo: 'liga', curto: 'liga',
      resumo: 'Defesa da liga (Varric, missão The Way of War). Opcional: não conta no %.',
      fazer: ['Defenda a vila e derrote as tropas.'],
      caminho: ['Pouco soldado? Contrate mais com o Varric antes de ir.'],
    },
    Conquerors_Karui_Offence: {
      nome: 'Raider Village', nivel: 51, tipo: 'liga', curto: 'liga',
      resumo: 'Batalha da liga (Varric, missão The Way of War). Opcional: não conta no %.',
      fazer: [
        'Faça os preparativos e derrote as tropas.',
        'Mate o comandante **Kaho**.',
        'Pegue a chave e abra o tesouro (fica num mapa à parte).',
      ],
      caminho: ['Pouco soldado? Contrate mais com o Varric antes de ir.'],
    },
    Conquerors_LostMen_Ritual: {
      nome: 'Lost Men Ritual Site', nivel: 53, tipo: 'liga', curto: 'liga',
      resumo: 'Batalha da liga (Varric, missão A Call to Arms). Opcional: não conta no %.',
      fazer: [
        'Faça os preparativos e derrote as tropas.',
        'Mate o comandante **Tek Bor Gug**.',
        'Pegue a chave e abra o tesouro (fica num mapa à parte).',
      ],
      caminho: ['Pouco soldado? Contrate mais com o Varric antes de ir.'],
    },
  },
};
