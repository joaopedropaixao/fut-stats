# `pacote-v1-2`

| | |
|---|---|
| **Fatia** | `pacote-v1-2` (#18 da Trilha) |
| **Modo** | Par sequencial com um DEV só (API/domínio primeiro, tela depois, mesma branch) |
| **Parte de** | — |
| **Status** | aprovado em 30 nov 2026 (decisões fechadas pelo dono no kickoff, 24 e 30 nov) |
| **Base** | develop @99559b7 |
| **Depende de** | — |
| **Toca em** | packages/domain/src/ranking, apps/api/src/lineups, apps/web/src/features/lineup/lineup-status.tsx, apps/web/src/features/voting/admin-block.tsx, CONTEXT.md, docs/03-roadmap.md |

## Produto

### Objetivo
Quatro ajustes saídos do feedback da primeira pelada com o app: o ranking classifica com 2 rodadas, a contagem
dos times não rola de lado em 320 px, o Histórico não muda quando alguém é desativado e o admin vê quantos votaram
antes de encerrar a votação.

### Quem usa
Jogador (ranking, histórico, campo) e admin (montagem dos times, encerrar votação).

### Regras de domínio
- **Item 1:** `DEFAULT_MIN_RATED_GAMES` passa de 3 para 2. Continua `minRatedGames = max(1, min(2, rodadas
  encerradas))`; a Tendência usa o mesmo mínimo. Inativos seguem fora do ranking. A nota do seletor (média das 5
  últimas) não muda ([CONTEXT.md › Regras do ranking](../../CONTEXT.md)).
- **Item 3:** numa rodada em `IN_PROGRESS` ou depois (`POST_MATCH`, `VOTING`, `CLOSED`), quem confirmou presença
  é decidido só pela `Attendance` (`confirmed: true`), nunca por `Membership.active`. Em `SCHEDULED` e
  `TEAMS_PUBLISHED` (montagem; o admin ainda pode despublicar e mexer) o comportamento atual continua: desativado
  fica fora dos confirmados.
  *Por que `IN_PROGRESS`:* é quando o jogo começa e a escalação vira fato; antes disso os times ainda podem voltar
  ao rascunho, e desativar alguém deve tirá-lo da montagem.
- **Item 4:** a confirmação "Encerrar votação?" mostra os números que a API já manda em `VotingView.progress`
  (`voted` = quem votou, `total` = quem jogou e segue ativo, a mesma conta do fechamento automático).

### Cenários

| Id | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| C1 | grupo com 2 rodadas encerradas, jogador com nota em 2 | abre o ranking | ele tem posição; `minRatedGames = 2` | unitário + integração |
| C2 | grupo com 3+ encerradas, jogador com nota em 1 | abre o ranking | sem posição, "Precisa de 2 rodadas com nota" | unitário |
| C3 | grupo com 1 rodada encerrada | abre o ranking | `minRatedGames = 1` (sem mudança) | unitário |
| C4 | rodada CLOSED, jogador escalado que confirmou | o admin desativa o jogador e alguém abre o lineup da rodada | ele continua confirmado (não aparece "Sem presença") | integração (reproduz o bug) |
| C5 | rodada `IN_PROGRESS`, mesmo caso de C4 | abre o lineup | continua confirmado | integração |
| C6 | rodada `SCHEDULED`, jogador confirmou e foi desativado | o admin abre a montagem | ele fica fora dos confirmados/não alocados (como hoje) | integração |
| C7 | tela de times em 320, 360 e 430 px | renderiza "BRANCO 0 DE 7 · 0 DE 7 PRETO" | a página não rola na horizontal; em 360/430 o desenho é o mesmo de antes | Playwright + print |
| C8 | admin, votação aberta, X < Y votaram | toca "Encerrar votação" | a Sheet diz "Só X de Y votaram. Encerrar mesmo assim?" | Playwright + print |
| C9 | admin, votação aberta, X = Y (borda) | abre a Sheet | texto simples, sem o "Só" (ex.: "Todos os Y votaram.") | Playwright ou unitário do componente |
| C10 | jogador (não admin) | abre a votação | não vê o botão nem a Sheet (como hoje) | Playwright |

## Técnico

### Contrato
Sem mudança. O item 4 usa `VotingView.progress { voted, total }` que já existe em `packages/shared/src/voting.ts`.

### Banco (`schema.prisma`)
Sem mudança. Sem migration.

### Domínio
`DEFAULT_MIN_RATED_GAMES = 2` em `packages/domain/src/ranking/ranking.ts`; testes (`ranking.test.ts` e os de
API/seed/web que dependam de 3) atualizados.

### API
`apps/api/src/lineups/lineups.service.ts`: `confirmedMembers` passa a receber o status da rodada e só filtra
`active: true` em `SCHEDULED`/`TEAMS_PUBLISHED`. A sugestão e a gravação do rascunho (só em `SCHEDULED`) não mudam.
`apps/api/src/rounds/rounds.service.ts` segue a mesma regra: o `confirmedCount` do resumo e a lista "Vou" do
detalhe contam quem confirmou, ativo ou não, de `IN_PROGRESS` em diante (em `SCHEDULED`/`TEAMS_PUBLISHED` só ativos;
não vão e não responderam seguem só de ativos).
`history` e `voting` não usam esse filtro para a presença: a votação continua contando só ativos em "quem jogou"
(regra da votação, fora deste item).

### Tela
- `lineup-status.tsx`: conserto mínimo de CSS (quebra/`min-w-0`/tamanho), sem mudar o desenho em 360+.
- `admin-block.tsx`: só o texto da Sheet "Encerrar votação?" (componentes e tokens existentes).

### Decisões
- Presença independe de ativo a partir de `IN_PROGRESS` — ver acima.
- Item 4 sem mudar contrato — o `progress` já traz X e Y.

## Fora do escopo
- Manter inativos no ranking (a v1.3 redefine quem aparece).
- Botão "Reabrir votação".
- Mudar a nota do seletor.

## Perguntas respondidas pelo dono
- Mínimo do ranking → 2 rodadas (24 nov).
- Inativos no ranking → continuam fora (30 nov).
- Texto do aviso → "Só X de Y votaram. Encerrar mesmo assim?" (30 nov).

## QA
Volta 1 (30 nov 2026), **APROVADO**.

| Cenário | Resultado | Evidência |
|---|---|---|
| C1 | ✅ | `ranking.test.ts` (C1, C1/C3); `ranking.spec.ts` C1: `minRatedGames = 2` |
| C2 | ✅ | `ranking.test.ts` C2; texto "Precisa de 2 rodadas…" em `ranking-text.test.ts` |
| C3 | ✅ | 1, 2, 3 e 10 rodadas encerradas → 1, 2, 2, 2 |
| C4/C5 | ✅ | `lineups.spec.ts` (`it.each` CLOSED, IN_PROGRESS, POST_MATCH, VOTING); `rounds.spec.ts` (contagem e lista "Vou") |
| C6 | ✅ | `lineups.spec.ts` (SCHEDULED e TEAMS_PUBLISHED); `rounds.spec.ts` |
| C7 | ✅ | Playwright: sem rolagem em 320, 360 e 430 px; 360+ igual ao de antes; console limpo |
| C8 | ✅ | Playwright (seed `votacao`): "Só 9 de 16 votaram. Encerrar mesmo assim?"; `admin-block.test.tsx` C8 |
| C9 | ✅ | `admin-block.test.tsx` C9: "Todos os 12 votaram." |
| C10 | ✅ | Playwright: jogador não vê o botão nem a Sheet |
| Item 3 no navegador | ✅ | Seed `encerrada`, titular desativado: Histórico sem "Sem presença" e a rodada segue com "16 VÃO" |

Observação (não falha): em 360 px o "PRETO" encosta na borda interna do card, como antes do pacote. Se o dono
quiser respiro, basta subir o breakpoint `max-[359px]` de `lineup-status.tsx`.
