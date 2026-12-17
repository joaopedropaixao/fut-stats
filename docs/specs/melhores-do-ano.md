# `melhores-do-ano`

| | |
|---|---|
| **Fatia** | `melhores-do-ano` (#26 da Trilha), proposta em duas: **26a `premios-votacao`** (Par) e **26b `premios-revelacao`** (Front) |
| **Modo** | 26a Par · 26b Front |
| **Parte de** | — |
| **Status** | rascunho (Portão 1 pendente) |
| **Base** | develop @762026e |
| **Depende de** | `recordistas` (os Recordes e selos), `tipos-de-jogador`, `convidados`, `pacote-do-craque`, `pwa-e-push` |
| **Toca em** | 26a: `schema.prisma` (models novos `SeasonAwards`, `SeasonAwardsBallot`, `SeasonAwardsPick`, `SeasonAwardWinner`; enum `SeasonAwardCategory`), `packages/domain/src/season-awards/`, `packages/domain/src/notifications/`, `packages/domain/src/feed/alerts.ts`, `packages/shared/src/season-awards.ts`, `packages/shared/src/push.ts`, `apps/api/src/season-awards/`, `apps/api/src/internal/` (tick), `apps/api/src/feed/`, `apps/web/src/features/season-awards/` (cédula, admin), `apps/web/src/features/feed/` (aviso). 26b: `apps/web/src/features/season-awards/reveal/`, `apps/web/src/features/pack/` (reuso, sem mudar o do Craque) |

> Proposta do TPL para o Portão 1. Onde está escrito **(rec.)** é a recomendação do TPL para uma pergunta em aberto;
> vira regra quando o dono aprovar. Protótipo: `docs/design/prints/melhores-do-ano/prototipo/portao-1.png`
> (gerado por `gen.mjs`, não é código do app).

## Produto

### Objetivo
Fechar a **Temporada 1 (2026)** com uma premiação: os prêmios que saem dos números do app e os escolhidos pelo grupo
numa votação aberta uma semana antes da confraternização. Tudo é revelado de uma vez, na confraternização, num pacote no
estilo do pacote do Craque, terminando no **time da temporada** em campo (1-2-3-1).

### Por que duas fatias
A votação precisa estar em produção **uma semana antes** da festa; a revelação só **no dia**. Separar deixa a 26a ir
para a release primeiro (com prazo mais curto) e a 26b numa segunda release logo antes da festa. A 26a já grava o
resultado e expõe `GET .../result`, então a 26b é só tela (Front). Mesma equipe, uma depois da outra, um PR cada.

### Quem usa
- **Admin da pelada:** abre a votação (com o prazo), muda o prazo enquanto está aberta, encerra antes se quiser, vê
  "X de Y votaram" e quem falta (nunca o voto) e **revela** os prêmios na festa.
- **Jogador com conta e ativo (mensalista ou avulso):** vota, muda o voto até fechar, e depois da revelação abre o pacote.
- **Convidado (sem conta) e inativo:** não votam. Podem ser votados? ver regras.
- **Qualquer membro ativo:** depois de revelado, vê a página da premiação.

### Regras de domínio

**Temporada (sem implementar a fatia 28):**
- A premiação é **de uma temporada**: `season` = o **ano** (2026). A rodada entra pela **data marcada** (`scheduledAt`),
  no fuso de Brasília, e só conta rodada `CLOSED` (como o ranking). Rodadas de janeiro de 2027 **não** entram na Temporada 1.
- O número da temporada ("Temporada 1") = `season − ano da primeira rodada do grupo + 1`. É a proposta da fatia 28
  (temporada = ano civil, por pelada). Funções puras `seasonOf(date)`, `seasonRange(season)` e `seasonNumber(season,
  firstSeason)` nascem aqui em `packages/domain/src/season/` e a fatia 28 as reaproveita.
- **Encaixe com a fatia 28 `temporadas`:** esta fatia **não** separa o Ranking, os Recordes nem o Perfil por temporada
  (continuam "desde o início"). Ela só calcula os números **filtrando a temporada** na hora de apurar e **grava** os
  vencedores (`SeasonAwardWinner`). É o "fechamento congelado" que a seção Temporadas do roadmap previa: quando a 28
  entrar, o seletor de temporada pode mostrar a premiação gravada de cada temporada, sem recalcular. Uma premiação por
  grupo e temporada (`@@unique([groupId, season])`), reaproveitável todo ano sem código novo.

**Prêmios dos números (6, sem Perna de Pau):**
- Artilheiro (`GOALS`), Garçom (`ASSISTS`), Paredão (`GOALKEEPER`, gols sofridos por jogo, menor é melhor), Mais
  vitórias (`WINS`), Mais Craques (`MVPS`): as mesmas regras de `records()` (CONTEXT.md › Recordes e selos), só que
  com as estatísticas **da temporada**. O mínimo do Paredão é `minRatedGames(rodadas encerradas da temporada)`.
- **Melhor nota** (rec.): a **média do Ranking na temporada** (todas as rodadas com nota, não a de referência das 5
  últimas), com o mesmo mínimo do Ranking (`minRatedGames`, 3 rodadas). É a 1ª posição de `rankPlayers` na temporada.
  Por quê: o prêmio é da temporada inteira; a nota de referência mistura a nota inicial do admin e só olha o fim do ano.
- **Quem entra** (rec.): o mesmo critério dos Recordes, `recordEligible` (mensalista ativo; avulso só com
  `casualsInRanking` ligado; convidado é avulso). Assim o prêmio bate com o que a aba Recordes mostrava.
- **Empate:** todos os 1º levam (como o selo dos Recordes). Prêmio sem ninguém (ex.: ninguém com 3 jogos no gol) não
  aparece na revelação.

**Prêmios da votação (rec.: 6 categorias, 8 escolhas):**

| Categoria | Escolhas | Quem pode ser votado |
|---|---|---|
| `GOALKEEPER` Melhor goleiro | 1 | posição principal Goleiro |
| `DEFENDERS` Melhores zagueiros | 2 | posição principal Zagueiro |
| `WINGERS` Melhores alas | 2 | posição principal Ala |
| `MIDFIELDER` Melhor meio-campo | 1 | posição principal Meio |
| `FORWARD` Melhor atacante | 1 | posição principal Atacante |
| `PLAYER_OF_THE_YEAR` Craque do ano | 1 | qualquer um |

- As 5 primeiras formam o **time da temporada** na formação do app (`FORMATION`: 1 goleiro, 2 zagueiros, 2 alas, 1 meio,
  1 atacante). O "Craque do ano" é o prêmio individual da votação.
- **Quem vota** (rec.): o mesmo `expectedVoters` da rodada: membro **ativo e com conta** (mensalista ou avulso; não precisa
  ter jogado). Convidado e inativo não votam.
- **Quem pode ser votado** (rec.): membro **ativo** que jogou **pelo menos 1 rodada encerrada da temporada**, de qualquer
  tipo (mensalista, avulso **e convidado**): é a escolha do grupo, não a competição do ranking. Pela **posição principal**
  (as secundárias não entram, senão um jogador poderia levar duas vagas). Ninguém vota em si mesmo.
- **O voto é um pacote** (rec.), como o da rodada: todas as categorias preenchidas, com o número exato de escolhas, sem
  repetir jogador dentro da categoria. Categoria sem candidato fica fora da cédula. Pode mudar até fechar; o último envio vale.
- **Anonimato:** nenhuma rota devolve o voto de outra pessoa, nem para o admin. Todos veem "X de Y votaram"; o admin vê
  quem falta.
- **Apuração** (rec.): mais votos vence. Empate (inclusive na fronteira das 2 vagas): 1) maior média do Ranking na
  temporada; 2) mais jogos na temporada; 3) persistindo, **dividem** o prêmio (na vaga do campo aparecem os dois).
  Categoria sem nenhum voto: sem vencedor (a vaga do campo fica vazia, com "sem votos").
- **Pouca gente votando** (rec.): sem quórum mínimo; vale quem votou (votar é opcional, como na rodada). O admin vê a
  contagem e pode **adiar o prazo** enquanto a votação está aberta.

**Abertura, prazo, fechamento e revelação** (rec.):
- **O admin abre à mão** (tela da Premiação, a partir do menu da pelada), escolhendo o prazo: sugestão de 7 dias,
  mínimo 1 hora a partir de agora, máximo 30 dias. Uma votação por grupo e temporada; só abre para temporada que já
  começou (`season <= ano de agora`).
- **Fecha** no prazo, ou antes quando o admin encerra. **Não fecha** quando todos votam (a revelação é na festa, então não
  há pressa, e quem já votou pode mudar até o prazo). Fecha pelo mesmo caminho da votação da rodada: quem abre a tela
  depois do prazo (`GET`), o voto depois do prazo (409 e fecha) e o despertador (`tick`); **não depende** do despertador
  (atrasado), porque a revelação é manual.
- **Ao fechar** (numa transação, trava por grupo): apura a votação **e** calcula os prêmios dos números com os dados
  daquele momento, e grava tudo em `SeasonAwardWinner`. Dali em diante o resultado não muda.
- **Revelar:** só o admin, só com a votação fechada. Grava `revealedAt`, dispara o push e libera o pacote para todos. Sem
  revelar, ninguém (nem o admin) vê vencedor nenhum.

**Avisos:**
- Início/Feed: aviso "Melhores do ano: votação aberta" (com prazo, "X de Y votaram" e tecla VOTAR ou "Mudar voto"),
  "Votação encerrada, prêmios na confraternização" e "A premiação saiu" (abre o pacote).
- Push (rec.): `AWARDS_OPENED` (quem vota) e `AWARDS_REVEALED` (todos os ativos), pelos mesmos `notificationRecipients` e
  `notificationContent`. O texto do revelado **não** diz quem ganhou.

**Revelação (26b):**
- Pacote dourado "MELHORES DO ANO · TEMPORADA 1" no estilo do pacote do Craque (tremer, rasgar, luz), maior que o da rodada.
- Uma carta por prêmio, uma por vez (toque para o próximo, PULAR): primeiro os 6 dos números (moldura dourada, o número
  grande: "14 GOLS"), depois o Craque do ano (moldura azul "A GALERA ESCOLHEU", com os votos), e por último o **time da
  temporada** entrando em campo, vaga por vaga, do goleiro ao atacante. Empate: uma carta com os rostos lado a lado.
- Depois: a **página da premiação** (todos os prêmios, o time e "Abrir de novo"), que fica no menu da pelada para sempre.
- O jogador premiado vê "VOCÊ" na própria carta.
- Reduzir movimento: o caminho curto do pacote de hoje (sem tremer, cartas aparecem direto).
- Fora: compartilhar a carta como imagem (fica para depois, pode entrar se sobrar tempo).

### Prazos (relativos à data da festa, **D**, a confirmar com o dono)
| Quando | O quê |
|---|---|
| D − 9 | 26a na `develop` e release em produção (votação) |
| D − 7 | o admin abre a votação (prazo sugerido: D − 1, 23h59) |
| D − 3 | 26b na `develop` e release em produção (revelação) |
| D | o admin aperta REVELAR na festa |

### Cenários
Ids da 26a `V*`, da 26b `R*`. Os testes levam o id no nome.

| Id | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| V1 | rodadas encerradas em 2026 e em jan 2027 | calcula as estatísticas da temporada 2026 | só as de 2026 (pela data marcada, Brasília; 31 dez 23h00 conta, 1 jan 00h30 não) | unitário |
| V2 | primeira rodada do grupo em 2026 | `seasonNumber(2027, 2026)` | 2 | unitário |
| V3 | membros de vários tipos | candidatos por categoria | ativos com ≥1 jogo encerrado na temporada, pela posição principal; convidado entra; inativo não | unitário |
| V4 | cédula sem uma categoria, com 1 zagueiro, voto em si, candidato inválido, repetido | `validateAwardsBallot` | `MISSING_CATEGORY`, `WRONG_PICK_COUNT`, `SELF_VOTE`, `NOT_A_CANDIDATE`, `DUPLICATE_PICK` (todos) | unitário |
| V5 | votos com empate na 2ª vaga de zagueiro | apura | desempata pela média da temporada, depois jogos; persistindo, os dois dividem | unitário |
| V6 | categoria sem votos | apura | sem vencedor | unitário |
| V7 | estatísticas da temporada | prêmios dos números | os 5 dos Recordes + Melhor nota (média do ranking, mínimo de rodadas), empate leva todos, só `recordEligible` | unitário |
| V8 | admin | `POST .../open` com prazo em 7 dias | 201, status `VOTING`, push `AWARDS_OPENED` a quem vota | integração |
| V9 | jogador / prazo no passado / segunda abertura | abre | 403 `NOT_ADMIN` / 400 `INVALID_DEADLINE` / 409 `AWARDS_ALREADY_OPEN` | integração |
| V10 | votação aberta | jogador manda a cédula válida, depois outra | 200; vale a última; "X de Y" conta 1 | integração |
| V11 | convidado não existe como usuário; inativo; usuário de outro grupo | tenta votar ou ler | inativo 404, outro grupo 404 | integração |
| V12 | prazo vencido, ninguém fechou | `PUT .../ballot` | fecha (`DEADLINE_PASSED`), grava os vencedores e responde 409 `AWARDS_CLOSED` | integração |
| V13 | prazo vencido | `GET` ou `tick` | fecha e grava uma vez só (dois ao mesmo tempo: um fechamento) | integração |
| V14 | admin | `PATCH` prazo / `POST .../close` | prazo muda (só em `VOTING`) / fecha com `ADMIN_CLOSED` | integração |
| V15 | votação fechada, não revelada | `GET .../result` (jogador e admin) | 409 `AWARDS_NOT_REVEALED`; o `GET` não traz vencedor | integração |
| V16 | votação fechada | admin `POST .../reveal` | `REVEALED`, push `AWARDS_REVEALED` a todos os ativos; `GET .../result` 200 com prêmios e time | integração |
| V17 | qualquer rota | nenhum retorno | traz voto de outra pessoa (só o meu e a contagem; admin vê quem falta) | integração |
| V18 | votação aberta | jogador abre o Início | aviso com prazo, contagem e VOTAR; já votou: "Mudar voto" | Playwright |
| V19 | jogador | vota passo a passo (toque no rosto; zagueiros pedem 2; VOLTAR) e envia | tela "Voto enviado!" com o resumo | Playwright |
| V20 | admin | abre a votação na Premiação, vê "X de Y" e quem falta, adia o prazo, encerra | estados da tela certos | Playwright |
| R1 | revelada | jogador toca no aviso "A premiação saiu" | pacote fechado → abre → cartas dos números → Craque do ano → time em campo | Playwright |
| R2 | empate num prêmio | carta | rostos lado a lado, "2 EMPATADOS" | Playwright |
| R3 | eu ganhei um prêmio | carta | etiqueta VOCÊ | Playwright |
| R4 | depois de abrir | página da premiação | todos os prêmios, o time, "Abrir de novo" | Playwright |
| R5 | reduzir movimento | abre | caminho curto, sem tremer | Playwright |
| R6 | vaga sem votos / prêmio sem ninguém | revelação | vaga "sem votos"; prêmio some | Playwright |

Todas as telas: 320 a 430 px sem sobreposição, desktop em coluna centralizada, toque ≥ 44 px, todo card com borda
grossa, sombra dura e entrada curta.

## Técnico

### Contrato (26a; `packages/shared/src/season-awards.ts`)
Rotas sob `/api/groups/:groupId/season-awards/:season` (`season` = ano, inteiro). Membro ativo do grupo; senão 404.

| Método | Rota | Quem | Request | Response | Erros |
|---|---|---|---|---|---|
| `GET` | `/` | membro | — | `SeasonAwardsView` | — |
| `POST` | `/open` | admin | `{ deadline: ISO }` | `SeasonAwardsView` (201) | 403 `NOT_ADMIN`, 400 `INVALID_DEADLINE`, 400 `SEASON_NOT_STARTED`, 409 `AWARDS_ALREADY_OPEN` |
| `PATCH` | `/` | admin | `{ deadline: ISO }` | `SeasonAwardsView` | 403, 400 `INVALID_DEADLINE`, 409 `AWARDS_NOT_OPEN`/`AWARDS_CLOSED` |
| `PUT` | `/ballot` | votante | `{ picks: { category, candidateIds: string[] }[] }` | `SeasonAwardsView` | 409 `AWARDS_NOT_OPEN`/`AWARDS_CLOSED`, 403 `NOT_A_VOTER`, 400 `{ code, issues[] }` com os códigos de V4 |
| `POST` | `/close` | admin | — | `SeasonAwardsView` | 403, 409 `AWARDS_NOT_OPEN`/`AWARDS_CLOSED` |
| `POST` | `/reveal` | admin | — | `SeasonAwardsView` | 403, 409 `AWARDS_NOT_CLOSED`/`AWARDS_ALREADY_REVEALED` |
| `GET` | `/result` | membro | — | `SeasonAwardsResult` | 409 `AWARDS_NOT_REVEALED` |

- `SeasonAwardsView`: `season`, `seasonNumber`, `status` (`NOT_OPEN` \| `VOTING` \| `CLOSED` \| `REVEALED`), `openedAt`,
  `deadline`, `closedAt`, `revealedAt`, `serverTime`, `progress { voted, total }`, `pending` (admin em `VOTING`:
  `{ membershipId, nickname, avatar }[]`; senão `null`), `categories` (`{ category, picks, candidates: { membershipId,
  nickname, avatar, guest }[] }[]`, sem o próprio votante), `me { canVote, ballot | null }`, `permissions { open, edit,
  close, reveal }`.
- `SeasonAwardsResult`: `season`, `seasonNumber`, `revealedAt`, `awards` (`{ category, source: 'DATA' | 'VOTE',
  winners: { membershipId, nickname, avatar, primaryPosition, value, votes }[] }[]`, na ordem da revelação),
  `team` (`{ position, slot, winners[] }[]` na ordem do campo, do goleiro ao atacante), `votes { voted, total }`.
- `GET /groups/:groupId/rounds` (ou o `feed/alerts`) ganha o aviso da premiação: `FEED_ALERT_TYPES` += `AWARDS_VOTING`,
  `AWARDS_CLOSED`, `AWARDS_REVEALED` (com `season`, `deadline`, `progress`, `voted`).
- Push: `NOTIFICATION_TYPES` += `AWARDS_OPENED`, `AWARDS_REVEALED` (`tag` `${type}:${groupId}:${season}`).
- Tick: `POST /api/internal/tick` também chama `SeasonAwardsService.closeDue(now)`; `TickResult` ganha `closedAwards`.

### Banco (`schema.prisma`, migration aditiva, sem apagar dado)
```prisma
enum SeasonAwardCategory { GOALKEEPER DEFENDERS WINGERS MIDFIELDER FORWARD PLAYER_OF_THE_YEAR
                           TOP_SCORER TOP_ASSISTS TOP_GOALKEEPER MOST_WINS MOST_MVPS BEST_RATING }
model SeasonAwards       { id, groupId, season Int, openedAt, openedById, deadline, closedAt?, endReason VotingEndReason?,
                           revealedAt?, revealedById?, createdAt, updatedAt; @@unique([groupId, season]) }
model SeasonAwardsBallot { id, awardsId, voterId, createdAt, updatedAt; @@unique([awardsId, voterId]) }
model SeasonAwardsPick   { id, ballotId (cascade), category, candidateId; @@unique([ballotId, category, candidateId]) }
model SeasonAwardWinner  { id, awardsId, category, membershipId, value Float?, votes Int?, slot Int?;
                           @@unique([awardsId, category, membershipId]) }
```
Reusa o enum `VotingEndReason` (`DEADLINE_PASSED`, `ADMIN_CLOSED`; `ALL_VOTED` não acontece aqui). Nenhum model
existente muda (só as relações de volta em `Group` e `Membership`). Outras equipes: nenhuma rodando.

### Domínio (26a; `packages/domain/src/season/` e `src/season-awards/`)
- `seasonOf(date): number`, `seasonRange(season): { start, end }` (Brasília), `seasonNumber(season, firstSeason)`.
- `SEASON_AWARD_VOTE_CATEGORIES` (`{ category, picks, position | null }`, derivado de `FORMATION`),
  `SEASON_AWARD_DATA_CATEGORIES`, `SEASON_AWARD_REVEAL_ORDER`.
- `awardsVoters(members)` (= `expectedVoters`), `awardsCandidates(members, category)`.
- `validateAwardsBallot(ballot, { voterId, candidates })` → `AwardsBallotIssue[]`; `parseAwardsBallot` → `Result` carimbado.
- `tallySeasonAwards(ballots, { tiebreak: Map<id, { average, games }> })` → vencedores por categoria (com vagas e empate).
- `seasonDataAwards(players, { minRatedGames, minGoalkeeperGames })` → os 6 dos números (reusa `records` e `rankPlayers`).
- `validateAwardsDeadline(deadline, now)` → `INVALID_DEADLINE` (passado, < 1 h, > 30 dias) ou `null`.

### Tela
- 26a: aviso no Início/Feed (`features/feed`, card no estilo do aviso do resultado, moldura dourada), **Premiação**
  (`/premiacao/:season`, entrada no menu da pelada): admin abre, adia, encerra, revela; jogador vê a cédula
  (`/premiacao/:season/votar`, uma categoria por vez, grade de rostos, toque para escolher, faixa de passos, VOLTAR e
  PRÓXIMA) e "Voto enviado!" com o resumo. Reuso: `PlayerFace`, `Sheet`, a tecla amarela, o card de votação da rodada.
- 26b: `/premiacao/:season/abrir` (pacote + cartas + campo) e a página da premiação. Reuso do `pack-opening`
  (tremer, rasgar, luz, PULAR) com outro deck; campo da tela de Times (1-2-3-1).
- Referência visual: protótipo `portao-1.png` (telas 1 a 9).

### Decisões
- Duas fatias, mesma equipe, em sequência — a votação tem que chegar uma semana antes; a revelação, no dia.
- Revelar é manual e separado de fechar — a festa é o momento; não depende do despertador.
- Resultado gravado ao fechar (`SeasonAwardWinner`) — é o "fechamento congelado" da fatia 28; os números não mudam se
  alguém virar avulso ou sair depois.
- Temporada pela data marcada da rodada, em ano — mesma proposta da fatia 28, que reaproveita as funções.

### Tamanho e o que cortar
- **26a:** do tamanho da `votacao` original (domínio + 4 models + 7 rotas + 3 telas): 2 a 3 dias de equipe com QA.
- **26b:** do tamanho do `pacote-do-craque`: 2 dias de equipe com QA, mais a volta de design.
- **Cortes, nesta ordem, se o prazo apertar:** 1) os 2 push novos (fica o aviso do Início); 2) adiar o prazo (o admin
  encerra à mão); 3) o campo animado vira o time em lista na página; 4) o Craque do ano (fica só o time); 5) "Abrir de
  novo". Acessórios novos (E2) e compartilhar a carta ficam fora desde já.

## Fora do escopo
- Separar Ranking, Recordes e Perfil por temporada (fatia 28 `temporadas`).
- **Retrospectiva do ano** no estilo Spotify (pedido do dono, 16 dez): fica para depois, nada aqui.
- Acessórios e conquistas (E2), Coroa, compartilhar a carta do prêmio como imagem.
- Prêmio de Perna de Pau (decisão do dono).

## Perguntas respondidas pelo dono
(Portão 1, em aberto)

## QA
(no fim)
