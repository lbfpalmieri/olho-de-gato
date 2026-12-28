<p align="center">
  <img src="imagens/capa.png" alt="Olho de Gato: guia dos Atos, diário de mapas e preço dos itens em cima do Path of Exile 2, em português" width="900">
</p>

<p align="center">
  Um olhinho que fica em cima do <b>Path of Exile 2</b>: mostra o que fazer em cada área dos Atos, conta os seus mapas no endgame e diz quanto vale o seu item.<br>
  Em português ou em inglês, de graça, sem cadastro e sem pedir senha.
</p>

<p align="center">
  <a href="https://github.com/lbfpalmieri/olho-de-gato/releases/latest/download/Olho-de-Gato-Instalador.exe"><img src="imagens/baixar-instalador.png" alt="Baixar o instalador" width="380"></a>
  &nbsp;
  <a href="https://github.com/lbfpalmieri/olho-de-gato/releases/latest/download/Olho-de-Gato-Portatil.exe"><img src="imagens/baixar-portatil.png" alt="Baixar a versão portátil" width="380"></a>
</p>

## ⚠️ Aviso: o que aconteceu com a versão 1.0

O Olho de Gato nasceu de boa fé, pra facilitar o jogo de quem quisesse usar, de graça. Só que, quando eu publiquei a versão 1.0, eu não tinha feito uma pesquisa minuciosa sobre o que a GGG autoriza ou não em programas que ficam por cima do jogo (os overlays). A 1.0 lia a tela sozinha, várias vezes seguidas, e a regra permite uma leitura por tecla apertada.

A comunidade avisou nos comentários do vídeo, eu fui ler a [política oficial da GGG](https://www.pathofexile.com/developer/docs) e pesquisar o assunto a fundo, e refiz essa parte. **Desde a versão 1.1.0, ele segue essa regra: só lê quando você aperta a tecla, uma vez por aperto.**

- **Já tem o Olho de Gato? É só atualizar.** Não precisa desinstalar nada: abra o [instalador novo](https://github.com/lbfpalmieri/olho-de-gato/releases/latest) e ele troca a versão antiga sozinho, com as suas configurações. Só não use mais a 1.0. Da versão 1.2.0 em diante, [atualizar é um clique](https://github.com/lbfpalmieri/olho-de-gato#como-atualizar), dentro do próprio programa.
- A GGG não aprova nenhum programa de terceiros, então ninguém pode prometer risco zero. Usar é uma decisão sua. Os detalhes estão em [E a regra da GGG?](https://github.com/lbfpalmieri/olho-de-gato#e-a-regra-da-ggg)

Obrigado a todo mundo que avisou. 👊🏻

## Como instalar

1. Clique em **Baixar o instalador**, aqui em cima.
2. Abra o arquivo `Olho-de-Gato-Instalador.exe` que caiu na pasta Downloads.
3. Se o Windows mostrar uma tela azul dizendo que protegeu o computador, clique em **Mais informações** e depois em **Executar assim mesmo**. [Por que isso aparece?](#o-windows-avisou-que-o-programa-é-desconhecido)
4. Pronto: ele instala sozinho, cria o ícone na área de trabalho e abre. Na primeira vez, leia os [termos de uso](TERMOS.md) e clique em **Li e aceito**.
5. No jogo, deixe a tela em **Windowed Fullscreen** (Options › Graphics › Display Mode). Em tela cheia comum, nada consegue aparecer por cima do jogo.

**Versão portátil:** é um arquivo só. Coloque numa pasta e abra com dois cliques, sem instalar nada. Ela guarda as suas marcações numa pasta ao lado do arquivo.

## Como atualizar

**Da versão 1.5.0 em diante:** quando sai uma versão nova, ele baixa daqui sozinho, com o jogo fechado, e confere se o arquivo é o original. Quando está tudo pronto, aparece um aviso com o botão **Reabrir agora**: ele fecha, atualiza e abre de novo. As suas configurações e marcações continuam.

**Da 1.2.0 à 1.4.0:** o aviso vem com o botão **Atualizar agora**. Clicou, ele baixa, confere, instala e abre de novo sozinho.

Para ninguém ficar numa versão antiga sem saber, com a versão nova pronta o programa só volta a funcionar depois de reabrir. Enquanto você joga ele não baixa nem trava nada: deixa para quando o jogo fechar ou abrir de novo.

**Da 1.0 ou da 1.1 para a nova:** essa é a última vez na mão. Abra o [instalador novo](https://github.com/lbfpalmieri/olho-de-gato/releases/latest) por cima, sem desinstalar nada. Na versão portátil, troque o arquivo antigo pelo novo, na mesma pasta.

## O que ele faz

### Preço do item com Ctrl+C

Passe o mouse em cima do item, no jogo, e aperte **Ctrl+C**. O preço aparece do lado do olho e em cima do item no inventário. A busca procura itens com pelo menos 90% do valor dos mods que pesam no preço. Você liga e desliga cada mod e muda a porcentagem na barrinha, ou usa um dos três atalhos prontos (**Que dão valor**, **Todos** e **Exato**).

**A lista do trade aparece ali mesmo.** Na aba **Preços** ficam os anúncios mais baratos, com o preço, há quanto tempo estão à venda e quantos mods são iguais aos do seu item. Clique num deles para ver os mods. O navegador só abre se você clicar em **Abrir no trade**.

<p align="center">
  <img src="imagens/lista.png" alt="Aba Preços com os mods da busca e a lista de anúncios do trade" width="420">
</p>

- **Só conta quem vende com compra automática** (o "Instant Buyout" do site de trade). Se não tiver nenhum, ele busca também quem vende pessoalmente e avisa.
- **O preço sai de um grupo de vendedores**, não de um anúncio sozinho. Quando tem pouca coisa parecida ou cada um pede um valor, ele avisa e mostra a faixa (por exemplo, "25 a 180 ex") em vez de cravar um número.
- **Base branca e Wombgift** são buscados com o nível do item igual ou maior que o do seu.

<p align="center">
  <img src="imagens/aviso-preco.png" alt="Aviso de preço ao lado do olho" width="380">
</p>
<p align="center">
  <img src="imagens/inventario.png" alt="Preços em cima dos itens do inventário e a busca detalhada" width="800">
</p>

### Tier de cada mod

O mesmo Ctrl+C mostra o **tier** de cada mod, quanto ele rolou dentro do tier e se ainda sobra espaço para criar outro prefixo ou sufixo. Ajuda a decidir se vale a pena investir no item antes de vender.

<p align="center">
  <img src="imagens/mods.png" alt="Tier e rolagem de cada mod do item" width="420">
</p>

### Waystone: ele avisa dos mods que te matam

Dê Ctrl+C numa waystone e marque os mods que o seu personagem não aguenta. A próxima waystone que tiver um deles vem com um aviso vermelho. A lista é sua e fica guardada só no seu computador.

<p align="center">
  <img src="imagens/waystone.png" alt="Aviso dos mods de mapa marcados como perigosos" width="420">
</p>

### Preços na tela com Ctrl+Shift+E

Na lista de recompensas da **Expedição**, aperte **Ctrl+Shift+E** e cada linha ganha o preço do lado. A que vale mais fica dourada. Com o inventário aberto, o mesmo atalho mostra o preço das moedas, runas e outros itens de pilha.

Na janela de recompensas do **Ritual**, ele mostra o preço dos ômens e das moedas em cima de cada um. Arma, armadura e anel não têm preço pelo desenho: nesses, use o Ctrl+C. O Ritual foi testado em telas 16:9 (1920x1080 e parecidas); em tela ultrawide ele tenta achar a janela, mas eu não tive como conferir.

Cada aperto lê a tela uma vez. Rolou a lista ou mudou alguma coisa na janela? Aperte de novo. Fechou a janela e voltou a jogar? Os preços saem sozinhos assim que o mouse volta a andar pelo jogo, ou em poucos segundos com ele parado.

<p align="center">
  <img src="imagens/expedicao.png" alt="Preço ao lado de cada linha da Expedição" width="470">
</p>

### Guia dos Atos

Ele percebe em que área você entrou e mostra as tarefas na ordem, o caminho, como o chefe ataca e as recompensas que são permanentes. Clique numa tarefa para marcar como feita, ou aperte **Ctrl+Shift+Q** com a lista de missões à vista para ele marcar as que já foram.

<p align="center">
  <img src="imagens/atos.png" alt="Guia da área com tarefas, caminho e chefe" width="420">
</p>

### Diário de mapas

A aba **Mapas** é um diário: o tempo do mapa em que você está, as mortes, a média por mapa, quantos você faz por hora e os últimos que fez. Tudo sai do arquivo de registro que o próprio jogo escreve. Não quer? Desligue em **Ajustes** › **Jogo**.

<p align="center">
  <img src="imagens/mapas.png" alt="Diário de mapas com tempo, mortes e ritmo da sessão" width="420">
</p>

### Buscas salvas (regex) no clique do olho

Clique no olho: abre um menu pequeno do lado dele. Guarde ali os textos que você usa na caixa de procurar do baú e da loja, cada um com um nome. Com a loja ou o baú aberto, clique no olho e na busca: ela entra na caixa de procurar na hora.

O próprio jogo faz a busca. O Olho de Gato só cola o texto: **um clique seu, uma vez**. Se preferir, o texto fica copiado e você cola com Ctrl+V.

Na janela **Buscas salvas** dá para copiar a lista inteira e mandar para um amigo, ou colar a que ele mandou.

### Moeda e base do jeito que você quiser

- **Moeda dos preços:** em **Ajustes**, escolha Divine, Exalted, Chaos ou deixe na automática.
- **Arma e armadura:** a busca compara com todas as bases do mesmo tipo, pelo DPS, pela defesa e pelos mods. Quer só a base do seu item? Ligue **Só a base** na busca detalhada.

### DPS e comparação com o que você usa

No Ctrl+C de uma arma, o DPS aparece junto do preço. Clique em **Eu uso este** no item que você tem equipado: os próximos do mesmo tipo mostram o que melhora e o que piora.

## Três idiomas

Em **Ajustes** › **Idioma**, escolha um dos três:

- **Híbrido** (o padrão): as explicações em português e as coisas do jogo em inglês, como no jogo em inglês.
- **Português:** tudo em português, com os nomes dos itens e dos mods como o jogo em português escreve.
- **English:** tudo em inglês.

O guia dos Atos é sempre em português.

## Ajustes e atalhos

O botão de **Ajustes** fica no alto do painel e no menu do olho. Ali você muda o idioma, o lugar do painel (no centro, na esquerda ou na direita), o tamanho, a transparência, a moeda, a liga e as teclas, e liga ou desliga o preço e a leitura do registro do jogo. Tudo grava na hora.

Saiu versão nova? Um passo a passo com imagens mostra o que mudou. Dá para pular, e para ver de novo em **Ajustes** › **Ver o que mudou**.

Quer outras teclas? Em **Ajustes** › **Trocar as teclas**. Só o Ctrl+C não muda, porque é do próprio jogo.

| Atalho | O que faz |
|---|---|
| **Ctrl+C** em cima do item | Mostra o preço |
| **Ctrl+Shift+E** | Preços na lista da Expedição, na janela do Ritual ou no inventário aberto |
| **Ctrl+Shift+Q** | Lê as missões na tela e atualiza o guia |
| **Ctrl+Shift+O** | Esconde ou mostra |
| **Ctrl+Shift+M** | Solta para mover e trava de novo |
| **Ctrl+Shift+C** | Abre o painel e recolhe no olho |
| **Ctrl+Shift+←** e **→** | Área anterior e próxima do guia |

Para fechar o programa: botão direito no olho, perto do relógio do Windows.

## O que precisa

- Windows 10 ou 11, de 64 bits.
- Path of Exile 2 em **Windowed Fullscreen** ou em janela.
- Jogo em **inglês** ou **português**. A leitura das missões na tela (Ctrl+Shift+Q) só funciona com o jogo em inglês; em português, marque as tarefas com um clique.
- Internet, para buscar os preços.

## É seguro?

O código inteiro está nesta página, para quem quiser conferir.

**Ele usa:** o arquivo de registro do jogo (`Client.txt`, para saber em que área você está e contar os mapas), o texto do item que você copia com Ctrl+C e a imagem da tela do jogo, lida pelo próprio Windows, no seu computador.

**Ele não faz:** não altera o jogo nem os arquivos dele, não lê a memória do jogo, não clica por você, não faz nada sozinho, não pede login, senha ou cookie, e não manda nada sobre você para o autor. Pela internet, só conversa com o site oficial do Path of Exile, com o poe.ninja (preços) e com o GitHub (para saber se saiu versão nova e baixá-la).

**A única hora em que ele aperta tecla** é na busca salva: quando você clica numa delas, ele abre a caixa de procurar do jogo (Ctrl+F), cola o texto (Ctrl+V) e confirma (Enter). Uma vez por clique, só com o jogo na frente. Não quer? É só não usar as buscas salvas.

### E a regra da GGG?

A [política da GGG para programas de terceiros](https://www.pathofexile.com/developer/docs#policy) (em inglês) diz que a tela e a área de transferência só podem ser lidas **uma vez por tecla apertada**. A partir da versão 1.1.0, é assim que o Olho de Gato funciona: Ctrl+C, Ctrl+Shift+E e Ctrl+Shift+Q fazem uma leitura cada, segurar a tecla conta como um aperto só, e ele não lê a tela sozinho em nenhum momento.

**E o arquivo de registro (`Client.txt`)?** A mesma política permite programas que leem os registros do jogo, desde que só leiam e que você saiba o que é feito com o que foi lido. O Olho de Gato usa esse arquivo para duas coisas: saber em que área você está (guia dos Atos) e contar os mapas. Nada disso sai do seu computador. Não quer? Desligue **Ler o registro do jogo** em **Ajustes** › **Jogo**.

➜ **[Clique aqui para ler a regra na íntegra](https://www.pathofexile.com/developer/docs#policy)**, no site da GGG.

A mesma política diz que um macro tem que ser acionado por você, ter uma função só e fazer uma ação só no jogo. As buscas salvas (1.4.0) foram feitas assim: um clique seu cola um texto na caixa de procurar, que só destaca itens na sua tela. Outros programas conhecidos do jogo fazem do mesmo jeito, mas a GGG não publicou uma resposta sobre este caso. O programa vem sem nenhuma busca salva: só usa quem quiser.

A versão 1.0 lia a tela várias vezes seguidas, o que não seguia essa regra. **Se você ainda usa a 1.0, atualize.**

A GGG não aprova nem recomenda nenhum programa de terceiros, e este não tem ligação com ela. Por isso ninguém pode prometer risco zero: o que dá para fazer é seguir a regra publicada sobre leitura, e é o que esta versão faz. Usar é por sua conta e risco, e o autor não se responsabiliza por nenhum tipo de banimento: está nos [termos de uso](TERMOS.md). A busca de preço usa os mesmos endereços do site de trade que os outros programas de preço usam; a GGG não oferece um endereço oficial para isso no PoE 2.

Os preços são uma estimativa pelo que está à venda, e em item raro ela erra mais. Antes de vender algo caro, confira no site de trade.

## Dúvidas

### O Windows avisou que o programa é desconhecido

O Windows mostra esse aviso para programas novos que não têm uma assinatura digital, que é paga. O navegador também pode dizer que o arquivo não é baixado com frequência: escolha **Manter**. Baixe sempre por esta página. Para conferir se o seu arquivo é igual ao original, compare o código SHA-256 que está na [página da versão](https://github.com/lbfpalmieri/olho-de-gato/releases/latest).

Em alguns computadores com Windows 11, o **Controle Inteligente de Aplicativos** bloqueia sem dar a opção de continuar. Nesse caso o Olho de Gato não abre, e eu não recomendo desligar a proteção só por causa dele.

### Abri e não apareceu nada

Ele se esconde quando o jogo está fechado e volta sozinho quando o jogo abre. Se o jogo já está aberto, confira se está em Windowed Fullscreen e aperte **Ctrl+Shift+O**.

### Ele não percebe em que área eu estou

Clique com o botão direito no olho perto do relógio, escolha **Escolher o Client.txt do jogo** e abra o arquivo que fica na pasta `logs`, dentro da pasta do jogo.

### O preço demora ou não vem

O site de trade limita quantas buscas cada pessoa pode fazer. O Olho de Gato espera a vez dele para você não ser bloqueado. Se nada parecido estiver à venda, abra a busca detalhada e desligue alguns mods.

### Como desinstalar

Configurações do Windows › Aplicativos › **Olho de Gato** › Desinstalar. As suas marcações ficam guardadas para o caso de você voltar; para apagar tudo, exclua também a pasta `%APPDATA%\Olho de Gato`. Na versão portátil, é só apagar o arquivo e a pasta que ele criou ao lado.

### Achei um erro

Conte em [Issues](https://github.com/lbfpalmieri/olho-de-gato/issues), com o que você estava fazendo. Se mandar print, tape o nome do seu personagem e o chat.

## Créditos e licença

Feito pelo Buzi. Fontes dos guias, dos preços e das bibliotecas em [CREDITOS.md](CREDITOS.md). Pode baixar e usar de graça, dentro dos [termos de uso](TERMOS.md); para vender ou republicar, veja [LICENCA.md](LICENCA.md).

This product isn't affiliated with or endorsed by Grinding Gear Games in any way.
