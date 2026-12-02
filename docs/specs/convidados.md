# `convidados`

| | |
|---|---|
| **Fatia** | `convidados` (#23 da Trilha, Pacote v1.2, item C) |
| **Modo** | Par sequencial, um DEV por vez (back: migration, domínio e API; depois front: telas), no mesmo worktree |
| **Parte de** | — |
| **Status** | aprovado em 2026-12-02 pelo dono (a, c, d, e, f como propostos; b: o botão vale até o jogo começar, inclusive com os times publicados, sem despublicar) |
| **Base** | develop @2724fcd |
| **Depende de** | `tipos-de-jogador` (#96, na develop) |
| **Toca em** | apps/api/prisma/schema.prisma (Membership: `userId` opcional, `claimCode`); packages/domain (round/voting); packages/shared (group.ts, round.ts); apps/api groups, rounds, voting, push; apps/web pages/times, pages/elenco, pages/entrar-e-grupo, features/lineup, features/group; CONTEXT.md; docs/03-roadmap.md |

## Produto

### Objetivo
O admin que está montando os times adiciona um **convidado** (goleiro ou jogador de linha de última hora) com um
botão, sem login. O convidado entra confirmado na rodada, é escalado, recebe nota, votos e lances como os outros, mas
não vota. Se depois ele passar a usar o app, o admin manda um **link de vínculo** só dele: quem entra por esse link
passa a ser aquele jogador e leva todo o histórico.

### Quem usa
- **Admin:** cria convidado na montagem dos times, reaproveita convidado que já veio, edita, desativa e gera o link
  de vínculo no Elenco.
- **Jogador:** vê o convidado como qualquer jogador (campo, VS, votação, resultado, figurinha, histórico, perfil);
  dá nota a ele na votação.
- **Convidado (sem conta):** não faz nada no app. Depois do vínculo vira um membro comum (Avulso).

### Regras de domínio
- **Convidado = `Membership` sem conta** (`userId` nulo). Nasce **Avulso** (`CASUAL`), ativo, papel `PLAYER`, boneco
  com os padrões, `isHiredGoalkeeper = false`. Apelido único entre os ativos do grupo, como todo membro.
- **Ranking:** segue a regra do avulso (`rankingEligible` com o interruptor `casualsInRanking`). Nada novo.
- **Quem vota** ([CONTEXT.md › Votação](../../CONTEXT.md)): quem jogou, segue ativo **e tem conta**. O "X de Y
  votaram", a lista "falta votar" do admin, o fechamento `ALL_VOTED` e o aviso de encerrar contam só esses.
  O convidado **é votado** (nota, Craque, Perna de Pau) como qualquer um que jogou.
- **Convidado nunca:** recebe push, escreve/reage/comenta no Feed, vota, entra no app.
- **Vínculo:** o link carrega um código do convidado (`claimCode`). Quem entra por ele grava o próprio `userId`
  naquela `Membership` (sem copiar nem fundir linhas). O código some depois de usado; gerar de novo troca o código.
- **Já entrei pelo convite geral:** se quem usa o link de vínculo já tem uma `Membership` no grupo **sem nenhuma
  rodada jogada** (sem `TeamPlayer`, voto, nota, lance), ela é desativada e solta a conta (`userId` nulo), e a conta
  assume o convidado. Se ela tem histórico: 409 `ALREADY_MEMBER` ("Você já joga nesta pelada; fale com o admin").
- **O app nunca apaga jogador:** convidado que não volta é desativado como qualquer um; desativar apaga o `claimCode`.
- Depois do vínculo ele é um Avulso comum; o admin promove a Mensalista como já faz hoje. Enquanto é convidado, o
  seletor de tipo não aparece (é sempre Avulso).

### Cenários

| Id | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| C1 | admin, rodada `SCHEDULED` ou `TEAMS_PUBLISHED` | `POST .../rounds/:roundId/guests` com apelido, posição e nota | 201: membership sem conta, `CASUAL`, ativa, com presença confirmada na rodada | integração |
| C2 | jogador (não admin) | cria convidado | 403 | integração |
| C3 | admin de outro grupo / rodada de outro grupo | cria convidado | 404 | integração |
| C4 | apelido de um ativo do grupo | cria convidado | 409 `NICKNAME_TAKEN` | integração |
| C5 | rodada `IN_PROGRESS` ou depois | cria convidado | 409 (mesmo erro da presença fechada) | integração |
| C6 | nota fora de 0..10 passo 0,5, apelido vazio ou > 10 | cria convidado | 400 | integração |
| C7 | convidado que já veio (ativo) | admin confirma ele em outra rodada (rota de presença que já existe) | presença confirmada; não aparece em "não responderam" de rodada nenhuma enquanto não confirmado | integração |
| C8 | convidado confirmado | admin gera e publica os times | convidado escalado (inclusive de goleiro), com a nota inicial no equilíbrio | integração |
| C9 | convidado jogou, gols e assistências lançados | votação aberta | convidado aparece em `players`, recebe nota/Craque/Perna de Pau; `progress.total` não conta ele | integração |
| C10 | todos com conta votaram, o convidado não | último voto entra | fecha `ALL_VOTED` | domínio + integração |
| C11 | votação fechada | resultado, histórico e estatísticas do perfil do convidado | notas, lances e prêmios dele aparecem | integração |
| C12 | `casualsInRanking` desligado / ligado | `GET ranking` | convidado fora (200 com stats, sem posição) / dentro com as notas | integração |
| C13 | evento que dispara push para quem jogou | notificação | convidado não recebe nem quebra o envio | integração |
| C14 | admin, convidado ativo | `POST .../members/:id/claim-link` | 200 com `code`; gerar de novo troca o código | integração |
| C15 | jogador, ou membro com conta | gerar link | 403 / 409 `NOT_A_GUEST` | integração |
| C16 | usuário logado sem membership no grupo | `GET /guest-claims/:code` e `POST` | preview (pelada, apelido); depois a membership tem o `userId` dele, mesmo id, com notas, votos recebidos, lances e presenças; código anulado | integração |
| C17 | usuário com membership vazia no grupo | `POST /guest-claims/:code` | a vazia fica inativa e sem conta; ele assume o convidado | integração |
| C18 | usuário com membership com histórico no grupo / código usado ou inválido | `POST` | 409 `ALREADY_MEMBER` / 404 | integração |
| C19 | admin na montagem dos times | toca "Adicionar convidado", preenche, confirma | convidado aparece entre os confirmados disponíveis, pronto para escalar | Playwright |
| C20 | admin na gaveta, há convidados que já vieram | toca o apelido de um deles | ele entra confirmado sem novo cadastro | Playwright |
| C21 | admin no Elenco | seção CONVIDADOS com a contagem; ⋯ → "Convidar para o app" | gaveta com o link e Copiar/Compartilhar | Playwright |
| C22 | convidado abre o link, faz login | página de vínculo → "Sou eu, entrar" | cai no app como aquele jogador, com o histórico | Playwright |
| C23 | 320 a 430 px | telas novas | sem rolagem horizontal, console limpo | Playwright |

## Técnico

### Contrato
Schemas em `packages/shared/src/group.ts` (e `round.ts` se a rota de rodada pedir).

| Método | Rota (sob `/api`) | Quem pode | Request | Response | Erros |
|---|---|---|---|---|---|
| `POST` | `/groups/:groupId/rounds/:roundId/guests` | admin | `createGuestSchema` `{ nickname, primaryPosition, initialRating }` | 201 `RosterMember` | 400, 403, 404, 409 `NICKNAME_TAKEN`, 409 presença fechada |
| `POST` | `/groups/:groupId/members/:membershipId/claim-link` | admin | — | `{ code: string }` | 403, 404, 409 `NOT_A_GUEST`, 409 `MEMBERSHIP_INACTIVE` |
| `GET` | `/guest-claims/:code` | logado | — | `GuestClaimPreview` `{ groupName, nickname, primaryPosition }` | 404 |
| `POST` | `/guest-claims/:code` | logado | — | `{ groupId }` | 404, 409 `ALREADY_MEMBER` |

- `memberSchema` ganha `guest: boolean` (derivado de `userId` nulo); vale para `Member`, `RosterMember`, jogadores da
  presença/escalação/votação onde o front precisar do selo. `PATCH` de membro mudando `playerType` de convidado:
  409 `GUEST_TYPE_FIXED`; o resto da edição (apelido, posições, nota, desativar) vale como para todo membro.
- A presença do convidado usa a rota que já existe `PUT /groups/:groupId/rounds/:roundId/attendances/:membershipId`.
  Na visão da rodada, convidado sem presença marcada **não** entra em "não responderam".
- Decisões do back (2 dez 2026): quem usa o link sendo **admin** do grupo recebe 409 `ALREADY_MEMBER` mesmo sem histórico
  (soltar a membership dele podia deixar o grupo sem admin). A resposta de `POST /guest-claims/:code` é 200. O 409 de
  rodada fechada na criação do convidado traz o `code` `ATTENDANCE_CLOSED`.
- Link no front: `/vincular/:code` (área de entrar; pede login antes, como o convite).

### Banco (`schema.prisma`)
Só `Membership` (a equipe `bonecos-v1-2` mexe nas colunas do boneco do mesmo model; conflito mecânico no rebase):
- `userId String?` e `user User?` (`ALTER COLUMN "userId" DROP NOT NULL`); `@@unique([userId, groupId])` continua
  (Postgres aceita vários nulos).
- `claimCode String? @unique`, logo abaixo de `userId`.
Migration aditiva, nenhuma linha muda. Ensaiada no `fut_stats_convidados` com o seed.

### Domínio
- `round/voting.ts`: o estado do fechamento recebe os **votantes esperados** (jogou, ativo, com conta). Função pura
  `expectedVoters(players: { id, active, hasAccount }[])` com teste.
- `group`: `canClaimGuest` / regra "membership vazia pode ceder a conta" como função pura se couber.

### Tela
- **Montagem dos times** (`pages/times/round-lineup-page.tsx`, admin, até publicar): botão contorno
  "+ CONVIDADO" abaixo da lista de confirmados/banco. Abre `Sheet`:
  ```
  ┌ ADICIONAR CONVIDADO ───────────────┐
  │ Já vieram:  [Zé]  [Beto Gol]       │  ← chips: toca e confirma
  │ ─────────────── ou novo ─────────  │
  │ Apelido   [__________]  (até 10)   │
  │ Posição   [GOL][ZAG][ALA][MEI][ATA]│  ← PositionPicker
  │ Nota      [ − ]  6,0  [ + ]        │  ← RatingStepper
  │ [ VOLTAR ]          [ ADICIONAR ]  │
  └────────────────────────────────────┘
  ```
  O convidado ganha um selo pequeno "CONVIDADO" onde aparece o nome nas listas do admin.
- **Elenco** (`pages/elenco/roster-page.tsx`): seção **CONVIDADOS (n)** entre Avulsos e Inativos; menu ⋯ da linha com
  "Convidar para o app", "Editar" e "Desativar". "Convidar para o app" abre `Sheet` igual ao `invite-card` (link,
  Copiar, Compartilhar).
- **Vínculo** (`/vincular/:code`): mesma cara da página de convite (`invite-page.tsx`): "Você é o **Zé** da
  **Pelada X**?" + tecla "SOU EU, ENTRAR"; 404 → "Link inválido ou já usado".
- Componentes e tokens existentes (Sheet, Surface, Tecla, PositionPicker, RatingStepper, roster-row, invite-card).

### Decisões
- Vínculo por link próprio do convidado, sem fundir linhas — sem risco no `@@unique([roundId, membershipId])` e o
  histórico fica intacto (mesmo `membershipId`).
- Convidado é Avulso — reaproveita a regra do ranking e o interruptor sem código novo.

## Fora do escopo
Foto e telefone do convidado; push/WhatsApp automático do link; fundir duas contas com histórico; prioridade de
presença por tipo (fatia `confirmacao-por-tipo`).

## QA
Volta 1 do QA, 2 dez 2026: **VEREDITO: APROVADO** (23 de 23). api 944/944, domain 541/541, web verde; lint, typecheck e build verdes.

| Id | Resultado | Evidência |
|---|---|---|
| C1 | ✅ | `guests.spec.ts` (SCHEDULED e TEAMS_PUBLISHED); na tela, entrou confirmado no Banco |
| C2 | ✅ | `guests.spec.ts`; jogador → 403 |
| C3 | ✅ | `guests.spec.ts`; admin de outro grupo → 404 |
| C4 | ✅ | `guests.spec.ts`; gaveta: "Esse apelido já está em uso no grupo" |
| C5 | ✅ | `guests.spec.ts` (IN_PROGRESS, POST_MATCH, VOTING, CLOSED) → 409 `ATTENDANCE_CLOSED` |
| C6 | ✅ | `guests.spec.ts`; formulário vazio mostra os erros sem chamar a API |
| C7 | ✅ | `guests.spec.ts`; convidados não confirmados fora de "Sem resposta" |
| C8 | ✅ | `guests.spec.ts`; gerar e publicar escalou os convidados |
| C9 | ✅ | `guests.spec.ts`; `progress.total` 15 com 18 em campo (3 convidados), `pending` sem convidados |
| C10 | ✅ | `voting.test.ts` (`expectedVoters`) e `guests.spec.ts`; ponta a ponta fechou `ALL_VOTED` |
| C11 | ✅ | `guests.spec.ts`; convidados no resultado com nota; perfil do vinculado com a rodada e o Perna de Pau |
| C12 | ✅ | `guests.spec.ts` (interruptor ligado e desligado) |
| C13 | ✅ | `push/guests-push.spec.ts` (4 eventos) |
| C14 | ✅ | `guests.spec.ts`; PATCH do tipo → 409 `GUEST_TYPE_FIXED` |
| C15 | ✅ | `guests.spec.ts`; jogador 403, outro grupo 404, com conta 409 `NOT_A_GUEST` |
| C16 | ✅ | `guests.spec.ts`; inválido 404, sem sessão 401 |
| C17 | ✅ | `guests.spec.ts`; membership vazia foi para Inativos e a conta assumiu o convidado |
| C18 | ✅ | `guests.spec.ts`; "Você já joga nesta pelada; fale com o admin"; link usado → "Link inválido ou já usado" |
| C19 | ✅ | Playwright: "+ CONVIDADO" → convidado no Banco com o selo |
| C20 | ✅ | Playwright: chip de "Já vieram" confirma sem novo cadastro |
| C21 | ✅ | Playwright: "CONVIDADOS · 5", menu com Convidar/Editar/Desativar, gaveta com link, Copiar e Compartilhar |
| C22 | ✅ | Playwright: login volta ao link; "SOU EU, ENTRAR" entra como o convidado com o histórico |
| C23 | ✅ | 320, 360, 375, 390, 430 e 1280 px sem rolagem horizontal, alvos ≥ 44 px, sem sobreposição, console sem erro de JS |

Observação sem reprovação: no aviso "Confirmaram e estão fora dos times" (times publicados) o nome do convidado sai sem o selo.
