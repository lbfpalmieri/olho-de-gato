// Os três idiomas do Olho de Gato (pedido do Buzi, 28/12):
//   misto (o padrão) = as explicações em português e as coisas do jogo em inglês;
//   pt = tudo em português, com os nomes e os mods como o jogo em português escreve;
//   en = tudo em inglês.
// O programa inteiro é escrito em português. Quem troca o idioma é este arquivo, num lugar só: nas janelas, ele olha cada
// texto que aparece e põe a versão certa; no main.js (bandeja, títulos de janela), a função t() faz o mesmo.
// O GUIA DOS ATOS fica sempre em português: nada da aba Atos nem dos avisos da campanha passa por aqui (ver fora()).
// Frase nova no programa = linha nova no dicionário. O teste teste\idioma-teste.js acusa a que faltar.
(function (raiz) {
  // 'português': 'inglês'   ou   'português': ['inglês', 'misto', 'português do jogo'] (null = fica como está)
  // {n} = um número, {v} = um preço ("16 ex"), {x} = qualquer texto (que também é traduzido). Na tradução, {1} é o primeiro deles, {2} o segundo...
  // Maiúscula e minúscula não contam pra achar a frase.
  const FRASES = {
    // ---- o topo, o menu do olho e os títulos ----
    'Atos': 'Acts', 'Mapas': 'Maps', 'Preços': 'Prices', 'Ajustes': 'Settings', 'Abrindo…': 'Opening…',
    'Arraste pelo olho lá em cima.': 'Drag it by the eye up there.', 'Arraste pra mover': 'Drag to move', 'Recolher no olho': 'Collapse into the eye',
    'Clique pra abrir · arraste pra mover': 'Click to open · drag to move', 'Endgame (Atlas) · clique pra abrir · arraste pra mover': 'Endgame (Atlas) · click to open · drag to move',
    'Abrir': 'Open', 'Fechar': 'Close', 'Olho de Gato': 'Olho de Gato',
    'O PoE2 está fechado: eu me escondo em instantes e volto sozinho quando o jogo abrir.': 'PoE2 is closed: I hide in a moment and come back when the game opens.',
    'Abra o PoE2': 'Open PoE2', 'Assim que o jogo abrir eu acho a pasta dele sozinho.': 'As soon as the game opens I find its folder by myself.',
    'olho': 'eye',
    'Escolha': 'Pick', 'Escolher o Client.txt do jogo…': 'Choose the game’s Client.txt…',
    'Ele fica na pasta do jogo, dentro de': 'It is in the game folder, inside',
    'Buscas salvas': 'Saved searches', 'editar': 'edit', 'mais buscas ({n} de {n}) ›': 'more searches ({1} of {2}) ›', 'com a loja ou o baú aberto, clique na busca': 'with the shop or stash open, click a search',
    'busca colada na caixa de procurar': 'search pasted into the search box', 'Clique no jogo, abra a loja ou o baú e escolha a busca de novo.': 'Click the game, open the shop or stash and pick the search again.',
    'Solte o Ctrl, o Alt e o Shift e clique de novo.': 'Release Ctrl, Alt and Shift and click again.',
    'Não deu pra colar sozinho. O texto já está copiado: clique na caixa de procurar e aperte Ctrl+V.': 'Could not paste it for you. The text is already copied: click the search box and press Ctrl+V.',
    'Bem-vindo ao Olho de Gato': 'Welcome to Olho de Gato', '1. Deixe o PoE2 em': '1. Set PoE2 to', '(Options › Graphics › Display Mode).': '(Options › Graphics › Display Mode).',
    '2. Passe o mouse num item e aperte': '2. Hover an item and press', 'pra ver o preço.': 'to see its price.', '3.': '3.', 'Arraste': 'Drag',

    // ---- Mapas ----
    'Seu esconderijo': ['Your hideout', 'Seu hideout'], 'DIÁRIO DE MAPAS': 'Map log',
    'neste mapa': 'in this map', 'em': 'in', 'mapa': 'map', 'sua média: {x}': 'your average: {1}', 'fora há {x}': 'out for {1}', 'fora há': 'out for',
    'ÚLTIMA SESSÃO': 'Last session', 'ESTA SESSÃO': 'This session', 'por mapa': 'per map', 'por hora': 'per hour', 'morte': 'death', 'mortes': 'deaths', '{n} morte': '{1} death', '{n} mortes': '{1} deaths',
    'desde {x}': 'since {1}', 'ÚLTIMOS MAPAS': 'Last maps', '{n} entre um e outro': '{1} between maps', 'desfazer o recomeço': 'undo the restart', 'recomeçar a contagem': 'restart the count',
    'No mapa': 'In a map', 'Entre um mapa e outro': 'Between maps', 'Pelo arquivo de log do jogo': 'From the game’s log file', 'Você:': 'You:',
    'trava aqui.': 'locks it here.', 'em cima do item, no jogo': 'over the item, in game',

    // ---- Preços: o item ----
    'Ctrl+C em cima do item': 'Ctrl+C over the item', 'Price check': ['Price check', null, 'Preço do item'], 'Ligue nos': 'Turn it on in',
    'COMO USAR': 'How to use', 'Aperte': 'Press',
    'site de trade': 'trade site',
    'Com o': 'With the', 'inventário': 'inventory',
    'nenhum à venda': 'none listed', 'sem identificar': 'unidentified', 'esperando o trade (evita bloqueio): {n} s': 'waiting for the trade site (avoids a lockout): {1} s', 'esperando o trade: {n} s': 'waiting for trade: {1} s',
    'procurando o preço…': 'looking up the price…', 'na fila do trade ({n} na frente)…': 'in the trade queue ({1} ahead)…', 'sem preço': 'no price',
    'é o que você usa': 'this is the one you wear', 'No lugar de {x}': 'Instead of {1}', 'ganha': 'gains', 'perde': 'loses', 'e mais {n}': 'and {1} more', 'dá no mesmo': 'no difference', 'Não uso mais': 'Stop using', 'Eu uso este': 'I use this',
    'rolagem média:': 'average roll:', 'livre: {x} e {x}': 'open: {1} and {2}', 'livre: {x}': 'open: {1}', '{n} prefixo': ['{1} prefix', '{1} prefix'], '{n} prefixos': ['{1} prefixes', '{1} prefixes'], '{n} sufixo': ['{1} suffix', '{1} suffix'], '{n} sufixos': ['{1} suffixes', '{1} suffixes'],
    'esconder a rolagem': 'hide the rolls',
    'Cuidado: {x} e mais {n}': 'Watch out: {1} and {2} more', 'Cuidado: {x}': 'Watch out: {1}', 'Nada do que você marcou': 'Nothing you flagged', 'Nenhum mod que você marcou como perigoso': 'No mod you flagged as dangerous',
    '{n} juntos ·': '{1} together ·', 'cada · poe.ninja · 7 dias: {x} · {n} à venda': 'each · poe.ninja · 7 days: {1} · {2} listed', 'cada · poe.ninja · 7 dias: {x}': 'each · poe.ninja · 7 days: {1}', 'cada · poe.ninja · {n} à venda': 'each · poe.ninja · {1} listed', 'cada · poe.ninja': 'each · poe.ninja',
    'poe.ninja · 7 dias: {x} · {n} à venda': 'poe.ninja · 7 days: {1} · {2} listed', 'poe.ninja · 7 dias: {x}': 'poe.ninja · 7 days: {1}', 'poe.ninja · {n} à venda': 'poe.ninja · {1} listed',
    'Único sem identificar. Pode ser:': ['Unidentified unique. It can be:', 'Unique sem identificar. Pode ser:'],
    '{n} à venda, sem automática': '{1} listed, no instant buyout', 'só {n} à venda, sem automática': 'only {1} listed, no instant buyout', 'só {n} à venda': 'only {1} listed', '{n} à venda': '{1} listed', '· {n} à venda': '· {1} listed', '({n} de {n})': '({1} of {2})', '{n} à venda {x}': '{1} listed {2}',
    'base normal, nível {n} ou mais': 'normal base, level {1} or higher', 'base normal': 'normal base', 'nível {n} ou mais': 'level {1} or higher',
    'com 1 mod de valor, a {n}%': 'with 1 valuable mod, at {1}%', 'com {n} mods de valor, a {n}%': 'with {1} valuable mods, at {2}%', 'com {n} dos {n} mods de valor, a {n}%': 'with {1} of the {2} valuable mods, at {3}%',
    'com 1 mod, a {n}%': 'with 1 mod, at {1}%', 'com {n} mods, a {n}%': 'with {1} mods, at {2}%', 'com {n} dos {n} mods, a {n}%': 'with {1} of the {2} mods, at {3}%', 'com o seu filtro ({n} de {n} ligados)': 'with your filter ({1} of {2} on)',
    'parecidos ({n}% de cada valor)': 'similar ({1}% of each value)',
    'Só {n} parecido à venda: não dá pra cravar o valor.': 'Only {1} similar item listed: the price is a rough guess.', 'Só {n} parecidos à venda: não dá pra cravar o valor.': 'Only {1} similar items listed: the price is a rough guess.', 'Cada vendedor pede um preço: não dá pra cravar o valor.': 'Every seller asks a different price: this is a rough guess.',
    'Nenhum com compra automática: conta também quem vende pessoalmente, e aí pode ter isca.': 'None with instant buyout: this also counts in-person sellers, and some of those prices are bait.',
    'Nenhum parecido à venda. Desligue ou abaixe algum mod e busque de novo.': 'Nothing similar listed. Turn off or lower a mod and search again.', 'nada parecido à venda': 'nothing similar listed',
    '{v} a {v}': '{1} to {2}', '{n} a {n}': '{1} to {2}', '≈ {n} a {n}': '≈ {1} to {2}', 'a {n}': 'to {1}', '{n} a {v}': '{1} to {2}', '7 dias:': '7 days:', '{v} cada': '{1} each', 'cada': 'each', 'Mods e lista': 'Mods and list',

    // ---- Preços: os mods da busca e a lista de anúncios ----
    'busquei: {x}': 'searched: {1}', 'Que dão valor': 'Valuable', 'Todos': 'All', 'Exato': 'Exact', 'pelo menos': 'at least', 'de cada': 'of each', 'qualquer': 'any', 'qualquer uma': 'any', 'tem o mod': 'has the mod',
    '(o seu: {n})': '(yours: {1})', '(já conta no DPS)': '(already in the DPS)', '(já conta no total)': '(already in the total)', 'Buscar de novo': 'Search again', 'Buscar': 'Search', 'buscando…': 'searching…',
    'Só a base {x}': 'Only the {1} base', 'DPS físico': ['Physical DPS', 'Physical DPS'], 'DPS elemental': ['Elemental DPS', 'Elemental DPS'], 'Armadura': ['Armour', 'Armour'], 'Evasão': ['Evasion', 'Evasion'], 'Escudo de energia': ['Energy Shield', 'Energy Shield'], 'Nível do item': ['Item Level', 'Item Level'],
    'Preço': 'Price', 'defesa': 'defence', 'Mods iguais': 'Same mods', 'Nível': 'Level', 'Há': 'Age', 'verde: melhor que o seu': 'green: better than yours', '{n} de {n}': '{1} of {2}', '{n} dias': '{1} days', 'agora': 'now',
    'ver mais 10': 'see 10 more', 'Abrir no trade': 'Open on trade', 'Ver a lista': 'See the list', '{n} mais baratos de {n}': '{1} cheapest of {2}', 'sem mods': 'no mods', 'não deu pra buscar agora': 'could not search now',
    'busca detalhada': 'detailed search', 'Item raro': 'Rare item', 'valor dos mods:': 'mod values:', 'do seu item': 'of your item', 'só': 'only',
    'sem compra automática: conta quem vende pessoalmente': 'no instant buyout: counts in-person sellers',

    // ---- a ficha: números do item ----
    'DPS de caos': ['Chaos DPS', 'Chaos DPS'], 'crítico': ['crit', 'crit'], 'ataques/s': ['attacks/s', 'attacks/s'], 'escudo': ['energy shield', 'energy shield'], 'vida': ['life', 'life'], 'espírito': ['spirit', 'spirit'], 'resistência': ['resistance', 'resistance'],
    'res. de caos': ['chaos res', 'chaos res'], 'velocidade': ['movement speed', 'movement speed'], 'força': ['strength', 'strength'], 'destreza': ['dexterity', 'dexterity'], 'inteligência': ['intelligence', 'intelligence'],
    'físico {n}': ['physical {1}', 'physical {1}'], 'elemental {n}': ['elemental {1}', null], 'caos {n}': ['chaos {1}', 'chaos {1}'], 'todo físico': ['all physical', 'all physical'], 'todo elemental': ['all elemental', 'all elemental'], 'todo caos': ['all chaos', 'all chaos'],
    'crítico {n}%': ['crit {1}%', 'crit {1}%'], '{n} ataques/s': ['{1} attacks/s', '{1} attacks/s'],
    'raridade': ['item rarity', 'item rarity'], 'grupos': ['pack size', 'pack size'], 'monstros raros': ['monster rarity', 'monster rarity'], 'waystones': ['waystone drop', 'waystone drop', 'pedras-guia'], 'força dos monstros': ['monster effectiveness', 'monster effectiveness'], 'vidas': ['revives', 'revives'],

    // ---- Preços na tela e a tabela ----
    'lendo a tela…': 'reading the screen…', 'Tirar os preços da tela': 'Remove the prices from the screen',
    'não achei nome de item com preço na tela': 'found no priced item name on the screen',
    'total:': 'total:', 'PREÇOS NA TELA': 'Prices on screen', '{n}x {x}': '{1}x {2}',
    'carregando…': 'loading…', 'sem preços agora (o poe.ninja não respondeu)': 'no prices right now (poe.ninja did not answer)', 'TABELA DE PREÇOS': 'Price table', 'os mais caros de cada tipo': 'the most expensive of each type',
    'poe.ninja, agora': 'poe.ninja, now', 'poe.ninja, há {n} min': 'poe.ninja, {1} min ago', 'poe.ninja, há {n} h': 'poe.ninja, {1} h ago', 'poe.ninja, há {n} dias': 'poe.ninja, {1} days ago', 'ÚLTIMOS ITENS': 'Last items',
    'Moedas': ['Currency', 'Currency'], 'Runas': ['Runes', 'Runes'], 'Ômens': ['Omens', 'Omens'], 'Expedição': ['Expedition', 'Expedition'], 'Essências': ['Essences', 'Essences'], 'Núcleos': ['Soul Cores', 'Soul Cores'], 'Catalisadores': ['Catalysts', 'Catalysts'],
    'Delírio': ['Delirium', 'Delirium'], 'Fragmentos': ['Fragments', 'Fragments'], 'Abismo': ['Abyss', 'Abyss'], 'Ídolos': ['Idols', 'Idols'], 'Gemas': ['Gems', 'Gems'], 'Linhagem': ['Lineage', 'Lineage'], 'Únicos': ['Uniques', 'Uniques'], 'Verisium': ['Verisium', null, 'Verísio'],

    // ---- o que o programa avisa (preço, leitura da tela, rede) ----
    'sem nome {x}': 'no name {1}', 'sem resposta': 'no answer', 'sem resposta do site de trade: confira a internet e tente de novo': 'no answer from the trade site: check your internet and try again',
    'o site de preços não respondeu: ele deve estar fora do ar, não é você. Tente daqui a pouco': 'the price site did not answer: it is probably down, it is not you. Try again soon', 'não consegui falar com o site de preços: confira a internet': 'could not reach the price site: check your internet',
    'o site de trade está fora do ar (erro {n}): não é você, tente daqui a pouco': 'the trade site is down (error {1}): it is not you, try again soon', 'pausa pra não tomar bloqueio do trade: tente de novo em {n} s': 'pausing so trade does not lock you out: try again in {1} s',
    'o site de trade pediu uma pausa: tente de novo em {n} s': 'the trade site asked for a pause: try again in {1} s', 'site de trade: {x}': 'trade site: {1}', 'esse item saiu da memória: aperte Ctrl+C nele de novo': 'that item left the memory: press Ctrl+C on it again',
    'esse preço saiu do inventário: aperte Ctrl+C no item de novo': 'that price left the inventory: press Ctrl+C on the item again',
    'Não deu pra abrir essa busca no trade: desligue alguns mods e busque de novo.': 'Could not open this search on trade: turn off some mods and search again.', 'Busca aberta no navegador. Se não apareceu, ela está atrás do jogo: Alt+Tab.': 'Search opened in the browser. If you do not see it, it is behind the game: Alt+Tab.',
    'O Windows não conseguiu abrir o navegador.': 'Windows could not open the browser.', 'o leitor de tela do Windows não abriu: aperte de novo': 'the Windows screen reader did not open: press again', 'não consegui ler a tela agora: aperte de novo': 'could not read the screen now: press again',
    'deixe o jogo na frente (clique nele) e aperte de novo': 'bring the game to the front (click it) and press again', 'O aviso do Ctrl+C parou. Tento de novo em 30 segundos.': 'The Ctrl+C watcher stopped. I will try again in 30 seconds.', 'Não peguei o item: aperte Ctrl+C de novo.': 'Missed the item: press Ctrl+C again.',
    'Pra ver o preço, o jogo precisa estar em inglês ou em português (Options › Language).': 'To see prices, the game must be in English or Portuguese (Options › Language).',
    'abra o jogo e a tela com os itens (lista da Expedição, Ritual ou inventário)': ['open the game and the screen with the items (Expedition list, Ritual or inventory)', 'abra o jogo e a tela com os itens (lista da Expedition, Ritual ou inventário)'],
    'vi a janela do Ritual, mas nenhuma recompensa com preço conhecido. Em arma, armadura e anel, use o Ctrl+C': 'I see the Ritual window, but no reward with a known price. For weapons, armour and rings, use Ctrl+C',
    'achei {n} itens com preço, mas não a lista da Expedição': ['found {1} priced items, but not the Expedition list', 'achei {1} itens com preço, mas não a lista da Expedition'],
    'não achei a lista da Expedição, a janela do Ritual nem o inventário aberto': ['could not find the Expedition list, the Ritual window or an open inventory', 'não achei a lista da Expedition, a janela do Ritual nem o inventário aberto'],
    'O Windows deste PC está sem o leitor de texto. Em Configurações › Hora e idioma › Idioma e região, adicione o idioma English (United States).': 'This PC’s Windows has no text reader. In Settings › Time & language › Language & region, add English (United States).',
    'a leitura do inventário parou': 'the inventory reading stopped', 'demorou demais': 'it took too long', 'outro programa do seu PC já usa {x}': 'another program on your PC already uses {1}', 'Pra atualizar: botão direito no olho perto do relógio.': 'To update: right-click the eye near the clock.',
    'Saiu a versão {x} do Olho de Gato.': 'Version {1} of Olho de Gato is out.', 'Ela já está baixada.': 'It is already downloaded.', 'Quando fechar o jogo, é só reabrir o Olho de Gato.': 'When you close the game, just reopen Olho de Gato.',
    'Pronto: Olho de Gato atualizado para a versão {x}.': 'Done: Olho de Gato updated to version {1}.', 'aconteceu um erro inesperado.': 'an unexpected error happened.', 'a instalação não terminou.': 'the installation did not finish.',
    'não consegui falar com o GitHub. Confira a internet.': 'could not reach GitHub. Check your internet.', 'o GitHub não entregou o arquivo (erro {n}).': 'GitHub did not deliver the file (error {1}).', 'não consegui gravar o arquivo nesta pasta.': 'could not save the file in this folder.',
    'o download parou no meio. Confira a internet.': 'the download stopped halfway. Check your internet.', 'o arquivo baixado não bateu com o original, então não instalei.': 'the downloaded file did not match the original, so I did not install it.',
    'faltou espaço no disco pra baixar a versão nova.': 'not enough disk space to download the new version.', 'o Windows não deixou abrir a versão nova.': 'Windows did not let the new version open.',

    // ---- a bandeja (perto do relógio) e os títulos das janelas ----
    'Olho de Gato (PoE2)': 'Olho de Gato (PoE2)', 'Olho de Gato: esperando o PoE2 abrir': 'Olho de Gato: waiting for PoE2 to open', 'Olho de Gato: teclas de atalho': 'Olho de Gato: hotkeys', 'Olho de Gato: ajustes': 'Olho de Gato: settings', 'Olho de Gato: buscas salvas': 'Olho de Gato: saved searches',
    'Olho de Gato: termos de uso': 'Olho de Gato: terms of use', 'Olho de Gato: versão nova': 'Olho de Gato: new version', 'Olho de Gato: o que mudou': 'Olho de Gato: what changed', 'Olho de Gato: preços na tela': 'Olho de Gato: prices on screen', 'Onde está o Client.txt do Path of Exile 2? (pasta do jogo > logs)': 'Where is Path of Exile 2’s Client.txt? (game folder > logs)',
    'Reabrir na versão nova ({x})': 'Reopen on the new version ({1})', 'Atualizar agora ({x})': 'Update now ({1})', 'Baixar a versão nova ({x})…': 'Download the new version ({1})…', 'Baixar pela página…': 'Download from the page…', 'Fechar o Olho de Gato': 'Close Olho de Gato', 'Ver os termos de uso': 'See the terms of use',
    'Esconder ({x})': 'Hide ({1})', 'Mostrar ({x})': 'Show ({1})', 'Travar no lugar ({x})': 'Lock in place ({1})', 'Mover a janela ({x})': 'Move the window ({1})', 'Abrir o painel ({x})': 'Open the panel ({1})', 'Recolher no olho ({x})': 'Collapse into the eye ({1})',
    'Price check (Ctrl+C em cima do item)': ['Price check (Ctrl+C over the item)', null, 'Preço do item (Ctrl+C em cima dele)'], 'Mostrar a aba': 'Show the tab',
    'No jogo, {x}: preços da Expedição, do Ritual e do inventário': ['In game, {1}: prices for Expedition, Ritual and inventory', 'No jogo, {1}: preços da Expedition, do Ritual e do inventário'], 'No jogo, {x}: ler as missões': 'In game, {1}: read the quests',
    'Ajustes…': 'Settings…', 'Buscas salvas (regex)…': 'Saved searches (regex)…', 'Trocar as teclas de atalho…': 'Change the hotkeys…', 'Tamanho do painel': 'Panel size', 'Pequeno': 'Small', 'Normal': 'Normal', 'Grande': 'Large', 'Muito grande': 'Very large',
    'Moeda dos preços': 'Price currency', 'Automática (divine e exalted)': 'Automatic (divine and exalted)', 'Liga do trade': 'Trade league', 'Automática ({x})': 'Automatic ({1})', 'Automática': 'Automatic', 'Voltar o olho pro canto': 'Move the eye back to its corner', 'Idioma': 'Language',

    // ---- Ajustes ----
    'Tela': 'Screen', 'Tamanho': 'Size', 'Fundo do painel': 'Panel background', 'transparente': 'transparent', 'sólido': 'solid', 'Menos movimento': 'Less motion', 'corta as animações': 'turns the animations off',
    'Híbrido': 'Mixed', 'explicações em português, coisas do jogo em inglês': 'explanations in Portuguese, game terms in English', 'tudo em português, com os nomes do jogo em português': 'everything in Portuguese, with the Portuguese game names', 'tudo em inglês, menos o guia dos Atos': 'everything in English, except the Acts guide',
    'Preço com Ctrl+C': 'Price with Ctrl+C', 'do item embaixo do mouse': 'for the item under the mouse', 'Moeda': 'Currency', 'Liga': 'League', 'Diário de mapas': 'Map log', 'Mods perigosos': 'Dangerous mods',
    'Trocar': 'Change', 'Trocar as teclas': 'Change the hotkeys', 'Pronto': 'Done',
    'no canto dele': 'in its corner',
    'Limpar': 'Clear', 'Limpar mesmo?': 'Really clear?',
    'preço do item': 'item price', 'ler as missões': 'read the quests', 'esconder': 'hide',

    // ---- teclas de atalho ----
    'Teclas de atalho': 'Hotkeys', 'Clique numa tecla e aperte a nova.': 'Click a key and press the new one.', 'Voltar ao padrão': 'Back to default', 'O Ctrl+C do preço é do próprio jogo, por isso não muda.': 'The price Ctrl+C belongs to the game itself, so it does not change.', 'embaixo do mouse': 'under the mouse', 'aperte a nova…': 'press the new one…', 'escolher': 'pick',
    'Aperte a combinação nova. Esc desiste.': 'Press the new combination. Esc gives up.', '{x}: agora é {x}.': '{1}: it is now {2}.', 'Todas voltaram ao padrão.': 'All back to default.', 'inventário, Expedição e Ritual': ['inventory, Expedition and Ritual', 'inventário, Expedition e Ritual'],
    'Esconder ou mostrar': 'Hide or show', 'o Olho de Gato inteiro': 'the whole Olho de Gato', 'Mover a janela': 'Move the window', 'solta e trava de novo': 'unlocks and locks again', 'Abrir e recolher': 'Open and collapse', 'Área anterior': 'Previous area', 'Próxima área': 'Next area',
    'é a tecla do jogo que copia o item (é ela que mostra o preço)': 'it is the game’s key to copy the item (the one that shows the price)', 'é a tecla do jogo que copia o item com os detalhes': 'it is the game’s key to copy the item with details', 'é o colar do Windows': 'it is Windows’ paste', 'é o recortar do Windows': 'it is Windows’ cut',
    'é o selecionar tudo do Windows': 'it is Windows’ select all', 'é o desfazer do Windows': 'it is Windows’ undo', 'fecha o jogo': 'it closes the game', 'atalho desconhecido': 'unknown hotkey',
    'use Ctrl ou Alt junto com uma letra, número ou seta, ou então uma tecla de F1 a F12': 'use Ctrl or Alt with a letter, number or arrow, or a key from F1 to F12', '{x} não dá: {x}': '{1} cannot be used: {2}', '{x} já é a tecla de "{x}"': '{1} is already the key for "{2}"',

    // ---- buscas salvas ----
    'Grava sozinho. Várias condições: cada uma entre aspas, separadas por espaço.': 'Saves by itself. Several conditions: each one in quotes, separated by a space.',
    'Cole aqui (Ctrl+V): uma busca por linha, no formato nome => texto': 'Paste here (Ctrl+V): one search per line, as name => text', 'Abre o poe2.re no navegador: você marca o que quer e ele monta o texto': 'Opens poe2.re in the browser: tick what you want and it builds the text', 'Copia a lista inteira, pra guardar ou mandar pra alguém': 'Copies the whole list, to keep or send to someone',
    'Junta à sua lista as buscas que alguém te mandou': 'Adds to your list the searches someone sent you', 'Juntar': 'Add', 'Desistir': 'Cancel', 'Nova busca': 'New search', 'Montar no poe2.re': 'Build on poe2.re', 'Copiar todas': 'Copy all', 'Colar lista': 'Paste list', 'Nome (ex.: Anel com vida)': 'Name (e.g. Ring with life)', 'Subir na lista': 'Move up', 'Apagar': 'Delete',
    'Apagada: {x}.': 'Deleted: {1}.', 'sem nome': 'no name', 'Desfazer': 'Undo', 'O jogo aceita até {n} letras: o resto ficou de fora.': 'The game takes up to {1} characters: the rest was left out.', 'Nenhuma busca ainda': 'No searches yet', 'Clique em Nova busca e cole o texto,': 'Click New search and paste the text,', 'ou monte um no poe2.re.': 'or build one on poe2.re.',
    '1 busca copiada. Agora é só colar onde quiser.': '1 search copied. Now paste it anywhere.', '{n} buscas copiadas. Agora é só colar onde quiser.': '{1} searches copied. Now paste them anywhere.', 'Nenhuma busca com texto pra copiar.': 'No search with text to copy.', 'Nada novo aí: ou a lista está vazia, ou você já tem essas.': 'Nothing new there: the list is empty or you already have them.',
    'Entrou 1 busca.': '1 search added.', 'Entraram {n} buscas.': '{1} searches added.',

    // ---- atualizar ----
    'Saiu a versão': 'New version', 'Atualize para continuar usando o Olho de Gato': 'Update to keep using Olho de Gato', 'Já está baixada: é só reabrir': 'Already downloaded: just reopen', 'Reabrir agora': 'Reopen now', 'Atualizar agora': 'Update now', 'Ele fecha, atualiza e abre de novo sozinho.': 'It closes, updates and opens again by itself.',
    'Ele baixa ({n} MB), instala e abre de novo sozinho.': 'It downloads ({1} MB), installs and opens again by itself.', 'Ele baixa, instala e abre de novo sozinho.': 'It downloads, installs and opens again by itself.', 'Baixando: {n}% ({n} de {n} MB)': 'Downloading: {1}% ({2} of {3} MB)', 'Atualizando. Ele fecha e volta sozinho em até 1 minuto.': 'Updating. It closes and comes back by itself within 1 minute.',
    'Não deu certo: {x}': 'It did not work: {1}', 'Tentar de novo': 'Try again', 'As suas configurações e marcações continuam.': 'Your settings and marks are kept.', 'Baixar pela página': 'Download from the page',

    // ---- termos de uso ----
    'Termos de uso': 'Terms of use', 'Você usa por sua conta e risco': 'You use it at your own risk', 'Quem fez o Olho de Gato': 'The author of Olho de Gato', 'não se responsabiliza por banimento': 'is not responsible for bans',
    ', suspensão, perda de conta ou de item, nem por qualquer outra punição no jogo.': ', suspensions, loss of an account or item, or any other in-game penalty.', 'A GGG não aprova nenhum programa de terceiros': 'GGG does not approve any third-party program',
    'Ele foi feito para seguir a regra dela, mas quem decide sobre a sua conta é a GGG, e a regra pode mudar. Ninguém pode prometer risco zero.': 'It was made to follow their rule, but GGG decides about your account, and the rule can change. Nobody can promise zero risk.',
    'Ver na íntegra': 'Read the rule', 'Ver na íntegra abre a regra oficial da GGG, em inglês, no ponto certo.': 'Read the rule opens GGG’s official page, right at that rule.', 'Ver a regra da GGG': 'Read GGG’s rule',
    'O que ele lê': 'What it reads', 'A tela, uma vez a cada tecla que você aperta. O item que você copia com Ctrl+C. E o registro do jogo (Client.txt), pra seguir os Atos e contar os Mapas. Ele não manda nada sobre você pra quem fez.': 'The screen, once per key you press. The item you copy with Ctrl+C. And the game log (Client.txt), to follow the Acts and count your Maps. It sends nothing about you to the author.',
    'A busca salva aperta tecla por você': 'A saved search presses keys for you', 'Um clique seu cola o texto na caixa de procurar do jogo, uma vez. A GGG não disse se isso pode. Na dúvida, não use as buscas salvas.': 'One click pastes the text into the game’s search box, once. GGG has not said whether this is allowed. If in doubt, do not use saved searches.',
    'Não é oficial, é grátis e não tem garantia': 'Unofficial, free and with no warranty', 'É feito por fã, sem ligação com a Grinding Gear Games. Preço e dica podem errar: confira antes de comprar ou vender.': 'It is fan-made, not affiliated with Grinding Gear Games. Prices and tips can be wrong: check before you buy or sell.',
    'Li e aceito': 'I have read and accept', 'Ler os termos completos': 'Read the full terms', 'Não aceito: fechar': 'I do not accept: close',

    // ---- as melhorias da versão nova, passo a passo ----
    'Novidades da {x} · {n} de {n}': 'What’s new in {1} · {2} of {3}', 'Próximo': 'Next', 'Voltar': 'Back', 'Pular as melhorias': 'Skip', 'Entendi': 'Got it', 'Ver o que mudou': 'See what’s new',
    'O painel abre no centro': 'The panel opens in the centre', 'Clique no olho e leia sem forçar a vista. Prefere do lado? Escolha nos Ajustes.': 'Click the eye and read with ease. Want it on the side? Pick it in Settings.',
    'Os Atos, fáceis de ler': 'Acts, easy to read', 'O que fazer nesta área, o que falta e o ato inteiro.': 'What to do here, what is left and the whole act. The guide is in Portuguese only.',
    'O preço do item com Ctrl+C': 'Ctrl+C for the item’s price', 'Quer saber mais? Clique em Mods e lista.': 'Want more? Click Mods & list.',
    'A lista do trade, sem sair do jogo': 'The trade list, without leaving the game', 'Os mais baratos primeiro. Clique num deles pra ver os mods.': 'Cheapest first. Click one to see its mods.',
    'Quantos mapas por hora?': 'How many maps per hour?', 'A aba Mapas conta o tempo, as mortes e o seu ritmo.': 'The Maps tab tracks time, deaths and your pace.',
    'Esse mod te mata?': 'Does this mod kill you?', 'Marque uma vez. A próxima waystone com ele avisa na hora.': ['Tick it once. The next waystone with it warns you right away.', null, 'Marque uma vez. A próxima pedra-guia com ele avisa na hora.'],
    'Do seu jeito': 'Your way', 'O lado, o tamanho, o idioma e o que o Olho pode ler.': 'Side, size, language and what the Eye may read.',

    // ---- o visual de dezembro (painel no centro, menu, Ajustes em três abas) ----
    'Mais': 'More', 'Topo': 'Top', 'Nesta área': 'This area', 'O que falta': 'What’s left', 'Ato inteiro': 'Whole act',
    'Guarde aqui os textos que você usa pra procurar no baú e na loja.': 'Keep here the texts you use to search your stash and vendors.', 'Criar a primeira': 'Create the first one',
    'Com a loja ou o baú aberto, clique na busca.': 'With the shop or stash open, click a search.', 'Mais buscas ({n} de {n})': 'More searches ({1} of {2})', 'Busca colada na caixa de procurar.': 'Search pasted into the search box.',
    'O jogo já está aberto?': 'Is the game already open?', 'Mostre onde está o arquivo': 'Show where the file is:', 'Mostrar o arquivo': 'Pick the file', '. Ele fica na pasta do jogo, dentro de': '. It is in the game folder, inside', 'Clique na tarefa pra marcar': 'Click a task to tick it',
    '3. Clique no': '3. Click the', 'pra abrir o painel. As opções ficam nos': 'to open the panel. The options are in',
    'O diário está desligado': 'The map log is off', 'Ele conta o tempo e as mortes de cada mapa lendo o registro do jogo, e essa leitura está desligada.': 'It tracks the time and deaths of each map by reading the game log, and that reading is off.',
    'Área nível': 'Area level', 'Você': 'You', ', acima': ', above', ', abaixo': ', below', 'Entre num mapa': 'Enter a map', 'O tempo, as mortes e o seu ritmo aparecem aqui sozinhos.': 'Time, deaths and your pace show up here by themselves.',
    'Veja o preço sem sair do jogo': 'See prices without leaving the game', 'Preço de um item': 'Price of one item', 'Com o mouse em cima dele.': 'With the mouse over it.', 'Preço de tudo na tela': 'Price of everything on screen',
    'Com o inventário, a Expedição ou o Ritual aberto.': ['With the inventory, Expedition or Ritual open.', 'Com o inventário, a Expedition ou o Ritual aberto.'],
    'O preço está ao lado de cada linha. Rolou a lista? Aperte {x} de novo.': 'The price is next to each line. Scrolled the list? Press {1} again.', 'Ritual: o preço está em cima de cada recompensa. Mudou a janela? Aperte {x} de novo.': 'Ritual: the price is over each reward. Window changed? Press {1} again.',
    'Não achei nome de item com preço na tela.': 'Found no priced item name on the screen.', 'O preço está em cima de cada casa do inventário e sai sozinho.': 'The price is over each inventory slot and goes away by itself.',
    'O preço está em cima de cada casa do inventário e sai sozinho. {n} pelo Ctrl+C.': 'The price is over each inventory slot and goes away by itself. {1} by Ctrl+C.',
    'Nenhuma moeda ou runa reconhecida. Item raro é no Ctrl+C.': ['No currency or rune recognised. Use Ctrl+C for rare items.', 'Nenhuma currency ou runa reconhecida. Item rare é no Ctrl+C.'],
    'O preço está desligado': 'Prices are off', 'Ligue nos Ajustes pra o Ctrl+C mostrar o preço do item.': 'Turn them on in Settings so Ctrl+C shows the item price.', 'Abrir os Ajustes': 'Open Settings',
    'Quanto cada mod rolou': 'How each mod rolled', 'Marque o que é perigoso pra você: a próxima waystone com ele avisa na hora.': ['Tick what is dangerous for you: the next waystone with it warns you right away.', null, 'Marque o que é perigoso pra você: a próxima pedra-guia com ele avisa na hora.'],
    'Nenhum à venda. Abaixe a % ou desmarque um mod.': 'None listed. Lower the % or untick a mod.', 'Marque pelo menos um mod.': 'Tick at least one mod.',
    'O painel abre': 'The panel opens', 'Onde o painel abre': 'Where the panel opens', 'Na esquerda': 'On the left', 'No centro': 'In the centre', 'Na direita': 'On the right', 'Esquerda': 'Left', 'Centro': 'Centre', 'Direita': 'Right',
    'Jogo': 'Game', 'Explicações em português, coisas do jogo em inglês.': 'Explanations in Portuguese, game terms in English.', 'Tudo em português, com os nomes do jogo em português.': 'Everything in Portuguese, with the Portuguese game names.', 'Tudo em inglês, menos o guia dos Atos.': 'Everything in English, except the Acts guide.',
    'Tamanho da letra e do painel': 'Text and panel size', 'Corta as animações.': 'Turns the animations off.', 'Com o mouse em cima do item, no jogo.': 'With the mouse over the item, in game.', 'Moeda do preço': 'Price currency',
    'Os textos que você usa pra procurar no baú e na loja.': 'The texts you use to search your stash and vendors.', 'Ler o registro do jogo': 'Read the game log',
    'O jogo escreve num arquivo (Client.txt) a área em que você entra, as mortes e o seu nível. O Olho lê isso pra acompanhar os Atos e contar os Mapas. Ele só lê: não muda nada no jogo e nada disso sai do seu computador.': 'The game writes the area you enter, your deaths and your level to a file (Client.txt). The Eye reads it to follow the Acts and track your Maps. It only reads: it changes nothing in the game and none of it leaves your computer.',
    'Pasta do registro': 'Log folder', 'Não achei. Aponte o Client.txt, na pasta logs do jogo.': 'Not found. Point to Client.txt, in the game’s logs folder.', '{n} marcado por você.': '{1} flagged by you.', '{n} marcados por você.': '{1} flagged by you.',
    'Nenhum ainda. Marque no preço da waystone (Ctrl+C nela).': ['None yet. Tick them on a waystone’s price (Ctrl+C on it).', null, 'Nenhum ainda. Marque no preço da pedra-guia (Ctrl+C nela).'],
    'Lugar do olho': 'Where the eye sits', 'Você arrastou ele pra outro lugar.': 'You dragged it somewhere else.', 'No canto dele.': 'In its corner.', 'Voltar pro canto': 'Back to the corner', 'Tudo grava na hora.': 'Everything saves right away.',
    'Do item embaixo do mouse.': 'For the item under the mouse.', 'Inventário, Expedição e Ritual.': ['Inventory, Expedition and Ritual.', 'Inventário, Expedition e Ritual.'], 'Marca o guia pela tela de missões.': 'Ticks the guide from the quest screen.', 'O Olho de Gato inteiro.': 'The whole Olho de Gato.',
    'Solta e trava de novo.': 'Unlocks and locks again.', 'O painel do Olho.': 'The Eye’s panel.', 'No guia dos Atos.': 'In the Acts guide.',
    'Os textos que você digita na caixa de procurar do baú e da loja. No jogo, clique no olho e escolha a busca.': 'The texts you type in the stash and vendor search box. In game, click the eye and pick the search.', 'Clique em Nova busca e cole o texto, ou monte um no poe2.re.': 'Click New search and paste the text, or build one on poe2.re.',
  };

  const MODOS = ['misto', 'pt', 'en'];
  const chave = (s) => String(s).toLowerCase().replace(/\s+/g, ' ').trim();
  const fixas = new Map(), moldes = [];
  for (const [k, v] of Object.entries(FRASES)) {
    const [en, misto, pt] = Array.isArray(v) ? v : [v], e = { en, misto: misto || null, pt: pt || null, k };
    if (!/\{[nvx]\}/.test(k)) { fixas.set(chave(k), e); continue; }
    const re = chave(k).replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{n\}/g, '([-+−]?\\d[\\d.,:]*\\+?)').replace(/\{v\}/g, '((?:≈ )?\\d[\\d.,]* (?:ex|div|chaos|c))').replace(/\{x\}/g, '(.+?)');
    moldes.push({ re: new RegExp(`^${re}$`, 'di'), e, soltos: (k.match(/\{x\}/g) || []).length, peso: k.replace(/\{[nvx]\}/g, '').length });
  }
  moldes.sort((a, b) => b.peso - a.peso || a.soltos - b.soltos); // o molde mais certo primeiro: o que tem mais texto fixo

  // ---- nomes e mods do jogo em português (só no modo pt). Vêm do próprio site de trade, pelo main.js ----
  const NUM = /\d+(?:\.\d+)?/g;
  const chaveMod = (s) => chave(s).replace(NUM, '#').replace(/(^|\s)[+-]#/g, '$1#');
  let nomes = null, mods = null;
  // o par (inglês, português) de um mod vira: chave com # no lugar de todo número -> [português, quais números são do item]
  function parDeMod(en, pt) {
    const pedacos = String(en).replace(/ \(Local\)$/, '').match(/#|\d+(?:\.\d+)?/g) || [];
    return [chaveMod(String(en).replace(/ \(Local\)$/, '')), [String(pt).replace(/ \(Local\)$/, ''), pedacos.map((x) => (x === '#' ? 1 : 0)).join('')]];
  }
  function modPt(s) {
    const m = mods && mods[chaveMod(s)];
    if (!m) { // o trade só tem a frase de "increased": a de "reduced" sai dela
      const p = mods && /\breduced\b/.test(s) && modPt(s.replace('reduced', 'increased'));
      return p && /aumentad/.test(p) ? p.replace(/aumentad(?=[oa]s?\b)/, 'reduzid') : null;
    }
    const ns = (s.match(/[+-]?\d+(?:\.\d+)?/g) || []).filter((_x, i) => m[1][i] === '1');
    let i = 0;
    const r = m[0].replace(/[+-]?#/g, (x) => { const n = ns[i++]; if (n == null) return x; return x[0] !== '#' && !/^[+-]/.test(n) ? x[0] + n : n; });
    return i <= ns.length ? r.replace(/(\d)\.(\d)/g, '$1,$2') : null;
  }

  let modo = 'misto';
  const memoria = new Map();
  function procurar(s) {
    const k = chave(s);
    let e = fixas.get(k), m = null;
    if (!e) for (const x of moldes) if ((m = x.re.exec(s.replace(/\s+/g, ' ').trim()))) { e = x.e; break; }
    if (e) {
      let r = e[modo];
      if (r) {
        if (m) r = r.replace(/\{(\d)\}/g, (_t, i) => t(m[+i] || ''));
        else if (s[0] !== e.k[0] && s[0].toLowerCase() === e.k[0].toLowerCase()) r = (/[a-zà-ú]/.test(s[0]) ? (/[A-Z]/.test(r.slice(1)) ? r[0] : r[0].toLowerCase()) : r[0].toUpperCase()) + r.slice(1); // "mapas" -> "maps", "Mapas" -> "Maps"
        return s.length > 3 && s === s.toUpperCase() && /[A-ZÀ-Ú]{3}/.test(s) && /[a-zà-ú]/.test(r) ? r.toUpperCase() : r;
      }
      if (!m) return s;
      // sem versão própria neste idioma: a frase fica, e só o que está no meio dela (nome de item, mod) é trocado
      let r2 = m.input;
      for (let i = m.length - 1; i > 0; i--) { const [de, ate] = m.indices[i]; r2 = r2.slice(0, de) + t(m[i]) + r2.slice(ate); }
      return r2;
    }
    if (modo === 'pt') {
      if (nomes && nomes[s]) return nomes[s];
      const p = modPt(s);
      if (p) return p;
    }
    if (s.includes(' · ')) return s.split(' · ').map(t).join(' · '); // "físico 301 · crítico 13%": pedaço por pedaço
    return s;
  }
  function t(texto) {
    const s = String(texto == null ? '' : texto), limpo = s.trim();
    if (!limpo || !/[a-zà-ú]/i.test(limpo) || limpo.length > 400) return s;
    let r = memoria.get(limpo);
    if (r === undefined) { r = procurar(limpo); if (memoria.size > 4000) memoria.clear(); memoria.set(limpo, r); }
    return r === limpo ? s : s.replace(limpo, () => r); // os espaços das pontas ficam
  }
  const conhece = (s) => fixas.has(chave(s)) || moldes.some((x) => x.re.test(String(s).replace(/\s+/g, ' ').trim()));
  function definir(m, dados) {
    if (MODOS.includes(m)) modo = m;
    if (dados) { nomes = dados.nomes || null; mods = dados.mods || null; }
    memoria.clear();
    if (raiz && raiz.document) { raiz.document.documentElement.lang = modo === 'en' ? 'en' : 'pt-BR'; tudo(); }
  }

  // ---- nas janelas: cada texto que entra na página passa pelo t() antes de aparecer ----
  const postos = new WeakMap(); // nó -> { o: como o programa escreveu, t: como ficou }
  const ATRIBUTOS = ['title', 'placeholder', 'aria-label'];
  const GUIA = '.guia-atos :is(#cabeca-area, #vistas, #area-sub, #trilha, #conteudo, #rodape), .so-pt, [translate="no"], script, style, textarea';
  const fora = (el) => !el || !!el.closest(GUIA);
  function noTexto(n) {
    if (fora(n.parentElement)) return;
    const p = postos.get(n), o = p && p.t === n.data ? p.o : n.data, r = t(o);
    postos.set(n, { o, t: r });
    if (r !== n.data) n.data = r;
  }
  function noAtributo(el, a) {
    const v = el.getAttribute(a);
    if (!v || fora(el)) return;
    const p = postos.get(el) || {}, g = p[a], o = g && g.t === v ? g.o : v, r = t(o);
    p[a] = { o, t: r }; postos.set(el, p);
    if (r !== v) el.setAttribute(a, r);
  }
  function ramo(no) {
    if (no.nodeType === 3) { noTexto(no); return; }
    if (no.nodeType !== 1 && no.nodeType !== 9) return;
    const d = no.ownerDocument || no, w = d.createTreeWalker(no, 5); // 5 = elementos e textos
    for (let n = no.nodeType === 1 ? no : w.nextNode(); n; n = w.nextNode()) {
      if (n.nodeType === 3) noTexto(n);
      else for (const a of ATRIBUTOS) if (n.hasAttribute(a)) noAtributo(n, a);
    }
  }
  let titulo = null;
  function tudo() {
    if (raiz.document.body) ramo(raiz.document.body);
    if (titulo == null) titulo = raiz.document.title;
    if (titulo) raiz.document.title = t(titulo);
  }
  let vigia = null;
  function mudou(l) {
    for (const m of l) {
      if (m.type === 'childList') for (const n of m.addedNodes) { if (n.isConnected) ramo(n); }
      else if (m.type === 'characterData') noTexto(m.target);
      else noAtributo(m.target, m.attributeName);
    }
  }
  // quem vai medir o tamanho de um texto que acabou de pôr na página chama antes: a frase traduzida pode ser maior
  const ja = () => { if (vigia) mudou(vigia.takeRecords()); };
  function ligar() {
    vigia = new raiz.MutationObserver(mudou);
    vigia.observe(raiz.document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATRIBUTOS });
    const olho = raiz.olho;
    if (olho && olho.idioma) {
      const receber = (d) => { definir(d.modo, d); for (const f of ouvintes) f(d.modo); };
      const d = olho.idioma(); definir(d && d.modo);
      if (modo === 'pt' && olho.nomesPt) olho.nomesPt().then((d) => { if (d && modo === 'pt') definir('pt', d); });
      if (olho.aoIdioma) olho.aoIdioma(receber);
    } else tudo();
  }
  const ouvintes = [];

  const api = {
    t, ja, definir, conhece, parDeMod, MODOS, FRASES,
    modo: () => modo,
    loc: () => (modo === 'en' ? 'en-US' : 'pt-BR'), // o jeito de escrever número: 1.234,5 ou 1,234.5
    aoMudar: (f) => ouvintes.push(f),
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { raiz.idioma = api; ligar(); }
})(typeof window !== 'undefined' ? window : null);
