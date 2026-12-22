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
| 18 ✅ | `pacote-v1-2` | Par | — | Pacote de correções da v1.2 (feedback da pelada, 24 e 30 nov 2026): contagem dos times sem rolagem horizontal em 320 px, histórico e presença independem de "ativo" a partir do início do jogo, "Encerrar votação?" avisa quantos votaram (o mínimo de 2 rodadas no ranking foi descartado: fica em 3). Spec: `docs/specs/pacote-v1-2.md` |
| 19 ✅ | `ajustes-v1-2` | Par | — | **v1.2 gorda, onda 1.** Itens A1 a A3 do pacote `v1.2`: textos da votação (as frases das notas), Elenco com a nota atual e card de presença do Feed separando Jogadores e Goleiros. Sem migration |
| 20 ✅ | `recordistas` | Par | — | **v1.2 gorda, onda 1.** Item D do pacote `v1.2`: seção "Recordistas" no Ranking (Artilharia, Garçom, Paredão, mais vitórias, mais Craques) e selos de Artilheiro, Garçom e Paredão ao lado do jogador. Sem migration |
| 21 ✅ | `tipos-de-jogador` | Par | — | **v1.2 gorda, onda 2.** Item B parte 1: tipo do jogador (Mensalista ou Avulso; Inativo segue `active=false`), migration aditiva em `Membership` e `Group`, ranking/Recordes/selos só com mensalistas (e avulsos se o grupo ligar "Avulsos aparecem no ranking"), Elenco em Mensalistas/Avulsos/Inativos. Spec: `docs/specs/tipos-de-jogador.md` |
| 22 📋 | `confirmacao-por-tipo` | Par | `tipos-de-jogador` | **v1.2 gorda, onda 2.** Item B parte 2: lista de presença com prioridade dos mensalistas até X e abertura para avulsos e convidados em X, configuráveis pelo admin da pelada |
| 23 ✅ | `convidados` | Par | `tipos-de-jogador` | **v1.2 gorda, onda 3.** Item C: o admin adiciona convidado (membro sem conta, nasce Avulso) na montagem dos times até o jogo começar; ele é escalado, votado e tem estatísticas, mas não vota nem conta no "todos votaram"; link "Convidar para o app" vincula a conta e leva o histórico. Migration aditiva em `Membership` (`userId` opcional, `claimCode`). Spec: `docs/specs/convidados.md` |
| 24 ✅ | `bonecos-v1-2` | Par | — | **v1.2 gorda, item E1.** Barba/bigode (5) e camiseta (16, cores clássicas dos times brasileiros, sem escudo) no bonequinho, escolhidas no editor do Perfil; camiseta pessoal só onde o boneco não tem time (nas telas Branco x Preto vence a do time). Migration aditiva em `Membership`. Spec: `docs/specs/bonecos-v1-2.md` |
| 25 ✅ | `natal` | Front | — | **Edição de fim de ano, em produção na `v1.3.0` (PR #106, 17 dez 2026).** Do deploy até 6 jan 2027 (23h59, Brasília): fundo Noite com vermelho para todos, faixa de pelúcia com pisca-pisca, bolas e trenó, neve, árvores e decoração no fim das telas, selo "FELIZ NATAL!", gorro de Papai Noel em todo bonequinho e nos ícones 12×12 e a **figurinha de Natal 2026** (Perfil e página do jogador) para mandar no grupo. Nos resultados de **partidas a partir de 17 dez 2026**: presente no lugar do pacote, Craque "bom menino" e Perna de Pau como o duende **Estraga-Natal**, com frases de Natal; resultados anteriores não mudam. **Janela de novidades** reaproveitável (Papai Noel dando um aviso, uma vez por aparelho), que serve de modelo para as próximas releases. **Aviso push da release**, disparado à mão (workflow "Aviso da release", passo R7d do `docs/deploy.md`). Sem interruptor e sem migration; o Perna de Pau passou a ficar na abertura o mesmo tempo do Craque (vale sempre). Spec: `docs/specs/natal.md` |
| 26 ✅ | `melhores-do-ano` | Par | `recordistas` | **Premiação da Temporada 1, antes da confraternização de meados de jan 2027 (data a marcar).** Prêmios que saem dos dados do app (Artilheiro, Garçom, Paredão, Mais vitórias, Mais Craques, Melhor nota) e prêmios por **votação do grupo**, aberta uma semana antes (melhor meio-campo etc.), que formam o **time da temporada**. Virou duas fatias (Portão 1, 19 dez 2026): **26a `premios-votacao`** (votação configurável pelo admin, com Avulso do Ano e Revelação do Ano; PR aberto) e **26b `premios-revelacao`** (pacote que se abre em pacotinhos, liberados um por vez pelo admin na festa). Spec: `docs/specs/melhores-do-ano.md` |
| 27 ✅ | `resenha-aberta` | Par | `feed` | Qualquer jogador pode escrever resenha no Feed (hoje só admin). Pedido dos jogadores, 15 dez 2026. Ver "Resenha aberta aos jogadores" abaixo |
| 28 📋 | `temporadas` | Par | `recordistas` | Ranking, Recordes e estatísticas separados por temporada, uma por ano e por pelada (2026 = Temporada 1, 2027 = Temporada 2), sem jogar fora as anteriores. Ideia do dono, 15 dez 2026. Ver "Temporadas" abaixo |
| 29 📋 | `multi-pelada` | Par | — | Conferir e fechar as pontas do app com **mais de uma pelada** (o mesmo usuário em duas), primeiro no staging e depois um teste real em produção com outra pelada. Pedido do dono, 15 dez 2026. Ver "Mais peladas" abaixo |
| 30 ✅ | `votos-do-craque` | Par | `votacao` | Pequeno, pedido dos jogadores (15 dez 2026): mostrar **quantos votos o Craque recebeu** na rodada, para ter noção do tamanho da vitória. Ver "Nota e votos da rodada" abaixo |
| 31 🔬 | `nota-da-rodada` | Pesquisa | `votacao` | Pesquisar e testar **como calcular a nota da rodada**: tirar peso das notas ruins e dar mais às notas que mais se repetem, e talvez bonificar gols, assistências e vitória e punir gol contra. Nada definido: o dono está pensando alto. Ver "Nota e votos da rodada" abaixo |
| 32 📋 | `performance-cache` | Front | `premios-revelacao` | Telas que demoram e chegam desencontradas: `staleTime` padrão no React Query, **cache** dos dados no aparelho e `Cache-Control` imutável nos assets (`vercel.json`). Pedido do dono, 22 dez 2026. Ver "Performance, cache e limpeza do repositório" abaixo |
| 33 📋 | `limpeza-do-repo` | Back | — | Deixar o repositório mais enxuto e profissional: menos material de agentes, prints e documentação versionados, mais coisa só local. Nada sai do git sem o dono aprovar a lista. Pedido do dono, 22 dez 2026. Ver "Performance, cache e limpeza do repositório" abaixo |

### Próximas prioridades (21 nov 2026)
Entregues até aqui: as fatias 0 a 21, 23 a 25, 27 e 30, em <https://futstats-app.com.br>. Releases na `main`:

| Release | Quando | O que levou |
|---|---|---|
| `v1.0.0` | 18 nov 2026 (PR #80) | A v1: o dono entrou, instalou o app no celular e criou a pelada |
| `v1.0.1` | 19 nov 2026 (PR #83) | Workflow "Preparar homologação" (precisa estar na branch padrão) e a reserva de admin |
| `v1.1.0` | 21 nov 2026 (PR #87) | A fatia 17 `ajustes-feedback`, o backup no PostgreSQL 18 (#85) e as variáveis do Sentry no cache do build (#84). Sem migration |
| `v1.2.0` | 2 dez 2026 (PR #102) | O pacote `v1.2` abaixo (#92 a #99): correções do feedback, Recordes, Mensalistas e Avulsos, convidados e bonecos. Três migrations aditivas |
| `v1.3.0` | 17 dez 2026 (PR #109) | A fatia 25 `natal` (#106): tema natalino até 6 jan 2027, resultado de Natal para partidas a partir de 17 dez, janela de novidades e o aviso push da release. Sem migration. O aviso (R7d) foi disparado à mão no mesmo dia: 10 aparelhos, 0 falhas |
| `v1.3.1` | 19 dez 2026 (PR #113) | As fatias 30 `votos-do-craque` e 27 `resenha-aberta` (#111) e o ajuste #112 (some a linha "ainda pode publicar" do formulário de resenha). Sem migration e sem variável de ambiente nova. Deploy feito pelo dono, direto pelo PR `develop` → `main`; tag e release `v1.3.1` criados no GitHub em 19 dez 2026; sem aviso push (R7d), o dono dispensou |

**Na `develop`, aguardando a próxima release:** a 26a `premios-votacao` (#117, **com migration `premiacao_temporada`**, que
precisa rodar em produção no deploy) e os cenários `premiacao*` do workflow Preparar homologação (#118). A 26b
`premios-revelacao` está no PR #119, aguardando a revisão do dono; a release segue segurada até ela entrar. A confraternização é
em **17 jan 2027**, e a revelação precisa estar na `develop` até 14 jan. O tema de Natal acaba em 6 jan 2027 (23h59, Brasília),
sem precisar de nova release. Antes do PR `develop` → `main`, o PR de sincronização `main` → `develop`.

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
4. ✅ **Lançar para a pelada** (feito: pelada de 22 nov 2026, com duas rodadas de feedback em 24 e 30 nov): primeiro os admins testam e dão feedback (semana de 18 nov 2026),
   depois os jogadores, na pelada de 22 nov 2026 (o dono manda o link e o texto de `docs/lancamento.md`). Coletar
   feedback em 2–3 rodadas. O `docs/lancamento.md` explica como instalar o app
   no Android e no **iPhone** (no Safari: Compartilhar → Adicionar à Tela de Início; sem instalar, o iPhone não
   recebe avisos). A ideia é todo mundo ter o app com ícone na tela, como um app da loja.
   O login é só pelo Google: entra quem tem conta Google (Gmail, ou outro e-mail que tenha sido usado para criar uma).
   A pelada de 22 nov 2026 foi um sucesso: o pessoal gostou muito e abriu o app o fim de semana todo, até sem notificação.
   Nenhum bug que impedisse de fazer algo; só melhorias (24 nov 2026, abaixo e no pacote `v1.2`).
   **Em aberto do lançamento:**
   - ✅ **Correções manuais no banco de produção (feitas em 30 nov 2026, pelo orquestrador com o dono).** Na rodada 1,
     dois jogadores de linha que só tinham se cadastrado ocuparam a vaga de goleiro (os goleiros de aluguel ainda não
     tinham o link); escalação, notas, votos de Craque/Perna de Pau e presença passaram para os goleiros que de fato
     jogaram. Na rodada 2, o goleiro escalado não foi (entrou um de fora, sem cadastro): saiu da escalação e das notas, o
     outro goleiro foi para o time em que jogou de verdade e a votação, encerrada sem querer por um admin com poucos
     votos, foi **reaberta** até 1 dez 2026, 12:00. Bloco `DO` único com ensaio (`dry_run`), testado antes num banco
     local; procedimento em `docs/operacao/registro.md` ("Corrigir uma rodada à mão"). O dono avisou o grupo no WhatsApp.
     O "Sem presença" dos dois inativos que jogaram foi corrigido na `v1.2.0`.
   - **Samsung Internet no modo escuro:** a `<meta name="color-scheme">` da `v1.1.0` é uma tentativa; só o jogador do
     Samsung A26 confirma, abrindo o app com o celular em modo escuro. Sem correção, o contorno é desligar o modo escuro
     do navegador para o site (`docs/lancamento.md`). Deixado de lado por ora (dono, 12 dez 2026).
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

### Pacote `v1.2` ("gorda": um release só, decisão do dono em 30 nov 2026)
Acabou a divisão `v1.2`/`v1.3`: virou **uma v1.2 só, grande**, **publicada em produção em 2 dez 2026 (`v1.2.0`)**. O que não
entrou segue abaixo, sem marcar, como próximos itens. Cada item grande vira fatia, com spec e perguntas ao dono antes de construir. Origem: o feedback
das primeiras peladas (24 nov e 30 nov 2026), mais as ideias do dono e dos jogadores de 30 nov 2026.

**Já entregue (fatia 18 `pacote-v1-2`, #92):**
- [x] **Rolagem horizontal em 320 px** na contagem "BRANCO 0 DE 7 · 0 DE 7 PRETO" (`lineup-status.tsx`): a contagem quebra em
  duas linhas quando não cabe (também em 360 px).
- [x] **Histórico não depende de "ativo"** (bug): a partir de `IN_PROGRESS` a presença vem só da `Attendance`.
- [x] **"Encerrar votação?" avisa quantos votaram:** "Só X de Y votaram. Encerrar mesmo assim?" (incidente de 29 nov 2026).

**Descartado:**
- ~~Ranking com mínimo de 2 rodadas~~ (dono, 30 nov 2026): fica em **3 rodadas**. Só mudaria algo a partir da 3ª rodada encerrada.
- ~~Manter inativos no ranking~~: a regra "inativos ficam fora" continua; o item **B** abaixo redefine quem aparece.

#### A. Ajustes pequenos (sem migration)
- [x] **A1. Textos da votação** (dono, 30 nov 2026): algumas frases ficaram fora do critério que o pessoal usa para votar. Exemplo:
  a nota 7 mostra "Jogou muito" (`rating-phrase.ts`, faixa 7 a 8), mas para o grupo o 7 é "fez o dele, jogou mais para bem do
  que para mal", ainda não "jogou muito". Rever as faixas e todas as frases da votação, da carta "Sua nota" e do pacote.
  Proposta inicial (a validar com o dono): 0 a 3 "Dia pra esquecer", 3,5 a 5 "Ficou devendo", 5,5 a 6 "Jogou normal",
  6,5 a 7 "Fez o seu", 7,5 a 8 "Jogou bem", 8,5 a 9 "Jogou muito", 9,5 "Monstro", 10 "Lendário". Só texto, sem regra.
- [x] **A2. Elenco mostra a nota atual** (dono, 24 nov 2026): hoje o Elenco mostra a `initialRating` e todos ficaram com 6 depois
  da 1ª rodada. Passa a mostrar a **nota de referência** (a mesma do seletor de times e da lista de presença: média das 5 últimas rodadas; o Ranking mostra a média de **todas** as rodadas, então as duas só batem para quem tem até 5 jogos). A
  `initialRating` continua como ponto de partida que completa as rodadas que faltam, editável pelo admin, com nome e
  explicação ajustados na tela. Precisa de desenho (card do Elenco e edição) e do `CONTEXT.md`.
- [x] **A3. Card de presença do Feed: separar Jogadores e Goleiros.** Hoje, quando os goleiros confirmam, os jogadores sobrepõem o
  ícone de goleiro. **A discutir** o desenho (dois grupos no card?).
- **A4. Botão "Reabrir votação"** (decisão a tomar): quem pode, por quanto tempo depois de fechar, o que acontece com o pacote
  já aberto e com o aviso. Hoje se reabre à mão no banco (`docs/operacao/registro.md`).

#### B. Mensalistas, Avulsos e Inativos (migration em `Membership`)
Hoje só existe ativo/inativo, e o dono usava "inativo" para quem joga de vez em quando e não paga o mensal (por isso saíram do
ranking). Modelo novo, **aprofundado em 30 nov 2026**:
- **Mensalista** (ativo): **aparece no ranking** e tem prioridade na lista de presença.
- **Avulso** (ativo): joga direto, não paga mensal, paga depois e **não aparece no ranking**. *Ideia que veio de um jogador e
  que o dono achou boa, a validar:* isso motiva a virar mensalista (depois do lançamento, algumas pessoas quiseram entrar no
  mensal só para entrar na brincadeira). Perguntas: o avulso vê sua nota e suas estatísticas no Perfil? aparece em "Recordistas"
  (D)? entra nas escolhas de Craque e Perna de Pau normalmente?
- **Inativo** (de verdade): quase nunca vai, **não recebe notificação**, fora do ranking. Os admins o chamam à mão se faltar gente.
- **Fluxo da confirmação** (melhoria menos importante; dono, 30 nov 2026): **configurável pelo admin da pelada**, sem dia da semana
  fixo (o exemplo da pelada piloto é domingo 17:30, lista lançada na segunda e prioridade dos mensalistas até a quinta, mas cada
  grupo tem os seus dias). Duas configurações do grupo: **"Prioridade dos Mensalistas até: X"** e **"Abrir para Avulsos e
  Convidados: X"**. Depois dessa data os mensalistas ainda confirmam, e a lista passa a aceitar avulsos e convidados.
  Perguntas: X é um dia e hora da semana ou "tantos dias antes da pelada"; a abertura é automática (o despertador de 30 em 30
  minutos já existe) ou o admin abre à mão; só abre se faltar gente (qual é "gente suficiente"? 14 ou o formato da rodada)?
  Vale lista de espera?
- Perguntas gerais: avisos de push por tipo; como fica quem hoje é inativo e jogou; como o admin muda o tipo; goleiro contratado é
  um tipo à parte ou segue a flag `isHiredGoalkeeper`; migration em `Membership` e contrato `shared`.
- [x] **Parte 1** entregue na fatia `tipos-de-jogador` (#21): tipos Mensalista/Avulso, interruptor do grupo "Avulsos aparecem no
  ranking" (padrão desligado), membro novo nasce Avulso, Elenco em três seções, aviso do avulso no Ranking. Regras em `CONTEXT.md`
  e [`specs/tipos-de-jogador.md`](specs/tipos-de-jogador.md).
- [ ] **Parte 2**: fluxo da confirmação por tipo (fatia #22 `confirmacao-por-tipo`).

#### C. Convidados (goleiro e jogador de última hora) (migration: membro sem conta)
Dono, 30 nov 2026: quando o goleiro desconfirma e entra alguém de fora, hoje o time fica sem goleiro no app ou se improvisa um
jogador na vaga (foi o erro da rodada 1). Em vez do "usuário Goleiro genérico", um **botão "Adicionar convidado"** para o admin
que está **montando os times**, para acabar com os quebra-galhos:
- O admin cadastra o convidado na hora (nome, posição ou goleiro), sem login; ele entra na escalação e **recebe nota e
  estatística** como os outros.
- **Vincular depois:** se o convidado passar a jogar mais vezes e entrar com o próprio login, o admin (ou o convite) **liga a
  conta dele ao convidado que já existe**, e ele leva consigo as notas e as estatísticas das partidas anteriores.
- Mexe em `Membership` (membro sem `User`; vínculo depois) e no ranking de goleiros. Perguntas: o convidado aparece no ranking
  e nos Recordistas? recebe voto de Craque? como o admin escolhe a quem vincular (apelido? convite com código?); e o que fazer se
  o convidado vira Mensalista ou Avulso (B).
- [x] **Entregue** na fatia `convidados` (#23): botão "+ Convidado" na montagem dos times, seção Convidados no Elenco e vínculo
  pelo link `/vincular/<código>`. Regras em `CONTEXT.md` (Convidado) e [`specs/convidados.md`](specs/convidados.md).

#### D. Recordistas: Artilheiro, Garçom, Paredão e companhia
Dono, 30 nov 2026: **faltou o Artilheiro e o Garçom.** Uma seção nova no Ranking (o nome "Recordistas" é só um exemplo) com as
colocações: **Artilharia, Garçom** (assistências), **Paredão** (goleiro que menos sofreu gols), **mais vitórias, mais Craques
(MVPs)** e o que mais fizer sentido. Os principais (**Artilheiro, Garçom, Paredão**) viram **selo ao lado do jogador** em alguns
lugares (ranking, escalação, cartas). Os dados já existem (lances da rodada e estatísticas do Perfil); o trabalho é de tela e de
consulta, sem migration. Perguntas: geral ou também por mês; empate e mínimo de jogos; onde cada selo aparece; relação com
os acessórios (E2).
- [x] Entregue na fatia `recordistas` (#20): aba **Recordes** no Ranking com 5 recordes (Artilharia, Garçom, Paredão por jogo,
  Mais vitórias, Mais Craques; empate compacto, rostos lado a lado) e selos de Artilheiro, Garçom e Paredão na linha do Ranking, na figurinha e
  no Perfil. Regras em `CONTEXT.md` e [`specs/recordistas.md`](specs/recordistas.md).

#### E. Mais personalização dos Bonecos (e gamificação)
Dono, 30 nov 2026. Precisa de planejamento antes de virar fatia (mexe no contrato `avatar`, hoje com cor da pele, estilo e cor do cabelo, **colunas de `Membership`: logo precisa de migration**, e só entra com o `schema.prisma` livre):
- [x] **E1. Barba/bigode e camiseta de times** ✅ entregue na fatia `bonecos-v1-2` (#24) (a antiga ideia das "Camisetas no Perfil"): o jogador escolhe no **Perfil** a camiseta
  do seu bonequinho, com as cores clássicas dos times brasileiros. Nas telas em que a cor é a do **time** (VS, montagem, placar:
  Branco x Preto) a camiseta pessoal **não pode aparecer**, senão confunde os times. Perguntas: lista de cores (e se a
  preta e branca precisa de cuidado), onde aparece (Perfil, ranking, cartas, feed), se é por jogador ou por grupo.
- **E2. Acessórios, junto com a gamificação:** acessórios que se **conquistam**, como troféus. Exemplos do dono: jogou X partidas
  ganha tal acessório; **primeiro lugar do ranking pode usar a Coroa**; fez 5 hat-tricks; ganhou X Craques. Depende de **D**
  (as estatísticas) e de E1. Perguntas: a lista de conquistas e dos acessórios; o acessório "de posição" (a Coroa) vale só
  enquanto o jogador está em 1º? onde aparece; precisa de tabela de conquistas (migration).

#### F. Lançar gols, assistências e placar durante o jogo
Os admins pediram, para não ter que lembrar de quem foi a assistência: com o rodízio ligado, quem está fora esperando a vez anota
o gol, quem fez a assistência e mexe no placar. Hoje o jogador lança os próprios lances na resenha pós-jogo e o admin lança os de
todos. Perguntas: quem pode lançar e para quem; quem mexe no placar; como corrigir; como fica o registro de auditoria. Aproveita
o canal SSE da `jogo-ao-vivo`, para todo mundo ver na hora. Alimenta o **D**.

#### Estado e próximos passos (12 dez 2026)
Limite de **duas equipes ao mesmo tempo** (o plano de uso do dono é apertado: já bateu o teto duas vezes) e **um dono do
`schema.prisma` por vez**. A `v1.2.0` está em produção; `main` e `develop` estão com o mesmo conteúdo.

**Entregue na `v1.2.0`:** fatia 18 (#92), onda 1 (#94 `ajustes-v1-2`, #95 `recordistas`), a parte 1 da onda 2 (#96
`tipos-de-jogador`, migration `20261130230732_tipos_de_jogador`), os bonecos com barba e camiseta (#98 `bonecos-v1-2`, migration
`20261202213938_avatar_barba_camiseta`) e os convidados (#99 `convidados`, migration `20261202223000_convidados`: `userId` opcional e
`claimCode`). As três migrations são aditivas e foram aplicadas no deploy.

**Candidatos à próxima implementação** (o dono escolhe; a ordem abaixo é a recomendação do orquestrador):

| # | Item | Migration | Tamanho | Por que agora / dependências |
|---|---|---|---|---|
| 1 ✅ | **C. Convidados** (entregue: `convidados`, #99) ("Adicionar convidado" na montagem dos times, com vínculo posterior ao login) | sim (`Membership` sem conta) | grande | Acaba com os quebra-galhos das rodadas 1 e 2. Depende de B parte 1 (já feita). Dona do schema. |
| 2 | **A4. Reabrir votação** (admin, por um prazo depois de fechar) | pequena (um valor novo no registro de auditoria) | pequeno | Evita repetir o incidente de 29 nov sem mexer no banco à mão. Falta o dono decidir: quem, por quanto tempo, o que acontece com o pacote e o aviso. |
| 3 | **B parte 2: confirmação por tipo** (fatia 22) | sim (configuração no grupo) | médio | Prioridade dos mensalistas até X e abertura para avulsos e convidados em X, configuráveis pelo admin. Melhor depois do C, porque o convidado entra no fluxo. |
| 4 | **F. Gols, assistências e placar ao vivo** | provavelmente não | grande | Os admins pediram; muitas regras de produto (quem lança, quem mexe no placar). Pode rodar junto de uma fatia com migration. |
| 5 ✅ | **E1. Barba/bigode e camiseta de times** (entregue: `bonecos-v1-2`) | sim (enums do boneco em `Membership`) | médio | Só depois do schema livre; precisa de arte em pixel e de escolhas do dono. |
| 6 | **E2. Acessórios e gamificação** | sim (conquistas) | grande | Depois de E1 e D (já feito). |

Restam: **A4** (decisão do dono), **#22 confirmação por tipo**, **F placar ao vivo** e **E2 acessórios**. Pares que cabem juntos nas
duas vagas: **F + um item com migration** (#22, A4 ou E2). Dois itens com migration ao mesmo tempo só com o rebase do
`schema.prisma` combinado (foi o caso do C com o E1, sem problema).

**Anotações para depois (dono, 2 dez 2026):**
- **Verificação geral de nomes e apelidos cortados em telas de 320 px.** O QA do #98 viu o apelido "LUQUINHA" cortado no card de
  reserva da montagem (anterior à fatia). Fazer uma varredura de todas as telas com apelido de até 10 letras, em 320 px, e corrigir
  de uma vez, em vez de caso a caso.
- **Convidados:** com os times publicados, o convidado entra confirmado, mas o admin precisa despublicar para escalá-lo (como o app
  já pede para mexer nos times). O dono aprovou assim por enquanto; ajustar se a usabilidade pedir.

**Em aberto depois do release da `v1.2.0`:**
- [x] Ajustar no Elenco quem é **Avulso** (todos os membros antigos viraram Mensalista na migration). Quem hoje está Inativo
  e for reativado sem trocar o tipo **entra no ranking**.
- [ ] **Despertador atrasado:** o cron pede de 30 em 30 minutos, mas em 8 a 12 dez 2026 o GitHub disparou só 2 a 3 vezes
  por dia. A votação pode fechar bem depois do prazo se ninguém abrir o app. Pesa também no desenho da fatia 22 (abertura
  automática da lista).

### Performance, cache e limpeza do repositório (fatias 32 e 33)
Conversa de 22 dez 2026, no meio da 26b. O dono relatou telas que "demoram e vêm desincronizadas" e vai pôr mais animações. O
orçamento de desempenho que vale para toda fatia está em [`02-arquitetura.md`](02-arquitetura.md#desempenho-cache-e-limites).

**Medido em 22 dez 2026** (pesquisa só de leitura):
- O Render gratuito dorme: o primeiro pedido em produção levou **42,5 s**.
- O workflow Despertador roda cerca de 4 vezes por dia, e não 48 (o agendamento do GitHub é por melhor esforço).
- Quase todas as consultas do React Query usam `staleTime` 0, e não há cache guardado no aparelho.
- Os assets da Vercel saem sem `Cache-Control` imutável.
- O pedaço `contracts` do bundle tem pouca folga (36,3 de 40 kB na 26b).
- O repositório pesa mais de 100 MB, quase tudo PNG em `docs/design`, e cresce a cada álbum de prints.
- Neon, Render e GitHub estão com folga nos limites (Neon em 22% do compute).

**`performance-cache` (32), depois da 26b:** `staleTime` padrão e principalmente cache, mais os headers no `vercel.json`. A
cascata de pedidos da tela de Resultado não é prioridade (o dono: "é de boa").

**Ideia do cache dos dados** (conversa de 22 dez 2026; é o ponto de partida da investigação, **não é spec**):
- O que incomoda o dono não é o Render acordando, e sim telas em que nada mudou serem buscadas de novo.
- **Abrir na hora e se corrigir sozinho:** mostrar o que está guardado no aparelho e conferir por trás. É a direção que o
  dono quer.
- **Prazo sem perguntar** (por exemplo, alguns minutos no Ranking, Recordes e Histórico): em aberto. Não dispara pedido
  periódico, só evita o pedido ao reabrir a tela dentro do prazo; o dono não gostou muito e decide depois.
- Jogo, presença e votação continuam sempre atualizados; o que o próprio usuário faz descarta na hora as cópias afetadas.
- Sem Redis e sem aviso novo do servidor por enquanto.
- **A fazer:** uma equipe investiga a fundo e mapeia, tela por tela, o que entra em cada grupo, antes de implementar.

**`limpeza-do-repo` (33), fatia separada, em sessão dedicada:** evitar Git LFS; não reescrever o histórico sem perguntar; o
que for harness (`.claude/`, `.codex/`, `.harness/`, `.agents/`) sai pela branch `feature/plugin-harness`. O Codex deixou de
ser usado, e o harness dele entra na limpeza.

**Em aberto:**
- Render Starter (US$ 7/mês): o dono ainda vai ver quanto investir. A alternativa é um ping externo só na janela da pelada,
  nunca 24 h (o plano gratuito dá 750 h por mês para os dois serviços juntos).
- Despertador e votações vencidas: nunca deu problema; olhar sem gastar muito tempo.

### Edição de fim de ano (Natal e confraternização)
Ideia do dono (15 dez 2026), **ajustada no mesmo dia**: a confraternização, que era no domingo 20 dez, **passou para meados de jan 2027**
(falta de tempo para organizar; data a marcar). O Natal continua no fim do ano. Só registrado: o dono detalha melhor quando for
implementar, então **nada abaixo é spec**; o que não veio dele está marcado como proposta.

- ✅ **`natal` (fatia 25):** em produção desde 17 dez 2026 (`v1.3.0`, PR #106). Design conversado com o dono (16 e 17 dez):
  data fixa até 6 jan, sem interruptor do admin, gorro dentro do desenho, fundo Noite com vermelho para todos, o presente no lugar do
  pacote, Bom Menino e o duende Estraga-Natal (um vilão de Natal original, sem personagem de terceiros) nos resultados de partidas a
  partir de 17 dez, figurinha de Natal, cenário extra, janela de novidades com o Papai Noel e aviso push da release à mão. Spec:
  `docs/specs/natal.md`. A janela de novidades é o modelo para as próximas releases (trocar o conteúdo e o id).
- **`melhores-do-ano` (fatia 26), nova versão:** como o app tem **poucos dados (desde 22 nov 2026)**, a premiação se divide em duas, e
  as duas se misturam no fim:
  1. **Prêmios dos dados do app:** Artilheiro, Garçom, Paredão, Mais vitórias, Mais Craques e Melhor nota, com as regras dos Recordes
     (sem Perna de Pau, como o dono já decidiu).
  2. **Prêmios por votação do grupo:** uma semana antes da confraternização abre uma **votação** para melhor meio-campo
     e outras categorias (a definir).
  3. **Consolidação:** com o resultado da votação, monta-se o **time da temporada** e entregam-se os prêmios individuais, misturados com
     os que saíram dos dados do app, numa revelação só.
- **Propostas a validar:** a revelação no estilo do pacote do Craque; o time da temporada na formação do app (1-2-3-1, um goleiro);
  a votação com prazo, como a da rodada; resultado gravado ao encerrar a votação; reaproveitável a cada temporada. Provavelmente são
  **duas fatias** (a votação dos prêmios e a revelação), a decidir ao especificar.
- **Perguntas para quando for implementar:**
  - Quais categorias a votação tem.
  - Quem vota e quem pode ser votado (convidados, avulsos e inativos?).
  - É um voto por categoria?
  - Qual o prazo da votação, e quem a abre (o admin à mão ou sozinha; o despertador está atrasado).
  - Como desempatar.
  - O que fazer se votar pouca gente.
  - "Melhor nota" é a média de todas as rodadas ou a de referência (as 5 últimas).
  - Convidados e avulsos entram nos prêmios dos dados.
  - A data da confraternização, para marcar os prazos.
- **Retrospectiva do ano** (pedido do dono, 16 dez 2026, no teste do `natal`): uma retrospectiva no estilo das do Spotify e do
  YouTube (o seu ano na pelada, em telas que passam). Fica para depois, junto do `melhores-do-ano`; nada definido.
- **Ligação com as temporadas:** a premiação é o **fechamento da Temporada 1 (2026)** (ver "Temporadas"). Vale especificar as duas juntas.
- **Limites:** duas equipes ao mesmo tempo. As fatias não mexem no `schema.prisma` a princípio (a votação dos prêmios pode pedir
  tabelas novas, a confirmar). Cortar o que não couber no prazo (acessórios novos, por exemplo, ficam com a E2).

### Nota e votos da rodada (fatias 30 `votos-do-craque` e 31 `nota-da-rodada`)
Pedidos do dono (15 dez 2026), vindos dos jogadores. Só registrado: o dono está **pensando alto**, então **nada abaixo é definitivo**;
o que não veio dele está marcado como proposta.

- ✅ **`votos-do-craque` (30), pequeno** (entregue em 17 dez 2026, em produção na `v1.3.1`: placa "Votos de Craque" no resultado e "X de Y votos" no Histórico, só o Craque, sem migration; spec `docs/specs/votos-do-craque.md`): mostrar **quantos votos o Craque da rodada recebeu**. Hoje o resultado diz quem foi o Craque, mas
  não o tamanho da vitória. Os votos já são guardados (cada voto aponta o Craque e o Perna de Pau), então a proposta é sem migration.
  Perguntas: onde aparece (resultado, carta do pacote, Histórico); o mesmo vale para o Perna de Pau (os Recordes escondem os Pernas de
  Pau de propósito); mostra "X de Y votos".
- **`nota-da-rodada` (31), pesquisa:**
  - **Como é hoje:** a nota é a **média aparada**: com 4 notas ou mais descarta a maior e a menor, e com 3 ou menos é média simples
    (`roundScore`). Foi decidido assim por ser um grupo de confiança ("a média aparada basta").
  - **O que aconteceu:** na última rodada o Craque era claro, mas a nota dele ficou muito baixa, porque na resenha alguém deu uma nota
    baixa. O corte só descarta **uma** nota baixa; duas ou mais passam.
  - **Parte A, o peso das notas ruins:** reduzir o efeito delas e dar mais peso às **notas que se repetem mais**. Opções para pesquisar
    (do orquestrador, nenhuma escolhida): mediana; descartar mais notas quando há muitos votos; média ponderada pela frequência da
    nota; limitar o quanto uma nota pode se afastar do grupo.
  - **Parte B, bônus e punição:** bonificar a nota de quem fez **gols e assistências** e de quem **ganhou**, e punir quem fez **gol
    contra**. O domínio do Cartola já tem pontos por esses lances (`cartolaPoints`), uma fonte de regras. Risco: quem vota já pesa os
    gols, então o bônus pode contar duas vezes.
  - **Método proposto:** testar com as **rodadas reais**, comparando a nota e o ranking de hoje com os das alternativas (uma
    simulação, como se fez com o seletor de times). Os parâmetros ficam como configuração com valor padrão no `domain`. O dono
    decide.
  - **Perguntas:** vale só daqui para a frente ou recalcula as rodadas já fechadas; o bônus entra na nota da rodada (e então no
    ranking e na nota de referência do seletor) ou só no ranking; a regra é igual para goleiro e jogador de linha. A nota da rodada
    alimenta o ranking, a referência do seletor e o Cartola, então qualquer mudança é grande.

### Resenha aberta aos jogadores (fatia 27 `resenha-aberta`)
✅ Entregue em 17 dez 2026 (PR #111, junto com a `votos-do-craque`; em produção na `v1.3.1`, 19 dez 2026, com o ajuste #112 que tirou do formulário a linha "ainda pode publicar"): todo jogador escreve, 2 por dia (dia de Brasília, apagadas contam), admin sem limite e moderando, push a cada resenha nova, compartilhar de todos. Spec `docs/specs/resenha-aberta.md`; o texto abaixo é o registro de antes.

Pedido do dono (15 dez 2026), que veio dos jogadores: hoje **só o admin escreve, edita e apaga resenha** no Feed (decisão da fatia
`feed`: "só admin escreve", sem moderação além do admin apagar), e os jogadores reclamaram. Passa a valer: **qualquer jogador pode
criar resenha**. Aqui "resenha" é o post do Feed, não a fase "Hora da Resenha" da rodada. Só registrado: o dono detalha quando for
implementar, então **nada abaixo é spec**; o que não veio dele está marcado como proposta.

- **Como é hoje:** `POST /groups/:groupId/posts` é só de admin (`canManagePost`); o card mostra o selo ADMIN; "Nova resenha" e o "⋯"
  (editar, apagar, compartilhar no WhatsApp) só aparecem para admin; o jogador só reage e comenta. Reação e comentário já são de todos.
- **Propostas a validar:** o jogador escreve a resenha com as mesmas regras de hoje (título opcional de até 60 caracteres, texto de
  até 1000); edita e apaga **só a própria**; o admin continua podendo editar e apagar qualquer uma, como moderador; o selo ADMIN fica
  só em quem é admin; a auditoria (`AuditLog`) já registra resenha e segue igual.
- **Perguntas para quando for implementar:** o jogador pode compartilhar a própria resenha no WhatsApp; quem não é mensalista
  (avulso) e o convidado escrevem (o convidado não tem conta, então não); algum limite contra excesso (por dia ou por pessoa) ou
  o grupo é de confiança; sai aviso (push) quando alguém publica; a futura "resenha-enquete" (ver "Depois do lançamento") continua só
  do admin; o admin pode travar o recurso no grupo.
- **Impacto:** muda uma regra do domínio do Feed (`canManagePost`, `CONTEXT.md` e o spec do `feed`), a rota e a tela, sem migration a
  princípio. Pequeno.

### Temporadas (fatia 28 `temporadas`)
Ideia do dono (15 dez 2026): a cada virada de ano **a temporada reinicia**, para a jornada toda caber dentro de um ano e ser mais justa.
Reinicia as **notas e todas as estatísticas**, mas **sem jogar nada fora**: as anteriores ficam guardadas e separadas ("2026,
Temporada 1", "2027, Temporada 2"), e **cada pelada tem as suas** (uma pelada que começa em outro ano começa na sua Temporada 1).
Só registrado: o dono detalha quando for implementar, então **nada abaixo é spec**; o que não veio dele está marcado como proposta.

- **Como é hoje:** o Ranking, os Recordes e o Perfil contam **todas as rodadas encerradas do grupo, desde o início**. Não existe
  temporada no app. Os docs deixavam isso "para o Cartola (v1.1)" e o `docs/04-cartola.md` falava em temporada por **semestre**; o dono
  decidiu **ano**.
- **Propostas a validar:**
  - Temporada = **ano civil** (1 jan a 31 dez, horário de Brasília), numerada em sequência por pelada, automática (sem botão).
  - A rodada pertence à temporada pela **data marcada dela**.
  - Reiniciam: média e posição do **Ranking**, os **Recordes** e os **selos**, as estatísticas do **Perfil** na temporada.
  - O **Histórico** de rodadas continua inteiro.
  - Um seletor de temporada no Ranking, nos Recordes e no Perfil, abrindo na atual; as anteriores ficam só para leitura. O Perfil
    mostra também a **carreira** (todas as temporadas somadas).
  - O mínimo de 3 rodadas se aplica dentro da temporada, então janeiro começa com "Poucos jogos", como a pelada nova.
  - **Sem migration a princípio:** a temporada sai da data da rodada, sem tabela. Vantagem: dá para publicar **depois** da virada e
    fatiar 2026 e 2027 de trás para frente. Só o "fechamento congelado" da temporada (prêmios gravados) pode pedir uma.
- **Decidido pelo dono (15 dez 2026):** a **nota de referência** (média das 5 últimas rodadas, a que o seletor de times, o card de
  equilíbrio e a lista de presença usam) **não reinicia**: a temporada nova **puxa a estimativa da anterior**. Reinicia só o que é
  competição (ranking, recordes, selos e estatísticas). Sem isso, em janeiro todo mundo voltaria à nota inicial e os times sairiam
  piores.
- **A discutir depois (o dono quer conversar):** como fica a **nota inicial** (`initialRating`) e o resto da nota na virada.
  - A janela das 5 últimas rodadas passa por cima da virada (em janeiro ela usa rodadas de dezembro) ou a estimativa congela no fim
    da temporada e vai sendo substituída aos poucos?
  - O que a nota inicial vira para quem é novo na temporada nova, e o admin pode ajustá-la como hoje (Elenco)?
  - Ela é reescrita na virada com a referência final da temporada anterior?
  - A média do Ranking nasce zerada, mas a estimativa não: como mostrar as duas sem confundir (o Elenco já mostra a de referência)?
  - O mínimo de 3 rodadas com nota continua só dentro da temporada?
- **Outras perguntas:** rodada marcada em dezembro e encerrada em janeiro conta em qual temporada; o admin pode mudar o recorte
  (semestre) ou é sempre o ano; conquistas por temporada (Campeão da Temporada, a Coroa da E2); o preço do Cartola reinicia (o
  Cartola ainda nem começou).
- **Ao implementar, atualizar:** `docs/specs/ranking.md` ("temporada entra com o Cartola"), `CONTEXT.md` (Ranking pela nota) e
  `docs/04-cartola.md` (semestre vira ano).
- **Prazo:** não precisa ser antes de 1 jan 2027, pela proposta de derivar da data. Antes é melhor, para o ranking de janeiro já
  nascer separado. Tamanho: médio. Depende só de `recordistas` (a base dos Recordes) e conversa com a `melhores-do-ano`.

### Mais peladas (fatia 29 `multi-pelada`)
Pedido do dono (15 dez 2026): a primeira pelada foi muito bem (poucas reclamações e boas ideias), então ele quer levar o app para **outras
peladas até o fim do ano**. A primeira é uma em que ele também joga e que tem **jogadores que já estão na pelada atual** (a mesma conta
Google nas duas). Por enquanto é **manual**: o dono cria a pelada e passa o convite. Só registrado: o dono detalha quando for
implementar, então **nada abaixo é spec**; o que não veio dele está marcado como proposta.

- **Em duas etapas:** (1) implementar as lacunas e testar no **staging** (homologação); (2) só depois o **teste real, em produção**,
  com as pessoas da outra pelada.
- **Já funciona** (lido no código, ainda não visto em tela): cada pessoa tem uma ficha por pelada (apelido, posição, nota inicial, boneco
  e papel próprios); toda rota confere a ficha do grupo e dá 404 para quem não é de lá; há testes de integração com dois grupos; o Perfil
  tem "Pelada que o app mostra" (a escolhida fica salva no aparelho); o cache da tela separa os dados por pelada; o aviso push traz o
  nome da pelada e abre já nela; quem já está numa pelada entra noutra pelo link de convite; o "Preparar homologação" só recria a
  "Pelada de Demonstração".
- **Lacunas a tratar** (proposta): o nome da pelada atual só aparece no Perfil, então dá para esquecer em qual se está; não há caminho
  no app para **criar ou entrar em outra pelada** (a tela de criar só abre sozinha para quem não tem nenhuma; era o "Segundo grupo" do
  Futuro); quem está nas duas recebe os avisos das duas, diferenciados só pelo nome.
- **Roteiro de teste no staging** (proposta): dois usuários e duas peladas; trocar de pelada no meio de uma tela; abrir por URL uma
  rodada da outra pelada (deve dar 404); o mesmo apelido nas duas; rankings, Recordes e Histórico separados; avisos das duas; entrar por
  convite já estando em outra. Rodado em tela, com console limpo.
- **A conferir antes de passar o convite a gente de fora:** o login do Google (`docs/deploy.md`, 6.3: com a tela de consentimento em
  **Testing** só entra quem estiver na lista de até 100 e-mails; o "Publish app" libera qualquer conta Google, e o convite continua
  decidindo quem entra na pelada; **não está confirmado** em qual estado ela está, e só o dono vê isso no console do Google); o uso
  dos planos grátis (ver "Monitorar os limites"); o backup, que já cobre todas as peladas; e quem recebe os problemas (hoje o dono).
- **Fora do escopo agora:** cadastro aberto de pelada, planos e preços (ver "Produto e negócio").

### Produto e negócio (para pensar mais para frente)
O feedback da primeira pelada foi tão bom que o dono quer **repensar o app como produto**, talvez um negócio (a ideia inicial era não
lucrar). Fica **para depois**, sem prazo; por enquanto tudo é manual (o dono cria a pelada e passa o convite). A pensar:
- **Quem pode entrar e quem pode criar pelada** (hoje qualquer conta Google cria), e como é o cadastro.
- **Preço e planos.** Ideia do dono: um **plano grátis para qualquer pessoa**, com mais funcionalidades conforme o plano.
- **Marketing** e como as peladas ficam sabendo do app.
- Anotações do orquestrador, a validar: termos de uso (só existe a página de privacidade); o direito de pedir exclusão de dados
  contra a regra "jogador nunca é apagado, só desativado" (não é parecer jurídico); limite contra criação de pelada em massa;
  moderação com a resenha aberta (fatia 27); custo dos serviços por pelada; a Fase 5 (Cartola) e a Fase 6 (pagamentos de
  mensalidade) como base de funcionalidades pagas.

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
| Camisetas no Perfil | Passou para o pacote `v1.2` (item **E1**, junto com barba/bigode e acessórios) | Dono, 21 nov 2026 |
| Monitorar os limites dos serviços grátis | Passo a passo em `docs/operacao/` para ver o uso do Render (750 h/mês por workspace, e o app cai se acabar), do Neon (100 CU-horas e 1 GB por projeto; `prod` e `dev` dividem a cota) e da Vercel, e um lembrete mensal. Se a produção chegar perto das 750 h, passar só a API de produção para o plano pago do Render | Dono, 1 dez 2026 |
| Produto, planos e marketing | Repensar o app como produto: quem entra, quem cria pelada, cadastro, preço e planos (grátis para qualquer um e mais funcionalidades conforme o plano), marketing. Ver "Produto e negócio" acima | Dono, 15 dez 2026 |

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
- [x] **Lançar para a pelada**, coletar feedback em 2–3 rodadas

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
- Segundo grupo (sua outra pelada), com "Criar outra pelada" para quem já está num grupo (passou para a fatia 29 `multi-pelada`)
- App nativo (Expo), se o PWA não bastar
