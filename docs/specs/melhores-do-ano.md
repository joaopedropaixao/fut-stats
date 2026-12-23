# `melhores-do-ano`

| | |
|---|---|
| **Fatia** | `melhores-do-ano` (#26 da Trilha), em duas: **26a `premios-votacao`** (Par, este PR) e **26b `premios-revelacao`** (Front, PR seguinte) |
| **Modo** | 26a Par · 26b Front |
| **Parte de** | — |
| **Status** | 26a aprovado em 19 dez 2026 (Portão 1) · 26b aprovado em 19 dez 2026 (Portão 1b, opção A); rodada de design da 26b (`portao-1c.png`) aprovada em 22 dez 2026, sem ajustes; 26b em modo Front; **volta 2** (ritmo e Seleção, `index-2.html` @61d3080) aprovada em 23 dez 2026 |
| **Base** | develop @762026e (26a) · develop @6fd69e3 (26b) · develop @5846709 (26b volta 2) |
| **Depende de** | `recordistas`, `tipos-de-jogador`, `convidados`, `pacote-do-craque`, `pwa-e-push` |
| **Toca em** | 26a: `schema.prisma` (models novos `SeasonAwards`, `SeasonAwardsCategory`, `SeasonAwardsBallot`, `SeasonAwardsPick`, `SeasonAwardWinner`; enum `SeasonAwardCategory`; relações de volta em `Group` e `Membership`), `packages/domain/src/season/`, `packages/domain/src/season-awards/`, `packages/domain/src/notifications/`, `packages/shared/src/season-awards.ts`, `packages/shared/src/push.ts`, `apps/api/src/season-awards/`, `apps/api/src/internal/`, `apps/api/src/push/`, `apps/web/src/features/season-awards/`, `apps/web/src/features/feed/` (card do Início), rotas do web. 26b: `apps/web/src/features/season-awards/reveal/`, reuso de `apps/web/src/features/pack/`; volta 2 também `docs/design/DESIGN.md` (exceção de tempo) |

Protótipos: `docs/design/prints/melhores-do-ano/prototipo/portao-1.png` (Portão 1: votação e a primeira ideia de
revelação, telas 1 a 4 valem para a 26a) e `portao-1b*.png` (revelação, esperando o dono). Gerados por `gen.mjs` /
`gen-1b.mjs`; não são código do app. Rodada de design da 26b: `portao-1c.png` (gerador `gen-1c.mjs`): os 14
pacotinhos, as entradas quadro a quadro, as cartas abertas de cada identidade (empate, vaga de 2, sem votos, ninguém,
VOCÊ!, apelido de 10 letras), o liberar todos, o trancado e a imagem 1080×1350.

## Produto

### Objetivo
Fechar a **Temporada 1 (2026)** com uma premiação: os prêmios que saem dos números do app e os escolhidos pelo grupo
numa votação aberta uma semana antes da confraternização. Na festa, o admin libera a premiação e o grupo abre um
pacotinho por prêmio, chamando o premiado para receber o prêmio e tirar foto.

### Por que duas fatias
A votação precisa estar em produção **uma semana antes** da festa; a revelação só **no dia**. A 26a faz o banco, as
regras, a votação e **as rotas de liberar e de ler o resultado**; a 26b é só tela (Front). Mesma equipe, em sequência.

### Quem usa
- **Admin da pelada:** configura e abre a votação, adia ou encerra, vê "X de Y votaram" e quem falta (nunca o voto) e,
  na festa, **libera** os prêmios.
- **Jogador ativo com conta (mensalista ou avulso):** vota, muda o voto até fechar e, liberado, abre os pacotinhos.
- **Convidado (sem conta) e inativo:** não votam e não veem a tela. Podem ser votados (ver regras).

### Regras de domínio

**Temporada (sem implementar a fatia 28):**
- A premiação é **de uma temporada**: `season` = o **ano** (2026). A rodada entra pela **data marcada** (`scheduledAt`),
  no fuso de Brasília; só conta rodada `CLOSED` (como o ranking). Rodadas de janeiro de 2027 **não** entram na Temporada 1.
- Número da temporada ("Temporada 1") = `season − ano da primeira rodada do grupo + 1` (sem rodada: 1).
- **Encaixe com a fatia 28 `temporadas`:** aqui o Ranking, os Recordes e o Perfil **não** mudam (continuam "desde o
  início"). A premiação só **filtra a temporada** ao apurar e **grava** os vencedores (`SeasonAwardWinner`): é o
  "fechamento congelado" que a seção Temporadas do roadmap previa. As funções `seasonOf`, `seasonRange` e `seasonNumber`
  nascem em `packages/domain/src/season/` e a 28 as reaproveita. Uma premiação por grupo e temporada, reaproveitável todo
  ano sem código novo.

**Prêmios dos números (6, sem Perna de Pau):**
- Artilheiro (`TOP_SCORER`), Garçom (`TOP_ASSISTS`), Paredão (`TOP_GOALKEEPER`, gols sofridos por jogo, menor é melhor),
  Mais vitórias (`MOST_WINS`), Mais Craques (`MOST_MVPS`): as regras de `records()` (CONTEXT.md › Recordes e selos) com as
  estatísticas **da temporada**; o mínimo do Paredão é `minRatedGames(rodadas encerradas da temporada)`.
- **Melhor nota** (`BEST_RATING`): o **1º do Ranking da temporada** (média de todas as rodadas com nota, mínimo
  `minRatedGames`, como o Ranking). Grava o **pódio** (1º, 2º e 3º com a média): a carta mostra o pódio com o foco no 1º;
  **o prêmio é só do 1º** (o 2º e o 3º aparecem como pódio, sem prêmio).
- Os outros 5 gravam também o pódio (posição ≤ 3), para a carta poder mostrar "2º e 3º" pequeno se a 26b quiser; o
  prêmio é de quem está em 1º.
- **Quem entra:** `recordEligible` (mensalista ativo; avulso, e o convidado, que é avulso, só com `casualsInRanking`).
- **Empate em 1º:** todos levam. Prêmio sem ninguém (ex.: ninguém com jogos suficientes no gol) fica sem vencedor.

**Prêmios da votação** (padrão; o admin pode mudar, ver "Configurações"):

| Categoria | Escolhas padrão | Quem pode ser votado |
|---|---|---|
| `GOALKEEPER` Melhor goleiro | 1 | posição principal Goleiro |
| `DEFENDERS` Melhores zagueiros | 2 | posição principal Zagueiro |
| `WINGERS` Melhores alas | 2 | posição principal Ala |
| `MIDFIELDER` Melhor meio-campo | 1 | posição principal Meio |
| `FORWARD` Melhor atacante | 1 | posição principal Atacante |
| `CASUAL_OF_THE_YEAR` Avulso do Ano | 1 | só **avulsos** (o convidado é avulso e entra; mensalista não) |
| `BREAKTHROUGH` Revelação do Ano | 1 | qualquer candidato (mensalistas e avulsos juntos) |
| `PLAYER_OF_THE_YEAR` Craque do ano | 1 | qualquer candidato |

- As 5 de posição formam o **time da temporada** (formação do app; com vagas mudadas pelo admin, o time mostra quantos
  forem).
- **As duas menções** (dono, 19 dez 2026: "uma pessoa que merece ser lembrada, que não foi a melhor da posição"), 100%
  votação, sem cálculo nenhum: **Avulso do Ano** (só avulsos concorrem) e **Revelação do Ano** ("quem mais evoluiu";
  mensalistas e avulsos concorrem juntos). O critério de candidatos é um campo do domínio (`candidates: 'POSITION' |
  'ANY' | 'CASUAL'`). Nenhuma das duas tem tratamento especial na revelação: só o Craque do ano tem.
- **Quem vota:** membro **ativo e com conta** (`expectedVoters` da rodada), mensalista ou avulso; não precisa ter jogado.
- **Candidato:** membro **ativo** com pelo menos **1 rodada encerrada jogada na temporada**, de qualquer tipo (inclusive
  convidado), pela **posição principal** nas categorias de posição. Ninguém vota em si mesmo.
- **O voto é um pacote:** todas as categorias ligadas preenchidas, com o número exato de escolhas, sem repetir jogador
  dentro da categoria. Categoria sem candidato (sem contar o próprio votante) fica fora da cédula dele; com menos
  candidatos que as escolhas, a cédula pede `min(escolhas, candidatos)`. Pode mudar até
  fechar; o último envio vale.
- **Anonimato:** nenhuma rota devolve o voto de outra pessoa, nem ao admin. Todos veem "X de Y votaram"; o admin vê quem falta.
- **Apuração:** mais votos vence. Empate (inclusive na fronteira das vagas): 1) maior média do Ranking da temporada
  (`null` por último); 2) mais jogos na temporada; 3) persistindo, **dividem** (todos os empatados entram).
- **Pouca gente votando** (borda): sem quórum; vale quem votou. Categoria sem voto fica sem vencedor ("sem votos").

**Configurações da votação (o admin edita, sem engessar):**

| O quê | Quando pode mudar |
|---|---|
| Prazo (abrir com ele, adiar, encerrar antes) | ao abrir e enquanto `VOTING` |
| Quais categorias entram (as 8 da votação **e** os 6 dos números, cada uma ligada ou desligada) | ao abrir e enquanto ninguém votou; depois do 1º voto, só os 6 dos números |
| Quantas escolhas por categoria da votação (1 a 3) | ao abrir e enquanto ninguém votou |

**Não é configurável:** quem vota, quem pode ser votado, o desempate, o anonimato e a ordem de liberação (fixa no domínio,
`SEASON_AWARD_REVEAL_ORDER`: os 6 dos números, o time da goleira ao ataque, o Avulso do Ano, a Revelação do Ano e, por
último, o Craque do ano: 14 pacotinhos). Os nomes também não (vêm de `SEASON_AWARD_LABELS`).
Padrão: tudo ligado; prazo sugerido de 7 dias (mínimo 1 hora, máximo 30 dias a partir de agora).

**Abertura, fechamento e liberação:**
- **O admin abre à mão**, com as configurações. Uma premiação por grupo e temporada; só para temporada que já começou
  (`season <= ano de agora`, Brasília).
- **Fecha** no prazo, ou antes quando o admin encerra. **Não fecha** quando todos votam. O prazo vale pela hora: quem abre a
  tela depois do prazo (`GET`) fecha, o voto depois do prazo é recusado (409) e fecha, e o despertador (`tick`) também
  fecha. A revelação é manual, então o atraso do despertador não atrapalha.
- **Ao fechar** (numa transação, com trava por grupo): apura a votação, calcula os prêmios dos números com os dados daquele
  momento e grava tudo em `SeasonAwardWinner`. Dali em diante o resultado não muda.
- **Liberar (na festa):** só o admin, só com a votação fechada. A rota libera **um prêmio** (`category`) ou **todos os que
  faltam** (sem `category`). O dono escolheu a opção A no Portão 1b: o admin libera um por vez, na ordem, com "liberar
  todos" como escape. Cada categoria grava o seu `revealedAt`. A primeira liberação dispara o push `AWARDS_REVEALED`. **Antes de
  liberar, ninguém (nem o admin) vê vencedor**; o resultado só traz as categorias liberadas, as outras vêm trancadas.

**Avisos:**
- **Card no Início** (`GET .../season-awards/current`): "Melhores do ano: votação aberta" (prazo, "X de Y votaram", VOTAR
  ou "Mudar voto"), "Votação encerrada: prêmios na confraternização" e "Liberou a premiação dos melhores do ano" (até 14
  dias depois da primeira liberação).
- **Push:** `AWARDS_OPENED` (quem vota) e `AWARDS_REVEALED` (todos os ativos, uma vez, na primeira liberação). O texto não
  diz quem ganhou. Corte nº 1 se o prazo apertar (fica o card do Início).

**Revelação (26b):** ver a seção "Revelação (26b)" abaixo.

### Prazos (relativos à data da festa, D)
| Quando | O quê |
|---|---|
| D − 9 | 26a na `develop` e release em produção (votação) |
| D − 7 | o admin abre a votação (prazo sugerido: D − 1, 23h59) |
| D − 3 | 26b na `develop` e release em produção (revelação) |
| D | o admin libera os prêmios na festa |

### Cenários da 26a
Os testes levam o id no nome.

| Id | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| V1 | rodadas encerradas em 2026 e em jan 2027 | estatísticas da temporada 2026 | só as de 2026 pela data marcada em Brasília (31 dez 23h30 conta; 1 jan 00h30 não) | unitário |
| V2 | 1ª rodada do grupo em 2026 | `seasonNumber(2027, 2026)` / grupo sem rodada | 2 / 1 | unitário |
| V3 | membros de vários tipos | candidatos por categoria | ativos com ≥ 1 jogo encerrado na temporada, pela posição principal; convidado entra; inativo e quem não jogou não; `ANY` ignora posição; `CASUAL` só avulsos | unitário |
| V4 | cédula sem uma categoria, com 1 zagueiro, voto em si, candidato inválido, repetido, categoria desligada | `validateAwardsBallot` | `MISSING_CATEGORY`, `WRONG_PICK_COUNT`, `SELF_VOTE`, `NOT_A_CANDIDATE`, `DUPLICATE_PICK`, `UNKNOWN_CATEGORY` (todos de uma vez) | unitário |
| V5 | empate na 2ª vaga de zagueiro | apura | desempata pela média da temporada, depois jogos; persistindo, os empatados dividem | unitário |
| V6 | categoria sem votos / sem cédula nenhuma | apura | sem vencedor | unitário |
| V7 | estatísticas da temporada | prêmios dos números | os 5 dos Recordes + Melhor nota (1º do ranking da temporada, mínimo de rodadas), pódio gravado, empate em 1º leva todos, só `recordEligible` | unitário |
| V8 | configurações | `validateAwardsConfig` | prazo no passado, < 1 h ou > 30 dias → `INVALID_DEADLINE`; escolhas fora de 1 a 3 → `INVALID_PICKS`; nenhuma categoria ligada → `NO_CATEGORIES` | unitário |
| V9 | admin | `POST .../open` com o padrão | 201, `VOTING`, categorias padrão, push `AWARDS_OPENED` a quem vota | integração |
| V10 | jogador / config inválida / segunda abertura / temporada futura | abre | 403 `NOT_ADMIN` / 400 com o código / 409 `AWARDS_ALREADY_OPEN` / 400 `SEASON_NOT_STARTED` | integração |
| V11 | votação aberta | jogador manda a cédula, depois outra | 200; vale a última; "X de Y" conta 1 | integração |
| V12 | inativo / usuário de outro grupo | lê ou vota | 404 | integração |
| V13 | prazo vencido, ninguém fechou | `PUT .../ballot` | fecha (`DEADLINE_PASSED`), grava os vencedores e responde 409 `AWARDS_CLOSED` | integração |
| V14 | prazo vencido | `GET` e `tick` ao mesmo tempo | um fechamento só, vencedores gravados uma vez | integração |
| V15 | admin, votação aberta | `PATCH` prazo; `PATCH` categorias sem votos; `PATCH` categorias com 1 voto | 200; 200; 409 `AWARDS_HAS_BALLOTS` (só os dos números podem mudar) | integração |
| V16 | admin | `POST .../close` | `CLOSED` com `ADMIN_CLOSED` | integração |
| V17 | fechada, nada liberado | `GET .../result` (jogador e admin) | 200 com todas as categorias trancadas, nenhum vencedor | integração |
| V18 | fechada | admin `POST .../reveal { category: TOP_SCORER }`, depois sem `category` | 1ª: só o Artilheiro aberto, push `AWARDS_REVEALED` uma vez; 2ª: todas abertas, sem push de novo | integração |
| V19 | jogador / votação aberta / já liberada | `POST .../reveal` | 403 / 409 `AWARDS_NOT_CLOSED` / 409 `AWARD_ALREADY_REVEALED` | integração |
| V20 | qualquer rota | resposta | nunca traz o voto de outra pessoa (só o meu e a contagem; o admin vê quem falta) | integração |
| V21 | votação aberta | jogador abre o Início | card com prazo, contagem e VOTAR; já votou: "Mudar voto"; fechada: "prêmios na confraternização" | Playwright |
| V22 | jogador | vota passo a passo (toque no rosto; zagueiros pedem 2; VOLTAR) e envia | "Voto enviado!" com o resumo | Playwright |
| V23 | admin | configura (liga/desliga, vagas), abre, vê "X de Y" e quem falta, adia, encerra | estados certos; depois do 1º voto as categorias da votação ficam travadas com o aviso | Playwright |
| V24 | jogador sem candidato numa categoria / convidado na lista | cédula | categoria some; convidado com o selo CONVIDADO | Playwright |

Todas as telas: 320 a 430 px sem sobreposição, desktop em coluna centralizada, toque ≥ 44 px, todo card com borda
grossa, sombra dura e entrada curta; textos de UI em português.

## Técnico

### Contrato (26a; `packages/shared/src/season-awards.ts`)
Rotas sob `/api/groups/:groupId/season-awards`. Membro **ativo** do grupo; senão 404. `season` = ano (inteiro).

| Método | Rota | Quem | Request | Response | Erros |
|---|---|---|---|---|---|
| `GET` | `/current` | membro | — | `SeasonAwardsSummary \| null` (para o card do Início) | — |
| `GET` | `/:season` | membro | — | `SeasonAwardsView` | 400 `INVALID_SEASON` |
| `POST` | `/:season/open` | admin | `OpenSeasonAwardsInput` | `SeasonAwardsView` (201) | 403 `NOT_ADMIN`, 400 `INVALID_DEADLINE`/`INVALID_PICKS`/`NO_CATEGORIES`/`SEASON_NOT_STARTED`, 409 `AWARDS_ALREADY_OPEN` |
| `PATCH` | `/:season` | admin | `UpdateSeasonAwardsInput` (todos opcionais) | `SeasonAwardsView` | 403, 400 (os mesmos), 409 `AWARDS_NOT_OPEN`/`AWARDS_CLOSED`/`AWARDS_HAS_BALLOTS` |
| `PUT` | `/:season/ballot` | votante | `SubmitAwardsBallotInput` | `SeasonAwardsView` | 409 `AWARDS_NOT_OPEN`/`AWARDS_CLOSED`, 403 `NOT_A_VOTER`, 400 `{ code, message, issues[] }` (códigos de V4) |
| `POST` | `/:season/close` | admin | — | `SeasonAwardsView` | 403, 409 `AWARDS_NOT_OPEN`/`AWARDS_CLOSED` |
| `POST` | `/:season/reveal` | admin | `{ category?: SeasonAwardCategory }` | `SeasonAwardsResult` | 403, 409 `AWARDS_NOT_CLOSED`/`AWARD_ALREADY_REVEALED`, 400 `UNKNOWN_CATEGORY` |
| `GET` | `/:season/result` | membro | — | `SeasonAwardsResult` | 409 `AWARDS_NOT_CLOSED` |

- `OpenSeasonAwardsInput`: `{ deadline: ISO, categories: { category, enabled, picks?: 1..3 }[] }`.
  `categories` lista as que mudam do padrão (o que não vier fica no padrão).
- `SeasonAwardsView`: `season`, `seasonNumber`, `status` (`NOT_OPEN` \| `VOTING` \| `CLOSED`), `openedAt`, `deadline`,
  `closedAt`, `endReason`, `serverTime`, `config` (`{ category, source: 'DATA' \| 'VOTE', enabled, picks, label }[]` na
  ordem de liberação), `hasBallots`, `progress { voted, total }`, `pending` (admin em `VOTING`; senão `null`),
  `ballot` (`{ category, candidates: { membershipId, nickname, avatar, primaryPosition, guest }[], picks }[]`, só as
  ligadas da votação, sem o próprio votante; vazio para quem não vota), `me { canVote, voted, picks | null }`,
  `permissions { open, edit, editCategories, close, reveal }`, `revealStarted` (já liberou algum).
- `SeasonAwardsResult`: `season`, `seasonNumber`, `votes { voted, total }`, `awards`: na ordem de liberação, só as ligadas,
  cada uma `{ category, source, label, picks, revealed, revealedAt, winners: Winner[] | null, podium: Winner[] | null }`
  (`winners`/`podium` `null` enquanto trancada; `winners` vazio = sem vencedor), com `Winner = { membershipId, nickname,
  avatar, primaryPosition, rank, value: number | null, votes: number | null, isMe }`.
- `SeasonAwardsSummary`: `{ season, seasonNumber, status: 'VOTING' | 'CLOSED' | 'REVEALED', deadline, progress, me: { canVote, voted } }`
  (`REVEALED` = já liberou algum; some 14 dias depois da primeira liberação).
- Textos: `SEASON_AWARD_LABELS` (nome de cada categoria), `SEASON_AWARDS_ERROR_LABELS`, `AWARDS_BALLOT_ISSUE_LABELS`.
- Push: `NOTIFICATION_TYPES` += `AWARDS_OPENED`, `AWARDS_REVEALED`; `notificationContent` com `url` `/premiacao/<season>?grupo=<id>`
  e `tag` `${type}:${groupId}:${season}`.
- Tick: `POST /api/internal/tick` também chama `SeasonAwardsService.closeDue(now)`; `TickResult` ganha `closedAwards`.

### Banco (`schema.prisma`, migration aditiva, sem apagar dado)
```prisma
enum SeasonAwardCategory {
  TOP_SCORER TOP_ASSISTS TOP_GOALKEEPER MOST_WINS MOST_MVPS BEST_RATING
  GOALKEEPER DEFENDERS WINGERS MIDFIELDER FORWARD CASUAL_OF_THE_YEAR BREAKTHROUGH PLAYER_OF_THE_YEAR
}
model SeasonAwards {          // uma por grupo e temporada
  id, groupId, season Int, openedAt DateTime, openedById, deadline DateTime,
  closedAt DateTime?, endReason VotingEndReason?, createdAt, updatedAt
  @@unique([groupId, season])
}
model SeasonAwardsCategory {  // a configuração e a liberação de cada prêmio
  id, awardsId (cascade), category SeasonAwardCategory, enabled Boolean, picks Int @default(1),
  revealedAt DateTime?, revealedById String?
  @@unique([awardsId, category])
}
model SeasonAwardsBallot { id, awardsId (cascade), voterId, createdAt, updatedAt; @@unique([awardsId, voterId]) }
model SeasonAwardsPick   { id, ballotId (cascade), category SeasonAwardCategory, candidateId; @@unique([ballotId, category, candidateId]) }
model SeasonAwardWinner  {    // gravado ao fechar: vencedores (rank 1) e pódio dos números
  id, awardsId (cascade), category SeasonAwardCategory, membershipId, rank Int, value Float?, votes Int?
  @@unique([awardsId, category, membershipId])
}
```
Reusa `VotingEndReason` (`DEADLINE_PASSED`, `ADMIN_CLOSED`). Nenhum model existente muda além das relações de volta.
Outras equipes: nenhuma rodando (`revisao-arquitetura` parada, sem mexer no schema que eu saiba).

### Domínio (26a)
- `src/season/`: `seasonOf(date): number`, `seasonRange(season): { start: Date; end: Date }` (Brasília),
  `seasonNumber(season, firstSeason | null)`.
- `src/season-awards/`: `SEASON_AWARD_CATEGORIES`, `SEASON_AWARD_REVEAL_ORDER`, `SEASON_AWARD_DEFAULTS` (`{ category,
  source, enabled, picks, candidates: 'POSITION' | 'ANY' | 'CASUAL', position? }`, posições e vagas derivadas de
  `FORMATION`), `validateAwardsConfig(config, { now, deadline })`, `awardsVoters(members)` (= `expectedVoters`),
  `awardsCandidates(members, categoryConfig)`, `validateAwardsBallot` → issues e `parseAwardsBallot` → `Result`
  carimbado, `tallySeasonAwards(ballots, config, tiebreak)` → vencedores por categoria, `seasonDataAwards(players,
  { minRatedGames, minGoalkeeperGames, podium = 3 })` (reusa `records` e `rankPlayers`), `revealableCategories`.

### Tela (26a)
- **Card no Início** (`features/feed`, ao lado dos avisos da rodada; moldura dourada, troféu pixel, entrada curta).
- **Premiação** `/premiacao/:season` (entrada pela tecla "Premiação" do Perfil, ao lado de Elenco, e pelo card; o app não tem menu da pelada): admin configura (lista de prêmios com
  liga/desliga, stepper de vagas 1 a 3), abre, adia, encerra; com a votação fechada, a tela mostra
  "Prêmios guardados até a confraternização" e o botão de liberar fica para a 26b (a rota já existe).
- **Cédula** `/premiacao/:season/votar`: uma categoria por vez, grade de rostos (selo CONVIDADO), toque para escolher,
  faixa de passos, VOLTAR e PRÓXIMA; no fim, "Voto enviado!" com o resumo e "Mudar meu voto".
- Referência visual: `portao-1.png`, telas 1 a 4 (a tela 2 ganha a lista de configurações). Reuso: `PlayerFace`, a tecla
  amarela, o card da votação da rodada, a gaveta (`Sheet`, 180 ms abre, ~100 ms fecha).

### Decisões
- Duas fatias, mesma equipe, em sequência — a votação chega uma semana antes; a revelação, no dia.
- Liberar é manual, um por vez (opção A do Portão 1b) com "liberar todos" de escape, separado de fechar — a festa é o
  momento: o grupo chama um premiado por vez, ninguém abre o Craque do ano antes da hora, e não depende do despertador.
- Resultado gravado ao fechar, com pódio — é o "fechamento congelado" da fatia 28; nada muda se alguém mudar de tipo depois.
- Configuração por linha (`SeasonAwardsCategory`) — liga/desliga e vagas sem migration nova quando o dono mudar de ideia.
- Temporada pela data marcada da rodada, em ano — mesma proposta da fatia 28.

### Tamanho e cortes
- **26a:** 3 dias de equipe com QA (cresceu com as configurações).
- **26b:** 4 dias de equipe com QA, mais a volta de design (ver "Revelação (26b)").
- **Cortes da 26a, nesta ordem:** 1) os 2 push novos; 2) adiar o prazo; 3) mudar vagas (fica liga/desliga).

## Revelação (26b `premios-revelacao`, Front)

Protótipo aprovado: `docs/design/prints/melhores-do-ano/prototipo/portao-1b.png` (gerador `gen-1b.mjs`: cores, mapas dos
emblemas e fundos de cada prêmio saem dele). Usa só as rotas da 26a (`GET .../result`, `POST .../reveal`,
`GET .../current`); nenhuma mudança de contrato prevista.

### Fluxo
1. **Aviso no Início** (o card da 26a no estado `REVEALED`): "LIBEROU A PREMIAÇÃO DOS MELHORES DO ANO!" com VER A PREMIAÇÃO.
   O push `AWARDS_REVEALED` abre a mesma tela.
2. **Pacote principal** "Melhores do ano · Temporada 1 · 14 pacotinhos" (roxo e dourado, com emblemas), tremendo,
   "toque para abrir". Ao abrir, rasga como o pacote do Craque e **estoura nos pacotinhos**. Visto uma vez por aparelho;
   depois a tela abre direto no hub.
3. **Hub** `/premiacao/:season/abrir`: grade de 3 colunas com os 14 pacotinhos na ordem de liberação:
   - **aberto**: etiqueta com o nome e o rosto e apelido do vencedor (ou "sem votos" / "ninguém");
   - **liberado e não aberto por mim**: o pacotinho da família balançando, com "ABRIR";
   - **trancado**: cinza com cadeado e o nome; tocar mostra "Esse ainda está trancado. Ele sai quando o admin liberar."
   - Cabeçalho: "N de 14 liberados".
   - **Admin:** bloco "PRÓXIMO PRÊMIO: <emblema + nome>" com LIBERAR PRÓXIMO (`POST .../reveal { category }` do primeiro
     trancado) e, discreto, "Liberar todos" com confirmação. O admin também só vê o vencedor ao abrir.
   - Atualiza sozinho: quando o admin libera, o cadeado sai nos celulares do grupo (refetch ao voltar o foco e a cada 10 s
     enquanto há trancado e a tela está aberta; sem SSE novo).
4. **Abrir um pacotinho:** toca, o pacotinho faz a **entrada própria** do prêmio e estoura o resultado numa carta grande
   que **fica** na tela, com o foco só naquele prêmio (sem passar sozinho para o próximo). Teclas: COMPARTILHAR e "‹ PRÊMIOS".
   "Aberto" fica guardado no aparelho (`localStorage`, por grupo, temporada e categoria).
5. **Compartilhar:** imagem 1080×1350 da carta (no estilo do compartilhar do resultado: `share-card`/`share-draw`), para a
   foto do premiado. Vale para todos os prêmios, inclusive quando o premiado é outro.

### A família (mesma base, identidade por prêmio)
Base: pacotinho 3:4 com borda preta grossa, moldura interna na cor do prêmio, emblema pixel 12×12 no centro e etiqueta com o
nome embaixo; carta aberta com cabeçalho na cor escura do prêmio, o número grande, o boneco grande e o apelido.

| Prêmio | Cor | Emblema | Fundo | Entrada |
|---|---|---|---|---|
| Artilheiro | vermelho-fogo | chuteira | chamas diagonais | bola de fogo |
| Garçom | turquesa | cartola | bolinhas | a cartola tira o prêmio |
| Paredão | pedra | muro | tijolos | o muro sobe tijolo a tijolo |
| Mais vitórias | verde-limão | taça | listras | a taça é levantada |
| Mais Craques | dourado | estrela | estrelinhas | chuva de estrelas |
| Melhor nota | azul e prata | pódio | grade | o pódio sobe (carta com pódio 1-2-3, foco no 1º) |
| Time da temporada (goleiro, zagueiros, alas, meio, atacante) | gramado | camisa + etiqueta GOL/ZAG/ALA/MEI/ATA | gramado listrado | a camisa desce no campo; carta com minicampo 1-2-3-1 e a vaga dele acesa |
| Avulso do Ano | laranja-pôr-do-sol | chinelo/bola de rua | listras finas | a bola quica |
| Revelação do Ano | ciano | foguete | pontos de luz | o foguete sobe |

Nomes (dono, 19 dez 2026): "Avulso do Ano" e "Revelação do Ano" nos títulos (`SEASON_AWARD_LABELS`) e "Revelação" nas etiquetas
curtas do pacotinho e da carta (`SEASON_AWARD_SHORT_LABELS`); a expressão "menção honrosa" não aparece na interface. No
protótipo 1b, o pacotinho único "Menção honrosa" virou estas duas categorias comuns.
| Craque do ano (o único especial) | roxo holográfico, moldura dourada e brilho | coroa | holográfico | a coroa cai e vem o walkout |

Empate: os rostos lado a lado na carta ("2 EMPATADOS"); nas vagas de 2 do time, os dois na mesma carta. Quem está vendo e é
premiado ganha o selo **VOCÊ!**. Sem vencedor: carta "sem votos" (votação) ou "ninguém" (números), sem compartilhar.
Reduzir movimento: sem tremer nem entrada; a carta aparece direto. Telas de 320 a 430 px e desktop em coluna; toque ≥ 44 px.

### Movimento (Impeccable animate + polish, 22 dez 2026, antes do código)
Pedido do dono no Portão 1 da rodada de design. Segue a linguagem que o app já tem (`docs/design/DESIGN.md` › Movimento:
grandes momentos até 2 s, sempre com "Pular"; pixel art em degraus `steps()`, sem suavizar; reduzir movimento vai direto
ao quadro final com fade). Só `transform` e `opacity`; nada de `top/left/width/height` animado nem blur.

**Tese:** o momento autoral é **abrir um pacotinho**: a entrada própria do prêmio diz *qual* prêmio é antes de dizer
*quem*, e a carta **fica**. Todo o resto (hub, destrancar, admin) é retorno de estado, curto e discreto.

**Reuso (`apps/web/src/index.css`):** `pack-shake` (700 ms), `pack-flap` + `pack-light` (rasgo), `pack-flash` (280 ms),
`pack-wobble` (laço de 2400 ms), `final-in`, `vs-fade`, `digit-bump` (220 ms), `row-in`, `Sheet` (180/100 ms). Keyframes
novos só para as entradas, com prefixo `award-` e em degraus.

| Momento | Movimento | Tempo |
|---|---|---|
| Pacote principal (1ª vez no aparelho) | toque → `pack-shake` → rasgo (`pack-flap` + `pack-light`) → os 14 pacotinhos saem do centro do pacote para a sua célula (transform do centro até a célula, `steps(4)`, 30 ms entre um e outro) | ≤ 1,9 s; "Pular" vai ao hub |
| Pacote principal parado | `pack-wobble` (o que o Início já usa), parado com reduzir movimento | laço |
| Pacotinho liberado e não aberto | `pack-wobble`, **só nesses**; o laço para com a aba escondida (`visibilitychange`) | laço |
| Abrir um pacotinho | 3 tempos: **adereço** da identidade (≈ 600 ms) → **impacto** (`pack-flash`, 280 ms) → **carta** (`final-in`, 320 ms) | ≈ 1,2 s + carta, ≤ 2 s |
| Toque para pular | qualquer toque/Enter/Espaço no palco, ou a tecla "Pular" (≥ 44 px, no canto como no pacote do Craque), vai direto à carta; timers limpos ao sair da tela | imediato |
| Carta que fica | sem avançar sozinha; o foco vai ao título da carta e o leitor de tela anuncia "Artilheiro: Leleco, 14 gols" (ou "sem votos"/"ninguém") | — |
| Voltar ao hub | a célula aberta aparece já aberta, com um carimbo (`digit-bump`) uma vez; os outros não reanimam | 220 ms |
| Destrancar ao vivo (refetch) | o cadeado cai e some (`translateY` + `opacity`, `steps(3)`), a cor do pacotinho entra por cima (`opacity`, `steps(3)`) e ele começa a balançar; o "N de 14" bate (`digit-bump`); `role="status"` educado: "Mais Craques liberado" | 240 ms + 200 ms |
| Liberar todos | o mesmo destrancar, 60 ms entre células, no máximo 600 ms de atraso somado | ≤ 1,1 s |
| Admin: LIBERAR PRÓXIMO | pessimista: a tecla fica "LIBERANDO…" e desabilitada até o 200; depois a célula destranca como acima e o bloco "PRÓXIMO PRÊMIO" troca com `row-in`; erro em texto (`SEASON_AWARDS_ERROR_LABELS`) sem mexer na grade | 200 ms |
| Toque num trancado | o cadeado da célula treme curto (240 ms, `steps(2)`) e abre a gaveta "Esse ainda está trancado…" | 240 ms + gaveta |

**As entradas (o adereço de cada identidade, ≈ 600 ms, depois flash e carta):**

| Prêmio | Adereço |
|---|---|
| Artilheiro | a bola de fogo cruza na diagonal (`translate`, `steps(6)`) e acerta o centro |
| Garçom | a cartola gira um quarto de volta (`steps(3)`) e o prêmio sobe de dentro dela |
| Paredão | três fileiras de tijolos sobem uma por vez (`scaleY` com origem embaixo, `steps(3)` cada) e o muro cai |
| Mais vitórias | a taça sobe do pé da carta (`translateY`, `steps(5)`) e dá o brilho no alto |
| Mais Craques | chuva de no máximo 16 estrelinhas (`translateY`, `steps(6)`, atrasos fixos, sem aleatório) |
| Melhor nota | o pódio sobe na ordem 3º, 2º, 1º (`scaleY`, 150 ms cada); o rosto do 1º chega por último |
| Time (5 vagas) | a camisa desce no gramado (`translateY`, `steps(5)`) e pousa na vaga, que acende |
| Avulso do Ano | a bola quica três vezes, cada quique menor (`translate`, `steps(4)`) |
| Revelação do Ano | o foguete acende, treme e sobe com rastro (`translateY`, `steps(6)`) e estoura em luz (flash ciano) |
| Craque do Ano | a coroa cai (`translateY`, `steps(5)`), a tela escurece, holofote (`opacity`) e o walkout do boneco; o único que passa de 1,2 s (≤ 2 s, como o Craque do pacote da rodada) |

**Reduzir movimento (`prefers-reduced-motion: reduce`):** sem tremer, sem balançar, sem entrada nem saída dos 14; o pacote
principal vai ao hub com `vs-fade`; o pacotinho vai direto à carta com `vs-fade`; destrancar troca cadeado por cor com
fade de 150 ms, sem queda; o "N de 14" troca sem bater. O que confirma uma ação continua visível (cor, contagem, aviso).

**Desempenho:** nada de loop em célula trancada ou aberta; partículas com teto fixo; `will-change` só durante a entrada;
fundos dos pacotinhos são CSS estático. O palco da entrada é isolado (`contain: paint`). Conferir no Playwright em 320 px
com a CPU 4× mais lenta: a entrada não trava e o "Pular" responde.

**Polish (vale para o QA):** cada célula é um botão com nome ("Artilheiro, aberto: Leleco" / "Mais vitórias, liberado,
abrir" / "Craque do Ano, trancado"), foco visível, ≥ 44 px (em 320 px a célula tem ~89 px); a carta e a gaveta com borda
grossa, sombra dura e entrada curta; "Craque do Ano" com A maiúsculo em todo lugar; apelido numa linha só (encolhe a
fonte a partir de 9 letras largas, nunca quebra 9+1) na carta, no hub, na cédula, no resumo, em "Faltam votar" e no
Início; COMPARTILHAR com estado de carregando, como o compartilhar do resultado; console sem erros.

### Decisões do dono desde a 26a (kickoff da 26b, 22 dez 2026)
- Confraternização em **17/01/2027** (D). Prazos da votação e da revelação relativos a ela.
- Nome confirmado: **Revelação do Ano** (título) e **Revelação** (rótulo curto).
- Na 26b: uniformizar **"Craque do Ano"** (rótulo em `SEASON_AWARD_LABELS` e textos) e acabar com a quebra 9+1 de apelidos
  com 10 letras largas (cédula, resumo, "Faltam votar", Início e as cartas novas: o apelido cabe numa linha, encolhendo).
- O admin revê as categorias antes de abrir a votação em produção; a 26b não mexe nisso.

### Cenários da 26b
| Id | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| R1 | 1º prêmio liberado | jogador toca no aviso | pacote principal → estoura no hub com 1 liberado e 13 trancados | Playwright |
| R2 | hub | toca no liberado | entrada própria, a carta fica com COMPARTILHAR; volta ao hub e ele aparece aberto | Playwright |
| R3 | hub | toca num trancado | aviso de trancado, nada abre | Playwright |
| R4 | admin no hub | LIBERAR PRÓXIMO | o próximo da ordem destranca (no admin e, em até 10 s, no jogador) | Playwright |
| R5 | admin | "Liberar todos" e confirma | todos destrancam | Playwright |
| R6 | Melhor nota liberada | abre | pódio 1-2-3 com foco no 1º, o prêmio só do 1º | Playwright |
| R7 | empate / vaga de 2 / sem vencedor | abre | rostos lado a lado / dois na carta / "sem votos" ou "ninguém" sem compartilhar | componente |
| R8 | eu ganhei | abre | selo VOCÊ! | componente |
| R9 | qualquer aberta | COMPARTILHAR | gera a imagem 1080×1350 do prêmio (Web Share ou download, como o resultado) | componente + Playwright |
| R10 | reduzir movimento | abre o principal e um pacotinho | sem tremer, carta direto | Playwright |
| R11 | já vi o pacote principal | volto à tela | abre direto no hub, com os abertos guardados | Playwright |
| R12 | votação fechada, nada liberado | jogador entra na tela | pacote principal trancado: "A premiação sai na confraternização" | Playwright |
| R13 | 14 pacotinhos | 320, 375, 390, 430 px e desktop | grade sem sobreposição nem texto cortado | Playwright |
| R14 | entrada rodando | toque, Enter ou "Pular" | vai direto à carta; a carta não avança sozinha; o foco vai ao título | componente + Playwright |
| R15 | apelido de 10 letras largas / qualquer tela | carta, hub, cédula, resumo, "Faltam votar", Início | numa linha só, sem quebra 9+1; "Craque do Ano" com A maiúsculo | componente + Playwright |

### Tamanho e cortes da 26b
4 dias de equipe com QA, mais a volta de design (a categoria a mais só soma uma identidade). A ordem dos cortes não mudou:
1) o minicampo do time vira a carta simples com a etiqueta da posição; 2) as entradas próprias viram uma entrada comum na
cor do prêmio (as identidades ficam); 3) a página de rever depois da festa é o próprio hub. Compartilhar e as identidades
não saem (pedido do dono).

### Volta 2: ritmo com suspense e Seleção da temporada (pedido do dono, 23 dez 2026)
O dono testou o PR #119 e pediu entradas mais longas, com suspense, e a Seleção num pacote só. Protótipo aprovado
("Aprovado, pode seguir para o código", 23 dez 2026, com as 5 suposições abaixo): `docs/design/prints/melhores-do-ano/prototipo/index-2.html`
(roda no navegador; menu por cena, Repetir, reduzir movimento, celular de 320 px), gerador `gen-2.mjs` (sprites, mapas,
tempos e keyframes saem dele) e storyboards `portao-2.png` (390 px), `portao-2-320.png` e `portao-2-hub.png`. Front só:
nenhuma mudança de contrato nem de API. **Esta seção substitui**, onde conflitar, a tabela "As entradas", a linha
"Abrir um pacotinho" da tabela de movimento, o pacotinho de cada posição do time e o "prêmio só do 1º" da Melhor nota.

**Exceção ao `DESIGN.md` (decisão do dono):** os grandes momentos do app vão até 2 s; a revelação dos Melhores do ano vai a
~5 s por prêmio, ~9 s no Craque do Ano e ~6 s por jogador na Seleção, sempre com "Pular" visível e funcionando desde o
primeiro quadro. Registrado também no `DESIGN.md` › Movimento.

#### Hub: 10 pacotinhos
- Ordem: os 6 dos números, **Seleção da temporada** (célula larga, as 3 colunas), Avulso do Ano, Revelação do Ano,
  Craque do Ano. Posição desligada não aparece; com as 5 desligadas, não há célula da Seleção (fica 6 + 3 = 9, ou menos).
- "N de M liberados": M = número de células; a Seleção conta 1 e só conta como liberada quando **todas as posições ligadas**
  estão liberadas.
- Estados da Seleção: trancada (alguma posição ligada ainda trancada) · liberada ("ABRIR", balançando) · aberta
  (**campinho 1-2-3-1 com os rostos dos vencedores** nas vagas; empate com os rostos menores; sem votos com a camisa vazia).
- "Aberta" fica no aparelho como as outras (`localStorage`), marcada ao chegar à foto (no fim ou pelo "Pular").
  Saiu no meio? Volta a abrir do começo.

#### Admin: liberar a Seleção com um toque
- Quando o primeiro trancado da ordem é uma posição, o bloco diz "PRÓXIMO PRÊMIO: SELEÇÃO DA TEMPORADA" e a tecla
  LIBERAR PRÓXIMO manda, **em sequência**, `POST .../reveal { category }` para cada posição ligada e ainda trancada, na ordem
  GOALKEEPER, DEFENDERS, WINGERS, MIDFIELDER, FORWARD (até 5 chamadas; uma por vez, pelo `single-flight` que já existe).
- Falhou no meio: para, mostra o erro em texto (`SEASON_AWARDS_ERROR_LABELS`) e refaz o fetch; a Seleção continua trancada
  (só abre com todas liberadas) e o próximo toque libera só as que faltam. `AWARD_ALREADY_REVEALED` (outro admin liberou
  junto) não é erro: pula para a próxima posição.
- Não é atômico; para uma liberação de uma vez só seria preciso API nova (fora desta volta, decisão do dono).
- "Liberar todos" não muda (`POST` sem `category`).

#### Ritmo de cada prêmio (5 s; Craque 9 s)
Base comum, em ms desde o toque: adereço próprio 300–2600 → holofote (cone de luz) 2400 → **walkout** 2600–3800 (a
silhueta vem do fundo, de pequena e escura a grande, sob a luz; boneco grande, 24 linhas de arte) → cor e faixa com o
apelido 3800 → flash 4300 → **carta 4500** (fica). O rótulo do prêmio e o "Pular" somem na carta, para não cobrir o título.
Empate ou vaga de 2: os vencedores fazem o walkout lado a lado, menores. Sem vencedor: sem walkout; o adereço termina
na carta "sem votos"/"ninguém".

| Prêmio | Adereço (o que o protótipo mostra) |
|---|---|
| Artilheiro | perna com chuteira (calção, meião listrado, travas) chuta; a bola cruza até o gol, a rede estufa e "GOL!" grande com contorno |
| Garçom, Paredão, Mais vitórias, Avulso, Revelação | o adereço da volta 1 esticado ao novo tempo (cartola, muro, taça, bola quicando, foguete) |
| Mais Craques | fundo de show escuro; braço de maestro (manga, punho, mão e batuta) rege 4 tempos; chuva de estrelas cheias que se sobrepõem de verdade (3 tamanhos, até 20, atrasos fixos); no walkout, anel de 5 estrelas e a batuta na mão |
| Melhor nota | o pódio sobe devagar: 3º (400), 2º (1600), luz e 1º (3100), cada um com o boneco e o apelido logo depois; faíscas no 1º; a carta mostra o pódio pequeno com o 1º em destaque, **sem** "O prêmio é só do 1º" |
| Craque do Ano (9 s, carta 8500) | fachos varrendo; a coroa desce (300–3000), balança e **pousa na cabeça** do boneco no walkout; boneco maior; cone dourado pulsa (5600); confete (7400) |

#### Seleção da temporada (substitui as 5 cartas de posição)
1. Abrir o pacote: rasga como os outros e mostra o **campo** (gramado listrado, formação 1-2-3-1) com uma carta virada
   em cada vaga ligada. Cabeçalho "VEZ: GOLEIRO" → "VEZ: ZAGUEIROS (2)" → "VEZ: ALAS (2)" → "VEZ: MEIO-CAMPO" →
   "VEZ: ATACANTE" → "SELEÇÃO COMPLETA". A carta da vez pulsa com "TOQUE"; as outras esperam.
2. **Cada toque revela uma posição** (~6 s por jogador): a carta vai ao centro, treme e estoura → holofote e flash →
   walkout do boneco → apelido numa faixa preta → aos 5 s o boneco voa para a vaga e **fica** (aceso; o resto do campo
   fica escurecido durante o walkout). Vaga de 2: **um toque revela os dois em sequência** (12 s).
3. **Empate**: os empatados entram juntos, menores, com a etiqueta EMPATE, e vão juntos para a vaga, na foto e na legenda.
4. **Sem votos**: a carta mostra SEM VOTOS e a vaga fica com a **camisa vazia** (curto, sem walkout); fora da foto.
   Posição desligada: sem carta e sem lugar no campo nem na foto.
5. **Foto do time** (~5,5 s, depois da última posição): pré-jogo com arquibancada e trave ao fundo; **em pé** atrás
   goleiro, zagueiros e meio; **agachados** na frente alas e atacante (com sombra e a bola); contagem 3-2-1, flash,
   moldura inclinada "SELEÇÃO DA TEMPORADA N" e legenda "EM PÉ: … / AGACHADOS: …" com os apelidos; COMPARTILHAR A FOTO
   (imagem 1080×1350 no padrão do compartilhar dos prêmios) e "‹ PRÊMIOS".
6. "Pular" vai direto à foto (todos já nas vagas). Toque fora da carta da vez não faz nada.
7. Leitor de tela: cada vaga revelada anuncia "Goleiro: Paredão" (ou "Zagueiros: Rafa e Wallington", "sem votos");
   na foto, o foco vai ao título.

#### Reduzir movimento
Prêmios: direto à carta com `vs-fade`, como hoje. Seleção: o toque põe o vencedor na vaga com fade, sem walkout; "Pular"
e a foto aparecem direto, sem contagem nem flash.

#### Desempenho (o orçamento de `docs/02-arquitetura.md` continua valendo)
Só `transform` e `opacity`, degraus (`steps()`), sem rAF nem blur; partículas com teto fixo (estrelas ≤ 20, confete com
teto); `will-change` só durante a entrada; palco com `contain: paint`; sprites novos em SVG/CSS estático. Bundle dentro do
`bundle-budget.json` (a revelação continua em pedaço preguiçoso; avisar se passar). CPU 4× em 320 px: nenhum quadro
acima de 50 ms no build de produção e o "Pular" responde.

#### Cenários da volta 2
| Id | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| S1 | prêmio liberado | abre | adereço → holofote → walkout → carta aos ~4,5 s (Craque ~8,5 s); a carta fica; rótulo e Pular somem na carta | lógica + Playwright |
| S2 | entrada rodando (qualquer prêmio ou jogador da Seleção) | toque fora, Enter, Espaço ou "Pular" | prêmio: vai à carta; Seleção: vai à foto; timers limpos | lógica + Playwright |
| S3 | Artilheiro | abre | chute, bola no gol, rede estufa, GOL! | Playwright (prints) |
| S4 | Mais Craques | abre | maestro rege, estrelas se sobrepõem, anel e batuta no walkout | Playwright (prints) |
| S5 | Melhor nota | abre | 3º, 2º, 1º em tempos separados; sem "O prêmio é só do 1º" | componente + Playwright |
| S6 | Craque do Ano | abre | coroa desce, balança e pousa na cabeça; confete; ~9 s | Playwright (prints) |
| S7 | hub com as 5 posições ligadas | carrega | 10 células na ordem 6 + Seleção (larga) + 3; "N de 10" | componente + Playwright |
| S8 | posições desligadas (algumas / todas) | carrega | sem carta nem vaga das desligadas / sem célula da Seleção e M menor | lógica |
| S9 | Seleção com alguma posição trancada | jogador toca | aviso de trancado | Playwright |
| S10 | admin, próximo é posição | LIBERAR PRÓXIMO | até 5 POSTs em sequência, só as ligadas e trancadas; Seleção destranca no admin e, em até 10 s, no jogador | componente (sequência) + Playwright |
| S11 | admin, falha no meio / 409 | LIBERAR PRÓXIMO | erro em texto, Seleção trancada, novo toque libera só as que faltam / 409 pula | componente |
| S12 | Seleção liberada | toca a carta da vez | ~6 s, o boneco vai para a vaga e fica; cabeçalho avança; vaga de 2 revela os dois em sequência | Playwright |
| S13 | empate / sem votos | revela a posição | juntos, menores, EMPATE (vaga, foto, legenda) / SEM VOTOS e camisa vazia, fora da foto | componente |
| S14 | última posição revelada ou Pular | — | foto: em pé goleiro, zagueiros e meio; agachados alas e atacante; legenda com os apelidos; COMPARTILHAR A FOTO gera 1080×1350 | componente + Playwright |
| S15 | Seleção aberta | volta ao hub / reabre o app | célula com o campinho e os rostos; reabrir mostra a foto direto ou refaz (Repetir) | Playwright |
| S16 | reduzir movimento | abre prêmio e Seleção | carta direto; Seleção sem walkout, foto direta | Playwright |
| S17 | 320, 375, 390, 430 px e desktop | todas as cenas | sem sobreposição (cabeçalho × Pular, nome × nome na vaga, título da carta, legenda da foto) nem texto cortado | Playwright |
| S18 | orçamento | build de produção, CPU 4× | nenhum quadro > 50 ms; bundle dentro do orçamento; só transform/opacity | Playwright + build |

Os cenários R1–R15 continuam valendo, com a troca: R6 sem "o prêmio só do 1º"; R7 "vaga de 2" passa a ser na Seleção.

**Cortes, se apertar (nesta ordem):** 1) COMPARTILHAR A FOTO fica só com download; 2) o braço do maestro vira só as estrelas
com o anel; 3) a foto perde a arquibancada (fica o gramado e a trave). O ritmo, o walkout em todos, o chute do Artilheiro,
o pódio lento, a coroa que pousa e a Seleção por toque não saem.

## Fora do escopo
- Separar Ranking, Recordes e Perfil por temporada (fatia 28 `temporadas`).
- **Retrospectiva do ano** no estilo Spotify (pedido do dono, 16 dez): fica para depois.
- Acessórios e conquistas (E2), Coroa. Prêmio de Perna de Pau (decisão do dono).
- Na 26a: as telas da revelação e do liberar (26b). Na 26b: SSE novo, push por prêmio.

## Perguntas respondidas pelo dono
Portão 1 (19 dez 2026, pelo orquestrador):
- Divisão 26a/26b → aprovada; a revelação ganhou mais foco (Portão 1b).
- Categorias → as 6 dos dados e as 6 da votação como recomendadas, mais menção honrosa; no Portão 1b virou **duas**
  categorias da votação: Avulso do Ano (só avulsos) e Revelação do Ano (todos, "quem mais evoluiu", sem cálculo).
- Quem vota / quem é votado / voto em pacote / desempate / avulsos e convidados nos dados → como recomendado.
- Pouca gente votando → sem quórum, "sem votos" na vaga; cenário de borda, sem esforço de design.
- Melhor nota → média do Ranking da temporada; o prêmio é do 1º; a carta mostra o pódio com o foco no 1º.
- Datas → relativas a D; **configurações da votação para os admins** (prazo, categorias, vagas), sem regra rígida.
- Revelação → admin libera na festa; pacote principal que se abre em pacotinhos, um por prêmio, com identidade própria e
  **compartilhar** obrigatório.
Portão 1b (19 dez 2026): revelação aprovada ("ficou ótimo assim") com a **opção A** (o admin libera um por vez, ordem fixa,
"liberar todos" de escape, push só na primeira liberação); Melhor nota com pódio e foco no 1º; as menções sem tratamento
especial; 14 pacotinhos; cortes aceitos; data da festa ainda a marcar (seguem os prazos relativos a D).

## QA
### 26a `premios-votacao`: 4 voltas, APROVADO em 19 dez 2026
- **Volta 1** (reprovada): a demo do staging quebrava depois de existir premiação (back, com teste que reproduz); três cards do admin sem borda grossa, sombra e entrada (front).
- **Volta 2** (reprovada): "× DESLIGADO" cruzando a chave em 320 px; apelido vazando do quadrado da cédula (front).
- **Volta 3** (reprovada): campo Data do prazo cortado (`DateTimeField` compartilhado) e "+" das escolhas fora da caixa em 320 px (front). O dono autorizou uma 4ª volta curta.
- **Volta 4** (aprovada): A e B corrigidos (a tela de rodadas, que usa o mesmo campo, sem piora); apelidos de 10 letras largos e com acento dentro das caixas na cédula, no resumo, em "Faltam votar" e no Início; rótulos finais "Avulso do Ano" e "Revelação do Ano"; console sem erros.

| Cenários | Resultado |
|---|---|
| V1–V8 (domain) | ✅ unitários com o id no nome |
| V9–V20 (API, supertest + Postgres) | ✅ integração; anonimato, permissões (jogador, admin, inativo, outro grupo), fechamento único |
| V21–V24 (telas) | ✅ Playwright contra a API real em 320, 360, 375, 390, 430 e 1280 px |
| Pronto na raiz | ✅ `pnpm test --force`: api 1044, web 1355+, domain 601, shared 25+ |

Para o dono decidir (não reprova): com 10 letras largas o apelido quebra 9+1 no quadrado da cédula, dentro da caixa.
Álbum: `docs/design/prints/premios-votacao/` (README com a ordem do fluxo).

### 26b `premios-revelacao`: 2 voltas, APROVADO em 22 dez 2026
- **Volta 1** (reprovada): o pacotinho de Melhores zagueiros/alas dizia "2 EMPATADOS" numa vaga de 2 sem empate (F1); o teste do R7 não conferia a ausência do COMPARTILHAR sem vencedor (F2). Junto: hub limitado a 430 px no desktop, anúncio no plural, R14 em teste de lógica (`stage-machine.ts`) e um pedido de liberar por vez (`single-flight.ts`).
- **Volta 2** (aprovada): F1 e F2 corrigidos com teste que reproduz; empate só quando há mais vencedores que vagas (pacotinho, carta e imagem); regressão de R1–R15 sem falha; console limpo.

| Cenários | Resultado |
|---|---|
| R1–R6, R10–R13 (telas) | ✅ Playwright contra a API real, jogador e admin ao mesmo tempo; destrancar ao vivo em ~5–8 s no jogador |
| R7, R8, R9 | ✅ componente + navegador; imagem 1080×1350 por Web Share e por download, sem o selo VOCÊ! |
| R14 pular | ✅ lógica (toque, Enter, Espaço, Pular, tempo) + navegador; com CPU 4× o Pular responde em ~220 ms |
| R15 10 letras / "Craque do Ano" | ✅ uma linha na carta, hub, cédula, resumo, "Faltam votar" e Início |
| Larguras | ✅ 320, 375, 390, 430 e 1280 px sem sobreposição nem rolagem horizontal; toque ≥ 44 px |
| Pronto na raiz | ✅ lint, typecheck, test, build |

- **Volta 3** (desempenho, orçamento do dono, aprovada): `4c2a0e5` pausa a neve na cena do pacote e o balanço fora da tela, e a janela de novidades não abre por cima. CPU 4× em 320 px: nenhum quadro acima de 50 ms no build de produção (pior 18 ms, "Liberar todos"); em dev o "Liberar todos" chegou a 52 ms uma vez (React em modo dev). Bundle dentro do `bundle-budget.json` (JS inicial 124,4/150 kB, maior pedaço 36,3/40), só `transform`/`opacity`, sem rAF, `will-change` em 2 elementos, canvas só no compartilhar.

Detector do Impeccable: um aviso de "bounce" em `reveal.css` (`award-bounce`), exceção intencional: é a bola do Avulso do Ano quicando, em degraus, como o protótipo aprovado.
Para o dono decidir (não reprova): no desktop o cabeçalho do hub fica alinhado à esquerda da coluna, e a grade de 430 px, centralizada; apelido de 10 letras largas fica pequeno na célula do hub em 320 px.
Álbum: `docs/design/prints/premios-revelacao/` (README com a ordem do fluxo).

### 26b volta 2 (ritmo e Seleção da temporada): 3 voltas, APROVADO em 23 dez 2026
- **Volta 1** (reprovada): empate sem EMPATE na foto, na legenda e na imagem (F1, S13); "VEZ: ZAGUEIROS (2)" invadindo o Pular em 320 px (F2, S17); faltava teste de componente do S11 (F3). Junto: COMPARTILHAR A FOTO numa linha em 320 px e apelidos das vagas fora da frente do walkout.
- **Volta 2** (reprovada só por teste): F1–F3 e os pedidos pequenos aprovados no navegador em 320–1280 px; faltava teste para quem vence sozinho numa vaga com empate não levar EMPATE (F4).
- **Volta 3** (aprovada): F4 coberto (`selection-tie.test.tsx`, `selection.test.ts`), conferido revertendo a regra antiga (os testes falham).

| Cenários | Resultado |
|---|---|
| S1–S6 entradas | ✅ carta aos ~4,5 s (Craque ~8,6 s); chute e GOL!, maestro com 20 estrelas, pódio 3º→2º→1º sem "só do 1º", coroa que pousa |
| S7–S11 hub e admin | ✅ 10 células (9 sem a Seleção), liberar a Seleção com 5 POSTs em sequência, falha no meio e 409 (componente + navegador); jogador destranca em ≤ 10 s |
| S12–S16 Seleção | ✅ ~6 s por jogador, vaga de 2 em sequência, empate, sem votos, foto com em pé/agachados e legenda, 1080×1350, campinho no hub, reduzir movimento |
| S17 larguras | ✅ 320, 375, 390, 430 e 1280 px sem sobreposição nem corte |
| S18 orçamento | ✅ CPU 4× em 320 px no build de produção: pior quadro 16–17 ms, Pular 29–59 ms; JS inicial 124,4/150 kB, maior pedaço 36,3/40, CSS 20,9/25, total 335,8/400; só transform/opacity |
| R1–R15 | ✅ regressão sem falha |
| Pronto na raiz | ✅ lint, typecheck, test (domain 601, shared 27, api 1044, web 1436), build |

Para o dono decidir (não reprova): com alas empatados, a fila agachada da foto fica deslocada (o bloco do empate não se separa); com empate, a legenda separa todos com ";"; o texto do Web Share não cita o empate; no desktop os bonecos da foto ficam pequenos; a célula da Seleção balançando encosta 2–5 px na fileira de cima; TOQUE aparece nas duas cartas de uma vaga de 2.
Álbum: `docs/design/prints/premios-revelacao/` (prefixo `v2-`, seção "Volta 2" do README).
