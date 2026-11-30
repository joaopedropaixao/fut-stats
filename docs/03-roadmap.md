# Roadmap

Este arquivo **é** o quadro de tarefas: marque `[x]` no mesmo PR que entrega o item.
Regra de ouro: **cada fase termina com algo no ar**, não só no seu computador.

## Trilha (a ordem de entrega daqui em diante)

O backend da Fase 1 que dava para fazer sozinho já está na `develop`. Daqui para a frente, o produto cresce em
**fatias**: cada fatia junta o que falta de backend com a sua tela e entra em **um PR** para a `develop`.

**Uma tela de referência por vez:** uma tela de tipo novo só entra em construção depois que a referência dela foi
validada. As telas seguem o `DESIGN.md` e as telas já feitas, sem passar pelo Paper (decisão de 24 out 2026). Desde
14 nov 2026 a validação é pelo álbum de prints do PR, e fatias que não se parecem rodam em paralelo, em ondas (ver
abaixo).

### Modos
- **Front:** a API já está na `develop`. Um agente, branch `feature/<fatia>`.
- **Back:** só backend ou dados, sem tela. Um agente, branch `feature/<fatia>`.
- **Par:** falta backend para a tela. O orquestrador escreve o contrato no brief: rotas, schemas Zod do `shared`
  e códigos de erro. Dois agentes trabalham ao mesmo tempo, cada um no seu worktree:
  - `feature/<fatia>-back`: o **primeiro commit** é só o contrato, em `packages/shared`. Depois vêm domínio (se
    faltar), `schema.prisma`, API e testes de integração. Deixa a API rodando para o front.
  - `feature/<fatia>-front`: sai do commit do contrato, não da `develop`. Faz a tela e a valida no Playwright
    contra a API do back. Não edita o `shared`. Se precisar mudar o contrato, pede ao back, que faz a mudança na
    branch dele, e o front puxa de lá.

  Furo no contrato, um avisa o outro direto. No fim, as duas branches se juntam em `feature/<fatia>`, que abre
  um PR só.
- **Arquivos com dono único:** no par, só o back mexe em `schema.prisma`, no `package.json` da raiz e no
  `pnpm-lock.yaml`.

### Fatias
| # | Fatia | Modo | Parte de | Entrega |
|---|---|---|---|---|
| 0 ✅ | `massa-de-dados` | Back | `prisma/seed.ts` | Rodadas passadas com times, placar e lances (inclusive gol contra) para validar as telas |
| 1 ✅ | `montar-times` | Par | PR #33 (fechar) | Admin monta Branco x Preto tocando no jogador e na vaga, e publica |
| 2 ✅ | `seletor-de-times` | Par | `montar-times` | Gerar com `balanceTeams`, ajustar tocando, regerar e publicar. Subiu para depois de `montar-times` (24 out 2026): ajuda a testar as telas seguintes |
| 3 ✅ | `placar-e-lances` | Par | PR #32 (fechar) | Placar, gols, assistências e gol contra; jogador lança os próprios, admin de todos |
| 4 ✅ | `perfil-jogador` | Par | — | **Onda 1.** Bonequinho pixel ao escolher o apelido (cor da pele e cabelo), que vira o rosto do jogador em todo lugar; editar perfil; admin cuida do elenco (nota inicial, goleiro contratado, admin, ativo/inativo). **Fecha a Fase 1** |
| 5 ✅ | `orcamento-de-bundle` | Front | — | **Onda 1.** Rotas com `lazy` e limite de tamanho do bundle conferido no build (e no CI) |
| 6 ✅ | `rodizio-reservas` | Par | `placar-e-lances` | **Onda 2.** Botão opcional na tela do jogo: cronômetro (60 min por padrão) que divide o tempo entre os jogadores de linha de cada time e avisa quem entra e quem sai (pedido do dono, 25 out 2026) |
| 7 ✅ | `historico` | Par | PR #31 (fechar) | **Onda 2.** Aba Histórico: partidas finalizadas com placar e o resultado de quem vê; detalhe com o campo e os lances |
| 8 ✅ | `votacao` | Par | — | **Onda 3.** Tabelas do voto, tela "Dê sua nota", Craque / Perna de Pau, fechar a votação (todos votaram, prazo ou admin), apuração gravada e resultado da rodada |
| 9 ✅ | `auditoria-da-rodada` | Back | `placar-e-lances` | **Onda 5.** Tabela `AuditLog` (quem, o quê, quando, antes/depois; começou como `RoundLog`) gravada na mesma transação de toda escrita de placar, etapa e lance e, depois do `feed`, de resenha, comentário e reação, e `requestId` + usuário nos logs da API (Head de Engenharia, 30 out 2026) |
| 10 ✅ | `ranking` | Par | `votacao` | **Onda 4.** Ranking geral, por posição e de goleiros; perfil do jogador com estatísticas; a nota do seletor passa a acompanhar as rodadas |
| 11 ✅ | `pacote-do-craque` | Front | `votacao` | **Onda 4.** Grande momento: o resultado chega como pacote, que rasga e revela as cartas do Craque (com walkout), do Perna de Pau e a sua (bronze/prata/ouro pela nota), com Compartilhar (fatia nova, 14 nov 2026; reforço 15 nov) |
| 12 ✅ | `feed` | Par | — | **Onda 5.** A tela inicial vira o Feed: avisos (um grande por vez), resenhas do admin, reações e comentários |
| 13 ✅ | `jogo-ao-vivo` | Par | `auditoria-da-rodada` | **Onda 6, junto do lançamento** (decisão do dono, 15 nov 2026). SSE (`GET .../rounds/:roundId/stream`) com `EventEmitter` na API, disparado depois do commit, no lugar do polling no jogo, no rodízio e na votação |
| 14 ✅ | `pwa-e-push` | Par | — | **Onda 6.** Instalar o app e Web Push: rodada marcada, times publicados, votação aberta e resultado, como ouvinte do sinal único de eventos da rodada (da `jogo-ao-vivo`). Pendência do `pacote-do-craque` resolvida (17 nov 2026): o aviso `RESULT` do Feed traz `hasPack` e o card do início não chama mais `GET .../voting/result`; a novidade chega pelo push `RESULT_OUT` (app fechado) e pelo SSE da `jogo-ao-vivo` (app aberto) |
| 15 ✅ | `producao` | Back | — | **Onda 6.** `main` no ar, Sentry, backup do banco e o despertador (webhook chamado de 30 em 30 minutos para a votação fechar no prazo). Depois, a release e **lançar para a pelada** |
| 16 ✅ | `polimento-v1` | Front | — | **Onda 5, antes do `feed`.** Ajustes que vieram dos testes do dono (15 nov 2026): folga no orçamento do JS inicial (148,2 de 150 kB depois do pacote; o `feed` precisa de espaço), frase de impacto para "só 1 assistência" na carta do Craque (hoje cai em "JOGOU DEMAIS"), moldura bronze/prata/ouro (`cardTier`) na figurinha do ranking |
| 17 ✅ | `ajustes-feedback` | Front | — | Ajustes do feedback dos admins e do dono (19 nov 2026), release v1.1: loading do Gerar times com aviso de servidor acordando, moldura de madeira do Perna de Pau, meta color-scheme para o Samsung Internet no modo escuro, aviso dos e-mails aceitos no login (docs), tela de servidor iniciando quando a API está dormindo, moldura "Lenda" dourada na carta do Craque (a faixa vira selo) |
| 18 ✅ | `pacote-v1-2` | Par | — | Pacote de correções da v1.2 (feedback da pelada, 24 e 30 nov 2026): ranking com mínimo de 2 rodadas com nota, contagem dos times sem rolagem horizontal em 320 px, histórico e presença independem de "ativo" a partir do início do jogo, "Encerrar votação?" avisa quantos votaram. Spec: `docs/specs/pacote-v1-2.md` |

### Próximas prioridades (21 nov 2026)
Entregues até aqui: as fatias 0 a 17, em <https://futstats-app.com.br>. Releases na `main`:

| Release | Quando | O que levou |
|---|---|---|
| `v1.0.0` | 18 nov 2026 (PR #80) | A v1: o dono entrou, instalou o app no celular e criou a pelada |
| `v1.0.1` | 19 nov 2026 (PR #83) | Workflow "Preparar homologação" (precisa estar na branch padrão) e a reserva de admin |
| `v1.1.0` | 21 nov 2026 (PR #87) | A fatia 17 `ajustes-feedback`, o backup no PostgreSQL 18 (#85) e as variáveis do Sentry no cache do build (#84). Sem migration |

O roteiro do dono (`docs/deploy.md`) está completo: o backup diário (R7b) e o despertador (R7c) rodam na `main`.
**Release com a proteção das branches atual:** a `develop` e a `main` exigem PR, o check `ci` e a branch em dia. Antes do
PR `develop` → `main`, um PR de sincronização traz o merge commit do release anterior de volta para a `develop`
(branch `feature/sync-main` com a `main` mesclada, sem nenhum arquivo alterado); o botão "Update branch" não funciona.
Cada release leva tag e release no GitHub. Ordem:

1. ✅ **`polimento-v1`** (Front, pequeno): abre espaço no orçamento do JS inicial e fecha os ajustes dos testes. Vem
   antes do `feed` porque ele é a próxima tela grande.
2. ✅ **`auditoria-da-rodada`** (Back) e **`feed`** (Par), em paralelo. As duas mexem no `schema.prisma`
   (`RoundLog` e `Post`/`PostReaction`/`PostComment`): o `feed` entrou primeiro e a auditoria refez a migration por
   cima (o model virou `AuditLog` e passou a cobrir as escritas do feed).
3. ✅ **`jogo-ao-vivo`** (Par), ✅ **`pwa-e-push`** (Par) e ✅ **`producao`** (Back), que coloca a `main` no
   ar no domínio próprio (`futstats-app.com.br`).
4. **Lançar para a pelada** (em andamento): primeiro os admins testam e dão feedback (semana de 18 nov 2026),
   depois os jogadores, na pelada de 22 nov 2026 (o dono manda o link e o texto de `docs/lancamento.md`). Coletar
   feedback em 2–3 rodadas. O `docs/lancamento.md` explica como instalar o app
   no Android e no **iPhone** (no Safari: Compartilhar → Adicionar à Tela de Início; sem instalar, o iPhone não
   recebe avisos). A ideia é todo mundo ter o app com ícone na tela, como um app da loja.
   O login é só pelo Google: entra quem tem conta Google (Gmail, ou outro e-mail que tenha sido usado para criar uma).
   A pelada de 22 nov 2026 foi um sucesso: o pessoal gostou muito e abriu o app o fim de semana todo, até sem notificação.
   Nenhum bug que impedisse de fazer algo; só melhorias (24 nov 2026, abaixo e nos pacotes `v1.2` e `v1.3`).
   **Em aberto do lançamento:**
   - ✅ **Correções manuais no banco de produção (feitas em 30 nov 2026, pelo orquestrador com o dono).** Na rodada 1,
     dois jogadores de linha que só tinham se cadastrado ocuparam a vaga de goleiro (os goleiros de aluguel ainda não
     tinham o link); escalação, notas, votos de Craque/Perna de Pau e presença passaram para os goleiros que de fato
     jogaram. Na rodada 2, o goleiro escalado não foi (entrou um de fora, sem cadastro): saiu da escalação e das notas, o
     outro goleiro foi para o time em que jogou de verdade e a votação, encerrada sem querer por um admin com poucos
     votos, foi **reaberta** até 1 dez 2026, 12:00. Bloco `DO` único com ensaio (`dry_run`), testado antes num banco
     local; procedimento em `docs/operacao/registro.md` ("Corrigir uma rodada à mão"). O dono avisou o grupo no WhatsApp.
     Contorno do "Sem presença" (ver v1.2): reativar à mão, no Elenco, os dois inativos que jogaram.
   - **Samsung Internet no modo escuro:** a `<meta name="color-scheme">` da `v1.1.0` é uma tentativa; só o jogador do
     Samsung A26 confirma, abrindo o app com o celular em modo escuro. Sem correção, o contorno é desligar o modo escuro
     do navegador para o site (`docs/lancamento.md`).
   - **Staging x banco de produção:** o staging do Render chegou a apontar para o branch `prod` do Neon (19 nov 2026).
     O dono o moveu para o `dev`. Falta confirmar o host `Datasource` no log do deploy do staging e limpar no `prod` os
     grupos de teste criados por ele (jogador nunca é apagado: desativar, ou o procedimento manual de
     `docs/operacao/registro.md`).
   - [x] **Rolagem horizontal em 320 px** na contagem "BRANCO 0 DE 7 · 0 DE 7 PRETO" (`lineup-status.tsx`): resolvida na
     fatia 18 `pacote-v1-2`.
   - **Empate de dois Craques:** o resultado e o pacote foram conferidos só por simulação (o seed não tem rodada com
     empate). Olhar com atenção se acontecer.
5. Depois do lançamento, em ordem de decisão do dono: os ajustes do feedback das primeiras rodadas; a "API sempre
   acordada" (decidir o custo em horas do Render); o "Serviço de notificação" junto do "Feed e presença ao vivo"; Cartola
   (Fase 5) e pagamentos (Fase 6). Cada um vira fatia com spec, e releases pequenos agrupam o que o dono quiser levar.

### Pacote `v1.2` (próximo release de melhorias, 21 nov 2026)
Release pequeno, sem pressa: o que entra aqui só importa depois da pelada de 22 nov 2026. Itens decididos:

- [x] **Ranking: mínimo de 2 rodadas com nota para classificar** (decisão do dono, 21 nov 2026; antes eram 3, resposta à P4 de
  14 nov). É só a constante `DEFAULT_MIN_RATED_GAMES` do domínio (3 → 2), com os testes de `minRatedGames` e a regra do
  ranking no `CONTEXT.md` atualizados no mesmo PR; o texto "Precisa de N rodadas com nota…" já vem do valor da API, e a
  Tendência usa o mesmo mínimo. Sem migration. Não muda nada até a 3ª rodada encerrada (o mínimo já era
  `min(alvo, rodadas encerradas)`: o ranking existe desde a 1ª rodada). Não mexe na nota do seletor (média das 5 últimas).
- [x] **Rolagem horizontal em 320 px** na contagem "BRANCO 0 DE 7 · 0 DE 7 PRETO" (`lineup-status.tsx`): resolvida na
  fatia 18 `pacote-v1-2` (a contagem quebra em duas linhas quando não cabe).
- [x] **Histórico não pode depender de "ativo"** (bug, feedback de 24 nov 2026; resolvido na fatia 18: a partir de `IN_PROGRESS` a presença vem só da `Attendance`): quem jogou uma rodada e depois foi
  desativado aparece "Sem presença" no campo da partida antiga, porque `confirmedMembers` (`lineups.service.ts`) filtra
  `active: true`. Numa rodada encerrada, a presença vem só da `Attendance` (a escalação continua sendo a história).
  Teste que reproduz: jogador que jogou, foi desativado e continua com a presença na rodada antiga. Contorno até lá: o
  dono reativa os dois inativos que jogaram.
- **Elenco mostra a nota atual** (decisão do dono, 24 nov 2026): hoje o Elenco mostra a `initialRating` e todos ficaram
  com 6 depois da 1ª rodada. A "nota inicial" nunca foi bem uma avaliação do admin, então o Elenco passa a mostrar a
  **nota de referência** (a mesma do ranking, do seletor e da lista de presença). A `initialRating` continua existindo
  como ponto de partida que completa as rodadas que faltam, editável pelo admin ao editar o jogador, com o nome e a
  explicação ajustados na tela. Precisa de desenho (o que aparece no card do Elenco e na edição) e do CONTEXT.md.
- **Card de presença do Feed: separar Jogadores e Goleiros.** Hoje, quando os goleiros confirmam, os jogadores
  sobrepõem o ícone de goleiro. **A discutir** como fica o desenho (dois grupos no card?) antes de implementar.
- [x] **Encerrar votação com aviso do que falta** (feito na fatia 18; incidente de 29 nov 2026: um admin encerrou sem querer com poucos votos):
  a confirmação "Encerrar votação?" (`admin-block.tsx`) passa a dizer "Só X de Y votaram. Encerrar mesmo assim?". Um
  botão de admin "Reabrir votação" (dentro de um prazo após fechar) fica como **decisão a tomar**: regras de quem pode,
  por quanto tempo, o que acontece com o pacote já aberto e com o aviso. Hoje se reabre à mão no banco (`registro.md`).
- **O que sair do restante do feedback** (jogadores e admins): entra aqui antes do release.

**Decidido não fazer na v1.2:** manter inativos no ranking (os dois que jogam "de vez em quando"). Vai e volta
desnecessário: o pacote `v1.3` já define quem aparece (só Mensalistas e Rotativos, ativos). Contorno: reativar os dois.

### Pacote `v1.3` (a planejar, feedback de 24 nov 2026)
Duas fatias grandes, cada uma com spec e perguntas ao dono antes de construir. Depois da `v1.2`.

- **Tipos de jogador: Mensalista, Rotativo e Inativo.** Hoje só existe ativo/inativo, e o dono usava "inativo" para quem
  joga de vez em quando e não paga o mensal (por isso saíram do ranking). O modelo novo:
  - **Mensalista** (ativo): tem prioridade na lista de presença, que **abre na segunda**.
  - **Rotativo / avulso** (ativo): joga direto, mas não paga mensal e entra se sobrar vaga e paga depois. A lista
    **abre para eles na quinta**, se os mensalistas confirmados não bastarem para fechar os times.
  - **Inativo** (de verdade): raramente vai à pelada, **não recebe notificação** e não aparece no ranking. Se mesmo com
    os rotativos os times não fecharem, os admins chamam os inativos à mão.
  - **Ranking:** só Mensalistas e Rotativos (os ativos), o que dá sentido à regra "inativos ficam fora" do `CONTEXT.md`.
  - Perguntas para o planejamento: o que é "número suficiente" (14 ou conforme o formato da rodada?); a abertura na
    quinta é automática (o despertador de 30 em 30 minutos já existe) ou o admin decide; avisos de push por tipo; como
    fica quem hoje é inativo e jogou; como o admin muda o tipo; se goleiro contratado é um tipo à parte ou segue a flag
    `isHiredGoalkeeper`; migration em `Membership` e contrato `shared`.
- **Goleiro de última hora (convidado).** Quando o goleiro desconfirma e entra alguém de fora, hoje o time fica sem
  goleiro no app (ou se improvisa um jogador na vaga, o que foi um erro na rodada 1). Ideia do dono (30 nov 2026): um
  cadastro rápido de goleiro convidado, feito pelo admin, sem login, que entra na escalação e recebe nota e estatística
  (um usuário "Goleiro" genérico para esses improvisos). Mexe em `Membership` (membro sem `User`?) e no ranking de
  goleiros: precisa de spec.
- **Lançar gols, assistências e placar durante o jogo.** Os admins pediram, para não ter que lembrar de quem foi a
  assistência: com o rodízio ligado, quem está fora esperando a vez anota o gol, quem fez a assistência e mexe no
  placar. Hoje o jogador lança os próprios lances na resenha pós-jogo e o admin lança os de todos. Perguntas: quem pode
  lançar e para quem (qualquer jogador por qualquer um? só quem está fora?), quem mexe no placar, como corrigir e como
  fica o registro de auditoria. Aproveita o canal SSE da `jogo-ao-vivo`, para todo mundo ver na hora.

### Depois do lançamento: ideias aprovadas pelo dono
Ainda sem spec nem ordem. Entram na trilha depois do feedback das primeiras rodadas.

| Ideia | O que é | Origem |
|---|---|---|
| Serviço de notificação | Um serviço próprio (p.ex. `fut-stats-app-notification-service`) que ouve o sinal único de eventos da rodada e centraliza tudo: manda os aparelhos se atualizarem, envia os avisos e, no futuro, webhooks para fora. O sinal da `jogo-ao-vivo` já é a costura para isso | Dono, 17 nov 2026 (decisões em `specs/jogo-ao-vivo.md`) |
| Feed e presença ao vivo | Reações, comentários e "vou / não vou" atualizam na hora, pelo mesmo canal da `jogo-ao-vivo`. Entra junto do "Serviço de notificação" | Dono, 17 nov 2026 |
| Resenha-enquete | Uma resenha do tipo votação, para os admins decidirem com o grupo: o que fazer com o dinheiro da pelada, cancelar ou não uma pelada, e coisas do tipo | Dono, 18 nov 2026 |
| Instagram da pelada | Levar resenhas, resultados, votações etc. para um Instagram da pelada, onde o pessoal já está todo dia, para mais gente ficar sabendo e engajar. Bem mais para a frente | Dono, 18 nov 2026 |
| API sempre acordada | Um serviço externo gratuito chama o `/api/health` de produção de 14 em 14 minutos, para o Render não dormir (hoje o primeiro acesso depois de 15 min parado leva ~48 s). Custo: ~720 das 750 h/mês gratuitas do Render, somadas por conta; o staging ficaria sem ping | Dono, 19 nov 2026 |
| Outros jeitos de entrar | Login por link no e-mail ou por outro provedor além do Google | Dono, 19 nov 2026 |
| Camisetas no Perfil | O jogador escolhe a camiseta do seu bonequinho no **Perfil**, com as cores clássicas dos times brasileiros, para personalizar mais. **Precisa de planejamento antes de virar fatia:** onde a camiseta pessoal vale e onde não. Nas telas em que a cor é a do **time** (no VS, na montagem, no placar: Branco x Preto) a camiseta pessoal não pode aparecer, senão confunde os times. Perguntas para o planejamento: lista de cores (e se alguma, como a preta e branca, precisa de cuidado), onde ela aparece (Perfil, ranking, cartas, feed), se é por jogador ou por grupo, e o contrato (`avatar`, hoje com cor da pele e do cabelo) | Dono, 21 nov 2026 |

Limite de três equipes ao mesmo tempo, somando Claude e Codex; cada orquestrador cuida das equipes que lançou e
os avisos entre equipes vão no quadro (`.claude/scripts/quadro.sh`).

**Ondas (14 nov 2026):** o que falta roda em 6 ondas de até 3 fatias em paralelo, com uma dona do `schema.prisma`
por onda. Ordem, dependências e telas de referência: [`specs/ondas-v1.md`](specs/ondas-v1.md). Cada fatia tem o
spec em `docs/specs/<fatia>.md`, escrito em lote pelo líder da v1; as dúvidas e as respostas do dono estão em
[`specs/perguntas-v1.md`](specs/perguntas-v1.md). A numeração mudou: `auditoria-da-rodada` e `jogo-ao-vivo` passaram
para depois de `votacao`.

Os PRs #31, #32 e #33 viram pares. O back aproveita a API da branch antiga, atualiza com as decisões de
#35/#36 e revisa. O front refaz a tela no padrão das telas de entrar e de rodadas. O PR antigo fecha quando o
da fatia abrir. Cartola (Fase 5) e pagamentos (Fase 6) entram na trilha depois do lançamento.

## Fase 0: Fundação
- [x] Repositório no GitHub, branches `main` e `develop`, proteção de branch
- [x] Monorepo (pnpm + Turborepo) com `apps/api`, `apps/web` e `packages/shared`
- [x] Lint + Prettier + TypeScript strict
- [x] CI no GitHub Actions (lint, typecheck, testes em todo PR)
- [x] Prisma conectado (schema da Fase 1, Postgres local via Docker, testes de integração no CI)
- [x] Banco no Neon
- [x] **Deploy "hello world"** de front e API (staging a partir da `develop`)
- [x] Login com Google funcionando em staging

## Fase 0.5: Design (Paper + Claude Code)
Roda **em paralelo** com a Fase 0 e o backend da Fase 1. **Bloqueia apenas a implementação das telas no front.**
- [x] Instalar o Paper Desktop e conectar ao Claude Code (plugin/MCP)
- [x] Mini design system: cores (Branco x Preto), tipografia, espaçamentos, componentes base ([docs/design](design/README.md))
- [x] Design system fechado: v1.3 com `DESIGN.md` e `tokens.css` ([docs/design](design/README.md))
- [ ] v1.3 colada no Paper (depende do limite semanal do plano grátis)
- [x] ~~Telas no Paper antes do código~~: substituído (24 out 2026). As telas seguem o `DESIGN.md` e as telas já
  feitas, e você as valida no navegador (ver Trilha)
- [x] MCP do Playwright configurado no repo (`.mcp.json`) antes da primeira tarefa que toca telas
- [x] `docs/design/tokens.css` → tema do Tailwind no `apps/web` (tarefa `feature/web-foundation`)
- [x] Renomear entidades para os nomes do design (mudaram junto com os ícones): MVP → **Craque**,
  Bola Murcha → **Perna de Pau** em `packages/domain`, `packages/shared` (labels), `CONTEXT.md` e docs

## Fase 1: Núcleo do grupo
- [x] Grupo + link de convite
- [x] Perfil do jogador (apelido, bonequinho pixel no lugar da foto, posição, nota inicial definida pelo admin) (`perfil-jogador` ✅)
- [x] Cadastro dos goleiros contratados (`isHiredGoalkeeper`; goleiro é a posição `GOALKEEPER`)
- [x] Regras da rodada no domínio: ciclo de status e quem pode lançar scout
- [x] Admin: criar rodada; jogadores: confirmar presença
- [x] Admin: montar Branco x Preto manualmente e lançar o placar (montar: `montar-times` ✅; placar: `placar-e-lances` ✅)
- [x] Scouts: jogador lança os próprios gols/assistências (na Resenha pós-jogo); admin lança/corrige de todos
- [x] Histórico de rodadas e partidas

## Fase 2: Seletor de times
- [x] Algoritmo `balanceTeams` (Branco x Preto, 1-2-3-1, um goleiro por time) com testes
- [x] Tela do admin: gerar, ajustar tocando entre times, regerar, publicar (arrastar ficou de fora: tocar e tocar)
- [x] Anti-vício: penalizar duplas repetidas nas últimas N rodadas

## Fase 3: Notas e ranking
- [x] Abertura/fechamento da votação (todos votaram, prazo expirou ou o admin encerrou)
- [x] Tela "Dê sua nota" (um jogador por vez; stepper e régua no lugar do swipe)
- [x] Craque / Perna de Pau
- [x] Ranking geral e por posição + perfil com stats

## Fase 4: Feed e lançamento do MVP 🚀
- [x] Feed de notícias/resenhas (admin cria), reações e comentários
- [x] Cards de alerta (times publicados, votação aberta) (votação aberta e resultado já no início, pela `votacao` e o `pacote-do-craque`; o resto vem no `feed`)
- [x] PWA instalável + Web Push
- [x] Produção (`main`), Sentry, backup do banco
- [ ] **Lançar para a pelada**, coletar feedback em 2–3 rodadas

## Fase 5: Cartola (v1.1)
- [ ] Preços iniciais a partir das notas acumuladas
- [ ] Mercado abre/fecha por rodada
- [ ] Montar escalação + capitão, com orçamento
- [ ] Pontuação e valorização após a votação
  - [x] Regras puras em `packages/domain/src/cartola` (pontos, valorização, validação da escalação)
- [ ] Ranking do Cartola (rodada e geral)

## Fase 6: Pagamentos
- [ ] Mensalidades: quem pagou / quem não pagou (substitui a planilha)
- [ ] Pix copia-e-cola / QR estático gerado pelo app (sem precisar de API de banco)
- [ ] Admin marca como pago; depois, avaliar confirmação automática via PSP

## Futuro
- Calibrar o seletor com dados reais: gravar a sugestão x o que o admin publicou e a nota de cada um no dia da
  rodada (muda o banco), e recalibrar λ, μ e τ com `pnpm --filter @fut-stats/api simular:seletor` e os placares reais
- Notificações via WhatsApp
- Segundo grupo (sua outra pelada), com "Criar outra pelada" para quem já está num grupo
- App nativo (Expo), se o PWA não bastar
