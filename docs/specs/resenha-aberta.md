# `resenha-aberta`

| | |
|---|---|
| **Fatia** | `resenha-aberta` (#27 da Trilha) |
| **Modo** | Par |
| **Parte de** | PR #111 (junto com `votos-do-craque`, pedido do dono em 17 dez 2026) |
| **Status** | aprovado em 17 dez 2026; QA aprovado na volta 1 |
| **Base** | develop @ebcc839 |
| **Depende de** | `feed`, `pwa-e-push` |
| **Toca em** | `packages/domain/src/feed`, `packages/domain/src/notifications`, `packages/shared/src/feed.ts`, `packages/shared/src/push.ts`, `apps/api/src/feed`, `apps/api/src/push`, `apps/web/src/pages/feed`, `apps/web/src/features/feed`, `CONTEXT.md`, `docs/specs/feed.md` |

## Produto

### Objetivo
Pedido dos jogadores (15 dez 2026): hoje só o admin escreve resenha no Feed. Passa a valer: **todo jogador escreve
resenha**, com um limite de 2 por dia; cada resenha nova avisa o grupo pelo celular (push); todo mundo pode compartilhar
qualquer resenha no WhatsApp; o admin continua moderando. Aqui "resenha" é o post do Feed, não a fase "Hora da Resenha".

### Quem usa
| Quem | Escreve | Edita e apaga | Compartilha | Limite |
|---|---|---|---|---|
| Admin | sim | **qualquer** resenha | qualquer | sem limite |
| Mensalista (`MONTHLY`) e avulso (`CASUAL`) | sim | **só a própria** | qualquer | 2 por dia |
| Convidado (sem conta) | não (não entra no app) | — | — | — |
| Inativo | não (404 em tudo, como hoje) | — | — | — |

Reagir e comentar seguem como hoje (todos).

### Regras de domínio (decisões do dono, 17 dez 2026)
1. **Quem escreve:** todo membro ativo com conta (admin, mensalista, avulso). O convidado não tem conta, então não
   escreve; se ele vincular a conta (`/vincular/:code`), passa a escrever como qualquer jogador.
2. **Limite:** 2 resenhas por dia por jogador; admin sem limite (`POSTS_PER_DAY = 2`, parâmetro com padrão no domain).
   - **"Dia" (proposta):** o **dia civil de Brasília** (00h00 a 23h59, UTC−3 fixo, como o resto do app). Às 00h00 o
     contador zera.
   - **Resenha apagada conta (proposta):** o limite é de resenhas **publicadas** no dia. Quem apaga não ganha a vaga
     de volta; para corrigir, existe o editar. Motivo: cada resenha nova dispara push para o grupo inteiro; se apagar
     devolvesse a vaga, dava para publicar, apagar e publicar de novo, mandando push sem fim. Vale também quando o admin
     apaga a resenha do jogador.
   - **Como conta, sem migration:** pelo `AuditLog` (`POST_CREATED` do autor no grupo, desde 00h00 de Brasília), que já
     grava toda resenha criada e não some quando a resenha é apagada. Duas publicações ao mesmo tempo do mesmo jogador
     andam uma de cada vez (trava por membro na transação), então não passa da 3ª.
   - Quem deixa de ser admin passa a ter limite na hora (contando o que já publicou no dia); quem vira admin fica sem.
3. **Push:** publicar uma resenha avisa **todos os ativos do grupo, menos o autor**, que têm o aviso ligado em algum
   aparelho (as regras de hoje: `notificationRecipients`, cortesia, TTL, assinatura morta apagada). **A resenha do admin
   também passa a avisar** (hoje nenhuma resenha avisa: o `NotificationsService` só ouve eventos de rodada). Editar não
   avisa. Texto (proposta):
   - título: o nome da pelada (como os outros avisos);
   - texto: `Dedé publicou uma resenha: "Que jogo, rapaziada"`; sem título: `Dedé publicou uma resenha no Feed.`
     (o título vai inteiro, até 60 caracteres; o corpo da resenha não vai no aviso);
   - abre: o Feed (`/?grupo=<groupId>`); `tag` `POST_PUBLISHED:<postId>`.
4. **Compartilhar no WhatsApp:** hoje o admin compartilha **qualquer** resenha pelo "⋯" (`whatsappUrl`). Passa a valer
   para **todos, em qualquer resenha**: o "⋯" aparece em todo card; nele, "Compartilhar no WhatsApp" sempre, e "Editar"
   e "Apagar" só para quem pode (`canManage`).
5. **Sem trava** de escrita pelo admin (nenhum interruptor por grupo).
6. **Moderação:** o admin edita e apaga a resenha de qualquer um (o autor continua o original; o registro guarda quem
   editou ou apagou). O jogador edita e apaga só a própria; outra dá 403 `NOT_OWN_POST`. O selo ADMIN continua só em
   quem é admin (pelo papel atual, como hoje).
7. **Resto igual:** título opcional até 60, texto até 1000, só texto, quebra de linha; `AuditLog` igual
   (`POST_CREATED`, `POST_EDITED`, `POST_DELETED`); a futura resenha-enquete continua só do admin.

**Autor que muda depois** (conferido no código): o card mostra o apelido, o bonequinho e o **papel atual**; o tipo
(mensalista/avulso) não aparece no Feed. A participação nunca é apagada, só desativada. Então:
- **desativado / saiu do grupo:** a resenha continua no Feed com o nome e o bonequinho dele (como hoje com admin);
  ele não entra mais no grupo e não edita; o admin modera;
- **virou avulso (ou mensalista):** nada muda no card;
- **deixou de ser admin:** o selo ADMIN some das resenhas dele (já é assim hoje);
- **"apagado":** não existe apagar participação no app; vale o caso do desativado.

### Design proposto (protótipo do Portão 1)
Protótipo em `docs/design/prints/resenha-aberta/prototipo/` (o `prototipo.js` aplica a proposta nas telas reais,
logado como o jogador Dedé; não é código do app). Nada novo de layout: o jogador passa a ver as mesmas peças do admin.

| Print | O que olhar |
|---|---|
| `p1-feed-jogador-390.png` / `-320.png` | Feed do jogador: "Nova resenha" no cabeçalho de Resenhas; a resenha do Dedé no topo, sem selo; "⋯" em todos os cards |
| `p2-menu-propria-390.png` | "⋯" na própria resenha: Editar, Compartilhar no WhatsApp, Apagar (como o admin hoje) |
| `p3-menu-outra-390.png` | "⋯" na resenha de outro: só Compartilhar no WhatsApp |
| `p4-limite-390.png` | Depois de 2 no dia: a tecla "Nova resenha" fica apagada (sem toque) e embaixo um quadro: "Você já publicou 2 resenhas hoje. Amanhã tem mais." |
| `p5-form-jogador-390.png` / `-320.png` | "Nova resenha" do jogador: o mesmo formulário do admin, sem linha de vagas (a linha "Você ainda pode publicar N resenha(s) hoje." do protótipo foi removida no ajuste `aviso-limite-resenha`) |
| `p6-erro-limite-390.png` | Se o limite estourar ao publicar (outra aba, virada de dia): o aviso de erro de hoje com "Você já publicou 2 resenhas hoje. Amanhã tem mais." e o texto fica no formulário |

- Vazio do Feed (nenhuma resenha): para todos, "Conte como foi a última pelada." com a tecla "Nova resenha" (hoje o
  jogador lê "Quando um admin escrever...").
- Feed e formulário sem limite (admin) ou com vaga: nada de contador de vagas na tela. O limite só aparece no quadro
  (0 vagas) e no aviso de erro do 409.
- Ajuste `aviso-limite-resenha` (17 dez 2026, sugestão do QA; decisão do dono): a linha "Você ainda pode publicar N
  resenha(s) hoje." foi **removida** do formulário (jogador e admin iguais). Motivo: depois do 409 ela dizia "ainda
  pode publicar 1" junto de "Você já publicou 2 resenhas hoje.", e em 390x844 ela empurrava o "Publicar" 44 px para
  baixo, para onde o aviso de erro cai e o cobre. O quadro do limite (0 vagas) e o aviso do 409 já informam. A API
  continua devolvendo `postsLeftToday`: o front só usa para abrir o quadro com 0 vagas.
- Rota `/resenhas/nova` abre para todos; com 0 vagas, abre com o quadro do limite no lugar do formulário e a tecla
  "Voltar". `/resenhas/:id/editar` abre só para quem pode editar (`canManage`); senão volta ao Feed.
- Cara de jogo: os cards e o quadro do limite com contorno de 3 px e sombra dura; 320 a 430 px sem sobreposição.

### Cenários

| Id | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| C1 | admin, jogador autor, outro jogador | `canManagePost(actor, authorId)` | admin `true`; autor `true`; outro `false` | unitário |
| C2 | jogador com 0, 1, 2 e 3 publicadas no dia; admin com 5 | `postsLeftToday(actor, publishedToday)` | 2, 1, 0, 0; admin `null` | unitário |
| C3 | limite configurado 3 | `postsLeftToday(..., { dailyLimit: 3 })` | respeita o parâmetro | unitário |
| C4 | 17 dez 02h59Z, 17 dez 03h00Z, 18 dez 02h59Z | `brasiliaDayStart(now)` | 16 dez 03h00Z; 17 dez 03h00Z; 17 dez 03h00Z | unitário |
| C5 | mensalista e avulso | `POST /posts` | 201, autor é ele; `AuditLog` `POST_CREATED` | integração |
| C6 | jogador com 2 publicadas hoje (uma delas apagada) | `POST /posts` | 409 `POST_DAILY_LIMIT`, nada gravado | integração |
| C7 | jogador com 2 publicadas ontem (Brasília) | `POST /posts` hoje | 201 | integração |
| C8 | admin com 3 publicadas hoje | `POST /posts` | 201 | integração |
| C9 | jogador com 1 publicada, dois `POST` juntos | publica | um 201 e um 409 | integração |
| C10 | jogador | `PATCH`/`DELETE` da própria | 200 / 204, registro com ele como ator | integração |
| C11 | jogador | `PATCH`/`DELETE` da de outro (admin ou jogador) | 403 `NOT_OWN_POST`, nada muda | integração |
| C12 | admin | `PATCH`/`DELETE` da resenha de um jogador | 200 / 204; autor continua o jogador; registro com o admin como ator | integração |
| C13 | jogador / admin | `GET /posts` | `canManage` `true` só nas próprias (jogador) / em todas (admin); `postsLeftToday` 0–2 (jogador) / `null` (admin) | integração |
| C14 | membro inativo, outro grupo | `POST`, `PATCH`, `DELETE` | 404 como hoje | integração |
| C15 | autor desativado depois | `GET /posts` | a resenha continua com nome e bonequinho dele | integração |
| C16 | 4 ativos com aviso ligado (um é o autor) e 1 inativo | jogador publica | push para os 3 ativos, nenhum para o autor nem para o inativo; texto com apelido e título; `url` `/?grupo=` | integração (sender falso) |
| C17 | admin publica | publica | push sai igual (o admin também avisa) | integração (sender falso) |
| C18 | resenha sem título | publica | texto `<apelido> publicou uma resenha no Feed.` | unitário (`notificationContent`) |
| C19 | edita | `PATCH` | nenhum push | integração |
| C20 | push desligado ou o envio falha | publica | a resenha é publicada (201) do mesmo jeito | integração |
| C21 | jogador no Feed | abre | "Nova resenha" no cabeçalho; "⋯" em todo card; na própria: Editar, Compartilhar, Apagar; na de outro: só Compartilhar | Playwright |
| C22 | jogador | escreve e publica | volta ao Feed com a resenha dele no topo, sem selo ADMIN | Playwright |
| C23 | jogador | edita e apaga a própria | "editada" no card; apagada some com confirmação (como o admin hoje) | Playwright |
| C24 | jogador com 1 publicada | abre "Nova resenha" | formulário sem linha de vagas, igual ao do admin; "Publicar" logo depois do contador do texto | Playwright |
| C25 | jogador com 2 publicadas | abre o Feed e `/resenhas/nova` | tecla apagada + quadro do limite; a rota mostra o quadro e "Voltar" | Playwright |
| C26 | o 409 ao publicar | publica | aviso de erro com a mensagem do limite; o texto fica no formulário | Playwright |
| C27 | jogador | abre `/resenhas/<de outro>/editar` | volta ao Feed | Playwright |
| C28 | Feed vazio, jogador | abre | "Conte como foi a última pelada." e "Nova resenha" | Playwright |
| C29 | 320, 390, 430 px e desktop | Feed, menu, formulário, quadro do limite | sem sobreposição, alvo ≥ 44 px, texto inteiro | Playwright |
| C30 | admin | Feed e formulário | tudo como hoje (sem linha de vagas, sem limite) | Playwright |

Console sem erros em todas as telas (o 409 de C26 é o esperado da rede).

## Técnico

### Contrato
`packages/shared/src/feed.ts`:

```ts
export const postSchema = z.object({
  // ...igual
  /** Quem pede pode editar e apagar ESTA resenha: admin em qualquer uma; jogador só na própria. Compartilhar é de todos. */
  canManage: z.boolean(),
});

export const postListSchema = z.object({
  items: z.array(postSchema),
  nextCursor: z.string().nullable(),
  /** Quantas resenhas quem pede ainda pode publicar hoje (dia de Brasília); null = sem limite (admin). */
  postsLeftToday: z.number().int().nonnegative().nullable(),
});

export const POST_DAILY_LIMIT_LABEL = 'Você já publicou 2 resenhas hoje. Amanhã tem mais.'; // texto com o limite do domain
export const NOT_OWN_POST_LABEL = 'Você só edita e apaga a sua própria resenha';
```

| Método | Rota (sob `/api/groups/:groupId`) | Quem pode | Request | Response | Erros |
|---|---|---|---|---|---|
| `GET` | `/posts` | membro | `PostsQuery` | `PostList` (com `postsLeftToday`) | 404 |
| `POST` | `/posts` | **membro** (era admin) | `PostInput` | `Post` 201 | 400 de validação; 409 `POST_DAILY_LIMIT`; 404 |
| `PATCH` | `/posts/:postId` | admin ou autor | `PostInput` | `Post` | 403 `NOT_OWN_POST`; 404 |
| `DELETE` | `/posts/:postId` | admin ou autor | — | 204 | 403 `NOT_OWN_POST`; 404 |

O `@GroupRole('ADMIN')` sai das três rotas de escrita; a regra fica no service com o domain. A ordem: 404 (resenha de
outro grupo) antes de 403.

`packages/shared/src/push.ts`: `notificationContent('POST_PUBLISHED', { groupId, groupName, postId, authorNickname,
postTitle })` com o texto da regra 3.

### Banco (`schema.prisma`)
Sem mudança. Lê `AuditLog` (`POST_CREATED` por `actorId`, `groupId`, `createdAt`; índice `[groupId, createdAt]` já
existe) para o limite. Models lidos: `Post`, `AuditLog`, `Membership`, `PushSubscription`.

### Domínio
- `packages/domain/src/feed/posts.ts`:
  - `canManagePost(actor: RoundActor, authorId: string): boolean` (admin ou autor; troca a de hoje, que só olhava admin).
  - `POSTS_PER_DAY = 2` e `postsLeftToday(actor: RoundActor, publishedToday: number, { dailyLimit = POSTS_PER_DAY } = {}): number | null`.
  - `brasiliaDayStart(now: Date): Date` (00h00 de Brasília do dia de `now`, UTC−3 fixo).
- `packages/domain/src/notifications`: `POST_PUBLISHED` em `NOTIFICATION_TYPES`; quem recebe = todos os ativos menos
  o ator (como `ROUND_CREATED`).

### API
- `PostsService.create`: trava por membro (`pg_advisory_xact_lock('post-create:<membershipId>')`), conta os
  `POST_CREATED` do dia, `postsLeftToday`; 0 → 409. Depois do commit, `NotificationsService.notify('POST_PUBLISHED', ...)`
  (cortesia: nunca falha a publicação). O `NotificationsService` hoje é só de rodada (`roundId`): ganha a entrada de
  resenha sem mudar a de rodada.
- `update`/`remove`: carregam a resenha (404 de outro grupo), depois `canManagePost(actor, authorId)` → 403 `NOT_OWN_POST`.
- `toPosts`: `canManage` por resenha; `list` devolve `postsLeftToday`.

### Tela
- `pages/feed/feed-page.tsx`: "Nova resenha" e o texto do vazio para todos; quadro do limite com `postsLeftToday === 0`.
- `features/feed/post-card.tsx`: "⋯" em todo card; "Editar"/"Apagar" só com `canManage`.
- `pages/feed/post-form-page.tsx`: sem o `Navigate` de admin no novo; sem linha de vagas; quadro do limite
  com 0 vagas; editar só com `canManage` da resenha (`GET /posts/:id`).
- Erro 409 no aviso de erro de hoje, com a mensagem da API.

### Decisões
- Limite contado no `AuditLog`, não no `Post` — a apagada conta sem coluna nova (sem migration).
- `canManage` por resenha no contrato — o front não decide permissão (regra do `CONTEXT.md` do Feed).
- `postsLeftToday` na lista — o Feed sabe antes de abrir o formulário, sem rota nova.
- Push da resenha fora do sinal de rodada — resenha não é evento de rodada; o post chama o `NotificationsService` direto.

## Fora do escopo
- Resenha-enquete, imagem, menção, tempo real.
- Interruptor por grupo (decisão do dono: sem trava).
- `votos-do-craque` (já aprovado neste PR, não mexer).

## Perguntas respondidas pelo dono
Decisões de 17 dez 2026 (regras 1 a 7 acima). Portão 1, 17 dez 2026: ok com todas as recomendações.
- "Dia" → dia civil de Brasília (zera às 00h00).
- Apagada conta no limite → sim, inclusive quando o admin apaga a do jogador.
- Sem migration → limite pelo `AuditLog` (`POST_CREATED` do autor desde 00h00), e duas publicações juntas não furam o limite.
- Push → toda resenha nova avisa, inclusive a do admin, todos os ativos menos o autor; editar não avisa; título = nome da
  pelada; texto `<apelido> publicou uma resenha: "<título>"` (sem título: `<apelido> publicou uma resenha no Feed.`); abre o Feed.
- "⋯" → em todo card, só com as ações permitidas a quem vê (própria ou admin: Editar, Compartilhar, Apagar; de outro
  jogador: só Compartilhar). Vale no front **e** a API recusa a ação não permitida com 403, com teste (C11).
- Telas → aprovadas como no protótipo.

## QA
Volta 1 (17 dez 2026), `VEREDITO: APROVADO`, no código integrado, contra a API real (403 e 409 reais).
`pnpm lint && pnpm typecheck && pnpm test && pnpm build` verde na raiz (API 986, web 133 arquivos, domain 41, shared 4;
a 1ª rodada do QA teve falhas de banco de teste usado ao mesmo tempo por outro processo, e a repetição completa com
`--force` passou inteira).

| Cenário | Teste | Resultado | Evidência |
|---|---|---|---|
| C1–C4 | unitário | ✅ | `packages/domain/src/feed/posts.test.ts` (`canManagePost`, `postsLeftToday`, `brasiliaDayStart` com virada de mês e ano) |
| C5–C15 | integração | ✅ | `apps/api/src/feed/resenha-aberta.spec.ts`; real: Vini 2→1→0, apagada continua contando, 403 `NOT_OWN_POST` em PATCH/DELETE de outro, admin apaga a de jogador (204) |
| C16–C20 | integração (sender falso) + unitário | ✅ | push para os ativos menos autor e inativo, admin também avisa, editar e 409 não avisam, falha de envio não derruba; `push.test.ts`, `recipients.test.ts` |
| C21 | Playwright | ✅ | "⋯" em todo card; própria: Editar/Compartilhar/Apagar; de outro: só Compartilhar |
| C22–C23 | Playwright | ✅ | publica no topo sem selo; "editada"; apagar com confirmação |
| C24–C26 | Playwright | ✅ | linha de vagas (só jogador); tecla apagada + quadro; rota com quadro e "Voltar"; 409 real com o texto mantido |
| C27–C28 | Playwright | ✅ | editar de outro volta ao Feed; vazio "Conte como foi a última pelada." |
| C29 | Playwright | ✅ | 320/375/390/430/1280 × Feed, menu e formulário: sem rolagem horizontal, sobreposição, corte ou alvo < 44 px |
| C30 | Playwright | ✅ | admin como hoje |

Console sem erros do app (só os 403/404/409 provocados de propósito). Sugestão do QA, para o dono: depois do 409 o
formulário ainda mostra "Você ainda pode publicar 1 resenha hoje." junto do erro (igual ao p6 aprovado). Resolvida no
ajuste `aviso-limite-resenha`: a linha foi removida do formulário.

### QA do ajuste `aviso-limite-resenha` (17 dez 2026, volta 1: aprovado)

| Cenário | Resultado | Evidência |
|---|---|---|
| C24 (2 e 1 vaga) | ✅ | formulário sem linha de vagas; Publicar logo depois do contador, no mesmo lugar do admin |
| C25 (0 vagas) | ✅ | tecla apagada + quadro no Feed; rota com quadro e "Voltar" |
| C26 (409 real) | ✅ | aviso com a mensagem do limite, texto mantido, sem linha, Publicar à mostra |
| Erro de rede 390x844 | ✅ | aviso não cobre o Publicar (antes cobria, com a linha) |
| C29 (320/375/390/430/1280) | ✅ | sem rolagem horizontal, corte ou alvo < 44 px |
| C30 (admin) | ✅ | igual a antes |
| Teste | ✅ | `apps/web/src/pages/feed/post-form-page.test.tsx` |

Fora do escopo, para o dono: em telas baixas (375x667, 320x568) o aviso de erro global ainda cobre o Publicar (já
existia, também no admin); vira ajuste do componente de aviso se o dono quiser.
