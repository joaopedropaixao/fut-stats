# `natal`

| | |
|---|---|
| **Fatia** | `natal` (#25 da Trilha) |
| **Modo** | Front (+ um item de back: o aviso push da release, item 6) |
| **Parte de** | — |
| **Status** | design aprovado em 16 dez 2026; 1º teste do dono ok com pedidos (rodada 2); aprovação final só depois do novo teste em tela (sem merge antes) |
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
| Presente | Abertura do pacote do Craque (fechado, tremendo, abrindo) | Mesmo tamanho do pacote (22×28 em escala 8, 176×224) e as mesmas 6 linhas de cima como tampa, para a animação de hoje (tremer, tampa girando, luz e raios dourados saindo) valer igual. Caixa vermelha (`#d2001f`, brilho `#ff4d5e` nas colunas 1–2, sombra `#8f0016` nas colunas 18–19, contorno preto), fita dourada vertical nas colunas 9–12 e horizontal nas linhas 10–11 (família `--color-gold`, com brilho e sombra), laço dourado em cima da tampa (linhas 0–2) e uma etiqueta creme com contorno preto nas linhas 16–21 (colunas 2–19, ajustado no QA para caber "RODADA 999": de 3 dígitos o número vai na escala 1), onde ficam os textos de hoje "CRAQUE" e "RODADA 12" em tinta escura. Na abertura, a tampa com o laço sai girando como a tampa do pacote |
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
| C23 | no período, resultado com Craque | abre o presente e a página do resultado | carta do Craque com o selo "BOM MENINO" e uma das frases de Natal; a mesma frase em todo aparelho | unitário (frase) + Playwright |
| C24 | no período, resultado com Perna de Pau | abre o presente e a página do resultado | carta do Perna de Pau com o selo "ESTRAGA-NATAL", gorro murcho e remendado sem pompom, nuvenzinha de chuva e uma das frases de Natal | unitário (mapa e frase) + Playwright |
| C25 | no período | gera a imagem de compartilhar do Craque | sai com o selo "BOM MENINO", a frase de Natal e o gorro vermelho (o Perna de Pau não tem imagem de compartilhar, decisão do dono de 20 nov) | unitário + Playwright |
| C32 | no período, várias rodadas | resultado de cada rodada | frase de Natal da lista certa (Craque / Perna de Pau), igual para todo jogador e no compartilhar da mesma rodada, variando entre rodadas; cabe inteira em 320 px e na imagem | unitário + Playwright |
| C33 | no período, resultado com Perna de Pau | abre a página do resultado e a abertura do presente | o bonequinho do Perna de Pau é o duende (pele verde, orelhas, olhos vermelhos, sobrancelha fechada, boca emburrada, braços cruzados no corpo grande, cabelo do jogador, gorro murcho, sem barba), legível como vilão em escala 2 e 3; o avatar dele em outras telas segue normal; fora do período, o de hoje | unitário (mapas) + Playwright |
| C34 | aparelho que nunca viu o `natal-2026`, no período, logado | abre o app | a janela aparece uma vez, com o Papai Noel, o título, o texto e "BORA!"; foco na janela | Playwright |
| C35 | a janela aberta | toca em "BORA!", no X ou aperta Esc | fecha, o foco volta, e ao recarregar ou navegar ela não volta | unitário + Playwright |
| C36 | dois avisos não vistos e valendo | abre o app | só o mais novo aparece; os dois ficam vistos | unitário |
| C37 | depois de 6 jan (`clock`), nunca viu | abre o app | a janela não aparece | unitário + Playwright |
| C38 | outra janela/gaveta ou a abertura do presente na tela, ou tela do jogo | abre o app | a janela não abre por cima; aparece na próxima tela livre | Playwright |
| C39 | 320/390/430 e desktop, reduzir movimento | abre a janela | cabe sem cortar, tecla e X com alvo de 44 px, sem animar com reduzir movimento; leitor de tela anuncia o título | Playwright |
| C40 | sem segredo ou com segredo errado | `POST /api/internal/announce` | 401, nada enviado | integração |
| C41 | segredo certo, título vazio ou longo demais, `url` que não começa com "/" | chama a rota | 400 de validação, nada enviado | integração |
| C42 | segredo certo, 3 assinaturas (uma morta, uma com falha) | chama a rota | envia às vivas com título, texto e `url`; apaga a morta; registra a falha; responde `{ sent, failed, removed }` certos | integração (sender falso) |
| C43 | o workflow | lido | só `workflow_dispatch`; padrões de título e texto; para sem chamar nada se `confirmar` não for `ENVIAR`; usa `TICK_SECRET` e o endereço derivado do `PROD_TICK_URL` | leitura (QA) |
| C44 | partida em 16 dez 2026 23h59 (Brasília), relógio no período | abre o resultado/pacote | pacote dourado, "Abrir pacote", sem selos, sem duende, frases de sempre (o gorro de Papai Noel dos bonequinhos segue) | unitário + Playwright |
| C45 | partida em 17 dez 2026 00h00 (Brasília), relógio no período | abre o resultado/presente | presente, "Abrir presente", selos, duende, frases e imagem de Natal | unitário + Playwright |
| C46 | partida no período, relógio depois de 6 jan | abre o resultado | como antes (pacote, sem selos nem duende) | unitário |
| C26 | depois de 6 jan | as mesmas cartas e imagens | iguais às de hoje (selos e frases de hoje, sem gorro) | unitário + Playwright |
| C27 | no período, no Perfil e na página de um jogador | toca em "Figurinha de Natal" | gera a figurinha 1080×1350 com bonequinho de gorro, apelido, posição, ranking, média e os números do perfil, e abre o compartilhar (ou baixa) | unitário (montagem dos números) + Playwright |
| C28 | goleiro | gera a figurinha | números de goleiro no lugar de gols e assistências | unitário |
| C29 | depois de 6 jan | abre o Perfil e a página do jogador | sem o botão "Figurinha de Natal" | Playwright |
| C30 | no período | rola até o fim do Feed, do Ranking e do Histórico | cena de rodapé (pinheiros, boneco de neve, presentes, bengala) depois do último conteúdo, sem cobrir nada, em 320/390/430 e desktop | Playwright |
| C31 | no período | espera na faixa do topo | bolas penduradas; o trenó atravessa a faixa sem cobrir o título; com reduzir movimento, o trenó não aparece e nada anda | Playwright |
| C16 | leitor de tela | percorre o Feed | nenhuma peça natalina é lida (todas `aria-hidden`); nomes dos avatares iguais aos de hoje | Playwright |

Console sem erros em todas as telas.

### Rodada 2 do dono (16 dez 2026, depois do teste em tela)
O dono testou e aprovou o conjunto; pediu um diferencial a mais. Tudo só no período e só visual, como o resto.

**Regra do resultado de Natal** (dono, 16 dez 2026; data de início escolhida pelo orquestrador, avisada ao dono). Tudo
o que é do **resultado de uma rodada** (presente no lugar do pacote, ícone e textos "presente", selos "BOM MENINO" e
"ESTRAGA-NATAL", duende, nuvem de chuva, frases de Natal e a imagem de compartilhar do Craque) só vale se a **partida**
for a partir de **17 dez 2026, 00h00 de Brasília** (`CHRISTMAS_RESULTS_START` = `2026-12-17T03:00:00.000Z`, parâmetro
com padrão, comparado com a data da partida da rodada, não com a do fechamento da votação) **e** o relógio ainda
estiver no período (até 6 jan 23h59). Resultado de partida anterior fica exatamente como antes: pacote, textos, Perna
de Pau e frases de sempre. O resto do tema (fundo, gorros nos bonequinhos, cenário, figurinha do Perfil, janela de
novidades) continua global.

**1. Craque "bom menino" e Perna de Pau "Estraga-Natal".** Vale no resultado da votação, na abertura do presente
(cartas) e na imagem de compartilhar. Dados, deck, ordem e regras não mudam.
- **Craque:** a carta ganha o selo **"BOM MENINO"** (vermelho, contorno preto, Silkscreen 16) e a frase de impacto vira
  uma das **frases de Natal do Craque** (abaixo). O gorro vermelho de sempre.
- **Perna de Pau:** vira o **"ESTRAGA-NATAL"**, um vilão de Natal **original** (nome e desenho nossos; nada de personagem
  de terceiros, nem nome, falas, cor de pele ou traços reconhecíveis de algum). Proposta de nome e texto, para o dono
  vetar no teste:
  - rótulo da carta "PERNA DE PAU" segue, com o selo **"ESTRAGA-NATAL"** (cinza-chumbo `#3b4047`, texto creme);
  - frase: uma das **frases de Natal do Perna de Pau** (abaixo), além do selo;
  - desenho: o próprio bonequinho do jogador com um **gorro murcho e remendado** no lugar do vermelho (copa cinza
    `#737a84` com contorno preto e sombra `#454a52`, faixa creme-suja `#d8cdb0` para contrastar com cabelo grisalho,
    remendo marrom `#b07a35` de 2 px, ponta caída de 2 px **sem pompom**; cores ajustadas depois do QA para ficar legível
    em escala 2), e uma **nuvenzinha de chuva pixel** cinza em cima da carta (no lugar de estrelas), parada com reduzir
    movimento. A madeira da carta de hoje fica.
- **Duende rabugento** (dono, 16 dez 2026, opção A, desenho aprovado em
  `docs/design/prints/natal/prototipo/portao-duende.png`, gerado por `gen-duende.mjs`): no período, o bonequinho do
  Perna de Pau, **só no resultado e na abertura do presente** (todas as escalas), vira um duende nosso. Pele verde
  `#5fa040` com sombra `#3d7a2a`, orelhas pontudas nas colunas da borda, olhos vermelhos `#ff3b3b`, sobrancelha fechada
  (barra que desce no meio), boca emburrada (cantos para baixo) e, no corpo grande, braços cruzados no peito. Fica o
  cabelo do jogador e o gorro murcho e remendado; a barba sai; a camiseta é a da carta de hoje. Sem pelo, sem focinho,
  sem sorriso, sem gorro vermelho, sem nome ou fala de personagem de terceiros. Critério: quem olha vê um **vilão de
  cara**, sem ler o selo, inclusive na escala 2 da página do resultado. O avatar dele no resto do app não muda.
- **Frases de Natal** (dono, 16 dez 2026: "algumas frases especiais de natal [...] quando sai o resultado"), só no
  resultado (página do resultado, abertura do presente e imagem de compartilhar do Craque); a votação não muda. Tom de
  resenha, leve, sem ofender. Escolha estável pela rodada e pelo jogador, como hoje: a mesma rodada mostra a mesma frase
  para todo mundo, inclusive no compartilhar; varia entre rodadas. Todas cabem em 320 px e na imagem.
  - Perna de Pau: "Ganhou arroz com uva-passa" (do dono), "Ganhou um par de meias", "Jogou igual pisca-pisca: só
    funcionou metade", "Tirou o próprio nome no amigo secreto", "Sobrou pra lavar a louça da ceia", "Foi pra lista dos
    malcriados".
  - Craque: "Ficou com a coxa do peru", "Ganhou o primeiro pedaço da rabanada", "Foi o presente do time", "Papai Noel
    está orgulhoso", "Foi um bom menino e ganhou presente", "Presente merecido".
  - "Chester" da sugestão virou "peru" (é nome de marca).
- Leitor de tela: os nomes das cartas seguem os de hoje ("Craque", "Perna de Pau"), com o selo lido junto.

**2. Figurinha de Natal "Natal 2026".** Edição limitada para mandar no WhatsApp, com os números que a API já entrega
no perfil do jogador (sem back): o bonequinho de gorro em corpo grande, apelido, posição, posição no ranking e média, e
jogos, vitórias, gols, assistências e Craques. Moldura vermelha com pelúcia em cima, neve, estrelinhas e o selo
**"EDIÇÃO LIMITADA · NATAL 2026"**.
- Onde: botão **"Figurinha de Natal"** (contorno, não amarelo) no Perfil (a sua) e na página do jogador do Ranking (a de
  qualquer um), só no período.
- Como: gera a imagem em canvas (como a de compartilhar do pacote, 1080×1350) e abre o compartilhar do aparelho
  (`navigator.share` com arquivo); sem suporte, baixa o PNG. Mesma regra de nome de arquivo e de erro da imagem do
  pacote.
- Goleiro (quem tem jogos no gol): troca gols e assistências por "sem sofrer gol" e "gols sofridos".

**3. Mais cenário.** Referência de estilo só (kits "Christmas Pixel Game UI Kit" e "Frostwood Winter UI Kit" do
itch.io): todos os mapas desenhados do zero, sem baixar, copiar ou decalcar nada deles.
- **Fim das páginas:** uma cena de rodapé (pinheiros nevados de 3 tamanhos, boneco de neve com cachecol vermelho,
  presentes e bengala doce) no fim do Feed (maior, no lugar da árvore sozinha), do Ranking e do Histórico. Sempre
  depois do último conteúdo, nunca fixa.
- **Faixa do topo:** bolas de Natal penduradas (vermelha, ouro, verde) entre as lâmpadas, e um **trenó com renas em
  silhueta** que atravessa a faixa a cada ~40 s (8 s de travessia, em degraus). Não entra na tela do jogo.
- **Brilho:** a estrela das árvores pisca em degraus; neve caindo ganha poucos flocos maiores (6 px) em forma de
  floco pixel.
- Tudo `aria-hidden`; com reduzir movimento, nada anda (o trenó não aparece); sem sobreposição em 320/390/430 e
  desktop; não cobre texto nem a tecla amarela; JS inicial dentro do limite (as peças novas carregam com o pedaço do
  Natal).

**5. Janela de novidades (reaproveitável) com o recado do Papai Noel** (dono, 16 dez 2026, antes do merge).
- **Molde para as próximas releases:** um aviso é um dado em `apps/web/src/features/news/announcements.ts`:
  `{ id, title, body, art, cta, until? }` (`art` é o desenho pixel; `until` é a data final opcional). Para a próxima
  release, basta acrescentar um aviso com outro `id`. Fica documentado no `CONTEXT.md` ("Janela de novidades").
- **Quando aparece:** uma vez por aparelho, na primeira abertura do app logado depois do deploy (o "já vi" de cada
  `id` fica no `localStorage`; só front, decisão do orquestrador avisada ao dono). Fecha no botão ou no X (e no Esc) e
  não volta. Com mais de um aviso não visto e ainda valendo, só o mais novo aparece (os outros ficam como vistos).
  Aviso com `until` vencido não aparece.
- **Não briga:** não abre por cima de outra janela, gaveta ou da abertura do presente/pacote, nem na tela do jogo ao
  vivo; espera a próxima tela livre.
- **Este aviso (`natal-2026`):** `until` = fim do Natal (`CHRISTMAS_END`). Desenho: um **Papai Noel pixel nosso**, do zero,
  no traço dos bonequinhos, com cara de quem está dando um recado (mão levantada, boca aberta). **Desenho aprovado pelo
  dono (17 dez 2026, `docs/design/prints/natal/prototipo/gen-santa.mjs` e `portao-santa.png`):** 20 colunas × 23 linhas (o
  corpo no traço de 16×24 e 4 colunas a mais para o braço; o protótipo tem 23 linhas), cabeça de 12 de largura com gorro
  e pompom, barba branca, boca aberta, ombros em linha, braço direito que sobe, dobra no cotovelo, punho branco e mão
  aberta, braço esquerdo relaxado com a mão na cintura, cinto com fivela e botas marrons `#4a2c17`. **Aceno:** a janela
  alterna dois quadros (A e B: a mão e o antebraço, linhas 2 a 10, uma coluna para a direita) em degraus a cada ~1 s,
  sem suavizar; com reduzir movimento fica parado no quadro A (`SANTA_A` e `SANTA_B` em `features/news/santa-art.ts`).
  Texto:
  - título: "HO HO HO! O NATAL CHEGOU NO APP!";
  - texto: "Passei aqui pra avisar: o Fut Stats entrou no clima! Todo mundo ganhou gorro, o pacote virou presente e
    ainda tem figurinha de Natal pra mandar no grupo: é só ir no Perfil e tocar em "Figurinha de Natal". Ah, e quem for o próximo Perna de Pau que se prepare... Pra quem
    não foi bonzinho, não vai ter presente. Eu trouxe outra coisa. Feliz Natal!" (texto final do dono, 16 dez 2026);
  - botão: "BORA!" (tecla amarela, a única da janela).
  - a janela **não mostra o duende nem cita "Estraga-Natal"**: a surpresa fica para o resultado (dono, 16 dez 2026).
- **Visual:** janela no estilo das gavetas e grandes momentos do app (contorno de 3 px, sombra dura), cabe em 320 px
  sem rolar a página por trás; entrada em degraus; com reduzir movimento, aparece sem animar.
- **Acessibilidade:** `role="dialog"` com `aria-modal` e título ligado; foco vai para a janela e volta ao fechar;
  Esc fecha; o desenho é `aria-hidden`.

**6. Aviso push da release (manual)** (dono, 16 dez 2026; desenho do orquestrador, avisado ao dono). Uma notificação
curta, disparada **só à mão**, para convidar o pessoal a abrir o app quando a release entrar. Sem migration.
- **Rota interna** `POST /api/internal/announce`, protegida pelo `TickSecretGuard` (o mesmo `TICK_SECRET` das outras
  rotas internas). Corpo validado pelo schema `announcePushInputSchema` do `shared`: `{ title: string (1–60),
  body: string (1–160), url?: string (caminho interno começando com "/", padrão "/") }`. Manda para **todos** os
  aparelhos com avisos ligados (`PushSubscription`), pelo caminho de push que já existe (o mesmo sender), apaga
  assinatura morta (404/410) e registra falhas como os outros envios. Responde `{ sent, failed, removed }`.
  Tocar no aviso abre o app no `url` (lá aparece a janela de Natal).
  - Erros: sem segredo ou segredo errado → 401 (como as outras internas); corpo inválido → 400 com o código de
    validação de sempre.
- **Workflow do GitHub** `.github/workflows/aviso-release.yml`, **só `workflow_dispatch`**, com entradas `titulo`
  (padrão "Ho ho ho! O Natal chegou"), `texto` (padrão "Tem novidade no app. Entra pra dar uma olhada!") e
  `confirmar` (tem que digitar `ENVIAR`, senão o job para sem chamar nada). Usa os segredos que o despertador já usa
  (`TICK_SECRET`; o endereço sai do `PROD_TICK_URL` trocando `/tick` por `/announce`). Nada automático: não roda em
  push, deploy, staging, preview nem CI.
- **Roteiro de release** (`docs/deploy.md`): depois que a release estiver no ar e a API respondendo, rodar o
  workflow "Aviso da release" **uma vez**.
- Ninguém envia aviso de verdade (nem no desenvolvimento, nem em produção) sem o ok do dono. No teste, o sender é falso.

**4. Retrospectiva** (tipo Spotify/YouTube): fica para depois, junto do `melhores-do-ano` (#26). Só registrada no
roadmap.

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
- Perna de Pau segue sem imagem de compartilhar (`canShareCard`, decisão do dono de 20 nov 2026): o Natal da imagem
  vale só para o Craque. Na imagem, o selo "BOM MENINO" fica dentro da faixa de baixo da moldura.
- Selos "BOM MENINO" e "ESTRAGA-NATAL" são lidos junto com o nome da carta; a nuvem de chuva é `aria-hidden`.
- Figurinha: "Ranking 8" (a fonte pixel não tem "º"); perfil sem jogos sai com zeros e "-" na média.
- Tempo da carta do Perna de Pau na abertura igual ao do Craque (dono, 16 dez 2026; vale sempre, não só no Natal): 4,75 s
  para quem não é Craque nem Perna de Pau, 4 s nos outros casos; nunca menos que o Craque (`f35bbbe`, ver
  `docs/specs/pacote-do-craque.md`).
- Janela de novidades: o "já vi" fica em `fut-stats:novidades-vistas` (lista de ids) e é gravado ao mostrar (recarregar
  com a janela aberta não a traz de volta); a página do resultado e a tela do jogo bloqueiam a janela pela rota (quem
  chega direto no resultado vê a janela na próxima tela livre); a janela e o Papai Noel carregam num pedaço separado.
- Aviso da release: o push ganha o tipo `ANNOUNCEMENT`; o `url` também recusa `//` e `/\` (máx. 500); sem VAPID a
  rota responde 503 `PUSH_DISABLED` (o job fica vermelho em vez de fingir que mandou); o POST do workflow não tem
  retry, para o aviso não chegar em dobro; o botão "Run workflow" só aparece com o workflow na branch padrão do
  GitHub (passo R7d do `docs/deploy.md`).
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
- Rodada 2 (16 dez 2026, depois do teste): Craque "bom menino" com presente, Perna de Pau como um vilão de Natal
  **original** (nada de personagem de terceiros), figurinha de Natal com os números, mais cenário com árvores
  (referência de estilo nos kits do itch.io, desenhos do zero); retrospectiva fica para o `melhores-do-ano`.
- Selo do Feed? → **"FELIZ NATAL!"** no lugar de "EDIÇÃO DE NATAL" (16 dez 2026).
- Gorrinho nos ícones, reações e selos? → **Sim, fica** (16 dez 2026).
- Aprovação? → o design agradou; o dono **testa o app em tela** antes da aprovação final; sem merge antes (16 dez 2026).
- Neve e passada geral → o dono pediu o impeccable no design de Natal inteiro (16 dez 2026); resultado em
  `portao-1-v3.png`.

## QA
Oito voltas (1–2 na rodada 1; 3–4 na rodada 2 do dono; 5 no duende; 6 na janela de novidades e no aviso da release; 7–8 na regra do resultado por data da partida). **VEREDITO: APROVADO** (16 dez 2026). Álbum: `docs/design/prints/natal/album/README.md`.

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

| C23–C32 (rodada 2) | ✅ na volta 4 | `album/r2-*` (README, seções Volta 3 e Volta 4); testes em `impact-phrase.test.ts`, `pixel-hat.test.ts`, `xmas-cards.test.tsx`, `share-legend.test.ts`, `features/natal/sticker-*.test.ts`, `christmas-art.test.ts` |
| Volta 3, falha 1: gorro murcho ilegível em escala 2 no resultado | ✅ na volta 4 | `842ea16`; `album/r2-c24-gorro-escala2-*.png` |
| Volta 3, falha 2: til do apelido na neve da figurinha | ✅ na volta 4 | `8c4b4ed`; `album/r2-c27-til-inteiro-*.png` |

| C33 (duende) | ✅ na volta 5 | `af6ae0a`; `pixel-villain.test.ts`, `xmas-cards.test.tsx`; `album/r3-c33-*` (README, seção Volta 5) |
| C34–C43 (janela de novidades e aviso da release) | ✅ na volta 6 | `features/news/*.test.ts`, `apps/api/src/internal/announce.spec.ts`; `album/r4-*` |
| C44–C46 (resultado de Natal por data da partida) | ✅ na volta 8 | `lib/natal.test.ts`, `natal-result.test.tsx`, `pack-opening-natal.test.tsx`, `xmas-cards.test.tsx`; `album/r5-*`, `album/r6-*` |
| Volta 7: selo e nuvem em partida antiga; etiqueta com rodada de 2 dígitos; ids de cenário | ✅ na volta 8 | `1db7d64`, `57a11eb` |

Rodada 1: "pronto" na raiz verde: web 1088, domain 545, shared 18, api 952 testes; JS inicial 123,1 kB (limite 150).
