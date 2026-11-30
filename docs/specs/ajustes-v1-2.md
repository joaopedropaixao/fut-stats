# `ajustes-v1-2`

| | |
|---|---|
| **Fatia** | `ajustes-v1-2` (#19 da Trilha, onda 1 da v1.2) |
| **Modo** | Par sequencial, um DEV só (API/shared primeiro, depois as telas) |
| **Parte de** | — (a `pacote-v1-2`, #92, já está na develop) |
| **Status** | aprovado em 30 nov 2026 |
| **Base** | develop @5024c22 |
| **Depende de** | — |
| **Toca em** | apps/web/src/features/voting/rating-phrase*, packages/shared/src/group.ts (rosterMemberSchema), apps/api/src/groups, apps/web/src/features/group, apps/web/src/pages/elenco, apps/web/src/features/rounds/presence-card.tsx |

## Produto

### Objetivo
Três ajustes de tela, sem migration e sem mudar regra de ranking: (A1) frases da nota mais fiéis ao que o grupo
entende por cada nota; (A2) o Elenco mostra a nota atual (de referência), não a nota inicial; (A3) o card de presença
do Feed separa Jogadores e Goleiros, sem o ícone de goleiro coberto pelos rostos.

### Quem usa
- A1: quem vota (todo membro que jogou).
- A2: o admin no Elenco (a lista do Elenco é do admin) e na edição do jogador.
- A3: todo membro no Feed com a presença aberta.

### Regras de domínio
- A1 é texto de tela: a nota, o passo e a faixa da carta (`cardTier`) não mudam.
  Faixas novas da frase: 0 a 3 "Dia pra esquecer"; 3,5 a 5 "Ficou devendo"; 5,5 a 6 "Jogou normal";
  6,5 a 7 "Fez o seu"; 7,5 a 8 "Jogou bem"; 8,5 a 9 "Jogou muito"; 9,5 "Monstro"; 10 "Lendário".
- A2: nota de referência = a do ranking, do seletor e da lista de presença (`referenceRating` do domain, via
  `RankingService.referenceRatings`); nada de cálculo novo. A `initialRating` segue editável pelo admin como ponto
  de partida que completa as rodadas que faltam.
- A3: a regra da presença não muda (independe de "ativo" a partir de `IN_PROGRESS`). Goleiro = `isHiredGoalkeeper`.

### Desenho (Portão 1, dono, 30 nov 2026)
- **A2, linha do Elenco:** igual à de hoje; o número em dígitos pixel passa a ser a nota ATUAL (referência, uma
  casa). Nada mais na linha.
- **A2, edição (caixa "Só o admin"):** "Nota inicial (ponto de partida)" editável no mesmo stepper; ao lado ou logo
  abaixo, "Nota atual X,X" só leitura; e a frase "A nota atual vem da média das 5 últimas rodadas; esta completa as
  que faltam."
- **A3, card de presença:** dentro do mesmo botão que leva à rodada, duas fileiras:
  `JOGADORES n  (o)(o)(o) +N` e `GOLEIROS n  (g)(g)`, rostos sem cobrir o ícone de goleiro. Sem goleiro
  confirmado: `GOLEIROS 0  Nenhum ainda` em cinza. Ninguém confirmou: "Ninguém confirmou ainda", como hoje.
  Na implementação: 3 rostos por fileira mais o "+N" (com 4 o "+N" quebrava de linha em 320 px) e o "Nenhum
  ainda" em `text-disabled` (o `text-muted` quase não se distinguia do texto normal).

### Cenários

| Id | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| C1 | nota 3 / 3,5 / 5 / 5,5 / 6 / 6,5 / 7 / 7,5 / 8 / 8,5 / 9 / 9,5 / 10 | `ratingPhrase(n)` | a frase da faixa nova (bordas inclusivas em cima) | unitário |
| C2 | a votação aberta | arrasta o slider para 7 | aparece "Fez o seu" (texto e `aria-valuetext`) | Playwright (álbum) |
| C3 | membro sem rodada encerrada | admin abre o Elenco | a nota mostrada é a inicial (referência = inicial) | integração |
| C4 | membro com notas de rodada encerrada | admin abre o Elenco | `referenceRating` = média das 5 últimas, inicial completando; igual à do ranking | integração |
| C5 | admin edita ou reativa um membro | a resposta volta como linha do Elenco | traz `referenceRating` também | integração |
| C6 | não admin | chama o Elenco | continua 403 como hoje | integração (existente) |
| C7 | Elenco no seed `encerrada` | abre em 320, 390 e 430 px | a nota da linha é a de referência, uma casa, sem rolagem horizontal | Playwright (álbum) |
| C8 | edição do jogador (admin) | abre o formulário | campo "Nota inicial (ponto de partida)" com a linha explicando que a nota atual vem das últimas rodadas | Playwright (álbum) |
| C9 | seed `agendada` com jogadores e goleiros confirmados | abre o Feed em 320, 360 e 430 px | o card mostra Jogadores e Goleiros em grupos separados, cada um com a contagem; nenhum rosto cobre o ícone de goleiro; sem rolagem horizontal | Playwright (álbum + checagem de sobreposição) |
| C10 | nenhum goleiro confirmado | abre o Feed | a fileira mostra "GOLEIROS 0" e "Nenhum ainda" em cinza | Playwright |
| C11 | ninguém confirmou | abre o Feed | "Ninguém confirmou ainda", como hoje | Playwright |

## Técnico

### Contrato
`packages/shared/src/group.ts`: `rosterMemberSchema` ganha `referenceRating: z.number()` (2 casas, 0 a 10). Nada
mais muda. Toda rota que devolve `RosterMember` (lista do Elenco, edição, reativação) passa a trazer o campo.

| Método | Rota (sob `/api`) | Quem pode | Request | Response | Erros |
|---|---|---|---|---|---|
| `GET` | as rotas atuais do Elenco que devolvem `RosterMember` | admin (como hoje) | — | `RosterMember` + `referenceRating` | os de hoje |

API: `GroupsModule` importa `RankingModule` e o `GroupsService` usa `RankingService.referenceRatings(groupId)`
(sem tocar em `apps/api/src/ranking`, que é da equipe `recordistas`).

### Banco (`schema.prisma`)
Sem mudança.

## QA
Volta 1: **APROVADO** (30 nov 2026). API `src/groups` 163/163; web voting/group/rounds 822/822; console sem erros.

| Cenário | Resultado | Evidência |
|---|---|---|
| C1 | ✅ | `rating-phrase.test.ts` ("C1: frase da nota"), todas as bordas |
| C2 | ✅ | Playwright: 6,0 "Jogou normal", 6,5 e 7,0 "Fez o seu", 7,5 "Jogou bem" (texto e `aria-valuetext`) |
| C3 | ✅ | `apps/api/src/groups/roster-reference.spec.ts` |
| C4 | ✅ | `roster-reference.spec.ts` (igual ao domain e ao ranking) |
| C5 | ✅ | `roster-reference.spec.ts` (edição e reativação) |
| C6 | ✅ | `members.spec.ts` (403 existente) |
| C7 | ✅ | 21 linhas "Nota atual X,X" batendo com a API; sem rolagem em 320/390/430 |
| C8 | ✅ | "Nota inicial (ponto de partida)", "Nota atual 7,3" e a frase; 320 e 390 |
| C9 | ✅ | JOGADORES 14 / GOLEIROS 2; rostos sem cruzamento e "G" visível em 320–1280 |
| C10 | ✅ | "GOLEIROS 0" + "Nenhum ainda" cinza |
| C11 | ✅ | "Ninguém confirmou ainda" |

Álbum: [`docs/design/prints/ajustes-v1-2/`](../design/prints/ajustes-v1-2/README.md).
