# `tipos-de-jogador`

| | |
|---|---|
| **Fatia** | `tipos-de-jogador` (#21 da Trilha; v1.2 gorda, onda 2, item B parte 1) |
| **Modo** | Par sequencial com um DEV só (back primeiro, depois as telas, na mesma branch) |
| **Parte de** | — |
| **Status** | aprovado em 30 nov 2026 (Portão 1: dono seguiu as 6 recomendações) |
| **Base** | develop @8f39f4d |
| **Depende de** | — (onda 1: #92, #94, #95 já na develop) |
| **Toca em** | `apps/api/prisma/schema.prisma` (`Membership.playerType`, `Group.casualsInRanking`, enum `PlayerType`), `packages/domain/src/core/player-type.ts`, `packages/domain/src/ranking/records.ts`, `packages/shared/src/{group,ranking}.ts`, `apps/api/src/{groups,ranking,seed}`, `apps/web/src/pages/elenco`, `apps/web/src/features/group`, `apps/web/src/pages/ranking`, `apps/web/src/features/ranking`, `CONTEXT.md`, `docs/03-roadmap.md` |

## Produto

### Objetivo
O jogador ganha um **tipo**: **Mensalista** ou **Avulso** (o **Inativo** continua sendo `active = false`). O tipo decide
quem aparece no ranking, nos Recordes e nos selos. O admin vê e muda o tipo no Elenco e decide, por um interruptor
do grupo, se avulsos aparecem no ranking (padrão: não aparecem). A prioridade de confirmação por tipo é a fatia #22
`confirmacao-por-tipo`, fora daqui.

### Quem usa
- **Admin:** vê o Elenco em Mensalistas / Avulsos / Inativos, muda o tipo (edição ou menu ⋯ da linha, com Desfazer) e
  liga/desliga "Aparecem no ranking" no topo da seção Avulsos.
- **Jogador:** não muda tipo de ninguém, nem o próprio. Avulso joga normal (presença, times, votação, notas, resenha) e
  mantém Perfil e figurinha; no Ranking vê um aviso no lugar do card VOCÊ.
- **Outro grupo:** 404 em tudo.

### Regras de domínio
- **Tipos** (`PLAYER_TYPES = ['MONTHLY', 'CASUAL']`; na tela "Mensalista" e "Avulso"). Ortogonal a `active`: o inativo
  guarda o tipo e volta com ele ao ser reativado. Ortogonal a `isHiredGoalkeeper` (goleiro contratado tem tipo como
  qualquer um).
- **Quem nasce com qual tipo:** quem cria o grupo nasce `MONTHLY`; quem entra pelo convite nasce `CASUAL` (só entra no
  ranking quando o admin promove, ou se o grupo ligar o interruptor). Migration: todo membro que já existe vira
  `MONTHLY` (o ranking de produção não muda).
- **Quem entra no ranking** (`rankingEligible(member, { casualsInRanking })`): ativo **e** (mensalista **ou** (avulso
  **e** o grupo permite)). Vale para ranking geral, por posição, de goleiros, tendência, Recordes e selos. Quem não
  entra não empurra a posição de ninguém (como o inativo hoje).
- **Recordes** (`recordEligible`): `rankingEligible` **e** pelo menos 1 rodada encerrada jogada.
- **Interruptor do grupo** `casualsInRanking` (padrão `false`): só o admin muda.
- **Avulso fora do ranking:** Perfil e figurinha continuam com as estatísticas; sem posição (`rank`, `positionRank`
  `null`), sem tendência, sem selos.
- **Notificações:** sem mudança; o push já só vai aos ativos (teste C14 de `notifications.spec.ts`). Avulso recebe
  como hoje.
- Mudar tipo **não** vai para o `AuditLog` (nenhuma ação de membro é auditada hoje).

### Cenários

| Id | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| C1 | `rankingEligible` | ativo mensalista / ativo avulso (interruptor off e on) / inativo mensalista / inativo avulso com interruptor on | true / false, true / false / false | unitário |
| C2 | `recordEligible` | elegível com 0 jogos / com 1 jogo; avulso com interruptor off e 3 jogos | false / true; false | unitário |
| C3 | banco com membros antigos | a migration roda | todos com `playerType = MONTHLY`; `casualsInRanking = false` em todo grupo; nenhuma linha apagada | migration ensaiada (seed) + integração |
| C4 | grupo com mensalistas, um avulso que jogou e um inativo que jogou, interruptor off | `GET .../ranking` | `players` só com os mensalistas; posições e tendência calculadas só entre eles | integração |
| C5 | o mesmo grupo, interruptor on | `GET .../ranking` | o avulso aparece com posição; o inativo segue fora | integração |
| C6 | avulso que seria o artilheiro, interruptor off | `GET .../ranking` | não está em `records[].entries` nem leva selo; o pódio é só dos elegíveis | integração |
| C7 | avulso que seria o melhor goleiro (principal `GOALKEEPER`) | `GET .../ranking` (off) | fora do ranking de goleiros e do Paredão | integração |
| C8 | avulso, interruptor off | ele chama `GET .../ranking` | `me.inRanking = false` | integração |
| C9 | avulso, interruptor off | `GET .../members/:id/stats` dele | 200 com estatísticas; `rank`, `positionRank`, `trend` `null`; `badges` `[]`; `inRanking: false` (mensalista `true`) | integração |
| C10 | admin | `PATCH .../members/:id` `{ playerType: 'CASUAL' }` | 200 `RosterMember` com `playerType: 'CASUAL'`; some do ranking (off) | integração |
| C11 | jogador comum | `PATCH .../members/:id` `{ playerType }` no próprio perfil / no de outro | 403 `NOT_ADMIN` / 403 `NOT_OWN_PROFILE` (a ordem de checagem que já existe), nada gravado | integração |
| C12 | admin | `PATCH .../members/:id` de outro grupo | 404 | integração |
| C13 | admin | `PATCH /groups/:groupId` `{ casualsInRanking: true }` | 200 `GroupResponse` com `casualsInRanking: true` | integração |
| C14 | jogador comum / admin de outro grupo | `PATCH /groups/:groupId` | 403 `NOT_ADMIN` / 404 | integração |
| C15 | convite válido | `POST /invites/:code/join` | membro novo com `playerType: 'CASUAL'` | integração |
| C16 | usuário logado | `POST /groups` | o criador nasce `MONTHLY` | integração |
| C17 | inativo avulso | admin reativa (`active: true`) | volta como Avulso | integração |
| C18 | rodada criada com mensalista, avulso e inativo | push `ROUND_CREATED` | mensalista e avulso recebem; inativo não (já coberto pelo C14 do push; acrescentar o avulso) | integração |
| C19 | admin no Elenco | abre `/elenco` | seções "Mensalistas · N", "Avulsos · N" (com o Switch "Aparecem no ranking") e "Inativos · N" (se houver) | Playwright |
| C20 | admin no Elenco | menu ⋯ → "Virar avulso" / "Virar mensalista" | a linha muda de seção, aviso com Desfazer; Desfazer volta | Playwright |
| C21 | admin na edição do jogador | bloco "Só o admin": seletor Mensalista / Avulso, Salvar | tipo gravado | Playwright |
| C22 | admin | liga o Switch "Aparecem no ranking" | grava; o Ranking passa a mostrar os avulsos | Playwright |
| C23 | avulso logado, interruptor off | abre o Ranking | sem card VOCÊ; aviso "Avulso não entra no ranking. Vire mensalista para entrar na disputa."; Recordes sem ele | Playwright |
| C24 | avulso logado | abre o próprio Perfil / figurinha | estatísticas aparecem, faixa "Avulso" (não "Poucos jogos"), sem selo, console limpo | Playwright |
| C25 | telas mexidas | 320, 360, 390 e 430 px | sem rolagem horizontal (barra escondida), sem sobreposição | Playwright (álbum) |

## Técnico

### Contrato
`packages/shared/src/group.ts` e `packages/shared/src/ranking.ts`.

- `playerTypeSchema = z.enum(PLAYER_TYPES)`; `PLAYER_TYPE_LABELS: Record<PlayerType, string>` = `{ MONTHLY: 'Mensalista', CASUAL: 'Avulso' }`.
- `rosterMemberSchema` ganha `playerType`.
- `updateMemberSchema` ganha `playerType` (campo **só do admin**, junto de `initialRating`, `isHiredGoalkeeper`,
  `role`, `active`; não passa por `validateMemberAdminChange`: o admin pode mudar o próprio tipo).
- `groupResponseSchema` ganha `casualsInRanking: boolean`.
- `updateGroupSchema = z.object({ casualsInRanking: z.boolean() })` (novo).
- `playerProfileSchema` ganha `inRanking: boolean`.
- `rankingSchema.me` vira `{ membershipId, inRanking: boolean }` (`false` = quem vê não está no ranking: avulso com o
  interruptor off).

| Método | Rota (sob `/api`) | Quem pode | Request | Response | Erros |
|---|---|---|---|---|---|
| `GET` | `/groups/:groupId` | membro ativo | — | `GroupResponse` (+ `casualsInRanking`) | 404 |
| `PATCH` | `/groups/:groupId` | admin | `UpdateGroupInput` | `GroupResponse` | 400, 403 `NOT_ADMIN`, 404 |
| `GET` | `/groups/:groupId/roster` | admin | — | `RosterMember[]` (+ `playerType`) | 403, 404 |
| `PATCH` | `/groups/:groupId/members/:membershipId` | o próprio ou admin | `UpdateMemberInput` (+ `playerType`) | `RosterMember` / `Member` | 403 `NOT_ADMIN` (jogador mandando `playerType`), 404 |
| `GET` | `/groups/:groupId/ranking` | membro ativo | — | `Ranking` (só elegíveis; `me.inRanking`) | 404 |
| `GET` | `/groups/:groupId/members/:membershipId/stats` | membro ativo | — | `PlayerProfile` (avulso fora: sem posição/selo) | 404 |

### Banco (`schema.prisma`)
Models `Membership` e `Group`. Migration **aditiva**, uma só:
- `enum PlayerType { MONTHLY CASUAL }`.
- `Membership.playerType PlayerType @default(MONTHLY)` → `ALTER TABLE "Membership" ADD COLUMN "playerType" "PlayerType" NOT NULL DEFAULT 'MONTHLY'` (todos os atuais viram Mensalista).
- `Group.casualsInRanking Boolean @default(false)`.
- O padrão do membro novo pelo convite (`CASUAL`) é do código (service), não do banco.
Ensaiar no banco `fut_stats_tipos_de_jogador` com o seed antes; nenhum outro banco.

### Domínio
- `packages/domain/src/core/player-type.ts`: `PLAYER_TYPES`, `PlayerType`, `isPlayerType`, `NEW_MEMBER_PLAYER_TYPE = 'CASUAL'`, `GROUP_CREATOR_PLAYER_TYPE = 'MONTHLY'`.
- `packages/domain/src/ranking/records.ts`: `rankingEligible(member: { active, playerType }, { casualsInRanking }): boolean`;
  `recordEligible(member: { active, playerType, games }, { casualsInRanking })` = `rankingEligible && games >= 1`.
- `RankingService`: calcula estatísticas de todo ativo (Perfil do avulso), mas posições, tendência, Recordes e selos só
  entre os `rankingEligible`; `players` do ranking só com os elegíveis.

### Tela
- **Elenco** (`apps/web/src/pages/elenco/roster-page.tsx`): troca Ativos/Inativos por três seções com o mesmo
  `PixelText` de título e a mesma lista; na seção Avulsos, o `Switch` existente "Aparecem no ranking" logo abaixo do
  título (mostra mesmo com 0 avulsos). Menu ⋯ (`RowMenu`) ganha "Virar avulso" / "Virar mensalista" (só nos ativos), com o
  aviso + Desfazer do `apply` atual.
- **Edição** (`member-form.tsx`, bloco "Só o admin"): `Segmented` Mensalista | Avulso (o mesmo do Ranking) acima da nota.
- **Ranking** (`ranking-page.tsx`): `me.inRanking === false` → no lugar do `YouCard`, o `EmptyState` inline (o `Notice`
  é toast e cobria a lista) com título "Avulso não entra no ranking" e texto "Vire mensalista para entrar na disputa."
- **Figurinha e Perfil** (`player-card.tsx`): `PlayerProfile.inRanking === false` → a faixa de Ranking diz "Avulso" no
  lugar de "Poucos jogos" (ele não tem poucos jogos: está fora do ranking).
- Sem componente novo, sem token novo; `docs/design/DESIGN.md`.

### Decisões
- Interruptor do grupo em vez de regra fixa — o dono quer validar a ideia sem amarrá-la.
- Sem `AuditLog` na mudança de tipo — nenhuma ação de membro é auditada hoje.
- `me.inRanking` no lugar de mandar o tipo de quem vê — a tela só precisa saber se mostra o aviso.

## Fora do escopo
- Prioridade dos mensalistas e abertura para avulsos e convidados na lista de presença (#22 `confirmacao-por-tipo`).
- Convidados sem conta (item C).
- Mudar quem recebe push.

## Perguntas respondidas pelo dono
- a) Interruptor do grupo, padrão desligado → sim.
- b) Membro novo pelo convite nasce Avulso; criador do grupo nasce Mensalista → sim.
- c) Goleiro contratado: flag independente, com tipo como qualquer um → sim.
- d) Admin muda na edição e no menu ⋯ com Desfazer, sem AuditLog → sim.
- e) Avulso mantém Perfil e figurinha, aviso no Ranking → sim.
- f) Elenco em 3 seções, Switch na seção Avulsos → sim. Álbum em 320, 360 e 430 px.

## QA
**Veredito: APROVADO na volta 2** (2 voltas; a volta 1 reprovou só o C25, rótulo "Mensalista" vazando do seletor na
edição a 320 px, corrigido em `8792f47`; a volta 2 apontou só o texto do README do álbum, corrigido pelo TPL).

| Id | Resultado | Evidência |
|---|---|---|
| C1–C2 | ✅ | `packages/domain/src/ranking/records.test.ts` |
| C3 | ✅ | `apps/api/src/groups/player-types.spec.ts` + migration só com CREATE TYPE / ADD COLUMN, ensaiada no banco da equipe |
| C4–C9 | ✅ | `apps/api/src/ranking/ranking-player-types.spec.ts` (inclui `inRanking` do Perfil) e conferido pela API |
| C10–C17 | ✅ | `apps/api/src/groups/player-types.spec.ts` |
| C18 | ✅ | `apps/api/src/push/notifications.spec.ts` (mensalista e avulso recebem, inativo não) |
| C19–C24 | ✅ | Playwright (Elenco em 3 seções, menu ⋯ com Desfazer, edição, interruptor, aviso do avulso, Perfil com faixa "Avulso") |
| C25 | ✅ (volta 2) | 320, 360, 390 e 430 px sem rolagem horizontal (barra escondida), sem sobreposição; console limpo |

Testes: domain 534, shared 15, web 862, api 908. Álbum: [`docs/design/prints/tipos-de-jogador/`](../design/prints/tipos-de-jogador/README.md).
