# `recordistas`

| | |
|---|---|
| **Fatia** | `recordistas` (#20 da Trilha, onda 1 da v1.2) |
| **Modo** | Par sequencial com um DEV só (primeiro API e contrato, depois a tela, na `feature/recordistas`) |
| **Parte de** | — (usa o `ranking` da fatia 10) |
| **Status** | aprovado em 30 nov 2026 |
| **Base** | develop @5024c22 |
| **Depende de** | — |
| **Toca em** | packages/domain/src/ranking, packages/shared/src/ranking.ts, apps/api/src/ranking, apps/web/src/features/ranking, apps/web/src/pages/ranking, apps/web/src/pages/perfil, CONTEXT.md, docs/03-roadmap.md |

## Produto

### Objetivo
No Ranking, uma aba **Recordes** com o pódio de cada recorde do grupo (Artilharia, Garçom, Paredão, Mais vitórias
e Mais Craques) e, ao lado do jogador, os **selos** de Artilheiro, Garçom e Paredão de quem lidera.

### Quem usa
Qualquer membro ativo do grupo vê os recordes e os selos (só leitura). Sem diferença entre admin e jogador.

### Regras de domínio
- **Período:** geral, todas as rodadas **encerradas** (`CLOSED`) do grupo, como o ranking.
- **Quem entra** (uma função só, `recordEligible`, para o item B trocar): membro **ativo** com pelo menos **1 rodada
  encerrada jogada**. Inativo fica fora (e não empurra a posição de ninguém).
- **Recordes** (maior é melhor, menos o Paredão):

  | Categoria | Selo | Valor | Entra se |
  |---|---|---|---|
  | `GOALS` Artilharia | `TOP_SCORER` Artilheiro | gols (gol contra não conta) | valor ≥ 1 |
  | `ASSISTS` Garçom | `TOP_ASSISTS` Garçom | assistências | valor ≥ 1 |
  | `GOALKEEPER` Paredão | `TOP_GOALKEEPER` Paredão | gols sofridos **por jogo** no gol (menor é melhor) | posição principal `GOALKEEPER` e jogos no gol ≥ `minGoalkeeperGames` |
  | `WINS` Mais vitórias | — | vitórias | valor ≥ 1 |
  | `MVPS` Mais Craques | — | vezes Craque da rodada | valor ≥ 1 |

- **Jogos no gol** seguem o ranking: só rodadas em que foi titular na vaga `GOALKEEPER`; "sofridos" = placar do adversário.
- **Mínimo do Paredão:** `minGoalkeeperGames = minRatedGames(rodadas encerradas)` = `min(3, rodadas encerradas)`, nunca
  menos que 1 (o goleiro de 1 jogo não lidera depois da 3ª rodada).
- **Posição:** como tabela de campeonato (`rankByRating`): empate divide a posição e pula a seguinte (1, 2, 2, 4).
  Cada recorde lista **todos com posição ≤ 3** (o pódio, com os empates).
- **Selo:** quem está em **1º** em Artilharia, Garçom ou Paredão (empate: todos os 1º levam). Recorde sem ninguém
  (ninguém fez gol ainda) não dá selo.

### Cenários

| Id | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| C1 | rodadas encerradas com gols, assistências, vitórias e Craques | pede o ranking | `records` traz as 5 categorias, na ordem da tabela, cada uma com o pódio (posição ≤ 3) e o valor | unitário + integração |
| C2 | dois jogadores com o mesmo número de gols no topo | pede o ranking | os dois em 1º, o seguinte em 3º; os dois levam o selo `TOP_SCORER` | unitário + integração |
| C3 | ninguém deu assistência | pede o ranking | `ASSISTS` com `entries` vazio e ninguém com `TOP_ASSISTS` | unitário |
| C4 | goleiro A com 1 jogo e 0 sofridos, goleiro B com 3 jogos e 1,33 por jogo, grupo com 5 rodadas | pede o ranking | Paredão: só B (A abaixo do mínimo); B leva `TOP_GOALKEEPER` | unitário + integração |
| C5 | jogador de linha que jogou uma vez de goleiro titular | pede o ranking | não entra no Paredão (só posição principal `GOALKEEPER`) | unitário |
| C6 | o artilheiro do grupo ficou inativo | pede o ranking | não aparece nos recordes; o próximo assume o 1º e o selo | integração |
| C7 | membro ativo sem nenhuma rodada jogada | pede o ranking | fora de todos os recordes | unitário |
| C8 | rodada ainda não encerrada com gols | pede o ranking | os gols dela não contam | integração |
| C9 | usuário de outro grupo (ou inativo) | pede o ranking do grupo | 404, como hoje | integração |
| C10 | o perfil de um jogador que lidera a Artilharia | abre `/jogadores/:id` (ou o Perfil) | `badges` contém `TOP_SCORER`; a figurinha mostra o selo | integração + Playwright |
| C11 | membro abre o Ranking | toca na aba **Recordes** | vê os 5 cartões (líder em destaque, 2º e 3º embaixo; empate compacto: um bloco ou uma linha só, rostos lado a lado, "+N" depois de 5, "VOCÊ" no rosto); a aba fica na URL (`?aba=recordes`) | Playwright |
| C12 | grupo sem rodada encerrada | abre o Ranking | o estado vazio de hoje (a aba nem aparece) | Playwright |
| C13 | recorde vazio | abre a aba Recordes | o cartão diz "Ninguém ainda" | Playwright |
| C14 | o líder da Artilharia na lista do ranking (qualquer aba) | vê a linha | selo ao lado do apelido | Playwright |
| C15 | tela de 320 a 430 px, barra de rolagem escondida | abre a aba Recordes e a figurinha | sem rolagem horizontal, nada sobreposto | Playwright |

## Técnico

### Contrato
Sem rota nova: o `GET /groups/:groupId/ranking` já calcula as estatísticas de todo mundo, e a tela do Ranking já o
carrega. Acrescenta campos em `packages/shared/src/ranking.ts`:

```ts
export const recordCategorySchema = z.enum(['GOALS', 'ASSISTS', 'GOALKEEPER', 'WINS', 'MVPS']);
export const badgeSchema = z.enum(['TOP_SCORER', 'TOP_ASSISTS', 'TOP_GOALKEEPER']);

export const recordEntrySchema = z.object({
  membershipId: z.string(),
  rank: z.number().int().positive(),
  /** Contagem; no GOALKEEPER, gols sofridos por jogo (2 casas). */
  value: z.number(),
});
export const recordSchema = z.object({
  category: recordCategorySchema,
  /** Posição ≤ 3, na ordem (empate pelo apelido). Vazio quando ninguém pontuou. */
  entries: z.array(recordEntrySchema),
});

// rankingPlayerSchema ganha:  badges: z.array(badgeSchema)   (vale para o ranking e para o PlayerProfile)
// rankingSchema ganha:        records: z.array(recordSchema) (as 5, na ordem acima), minGoalkeeperGames: z.number().int()
```

| Método | Rota (sob `/api`) | Quem pode | Response | Erros |
|---|---|---|---|---|
| `GET` | `/groups/:groupId/ranking` | membro ativo | `Ranking` (+ `records`, `minGoalkeeperGames`, `players[].badges`) | 404 não membro, inativo, outro grupo |
| `GET` | `/groups/:groupId/members/:membershipId/stats` | membro ativo | `PlayerProfile` (+ `badges`) | 404 como hoje |

### Banco (`schema.prisma`)
Sem mudança. Lê `Round`, `TeamPlayer` e `MatchEvent` como o ranking.

### Domínio
`packages/domain/src/ranking/records.ts` (puro, testes primeiro):
- `recordEligible(member: { active: boolean; games: number }): boolean`: quem entra nos recordes (o item B troca aqui).
- `records(players: readonly { id; nickname; primaryPosition; stats: PlayerStats }[], { minGoalkeeperGames, podium = 3 })
  → { category, entries: { id, rank, value }[] }[]` (recebe só os elegíveis; usa `rankByRating`).
- `recordBadges(records) → Map<id, Badge[]>`: os 1º de GOALS, ASSISTS e GOALKEEPER.

### Tela
- `/ranking?aba=recordes`: 4ª opção do segmentado (**Geral · Posição · Goleiros · Recordes**), carregada com `lazy`.
  Uma coluna de cartões, um por recorde, com borda grossa e o tom de festa das telas do Ranking e do Craque:

```
┌━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ [chuteira] ARTILHARIA       ┃
┃  [rosto]  ZÉ GOTA        14 ┃  ← 1 líder: ouro, rosto grande, número pixel, entra com animação
┃           gols              ┃
┃ ─────────────────────────── ┃
┃ 2º [r] [r]   (um empate)  11┃  ← empate no 2º/3º: UMA linha (posição, rostos, nomes, valor)
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛

┌━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓   ← empate no 1º: UM bloco ouro, número grande uma vez
┃ [cartola] MAIS VITÓRIAS     ┃
┃ ♛ 6  vitórias · 5 empatados ┃
┃ [r] [r] [r] [r] [+2]        ┃  ← rostos lado a lado (até 5; depois "+N" com os nomes no aria-label),
┃ ZÉ  TIÃO BIEL ANA  BIA      ┃     apelido embaixo de cada, "VOCÊ" no rosto de quem é você
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
  (Garçom, Paredão "1,33 por jogo · 5 jogos", Mais vitórias, Mais Craques)
```
  Linha toca → figurinha (`/jogadores/:id`), como no ranking; no empate cada rosto é um toque (alvo de 44 px).
  "VOCÊ" na própria linha ou no próprio rosto. **Empate** (agrupar por `rank` é só apresentação; posição e empate vêm
  da API): 2 ou mais na mesma posição viram um bloco (1º) ou uma linha (2º e 3º), nunca um bloco por jogador. Os
  rostos quebram de linha quando não cabem (320 px), o apelido nunca é cortado. Quem está vendo aparece sempre: se
  cairia no "+N", entra no lugar do último rosto. No Paredão empatado o rótulo é só "por jogo" (os jogos no gol
  de cada um ficam na figurinha).
- **Ícones dos selos** (pixel 12 x 12, `record-icons.tsx`): Artilheiro = **chuteira de ouro** (com uma faísca no alto; escolha do dono entre 5 opções, print 12 do álbum);
  Garçom = **cartola de mágico** (escolha do dono entre cartola, gravata-borboleta, monóculo com bigode e taça, print 11);
  Paredão = muro (inalterado). Valem na linha do Ranking, na figurinha, no
  Perfil e no cabeçalho do cartão.
- **Selos** (só Artilheiro, Garçom e Paredão): chip pixel pequeno com ícone. Na **linha do ranking** (todas as abas)
  só o ícone (com `aria-label`), ao lado do apelido; na **figurinha** (`/jogadores/:id`) e no **Perfil**, o chip com
  o nome ("ARTILHEIRO"). Fora: Elenco, Feed, votação e cartas (área da outra equipe; ficam para depois).
- Reusar `Segmented`, `Medal`/`podium`, `MemberAvatar`, `PixelDigits`, `PixelText`, `YouTag`. Seguir `docs/design/DESIGN.md`.
- Responsivo 320–430 px sem rolagem horizontal (medir com a barra escondida). Conferir o orçamento do JS inicial no build.

### Decisões
- Campos no `GET ranking` em vez de rota nova — os números já são calculados ali e a tela já busca; zero request a mais.
- Paredão por jogo, com mínimo `min(3, rodadas encerradas)` — total premiaria quem jogou menos; o mínimo reusa a regra do ranking.
- Paredão só para posição principal `GOALKEEPER` — os números de goleiro do ranking já são só deles.

## Fora do escopo
- Recorde por mês ou por temporada; selos nas cartas, escalação, Elenco e Feed; ligação com acessórios (E2).

## Perguntas respondidas pelo dono
- Portão 1 (30 nov 2026): ok à proposta inteira (aba Recordes, 6 recordes, Paredão por jogo com mínimo, selos no Ranking, figurinha e Perfil, inativos fora por função única). Álbum do Portão 2 em 320, 360 e 430 px.

- Volta de ajustes (30 nov 2026, antes do merge do PR #95): o dono tirou **Mais Pernas de Pau** (não quer expor os
  jogadores; ficam 5 recordes), pediu **empate compacto** (um bloco ou uma linha, rostos lado a lado) e trocou os ícones
  (chuteira no Artilheiro, cartola no Garçom).
- Ícones (30 nov 2026): o dono escolheu a **chuteira de ouro** (opção B) para o Artilheiro e manteve a **cartola** no
  Garçom. As páginas de comparação de dev saíram do código; os prints 11 e 12 ficam no álbum como registro.

## QA
Volta 1 de 1 (30 nov 2026): **APROVADO**. `pnpm lint && pnpm typecheck && pnpm test && pnpm build` verdes; JS inicial 122,3 de
150 kB (aba Recordes em pedaço `lazy` de 1,42 kB gzip); console sem erros; 320, 360, 430 e 1280 px sem rolagem horizontal nem
sobreposição; nada tocado em votação, Elenco, Feed, `package.json`, lockfile, schema ou CI.

| Cenário | Resultado | Evidência |
|---|---|---|
| C1 5 recordes na ordem, pódio e valor | ✅ | `records.test.ts`, `ranking.spec.ts` "recordistas C1", API no seed |
| C2 empate no topo, seguinte em 3º, selo dividido | ✅ | unitário + integração; no seed, Garçom com Carlão e Felipinho em 1º |
| C3 recorde vazio sem selo | ✅ | unitário + integração |
| C4 mínimo do Paredão | ✅ | unitário + integração (5 rodadas, mínimo 3) |
| C5 jogador de linha fora do Paredão | ✅ | unitário |
| C6 inativo fora, o próximo assume | ✅ | integração |
| C7 sem rodada jogada fica fora | ✅ | unitário |
| C8 rodada não encerrada não conta | ✅ | integração |
| C9 outro grupo ou inativo → 404 | ✅ | integração |
| C10 `badges` no perfil e chip na figurinha | ✅ | integração + Playwright |
| C11 aba Recordes, 5 cartões, empate compacto, VOCÊ, URL | ✅ | Playwright + unitário web |
| C12 grupo sem rodada encerrada | ✅ | Playwright (resposta da API alterada) |
| C13 "Ninguém ainda" | ✅ | Playwright (resposta da API alterada) + unitário |
| C14 selo-ícone na linha em todas as abas | ✅ | Playwright |
| C15 320–430 px | ✅ | Playwright, barra de rolagem escondida |

Nota do QA para o dono (resolvida na volta de ajustes): com 3 ou mais empatados no 1º (no seed, 5 em "Mais vitórias"), cada
um virava um bloco grande de líder e o cartão ficava alto; agora o empate é um bloco só. Álbum: [`docs/design/prints/recordistas/`](../design/prints/recordistas/README.md).
Desvio do desenho: com 4 abas o segmentado fica 2 × 2 abaixo de 560 px (em uma linha estourava em 360 px).
