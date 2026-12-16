# `natal`

| | |
|---|---|
| **Fatia** | `natal` (#25 da Trilha) |
| **Modo** | Front |
| **Parte de** | — |
| **Status** | design aprovado em 16 dez 2026; aprovação final só depois de o dono testar o app em tela (sem merge antes) |
| **Base** | develop @ac067ee |
| **Depende de** | — |
| **Toca em** | `apps/web/src/lib/natal.ts`, `apps/web/src/components/ui/pixel-*`, `apps/web/src/components/ui/tab-bar.tsx`, `apps/web/src/components/ui/alert-frame.tsx`, `apps/web/src/app/shell.tsx`, `apps/web/src/lib/theme.ts`, `apps/web/src/index.css`, `apps/web/src/styles/theme.css`, `docs/design/tokens.css`, `apps/web/src/features/{feed,ranking,group,history,pack}`, `apps/web/src/pages/feed` |

## Produto

### Objetivo
Edição de fim de ano, só visual: durante o período, o app fica natalino (fundo Noite com vermelho, pelúcia e
pisca-pisca no topo, neve), **todo bonequinho usa um gorro de Papai Noel** e os **ícones pixel de 12×12** (reações do
Feed e selos de recorde) também ganham um gorrinho. Na abertura do pacote do Craque, **o pacote vira um presente
de Natal**. Depois do período, tudo volta sozinho
ao normal, sem deploy.

### Quem usa
Todo mundo que abre o app (jogador, admin, convidado com conta). Não há interruptor: ninguém liga nem desliga.

### Regras de domínio
- **Período:** do deploy até **6 jan 2027, 23h59m59s, horário de Brasília** (`2027-01-07T02:59:59.999Z`). Sem data de
  início. A conta é feita com o relógio do aparelho; é regra de **visual** (como o fundo), não de negócio, por isso
  fica no front (`apps/web/src/lib/natal.ts`), com o fim como parâmetro com padrão.
- **Fundo:** durante o período, o fundo é o **Noite com vermelho** para todos, por cima da escolha Gramado/Noite de
  cada um (a escolha não é apagada e volta sozinha depois de 6 jan). Hoje a escolha só existe na vitrine de
  componentes (`/dev/componentes`); nenhuma tela do app muda por isso.
- **Gorro:** opção A, dentro do desenho, nos três desenhos do bonequinho (rosto 12×12, corpo 8×12 e corpo grande
  16×24) e em todos os tamanhos e lugares, inclusive a imagem de compartilhar do pacote. O mesmo gorro vai nos
  **ícones pixel de 12×12**: as reações do Feed (Bola, Bagre, Cartão amarelo, Pipocou e as demais da grade 12×12) e os
  selos de recorde do Ranking e do Perfil (Artilheiro, Garçom, Paredão...). Dono, 16 dez 2026: "só de colocar o
  gorrinho já dá um ar de edição especial". É a camada de acessório
  prevista na E2 ([CONTEXT.md › Bonequinho](../../CONTEXT.md#bonequinho-playeravatar-)), sem coluna no banco.
- **Presente no lugar do pacote** (dono, 16 dez 2026): no período, a abertura do pacote do Craque
  (`features/pack/pack-opening.tsx`) mostra um **presente de Natal** no lugar do pacote dourado: fechado, tremendo e
  abrindo, com a mesma força e os mesmos tempos de hoje. Só visual: o deck, a revelação das cartas, os dados, o
  resultado e o compartilhar não mudam. Depois de 6 jan, volta o pacote de hoje. Com reduzir movimento, segue o mesmo
  caminho curto de hoje. Em volta, também no período: o ícone do aviso "O resultado saiu" no Feed vira o presente,
  a tecla vira **"ABRIR PRESENTE"**, "Toque para abrir" fica igual e o nome para leitor de tela do presente fechado
  vira **"Abrir o presente da rodada N"**. Fora do período, tudo volta a "pacote".
- **Reduzir movimento:** nada natalino anima (neve parada, pisca-pisca aceso e parado).
- Cores de time (anel branco e preto, camisa do time), tecla amarela, cores de identidade dos avisos do Feed e o
  vermelho de perigo (Ausência, remover) **não mudam**. O vermelho de Natal fica em decoração, nunca em controle.

### Design aprovado
Protótipos em `docs/design/prints/natal/prototipo/` (o injetor `natal-inject.js` aplica o tema nas telas reais e é a
referência visual para o DEV; não é código do app):
- `portao-1.png`: gorro, opção A (escolhida) e B;
- `portao-1-tema-v2.png`: 2ª rodada do tema (o dono escolheu a "Noite com vermelho");
- `portao-1-v3.png`: passada geral do impeccable nas telas reais (320, 390 e 430 px, reduzir movimento e neve em zoom).

Peças (todas `aria-hidden`, pixel art em degraus, `shape-rendering: crispEdges`):

| Peça | Onde | Como |
|---|---|---|
| Faixa do topo | Moldura do app logado (`AppShell`), acima do conteúdo, **rola com a página** | Faixa vermelha de 10 px, pelúcia em gomos arredondados (grade de 3 px, sombra creme na ponta) e pisca-pisca em curva (vermelho, ouro, verde, creme) piscando em degraus. O conteúdo desce 26 px |
| Holofote vermelho | Fundo do app | Token `--color-floodlight` vira `rgb(210 0 31 / 44%)` no período |
| Neve caindo | Camada fixa **atrás** do conteúdo | ~34 flocos de 2 e 4 px, opacidade 0,4 a 0,7, queda lenta (9 a 19 s); só aparece nos vãos entre os cards |
| Neve assentada | Um "grande momento" por tela: aviso grande do Feed, card VOCÊ do Ranking, figurinha do Perfil, primeiro card do Histórico | Fica **fora** do card (o VOCÊ do Ranking tem `overflow: hidden` e cortaria a neve) e não acompanha a animação de entrada. Montinhos em escada (vizinhas variam no máximo 1 degrau, grade de 2 px), base reta em cima da borda, cheios nos cantos, vãos onde a moldura aparece, sombra azul-acinzentada (`#a9b8cc`) embaixo e pingentes de 1 px (`#dbe7f5`) descendo pela borda, sem invadir o título |
| Chão | Fixo atrás da barra de abas, 30 px | Duas camadas de dunas baixas (a de trás na sombra azulada); não cobre conteúdo nem a tecla amarela |
| Mini gorro na aba ativa | Barra de abas | Gorro 8×3 em escala 3 no canto da pílula ativa; o resto da barra não muda |
| Selo "FELIZ NATAL!" | Só no Feed, ao lado do título (quebra para a linha de baixo em 320 px) | Vermelho, contorno preto de 2 px, texto branco em Silkscreen 16, estrelinhas pixel |
| Árvore e presentes | Fim do Feed (depois da última resenha) | Árvore 11×14 em escala 4, presentes 8×7 em escala 3 |
| Presente | Abertura do pacote do Craque (fechado, tremendo, abrindo) | Mesmo tamanho do pacote (22×28 em escala 8, 176×224) e as mesmas 6 linhas de cima como tampa, para a animação de hoje (tremer, tampa girando, luz e raios dourados saindo) valer igual. Caixa vermelha (`#d2001f`, brilho `#ff4d5e` nas colunas 1–2, sombra `#8f0016` nas colunas 18–19, contorno preto), fita dourada vertical nas colunas 9–12 e horizontal nas linhas 10–11 (família `--color-gold`, com brilho e sombra), laço dourado em cima da tampa (linhas 0–2) e uma etiqueta creme com contorno preto nas linhas 16–21 (colunas 3–18), onde ficam os textos de hoje "CRAQUE" e "RODADA 12" em tinta escura. Na abertura, a tampa com o laço sai girando como a tampa do pacote |
| Gorro | Todo bonequinho e os ícones pixel 12×12 (reações, selos de recorde) | Rosto e corpo grande: troca as linhas 0 e 1 da cabeça pela copa (`...KKKKKKKww`, `..KRRRRRRrww`) e pinta a faixa na linha 2 (`.KWWWWWWWWK.`), mantendo o cabelo que escapa pelos lados. Corpo 8×12: linha 0 `.RRRRRrw`, linha 1 `.WWWWWW.`. Ícone 12×12: o mesmo do rosto (linhas 0 e 1 só o gorro, faixa na linha 2). Cores: vermelho `#d2001f`, sombra `#8f0016`, pelúcia e pompom `#ffffff` |

### Cenários

| Id | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| C1 | relógio em 16 dez 2026 | `isChristmasSeason(agora)` | `true` | unitário |
| C2 | relógio em 6 jan 2027 23h59m59s (Brasília) | `isChristmasSeason` | `true` | unitário |
| C3 | relógio em 7 jan 2027 00h00 (Brasília) | `isChristmasSeason` | `false` | unitário |
| C4 | fim configurado diferente | `isChristmasSeason(agora, { end })` | respeita o parâmetro | unitário |
| C5 | cada estilo de cabelo (6) × barba | mapa do rosto 12×12 com gorro | linhas 0 e 1 só têm o gorro; linha 2 tem a faixa; abaixo, igual ao sem gorro | unitário |
| C6 | idem | mapa do corpo 16×24 com gorro | idem, deslocado 2 colunas; corpo igual | unitário |
| C7 | idem | mapa do corpo 8×12 com gorro | linha 0 copa, linha 1 faixa; resto igual | unitário |
| C8 | sem gorro (fora do período) | os três mapas | idênticos aos de hoje (os testes de mapa existentes seguem verdes) | unitário |
| C9 | no período, jogador logado | abre o Feed | fundo Noite com holofote vermelho, faixa do topo, selo, neve assentada no aviso grande, árvore no fim, mini gorro na aba, gorro nos avatares | Playwright |
| C10 | no período, fundo salvo "Gramado" | abre o app | fundo Noite com vermelho; `localStorage` continua "gramado" | Playwright |
| C11 | relógio depois de 6 jan (Playwright `clock`) | abre o app | nada natalino, fundo da escolha de cada um, bonequinho sem gorro | Playwright |
| C12 | no período | Ranking, Perfil, Histórico, Times, presença da rodada, VS, votação, pacote do Craque | gorro nos três desenhos onde aparecem; neve assentada só no grande momento da tela | Playwright |
| C13 | no período | gera a imagem de compartilhar do pacote | a carta sai com o gorro | Playwright |
| C14 | `prefers-reduced-motion: reduce` | abre o Feed | nenhum elemento natalino com animação | Playwright |
| C15 | 320, 390 e 430 px | Feed, presença, Times, Ranking, Perfil | sem sobreposição: faixa do topo não cobre título, neve não cobre texto de card, chão não cobre a tecla amarela | Playwright |
| C17 | no período | Feed (reações) e Ranking/Perfil (selos de recorde) | cada ícone 12×12 tem o gorrinho; o nome do ícone para leitor de tela e a contagem não mudam; fora do período, sem gorro | unitário (mapa) + Playwright |
| C18 | 320 px | abre o Feed | selo "FELIZ NATAL!" inteiro (quebra para a linha de baixo do título, sem cortar) | Playwright |
| C19 | no período, resultado saiu | toca em Abrir pacote | o palco mostra o presente fechado (com a etiqueta CRAQUE / RODADA N); ao tocar, treme, a tampa com laço sai girando e a luz sai; depois, as mesmas cartas de hoje, na mesma ordem | Playwright |
| C20 | depois de 6 jan (`page.clock`) | abre o pacote | o pacote dourado de hoje | Playwright |
| C21 | no período, reduzir movimento | abre o presente | o mesmo caminho curto de hoje (sem tremer nem girar) | Playwright |
| C22 | no período, resultado saiu | abre o Feed | o aviso "O resultado saiu" tem o ícone do presente e a tecla "ABRIR PRESENTE"; no palco, o botão se chama "Abrir o presente da rodada N" e o texto "Toque para abrir" segue igual; depois de 6 jan, ícone e textos de "pacote" de hoje | Playwright |
| C16 | leitor de tela | percorre o Feed | nenhuma peça natalina é lida (todas `aria-hidden`); nomes dos avatares iguais aos de hoje | Playwright |

Console sem erros em todas as telas.

## Técnico

### Contrato
Sem mudança (só front).

### Banco (`schema.prisma`)
Sem mudança.

### Domínio
Sem mudança no `packages/domain`. No front:
- `apps/web/src/lib/natal.ts`: `CHRISTMAS_END = new Date('2027-01-07T02:59:59.999Z')`;
  `isChristmasSeason(now: Date, config = { end: CHRISTMAS_END }): boolean`; hook `useChristmas()` (lê o relógio uma
  vez ao abrir; não precisa virar o tema no meio da sessão).
- `pixel-avatar-parts.ts`: `applyHat(map, grid: 'face' | 'body-large' | 'sprite' | 'icon')` e a paleta do gorro; `faceMap`,
  `bodyLargeMap` e `playerSpriteMap` ganham `hat = false` (padrão: igual a hoje). `PixelFace`, `PixelBodyLarge`,
  `PlayerSprite`, os ícones de reação (`REACTION_SPRITE_SIZE = 12`) e de selo de recorde, e o `share-draw` passam `hat` a partir de `useChristmas()` (ou de um parâmetro, no canvas).
- `theme.ts`: `applyBackground` aplica `data-theme="night"` e `data-natal` no período, sem regravar a escolha.

### Tela
- `AppShell`: faixa do topo, neve caindo e chão (componentes `ChristmasTop`, `ChristmasSnow`, `ChristmasGround` em
  `components/ui/christmas.tsx`, carregados só no período para não pesar o JS inicial fora dele).
- `SnowCap` (mesmo arquivo) dentro de `AlertFrame` (aviso grande do Feed), `you-card` (Ranking), `player-card`
  (Perfil) e o primeiro `match-card` (Histórico).
- `TabBar`: mini gorro na aba ativa. Feed: selo ao lado do `h1` e árvore no fim.
- Tokens novos em `docs/design/tokens.css` e `styles/theme.css` (o `theme.test.ts` compara os dois):
  `--color-xmas-red`, `--color-xmas-red-shadow`, `--color-snow`, `--color-snow-shadow`, `--color-ice`,
  `--color-fur-shadow`, `--color-floodlight-xmas`.
- Desenhos: copiar os mapas e as funções de perfil de `docs/design/prints/natal/prototipo/natal-inject.js`
  (`moundProfile`, `snowCap`, pelúcia, dunas, árvore, presentes, estrela) para TS, com sementes fixas.

### Decisões
- Regra de data no front, não no domain: é visual e some sozinha; o fim é parâmetro com padrão.
- Faixa do topo rola com a página (não fixa): não rouba altura útil em 320 px; o título da tela segue no lugar.
- Neve assentada só num grande momento por tela, como a tecla amarela (uma por tela): neve em todos os cards
  virava ruído no Feed, que tem muitos.
- Árvore no fim do Feed, não fixa no rodapé: fixa, ela cobriria conteúdo ao rolar.
- Vermelho de Natal só em decoração; a aba ativa continua creme com mini gorro, para não confundir com o vermelho de
  perigo (Ausência, remover) nem com o vermelho de derrota.
- Sem interruptor do admin e sem migration (dono, 16 dez 2026): por isso a fatia é Front.
- Tela do jogo (`/rodadas/:id/jogo`) sem a faixa do topo: ela tem altura de tela com rolagem interna e a faixa
  mexeria no layout medido. Neve e chão ficam.
- No período o fundo e o holofote vão para o `<html>` e o `body` fica transparente, para a neve caindo
  (`z-index: -1`) aparecer; o `index.html` pinta o `html`.
- Chão com `z-index: 5`, abaixo da barra de abas (`--z-nav` = 10).
- "OSS!" (figurinha de texto de 21 colunas, fora da grade 12×12) fica sem gorro.
- Etiqueta do presente: "CRAQUE / RODADA N" com entrelinha de 16 px, para caber no miolo de 4 linhas.
- No período também viram "presente": "Abrir o presente de novo" (página do resultado) e "Preparando o presente"
  (esqueleto). Coerente com a resposta do dono sobre os textos em volta.
- No fim da abertura, no período, "CARTAS DO PACOTE" vira "CARTAS DO PRESENTE" e a seção se chama "Presente da
  rodada N" para leitor de tela.
- Chão do tamanho da barra de abas (centralizado): em tela larga, de ponta a ponta, ele cobria o texto que rola dos
  lados da barra (QA volta 1).
- O editor do bonequinho (boneco grande e amostras) fica **sem gorro**: ali a pessoa escolhe o cabelo, e o gorro
  esconde o topo dele. A figurinha do Perfil e o resto têm gorro.
- Testes: `test-setup.ts` desliga o Natal por padrão (`useChristmas` falso), para a suíte não depender do dia; os
  testes de Natal ligam explicitamente. O protótipo em `docs/design/prints/natal/prototipo` fica fora do prettier.

## Fora do escopo
- `melhores-do-ano` (#26) e qualquer coisa da confraternização.
- Interruptor por grupo ou por pessoa; tela de configurações.
- Telas fora do app logado (entrar, convite, privacidade) ficam sem tema; o gorro aparece se houver bonequinho.
- Som.

## Perguntas respondidas pelo dono
- Qual gorro? → **Opção A**, dentro do desenho (16 dez 2026).
- Até quando? → **Data fixa até 6 jan**, sem interruptor de admin; a fatia segue Front, sem migration (16 dez 2026).
- Qual tema? → **Noite com vermelho** (2ª rodada), com mais vermelho e cara de edição especial (16 dez 2026).
- Fundo para todos? → **Sim**, por cima da escolha de cada um, que volta depois de 6 jan (16 dez 2026).
- Início? → **A partir do deploy**, termina em 6 jan às 23h59 de Brasília (16 dez 2026).
- Presente no lugar do pacote na abertura? → **Sim**, no período; só visual (16 dez 2026).
- Textos e ícone em volta do presente? → **Sim** (opção 1): ícone do aviso vira o presente, "ABRIR PRESENTE",
  "Abrir o presente da rodada N" para leitor de tela; "Toque para abrir" igual; fora do período, "pacote" (16 dez 2026).
- Selo do Feed? → **"FELIZ NATAL!"** no lugar de "EDIÇÃO DE NATAL" (16 dez 2026).
- Gorrinho nos ícones, reações e selos? → **Sim, fica** (16 dez 2026).
- Aprovação? → o design agradou; o dono **testa o app em tela** antes da aprovação final; sem merge antes (16 dez 2026).
- Neve e passada geral → o dono pediu o impeccable no design de Natal inteiro (16 dez 2026); resultado em
  `portao-1-v3.png`.

## QA
Duas voltas. **VEREDITO: APROVADO** (16 dez 2026). Álbum: `docs/design/prints/natal/album/README.md`.

| Cenário | Resultado | Evidência |
|---|---|---|
| C1–C4 | ✅ | `apps/web/src/lib/natal.test.ts` (fim exato e +1 ms) |
| C5–C8 | ✅ | `apps/web/src/components/ui/pixel-hat.test.ts` (6 cabelos × 5 barbas, três desenhos; sem gorro igual ao de hoje) |
| C9 | ✅ | `album/c09-feed-natal.png`, `c09-feed-fim-arvore-390.png` |
| C10 | ✅ | `album/c10-gramado-salvo-390.png` (`localStorage` continua "gramado") |
| C11 | ✅ | `album/c11-depois-*.png`, `depois-*-390.png` (clock em 8 jan 2027: nada natalino) |
| C12 | ✅ | `album/c12-*-390.png` (presença, montagem, Times, VS, votação, Ranking, Perfil, Histórico, pacote, resultado) |
| C13 | ✅ | `album/c13-compartilhar-natal.png` / `-depois.png` |
| C14 | ✅ | `album/c14-reduzir-movimento-390.png` (0 animações) |
| C15 | ✅ | 320/390/430 e desktop (431–1280) sem sobreposição; `album/sobreposicao-chao-desktop*.png` |
| C16 | ✅ | árvore de acessibilidade igual com e sem Natal, fora os textos de presente |
| C17 | ✅ | `pixel-hat.test.ts` + `album/c17-reacoes-*.png` |
| C18 | ✅ | `album/c18-selo-320.png` |
| C19 | ✅ | `pack-sprites.test.tsx` + `album/c19-presente-*.png` |
| C20 | ✅ | `album/c20-pacote-depois-*.png` |
| C21 | ✅ | `album/c21-presente-reduzido-*.png` |
| C22 | ✅ | `closed-pack.test.tsx`, `result-alert.test.tsx`, `pack-text.test.ts` |
| Volta 1, falha 1: chão cobria texto no desktop | ✅ na volta 2 | `88fc63c`; medido em 431, 768, 1000 e 1280 px (correção só de CSS; o web não tem suíte de ponta a ponta, a prova são as medidas e os prints) |

"Pronto" na raiz verde: web 1088, domain 545, shared 18, api 952 testes; JS inicial 123,1 kB (limite 150).
