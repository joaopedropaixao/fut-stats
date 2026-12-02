# `bonecos-v1-2`

| | |
|---|---|
| **Fatia** | `bonecos-v1-2` (#24 da Trilha; pacote v1.2, item E1) |
| **Modo** | Par sequencial, um DEV só (primeiro migration, domínio e contrato; depois telas e arte) |
| **Parte de** | — |
| **Status** | aprovado em 2026-12-02 (ok do dono em tudo) |
| **Base** | develop @2724fcd |
| **Depende de** | — |
| **Toca em** | apps/api/prisma/schema.prisma (`Membership`: colunas do boneco), apps/api/src/common/avatar.ts, packages/domain/src/group/avatar.ts, packages/shared/src/domain.ts, packages/shared/src/group.ts (rótulos), apps/web/src/lib/avatar.ts, apps/web/src/components/ui/pixel-*, apps/web/src/features/group/avatar-builder.tsx, telas que desenham o boneco (só a escolha camiseta pessoal × do time), CONTEXT.md, docs/03-roadmap.md |

## Produto

### Objetivo
O jogador deixa o bonequinho com a cara dele: escolhe **barba/bigode** e a **camiseta** (cores clássicas dos times
brasileiros, só cores e padrões, sem escudo nem marca) no editor do boneco que já existe (Perfil → Editar perfil, e
o mesmo editor da entrada no grupo). A camiseta pessoal aparece onde não há time em jogo; nas telas de time
(Branco x Preto) o boneco veste a camisa do time.

### Quem usa
Quem hoje pode mudar o boneco continua podendo (o próprio jogador na edição do perfil; o admin na edição do membro,
se a rota já aceita `avatar` dele). Nenhuma regra de permissão nova.

### Regras de domínio
- O boneco é **por jogador naquela pelada** (fica na `Membership`), como pele e cabelo.
- Barbas: `NONE` (sem barba), `MUSTACHE` (bigode), `GOATEE` (cavanhaque), `MUSTACHE_GOATEE` (bigode e cavanhaque),
  `FULL` (barba cheia). A barba usa a **cor do cabelo** (`hairColor`), com a sombra do cabelo na ponta. Careca com
  barba: a cor do cabelo vale para a barba (o controle de cor volta a ficar ativo quando há barba).
- Camisetas (16): `NEUTRAL` (lisa, a de hoje), `RED_BLACK_HOOPS`, `BLACK_WHITE_STRIPES`, `GREEN`, `WHITE`,
  `WHITE_RED_BLACK_BAND`, `BLACK_WHITE_SASH`, `GRENA_GREEN_WHITE`, `BLUE_BLACK_WHITE`, `RED`, `BLUE`, `YELLOW_GREEN`,
  `RED_WHITE_STRIPES`, `BLUE_WHITE_STRIPES`, `RED_BLUE_WHITE_HOOPS`, `GREEN_WHITE_STRIPES`. Rótulo na tela pela cor e
  pelo padrão ("Listrada preto e branco"), nunca o nome do time. Cores e padrões no protótipo
  (`docs/design/prints/bonecos-v1-2/prototipo/`).
- Padrão de quem não escolheu: `beard = NONE`, `shirt = NEUTRAL`. A `NEUTRAL` desenha **exatamente** a camisa neutra
  de hoje (rosto: `surface-3`; corpo: `text-muted`, calção e chuteira `track`): ninguém muda de cara com o deploy.
- **Camiseta pessoal × camisa do time:** quando o desenho recebe um time (`white`/`black`), a camisa é a do time e a
  pessoal é ignorada. A pessoal só aparece onde o boneco não tem time. Tabela abaixo.
- Preparado para a E2 (acessórios): o desenho é em camadas (corpo → barba → camiseta → *acessório*, a camada vazia
  hoje) e o modelo ganha a coluna de acessório depois, sem mexer nestas.

### Onde a camiseta pessoal aparece

| Tela / peça | Arquivo | Camisa |
|---|---|---|
| Editor do boneco (Perfil, entrar/criar grupo) | `group/avatar-builder.tsx` | **pessoal** |
| Figurinha do Perfil | `group/player-card.tsx` | **pessoal** |
| Elenco | `group/roster-row.tsx` | **pessoal** |
| Ranking: linhas, card VOCÊ, recordes, página do jogador | `ranking/*`, `pages/ranking/player-page.tsx` | **pessoal** |
| Feed: post e comentários | `feed/post-card.tsx`, `feed/comment-section.tsx` | **pessoal** |
| Rodada: presença e listas | `rounds/presence-card.tsx`, `rounds/attendance-lists.tsx` | **pessoal** |
| Histórico: Craque da partida no card | `history/match-card.tsx` (`MemberAvatar`) | **pessoal** |
| Resultado da votação (bloco do Craque) | `voting/result-block.tsx` | **pessoal** |
| Cartas do pacote: Craque e Perna de Pau, e a imagem de compartilhar | `voting/player-card.tsx`, `voting/flop-card.tsx`, `pack/share-draw.ts` | **pessoal** (o time segue escrito na carta) |
| VS, faixa VOCÊ da escalação, campo, reservas | `lineup/vs-board.tsx`, `you-banner.tsx`, `pitch.tsx`, `reserves.tsx` | time |
| Montagem dos times, inclusive o banco de quem ainda não tem time | `lineup/lineup-builder.tsx`, `lineup/bench.tsx` | time (banco: neutra) |
| Placar, lances, rodízio, card de resultado | `match/*` | time |
| Histórico: boneco da partida e faixa do resultado | `history/match-card.tsx` (sprite), `history/result-banner.tsx` | time |
| Passos da votação (nota, escolha, revisão, admin, tabela), card "voto enviado" | `voting/*-step.tsx`, `admin-block.tsx`, `result-table.tsx`, `sent-card.tsx` | time |

### Cenários

| Id | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| C1 | as listas do domínio | — | `AVATAR_BEARDS` (5) e `AVATAR_SHIRTS` (16) fechadas; `DEFAULT_AVATAR` com `NONE`/`NEUTRAL`; `isPlayerAvatar` recusa barba ou camiseta fora da lista e aceita as válidas | unitário |
| C2 | membros já existentes antes da migration | a migration roda (ensaio com o seed) | todos ficam `avatarBeard = NONE`, `avatarShirt = NEUTRAL`; nenhum outro campo muda | integração (migration ensaiada) |
| C3 | jogador do grupo | `PATCH /groups/:groupId/members/:membershipId` (ele mesmo) com `avatar` completo novo | 200, devolve o boneco com barba e camiseta; o `GET` seguinte (roster, ranking, feed, `/auth/me`) devolve o mesmo | integração |
| C4 | cliente antigo | manda `avatar` só com pele e cabelo (entrar no grupo ou criar grupo) | aceita; barba `NONE` e camiseta `NEUTRAL` | integração |
| C5 | jogador | manda `beard: 'BEARD_X'` ou `shirt: 'FLAMENGO'` | 400 de validação, nada muda | integração |
| C6 | usuário de outro grupo | tenta mudar o boneco de um membro deste grupo | mesmo erro de hoje (403/404), nada muda | integração |
| C7 | quem não escolheu | qualquer tela com boneco | desenho idêntico ao de hoje (camisa neutra, sem barba) | unitário web (mapa/paleta iguais aos atuais) |
| C8 | as 5 barbas × cabelos (inclusive careca e comprido) | desenho no rosto 12×12, corpo 8×12 e corpo 16×24 | a barba pinta só a área do rosto e o queixo, na cor do cabelo | unitário web |
| C9 | as 16 camisetas | desenho nos três tamanhos | o padrão (liso, listrado em pé, deitado, faixa, diagonal, gola) cobre só a camisa | unitário web |
| C10 | boneco com camiseta pessoal | aparece numa tela de time (VS, campo, placar) | veste a camisa do time ("time vence pessoal") | unitário web |
| C11 | jogador no Perfil → Editar perfil | escolhe barba e camiseta, salva | pré-visualização muda na hora; depois de salvar, Perfil, Ranking e Feed mostram o boneco novo; a escalação mostra a camisa do time | Playwright |
| C12 | careca | escolhe barba | o controle de cor fica ativo ("Cor do cabelo e da barba"); sem barba, a fileira de cor trava com o cadeado e as amostras apagadas, sem frase (ajuste do dono, 2 dez) | Playwright |
| C13 | "Sortear" | toca | sorteia também barba e camiseta | unitário web |
| C14 | 320 a 430 px | editor, Perfil, Ranking | sem rolagem horizontal (barra de rolagem escondida), console limpo | Playwright |

## Técnico

### Contrato
Sem rota nova. Muda só o `avatarSchema` (`packages/shared/src/domain.ts`), usado em todas as respostas que já
devolvem `avatar` e nos corpos que o aceitam (`createGroupSchema`, `joinGroupSchema`, `updateMemberSchema`):

```ts
export const avatarSchema = z.object({
  skin: z.enum(AVATAR_SKINS),
  hair: z.enum(AVATAR_HAIRS),
  hairColor: z.enum(AVATAR_HAIR_COLORS),
  beard: z.enum(AVATAR_BEARDS).default(DEFAULT_AVATAR.beard),
  shirt: z.enum(AVATAR_SHIRTS).default(DEFAULT_AVATAR.shirt),
});
```
Os `.default` mantêm válido o cliente antigo (PWA em cache) que manda só pele e cabelo. Rótulos novos em
`packages/shared/src/group.ts`: `AVATAR_BEARD_LABELS` e `AVATAR_SHIRT_LABELS` (pt-BR, pela cor/padrão).

| Método | Rota (sob `/api`) | Quem pode | Request | Response | Erros |
|---|---|---|---|---|---|
| `PATCH` | `/groups/:groupId/members/:membershipId` | como hoje | `updateMemberSchema` (avatar com barba e camiseta) | como hoje | 400 validação; 403/404 como hoje |
| `POST` | `/groups`, `/invites/:code/join` | como hoje | avatar com os campos novos opcionais | como hoje | 400 validação |

### Banco (`schema.prisma`)
Só `Membership` (a equipe `convidados` mexe no `userId` do mesmo model; conflito mecânico no rebase):
- enums `AvatarBeard` e `AvatarShirt` (iguais às listas do domínio, com o teste `domain-enums.spec.ts` estendido);
- `avatarBeard AvatarBeard @default(NONE)` e `avatarShirt AvatarShirt @default(NEUTRAL)`, logo abaixo de
  `avatarHairColor`.
Migration própria (`<timestamp real>_avatar_barba_camiseta`), só `CREATE TYPE` + `ADD COLUMN ... NOT NULL DEFAULT`.
Ensaiada no `fut_stats_bonecos_v1_2` com o seed.

### Domínio
`packages/domain/src/group/avatar.ts`: `AVATAR_BEARDS`, `AVATAR_SHIRTS`, tipos `AvatarBeard`, `AvatarShirt`,
`PlayerAvatar` com `beard` e `shirt`, `DEFAULT_AVATAR` e `isPlayerAvatar` atualizados. API: `common/avatar.ts`
(`AVATAR_SELECT`, `toAvatar`, `fromAvatar`) com as colunas novas; é por ele que todas as respostas montam o
`avatar` (conferir quem desestrutura as colunas à mão: `rounds.service`, `lineups.service`, `posts.service`). Seed
com algumas barbas e camisetas variadas.

### Tela
- Arte: portar o protótipo (`docs/design/prints/bonecos-v1-2/prototipo/gen.mjs`) para os mapas existentes
  (`pixel-face-maps.ts`, `pixel-sprite-maps.ts`, `pixel-body-large-maps.ts`): barba por células sobre o mapa e
  camiseta por padrão sobre os pixels `T`, com a paleta da camiseta. Mesmo mecanismo SVG de hoje (nada de imagem).
  Barba preta sobre a pele mais escura ganha o mesmo fio claro do cabelo (`needsRim`).
- "Time vence pessoal": os componentes já recebem `team`; com `team !== null` a camiseta é ignorada. Onde a tabela
  diz "time (banco: neutra)", passar a camisa neutra explicitamente.
- Editor (`avatar-builder.tsx`): duas linhas novas no mesmo `OptionRow` — "Barba" (amostra = rosto com a barba) e
  "Camiseta" (amostra = rosto com a camiseta) — e o rótulo da cor vira "Cor do cabelo e da barba". `sr-only` do
  boneco descreve barba e camiseta. Sorteio inclui os dois.
- Mapas de barba e camiseta só no módulo do corpo grande quando possível; conferir o orçamento do JS inicial
  (`docs/specs/polimento-v1.md`) no `pnpm build`.

### Decisões
- Nome da camiseta pela cor e padrão, nunca pelo time — evita marca; o jogador reconhece o time pela cor.
- Barba na cor do cabelo — uma escolha a menos e combina sempre.
- Camiseta pessoal só onde o boneco não tem time — nas telas Branco x Preto a cor do time é informação.

## Fora do escopo
- Acessórios e conquistas (E2).
- Camiseta por grupo ou por usuário (é por jogador na pelada).
- Escudos, logos, números, nome na camisa.

## Perguntas respondidas pelo dono
- Portão 1 (2 dez 2026): o dono deu ok em tudo, como recomendado:
  (a) 5 barbas e 16 camisetas acima, nomes pela cor e padrão; (b) barba na cor do cabelo; (c) a tabela "Onde a
  camiseta pessoal aparece"; (d) padrão sem barba e camiseta neutra de hoje; (e) por jogador naquela pelada.

- Portão 2: álbum com catálogo de barbas e camisetas, editor, telas onde vale a pessoal e onde vence a do time; versão testável na tela em 320, 360 e 430 px.

## QA
Uma volta, **VEREDITO: APROVADO** (2 dez 2026). Álbum: `docs/design/prints/bonecos-v1-2/README.md`.

| Cenário | Teste | Resultado | Evidência |
|---|---|---|---|
| C1 | unitário | ✅ | `packages/domain/src/group/avatar.test.ts`; `apps/api/src/prisma/domain-enums.spec.ts` |
| C2 | integração | ✅ | `apps/api/src/groups/avatar-bonecos.spec.ts`; SQL só `CREATE TYPE` + `ADD COLUMN ... NOT NULL DEFAULT` |
| C3 | integração + tela | ✅ | `avatar-bonecos.spec.ts` (PATCH próprio e do admin; roster, ranking, feed, rodada, `/me`) |
| C4 | integração | ✅ | `avatar-bonecos.spec.ts` |
| C5 | integração + ao vivo | ✅ | `avatar-bonecos.spec.ts`; `FLAMENGO`/`BEARD_X` → 400 |
| C6 | integração | ✅ | `avatar-bonecos.spec.ts` (403/404, nada muda) |
| C7 | unitário web | ✅ | `apps/web/src/components/ui/pixel-avatar-parts.test.tsx` (mapas e paletas iguais aos de antes) |
| C8 | unitário web | ✅ | `pixel-avatar-parts.test.tsx` |
| C9 | unitário web | ✅ | `pixel-avatar-parts.test.tsx` |
| C10 | unitário web + tela | ✅ | `pixel-avatar-parts.test.tsx`, `features/rounds/member-avatar.test.tsx`; Times/Montagem sem cor pessoal |
| C11 | Playwright | ✅ | editar, salvar; Perfil, Ranking, Elenco com o boneco novo; escalação com a camisa do time |
| C12 | Playwright + unitário | ✅ | `features/group/avatar-builder.test.tsx` |
| C13 | unitário web | ✅ | `apps/web/src/lib/avatar.test.ts` |
| C14 | Playwright | ✅ | 320, 360, 375, 390, 430 e 1280 px sem rolagem horizontal; console limpo |

Anterior à fatia (registro): na montagem a 320 px, "LUQUINHA" corta no card de reserva e a área de toque de um
jogador encosta na vaga vazia do campo.
