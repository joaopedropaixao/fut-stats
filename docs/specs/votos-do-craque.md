# `votos-do-craque`

| | |
|---|---|
| **Fatia** | `votos-do-craque` (#30 da Trilha) |
| **Modo** | Par |
| **Parte de** | — |
| **Status** | aprovado em 17 dez 2026; QA aprovado na volta 1 |
| **Base** | develop @ebcc839 |
| **Depende de** | `votacao` |
| **Toca em** | `packages/domain/src/round-score`, `packages/shared/src/voting.ts`, `apps/api/src/voting`, `apps/web/src/pages/voting/result-page.tsx`, `apps/web/src/features/pack/craque-extras.tsx`, `apps/web/src/features/voting/result-block.tsx`, `CONTEXT.md` |

## Produto

### Objetivo
Pedido dos jogadores (15 dez 2026): ver **quantos votos o Craque recebeu** na rodada, para ter noção do tamanho da
vitória. Hoje o resultado diz quem foi o Craque, mas não por quanto. Exemplo do seed: na rodada 8 o Craque foi o
Felipinho, 3º em nota; com o número de votos dá para ver que ele levou com folga (ou não).

### Quem usa
Qualquer membro do grupo que abre o resultado de uma rodada fechada (jogador, admin, quem não jogou). Mesmo acesso
do `GET .../voting/result` de hoje.

### Regras de domínio
- **Votos de Craque** de um jogador = quantos pacotes da rodada o escolheram Craque (`Vote.mvpId`). Cada pacote
  tem exatamente um Craque, então o total é `votes.voted` (quem mandou o pacote): "**7 de 12 votos**".
- Só o **Craque** (ou os Craques, no empate) mostra o número. Os outros jogadores não (ninguém vê o "2º colocado").
- **Anonimato continua:** só a contagem; nenhuma rota diz quem votou em quem
  (`CONTEXT.md` › Votação, fechamento e resultado).
- **Empate:** o Craque é o mais votado; no empate de votos, leva a maior nota da rodada (`tallyAwards`), e só há
  duo quando votos **e** nota empatam. Então: no duo, os dois mostram o mesmo número; quando o desempate foi pela
  nota, o Craque mostra o número dele (igual ao de quem perdeu no desempate, que não aparece).
- **Rodadas antigas:** os votos ficam guardados para sempre (`Vote`), e depois de `CLOSED` não mudam (o `PUT` é
  recusado). Vale para todas as rodadas já fechadas, sem migration nem recálculo.
- Rodada fechada sem votos: sem Craque, nada a mostrar (como hoje).
- Votante desativado depois: o voto dele continua contando (igual ao `votes.voted`, que já conta assim).

### Design proposto (protótipo do Portão 1)
Protótipo em `docs/design/prints/votos-do-craque/prototipo/` (o injetor `votos-inject.js` aplica a proposta nas
telas reais; não é código do app):

| Print | O que olhar |
|---|---|
| `a-resultado-390.png` / `a-resultado-320.png` | Página do resultado: embaixo de Nota/Posição/Gols/Assist., uma placa larga **"VOTOS DE CRAQUE · 7 de 12 votos"** com contorno dourado e um medidor pixel de 12 casas (7 acesas em dourado), que acendem uma a uma em degraus |
| `b-natal-duo-390.png` | A mesma placa com o Natal do resultado (BOM MENINO, frases) e no empate de Craques: uma placa por Craque, no painel "Números de X" de cada um |
| `c-historico-390.png` / `c-historico-320.png` | Histórico › partida › bloco Resultado: linha "7 de 12 votos" em dourado embaixo do time do Craque |

Peças:
- **Placa "Votos de Craque"** (`CraqueNumbers`, `features/pack/craque-extras.tsx`): ocupa as duas colunas do grid;
  borda de 3 px `--color-gold`, sombra dura `3px 3px 0 #000`, entra com `animate-moment-in` depois das outras quatro;
  rótulo "Votos de Craque" (Silkscreen 16, `text-muted`), número em dígitos pixel dourados escala 3 (`PixelDigits`)
  e "de 12 votos" ao lado; medidor com uma casa por voto enviado (`votes.voted`), acesas em `--color-gold-light`
  com contorno `--color-gold-shadow`, apagadas pretas com contorno `--color-border-strong`; as casas acendem uma a
  uma (60 ms entre elas, em degraus). **Com mais de 20 votos** o medidor vira uma barra única em degraus (casas
  ficariam finas demais em 320 px). Com reduzir movimento: tudo aceso, sem animar. Leitor de tela: a placa é lida
  "7 de 12 votos de Craque" (o medidor é `aria-hidden`).
- **Histórico** (`ResultBlock`): na linha do Craque, depois do time, "7 de 12 votos" em Silkscreen 16 dourado.
- **Texto do rodapé** do resultado: "Os votos são anônimos: só a média aparece." vira "Os votos são anônimos:
  ninguém vê quem votou em quem." (agora aparece mais que a média).
- **Não muda:** a abertura do pacote/presente, as cartas (Craque, Perna de Pau, Sua carta), a imagem de compartilhar,
  a tabela de notas, o Feed. Assim nada do Natal (presente, BOM MENINO, Estraga-Natal, frases) é tocado; a placa nova
  só herda o fundo de cada tema.

### Cenários
Cada cenário tem um id (`C1`, `C2`...). Os testes levam o id no nome.

| Id | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| C1 | 5 pacotes: A recebe 3 votos de Craque, B 2; C recebe 4 de Perna de Pau | `countAwardVotes(ballots)` | `A: { mvp: 3, flop: 0 }`, `B: { mvp: 2, flop: 0 }`, `C: { mvp: 0, flop: 4 }`… | unitário |
| C2 | lista vazia | `countAwardVotes([])` | `{}` | unitário |
| C3 | rodada fechada, Craque com 7 de 12 pacotes | `GET .../voting/result` | o Craque em `mvps` e em `players` com `mvpVotes: 7`; `votes.voted: 12`; todos os outros com `mvpVotes: null` | integração |
| C4 | empate de votos desempatado pela nota | `GET .../voting/result` | o Craque com o número dele; quem perdeu no desempate com `mvpVotes: null` | integração |
| C5 | duo (votos e nota empatados) | `GET .../voting/result` | os dois Craques com o mesmo `mvpVotes` | integração |
| C6 | rodada fechada sem votos | `GET .../voting/result` | `mvps` vazio, todos com `mvpVotes: null` | integração |
| C7 | votante desativado depois do fechamento | `GET .../voting/result` | o voto dele continua contando no `mvpVotes` | integração |
| C8 | usuário de outro grupo / não membro | `GET .../voting/result` | 404 como hoje | integração |
| C9 | resultado com Craque, partida antes de 17 dez | abre a página do resultado | placa "Votos de Craque" com "7 de 12 votos" e o medidor (7 acesas de 12), depois das quatro placas; sem Natal | Playwright |
| C10 | resultado com Craque, partida a partir de 17 dez, relógio no período | abre a página do resultado | a mesma placa; BOM MENINO, frase de Natal e Estraga-Natal iguais a hoje | Playwright |
| C11 | duo de Craques | abre a página do resultado | uma placa em cada "Números de X", com o mesmo número | Playwright |
| C12 | resultado com Craque | Histórico › partida | "7 de 12 votos" na linha do Craque; a do Perna de Pau sem número | Playwright |
| C13 | resultado com Craque | abre o pacote/presente e a imagem de compartilhar | iguais a hoje (sem votos) | Playwright |
| C14 | reduzir movimento | abre o resultado | medidor aceso, sem animação | Playwright |
| C15 | 320, 390, 430 px e desktop; 2, 12 e 30 votos enviados | página do resultado e Histórico | sem sobreposição, sem rolagem horizontal, texto inteiro; com 30 o medidor vira barra | Playwright |
| C16 | leitor de tela | percorre a placa | lê "7 de 12 votos de Craque" uma vez | Playwright |
| C17 | o resultado | rodapé da página | "Os votos são anônimos: ninguém vê quem votou em quem." | Playwright |

Console sem erros em todas as telas.

## Técnico

### Contrato
`packages/shared/src/voting.ts`, no `resultPlayerSchema`:

```ts
/** Votos de Craque que recebeu (pacotes que o escolheram). Só para quem é Craque (`isMvp`); null para os outros. */
mvpVotes: z.number().int().nonnegative().nullable(),
```

| Método | Rota (sob `/api`) | Quem pode | Request | Response | Erros |
|---|---|---|---|---|---|
| `GET` | `/groups/:groupId/rounds/:roundId/voting/result` | membro | — | `RoundResult` (com `mvpVotes` em cada `ResultPlayer`) | 409 `RESULT_NOT_READY`, 404 como hoje |

Nenhuma rota nova. `mvps`, `flops` e `players` trazem o campo (são o mesmo `ResultPlayer`).

### Banco (`schema.prisma`)
Sem mudança. Lê `Vote.mvpId` das linhas da rodada (`Vote`, `TeamPlayer`). Sem migration.

### Domínio
`packages/domain/src/round-score/`:

```ts
/** Quantos votos de Craque e de Perna de Pau cada jogador recebeu. Só quem recebeu algum voto aparece. */
export function countAwardVotes(
  ballots: readonly Pick<AwardBallot, 'mvpId' | 'flopId'>[],
): Record<string, { mvp: number; flop: number }>;
```

A API chama ao montar o `result` (lendo `mvpId`/`flopId` dos votos da rodada) e põe `mvpVotes` só em quem tem
`isMvp`. O resultado gravado (`isMvp`, nota) não muda; a contagem lida dos votos é estável porque eles não mudam
depois de `CLOSED`.

### Tela
- `pages/voting/result-page.tsx` + `features/pack/craque-extras.tsx` (`CraqueNumbers` ganha a placa; o rodapé muda).
- `features/voting/result-block.tsx` (linha do Craque no Histórico).
- Reusar `PixelDigits`, `PixelText`, `animate-moment-in`; medidor novo pequeno (componente local).

### Decisões
- Campo no `ResultPlayer`, nulo fora do Craque — o front não precisa saber nada de votos dos outros, e ninguém vê o
  2º colocado.
- Função de contagem no domain (pura, testada), não no service — regra de negócio fica no domain.
- Não tocar no pacote/presente nem na imagem de compartilhar — a carta já é cheia e o Natal acabou de mexer nela.

## Fora do escopo
- A nota da rodada e o peso das notas (fatia 31 `nota-da-rodada`).
- Feed, `canManagePost` e a fatia 27 `resenha-aberta`.
- Recordes, Ranking e Perfil.

## Perguntas respondidas pelo dono
Portão 1, 17 dez 2026: ok com todas as recomendações.
- Onde aparece → página do resultado (placa) e Histórico (linha); não na carta do pacote/presente nem na imagem de compartilhar.
- Perna de Pau → não mostra contagem de votos.
- Formato → "7 de 12 votos" (12 = quem votou).
- Empate de Craques → cada um mostra o mesmo número na própria placa; desempate pela nota: só o vencedor mostra. Sem "2º colocado".
- Rodadas antigas → sim, sem recálculo.
- Rodapé → "Os votos são anônimos: ninguém vê quem votou em quem."
- Atenção do orquestrador: no print de 390 px a neve do chão de Natal parecia cobrir o pé da placa. É o chão fixo
  (atrás da barra de abas) aparecendo no recorte de um elemento mais alto que a tela; o QA confere na tela real (C15)
  que, rolando, a placa nunca fica embaixo do chão nem da barra de abas.

## QA
Volta 1 (17 dez 2026), `VEREDITO: APROVADO`, no código integrado (back + front). `pnpm lint && pnpm typecheck &&
pnpm test && pnpm build` verde na raiz (API 963 testes, web 131 arquivos, domain 41 arquivos). Na rodada 8 do seed a
API real devolve Felipinho com `mvpVotes: 4` e `votes.voted: 12` (conferido no banco); Natal, duo, 2 e 30 votos com
`page.route`.

| Cenário | Teste | Resultado | Evidência |
|---|---|---|---|
| C1, C2 | unitário | ✅ | `packages/domain/src/round-score/awards.test.ts` |
| C3 | integração + API real | ✅ | `voting.spec.ts` C3; rodada 8: Craque 4 de 12, os outros 15 `null` |
| C4–C7 | integração | ✅ | `voting.spec.ts` (desempate pela nota, duo, sem votos, votante desativado) |
| C8 | integração + curl | ✅ | outro grupo/inativo 404, sem login 401 |
| C9 | Playwright | ✅ | placa "4 de 12 votos", medidor 4/12, borda dourada, sombra dura, entrada em degraus |
| C10 | Playwright | ✅ | Natal intacto (BOM MENINO, frase, Estraga-Natal, presente) com a mesma placa |
| C11 | Playwright | ✅ | duo: uma placa em cada "Números de X" |
| C12 | Playwright | ✅ | Histórico: "4 de 12 votos" dourado no Craque; Perna de Pau sem número |
| C13 | Playwright + diff | ✅ | pacote/presente, cartas, compartilhar e Feed sem mudança |
| C14 | Playwright | ✅ | reduzir movimento: medidor aceso, sem animação |
| C15 | Playwright | ✅ | 320/375/390/430/1280, 2/12/30 votos: sem rolagem horizontal, sem cruzamento, barra com 30; chão de neve e barra de abas nunca cobrem a placa |
| C16 | Playwright + árvore de acessibilidade | ✅ | `img` "4 de 12 votos de Craque" uma vez, medidor `aria-hidden` |
| C17 | Playwright | ✅ | rodapé "Os votos são anônimos: ninguém vê quem votou em quem." |

Console sem erros (só o aviso antigo de `HydrateFallback` do router). A checagem de sobreposição acusou só peças de
antes desta fatia (rótulos da barra de abas e linhas da carta do Craque), fora do diff.
