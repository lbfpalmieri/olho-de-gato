# Guia visual do Olho de Gato: "Brasa no Ferro"

A referência é o próprio ícone: um olho em brasa preso por quatro garras num anel de ferro. Daí saem as duas famílias de cor do programa. O **ferro** é tudo o que é fundo: cinza quente, quase preto. A **brasa** é o que se clica, o que está escolhido e o preço. Nada além disso brilha.

Vale desde 28/12/2026. O visual anterior ("Joia Engastada", com aba marcada por um risco de luz, letra Segoe UI, Candara e Alegreya) foi trocado porque os botões não pareciam botões e a letra cansava.

## Onde mora
- `app/tema.css`: cores, letras, botões, janelas (`body.janela`), linhas de ajuste, barra de rolagem. Toda tela usa esta folha.
- `app/style.css`: só o painel, o menu do olho e os avisos. `app/rotulos.html`: as etiquetas em cima do jogo.
- `app/fontes/`: Manrope e Sora, licença OFL.
- `icone/olho-com.webp` e `icone/olho-sem.webp`: a arte do olho (Gemini, 28/12/2026), com e sem pupila. Dela saem `olho.ico`, `olho.png`, `app/ui/olho.png` (janelas) e `app/ui/olho-iris.png` (painel). Até 40 px o ícone tem versão própria: íris maior, aro claro e pupila larga.
- **Sombra e brilho nunca passam da folga da janela** (8 a 10 px no painel, 6 px no olho). Passou, o Windows corta numa linha reta, e em cenário claro aparece. Conferir com `BORDA=1 node teste\corte\painel.js`.

## Cor tem papel
| Nome | Uso |
|---|---|
| `--noite`, `--ferro`, `--ferro-alto`, `--ferro-claro` | fundo, do mais fundo ao mais alto |
| `--veio`, `--aro` | linhas e bordas |
| `--mel`, `--mel-claro`, `--g-brasa`, `--brasa-fundo`, `--brasa-borda` | ação, escolha e preço |
| `--texto`, `--texto-2`, `--texto-3` | texto, do principal ao de apoio (contraste de 4,5 ou mais) |
| `--missao`, `--oliva` | feito, melhorou, dentro do esperado |
| `--perigo` | piorou, mod marcado como perigoso, erro |
| `--unico`, `--raro`, `--magico`, `--normal` | raridade do item, igual ao jogo |

Cor nova entra como token.

## Letra
- **Manrope** em tudo o que se lê. **Sora** só em título e preço.
- O programa espera a letra carregar antes de medir texto. Preço que não cabe na casa do inventário encolhe; nunca sai cortado.

## Botão: um jeito só
- O que se clica **tem cara de botão**: `.botao`, `.seg` (escolher um entre vários), `.liga` ou linha com seta. Texto solto clicável não existe.
- Um só botão cheio (`.forte`) por quadro: o que a pessoa mais provavelmente quer.
- Botão que leva para fora do programa tem o ícone de sair.

## Painel
- Três abas fixas: Atos, Mapas e Preços. Nenhuma some nem troca de lugar.
- Abre no centro da tela. Nos Ajustes dá para escolher esquerda ou direita; arrastou, fica onde a pessoa soltou.
- Atos: "Nesta área", "O que falta" e "Ato inteiro" são três botões do mesmo grupo. Cada tarefa é uma frase curta, com o detalhe embaixo.
- Preços: tudo se resolve ali. Mods da busca sempre à vista, embaixo deles a lista de anúncios, e o navegador só abre no botão "Abrir no trade".
- Não existe versão compacta.

## Ajustes
- Três abas (Tela, Preços e Jogo), uma linha por ajuste, sem parágrafo de explicação. Tudo grava na hora.

## Passo a passo da versão nova
- Toda versão publicada tem um: `app/novidade.js` (os passos) e `app/novidades/` (as imagens), abre sozinho uma vez depois de atualizar.
- Uma imagem por passo, com a parte nova acesa e o resto escurecido, um título e no máximo duas frases. Sempre com "Pular as melhorias".
- As imagens saem das telas de verdade: `node teste\gerar-novidades.js`. Mudou a tela, gere de novo.

## Regra da GGG na tela
- Quem cita uma regra mostra o caminho: botão "Ver na íntegra", que abre a página oficial no ponto certo. Os endereços ficam em `REGRAS`, no `app/main.js`.
- Nunca escrever que é aprovado, que é seguro ou que não dá punição.

## Idioma
- Tudo é escrito em português e traduzido na tela pelo `app/idioma.js`: Híbrido (padrão), Português e English. Frase nova = linha nova no dicionário; `teste\idioma-teste.js` acusa a que faltar.
- O guia dos Atos é sempre em português: aviso novo da campanha leva a classe `so-pt`.
- Quem mede o tamanho de um texto recém-posto chama `idioma.ja()` antes. Inglês e português têm tamanhos diferentes: rodar `teste\corte` com `IDIOMA=en` e `IDIOMA=pt`.

## Regras
1. O jogo é o principal: nada se mexe sozinho sem parar. Animação só quando algo acontece, de 120 a 300 ms, com `transform` e `opacity`. "Menos movimento", nos Ajustes, corta todas.
2. O olho nunca sai do lugar que a pessoa escolheu e o painel não abre sozinho. A única janela que abre sozinha é o passo a passo, uma vez por versão.
3. Nenhuma informação depende só da cor: tier tem número, perigo tem texto, ligado muda o desenho.
4. Texto de uma linha que não cabe quebra em duas. Reticências só em tabela.
5. Não coube na tela? O painel rola, com o botão "Mais" no pé; a letra só diminui se a pessoa pedir.
6. Sem emoji na interface e sem dica que sirva para um personagem só.
