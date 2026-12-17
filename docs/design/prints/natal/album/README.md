# Álbum da fatia `natal` (QA, voltas 1 e 2)

Prints do app real (web `:5273`, banco `fut_stats_natal`), cada um num contexto de navegador próprio. "No período" =
relógio do aparelho em 16 dez 2026; "depois" = `page.clock` em 8 jan 2027. Login de dev: Carlão (admin) e Diegão
(jogador, em VS e votação). VS, votação e a tela do jogo vieram de uma rodada de teste (nº 10), apagada no fim.

**Volta 2** (commits 88fc63c e 4aee4f6): refeitos os prints de desktop (o chão agora só atrás da barra de abas),
`sobreposicao-chao-desktop.png` (mostrando o certo) e o fim da abertura com "CARTAS DO PRESENTE". Os prints de
desktop de VS e votação vêm de uma nova rodada de teste nº 10 (em votação, deixada no banco para o dono testar):
`vs-desktop.png` mostra os times escalados dela em `/rodadas/<id>/times`.

## Na ordem do fluxo

| Print | Cenário | O que olhar |
|---|---|---|
| `c09-feed-natal.png` | C9, C22 | Fundo Noite com holofote vermelho, faixa do topo (pelúcia e pisca-pisca), selo "FELIZ NATAL!" ao lado do título, neve assentada no aviso grande, ícone do presente e tecla "ABRIR PRESENTE", gorro no avatar, mini gorro na aba Feed |
| `c09-feed-fim-arvore-390.png` | C9, C17 | Árvore e presentes depois da última resenha; reações 12×12 com gorrinho, OSS! sem gorro |
| `feed-320.png` | C15, C18 | 320 px: selo quebra para a linha de baixo do título, inteiro |
| `c18-selo-320.png` | C18 | Recorte do topo em 320 px: selo "FELIZ NATAL!" sem corte |
| `feed-desktop.png` | C15 | Desktop (volta 2): faixa em toda a largura; chão só atrás da barra de abas (390 px, centralizado) |
| `c10-gramado-salvo-390.png` | C10 | Com "gramado" salvo no aparelho, o fundo é o Noite com vermelho (o `localStorage` segue "gramado") |
| `c14-reduzir-movimento-390.png` | C14 | Reduzir movimento: neve parada, pisca-pisca aceso e parado (0 animações natalinas) |
| `c17-reacoes-natal-390.png` / `c17-reacoes-depois-390.png` | C17 | Reações com gorrinho no período e sem depois; nomes e contagens iguais |
| `c12-presenca-390.png`, `presenca-320.png`, `presenca-desktop.png` | C12, C15 | Presença da rodada 9: gorro nos rostos; sem neve assentada; tecla amarela livre |
| `c12-montagem-390.png`, `montagem-320.png`, `montagem-desktop.png` | C12 | Montar times (admin): gorro nos bonequinhos; tecla "Gerar times" livre |
| `c12-times-390.png`, `times-320.png`, `times-desktop.png` | C12, C15 | Times sem escalação: mini gorro na aba VS, tecla amarela "Montar times" livre |
| `c12-vs-390.png`, `vs-320.png`, `vs-desktop.png` | C12 | VS publicado: gorro nos bonequinhos 8×12 e nos rostos do campo |
| `decisao-jogo-sem-faixa-390.png` | Decisão | Tela do jogo sem a faixa do topo (neve e chão ficam) |
| `c12-votacao-390.png`, `votacao-320.png`, `votacao-desktop.png` | C12 | Votação: gorro no rosto de quem recebe a nota; controles livres |
| `c12-pacote-390.png`, `pacote-320.png`, `pacote-desktop.png` | C12, C19 | Abertura no período: o presente fechado, etiqueta CRAQUE / RODADA 8 |
| `c19-presente-fechado-390.png` | C19, C22 | Presente fechado ("Abrir o presente da rodada 8"; "Toque para abrir" igual) |
| `c19-presente-abrindo-120ms-390.png`, `c19-presente-abrindo-650ms-390.png` | C19 | Presente tremendo (mesma animação `pack-shake` de hoje; depois `pack-flap`, `pack-light`, `pack-burst`) |
| `c19-presente-final-390.png`, `c19-presente-final-320.png`, `c19-presente-final-desktop.png` | C19, Decisão | (volta 2) As mesmas cartas de hoje, na mesma ordem (Craque, Perna de pau, sua carta) com gorro, sob o título "CARTAS DO PRESENTE" (a seção se chama "Presente da rodada 8" no leitor de tela) |
| `c21-presente-reduzido-fechado-390.png`, `c21-presente-reduzido-final-390.png` | C21 | Reduzir movimento: caminho curto, sem tremer nem girar |
| `c13-compartilhar-natal.png` / `c13-compartilhar-depois.png` | C13 | Imagem de compartilhar do Craque com gorro no período e sem gorro depois |
| `c12-resultado-390.png`, `resultado-320.png`, `resultado-desktop.png` | Decisão | Página do resultado: "Abrir o presente de novo" |
| `c12-ranking-390.png`, `ranking-320.png`, `ranking-desktop.png` | C12, C15, C17 | Neve assentada fora do card VOCÊ, gorro nos rostos e nos selos de recorde |
| `c12-perfil-390.png`, `perfil-320.png`, `perfil-desktop.png` | C12, C15, C17 | Neve na figurinha, gorro no corpo grande e no selo "Garçom" |
| `decisao-editor-sem-gorro-390.png` | Decisão | Editor do bonequinho sem gorro (boneco grande e amostras) |
| `c12-historico-390.png`, `historico-320.png`, `historico-desktop.png` | C12 | Neve só no primeiro card; gorro nos bonequinhos |
| `c11-depois-gramado-390.png` / `c11-depois-noite-390.png` | C11, C22 | Depois de 6 jan: nada natalino, fundo da escolha salva, "ABRIR PACOTE" e o ícone do pacote |
| `c20-pacote-depois-fechado-390.png`, `c20-pacote-depois-abrindo-650ms-390.png`, `c20-pacote-depois-final-390.png` | C20, Decisão | Depois de 6 jan: o pacote dourado de hoje; no fim, "CARTAS DO PACOTE" e a seção "Pacote da rodada 8" (volta 2) |
| `depois-*-390.png` | C11 | Feed, presença, montagem, Times, VS, votação, Ranking, Perfil, Histórico, pacote e resultado depois de 6 jan: sem faixa, neve, chão, gorro nem "presente" |
| `sobreposicao-chao-desktop.png`, `sobreposicao-chao-desktop-recorte.png`, `sobreposicao-chao-768.png` | Sobreposição | (volta 2) Ranking rolado em 1280 e 768: o chão só atrás da barra de abas; o texto que rola ao lado dela fica inteiro |

## Checagem de sobreposição

Por tela (Feed, presença, montagem, Times, VS, votação, Ranking, Perfil, Histórico, pacote, resultado), em 320, 390,
430 e 1280 px, no período e depois: rolagem horizontal, textos e controles que se cruzam, texto cortado, alvo de toque
menor que 44 px e peça natalina por cima de texto ou controle (por ponto e por retângulo, rolando a página).

- Sem rolagem horizontal, sem texto cortado e sem alvo pequeno em nenhuma tela (o único "1x1" é o `input` `sr-only` da
  nota, que já existia).
- Cruzamentos achados (rótulos da barra de abas, "ZAGUEIRO" x "ZAGUEIRO" na montagem em 320, "JOGADORES" x "VS" no VS e
  "CRAQUE" x "RODADA" na carta do resultado) aparecem iguais depois de 6 jan: já existiam, não são do Natal.
- Faixa do topo, selo, neve assentada, árvore e mini gorro: nada sobre título, texto, tecla amarela ou controle. A neve
  assentada do Histórico encosta na borda do primeiro card, como no design, sem chegar ao título.
- Chão: em 320/390/430 fica atrás da barra de abas (sobram as margens laterais e 8 px abaixo dela), como no design.
  A partir de 431 px (volta 2) ele tem a largura da barra (390 px) e fica centralizado com ela: medido em 431, 768, 1000
  e 1280 px, as bordas do chão batem com as da barra em todas as telas, e nenhum texto ou controle que rola ao lado da
  barra passa sob o chão (`sobreposicao-chao-desktop.png`).

## Volta 2

- Falha da volta 1 (chão em desktop) corrigida: checagem refeita em Feed, presença, montagem, Times, VS, votação,
  Ranking, Perfil, Histórico, resultado e fim da abertura, em 320/375/390/430/431/768/1000/1280 px, rolando a página:
  sem rolagem horizontal, texto cortado, alvo pequeno nem texto sob o chão fora da barra a partir de 431 px.
- Fim da abertura: no período, título "CARTAS DO PRESENTE" (quebra em duas linhas em 320/390, inteiro) e seção
  "Presente da rodada 8"; depois de 6 jan, "CARTAS DO PACOTE" e "Pacote da rodada 8".
- Os cruzamentos no fim da abertura ("FELIPINHO" x "CRAQUE", "DUDU" x "PERNA DE PAU") são as caixas das cartas
  inclinadas, iguais às de fora do período.

## Volta 3 (rodada 2 do dono)

Commits conferidos: `8e2afd2`, `cfc3ae4`, `4ebe6ca` e `51e3f54` (frases novas, C32). No período (16 dez 2026) e com
`clock` em 7 e 8 jan 2027. Dados locais: rodada 8 (Craque Felipinho, Perna de Pau Dudu), 6 e 7.

| Print | Cenário | O que olhar |
|---|---|---|
| `r2-c09-feed-390.png`, `r2-c22-feed-presente-390.png` | C9, C22 (regressão) | Feed no período; aviso com "ABRIR PRESENTE" (Bruninho, que ainda não abriu) |
| `r2-c23-presente-craque-390.png` | C23 | Abertura: carta do Craque com o selo "BOM MENINO" e "PRESENTE MERECIDO" |
| `r2-c23-presente-final-390.png` | C23, C24, C19 | Fim da abertura: Craque, Perna de Pau, sua carta, na ordem de sempre |
| `r2-c23-resultado-craque-390.png` | C23 | Página do resultado: selo e a mesma frase |
| `r2-c24-presente-perna-390.png` | C24, C32 | Abertura: Estraga-Natal (selo, nuvem, gorro murcho em escala 3) com a frase mais longa |
| `r2-c24-resultado-perna-390.png`, `r2-c24-dudu-resultado-390.png` | C24 | Página do resultado (escala 2); a mesma carta vista pelo próprio Dudu, sem compartilhar |
| `r2-c24-gorro-murcho-zoom.png` | C24 | Mapa do gorro murcho ampliado (Dudu) ao lado do gorro vermelho |
| `r2-c24-falha-gorro-escala2-luquinha.png`, `r2-c24-falha-gorro-escala2-tavinho.png` | C24 (falha) | Escala 2 no resultado: o gorro murcho vira uma faixa escura e não se lê como gorro |
| `r2-c24-reduzir-nuvem-390.png` | C24 | Reduzir movimento: a chuva fica parada |
| `r2-c25-compartilhar-craque-natal.png` | C25 | Imagem do Craque: gorro vermelho, "BOM MENINO" na faixa de baixo, frase de Natal |
| `r2-c26-compartilhar-craque-depois.png`, `r2-c26-resultado-depois-390.png` | C26 | 8 jan 2027: imagem e cartas de hoje ("DEU O PASSE", "NA PRÓXIMA VAI"), sem selo nem gorro |
| `r2-c27-perfil-botao-390.png`, `r2-c27-jogador-botao-390.png` | C27 | Botão "Figurinha de Natal" (contorno) no Perfil e na página do jogador |
| `r2-c27-figurinha-carlao.png` | C27 | Figurinha 1080×1350 (Carlão): números batem com o Perfil |
| `r2-c27-falha-til-na-neve.png` | C27 (falha) | O til de "CARLÃO" encosta no chão de neve e some pela metade |
| `r2-c28-figurinha-goleiro-paredao.png` | C28 | Goleiro: "Sem sofrer gol" e "Gols sofridos" no lugar de gols e assistências (baixada, sem `navigator.share`) |
| `r2-c29-depois-perfil-390.png`, `r2-c29-depois-jogador-390.png` | C29 | 7 jan 2027: sem o botão |
| `r2-c30-feed-fim-390.png`, `r2-c30-ranking-390.png`, `r2-c30-historico-390.png` | C30 | Cena de rodapé depois do último conteúdo |
| `r2-c30-*-320.png`, `r2-c30-feed-430.png`, `r2-c30-*-desktop.png` | C30 | A cena em 320, 430 e desktop, sem cobrir nada |
| `r2-c31-treno-390.png` | C31 | Bolas entre as lâmpadas; trenó com renas no meio da travessia, dentro da faixa, longe do título |
| `r2-c31-reduzir-390.png` | C31 | Reduzir movimento: sem trenó, 0 animações rodando |
| `r2-c32-r8-perna-320.png`, `r2-c32-r8-presente-perna-320.png` | C32 | Frase mais longa do Perna de Pau inteira em 320 (resultado e abertura) |
| `r2-c32-r6-craque-320.png`, `r2-c32-r6-presente-final-320.png` | C32 | Frase mais longa do Craque ("Ganhou o primeiro pedaço da rabanada") inteira em 320 |
| `r2-c32-compartilhar-r6-craque.png` | C32 | A mesma frase longa na imagem de compartilhar, em duas linhas, dentro da faixa |
| `r2-resultado-320.png`, `r2-resultado-desktop.png`, `r2-perfil-320.png`, `r2-perfil-desktop.png`, `r2-jogador-320.png`, `r2-jogador-desktop.png` | Sobreposição | Telas mexidas em 320 e desktop |
| `r2-regressao-chao-desktop.png` | Volta 1 (regressão) | Chão em 1280 com a largura e a posição da barra de abas (445–835) |

Checagem de sobreposição (Feed, Ranking, Histórico, Perfil, jogador, resultado das rodadas 7 e 8; 320/375/390/430/1280,
rolado até o fim): sem rolagem horizontal; cena de rodapé `static`, sempre depois do último conteúdo e acima da barra
de abas; selos, nuvem e faixa sem cruzar texto ou controle. Os únicos cruzamentos são os de antes (chão atrás da barra,
neve assentada na borda do primeiro card do Histórico).

## Volta 4

Commits conferidos: `842ea16` (gorro murcho em escala 2) e `8c4b4ed` (apelido da figurinha abaixo da neve e texto de
compartilhar por jogador). No período (16 dez 2026) e com `clock` em 8 jan 2027. As duas falhas da volta 3 refeitas,
agora certas (os prints `r2-c24-falha-*` e `r2-c27-falha-*` ficam como registro do antes).

| Print | Cenário | O que olhar |
|---|---|---|
| `r2-c24-gorro-escala2-luquinha.png`, `r2-c24-gorro-escala2-luquinha-zoom.png` | C24 | Página do resultado da rodada 7 (escala 2): gorro murcho com contorno preto, copa cinza, remendo, faixa creme e ponta caída à direita, destacado do fundo escuro |
| `r2-c24-gorro-escala2-tavinho.png`, `r2-c24-gorro-escala2-tavinho-zoom.png` | C24 | Rodada 4 (cabelo ruivo): o gorro se lê como gorro, não como tiara |
| `r2-c24-gorro-escala2-dudu-grisalho.png`, `r2-c24-gorro-escala2-dudu-grisalho-zoom.png` | C24 | Rodada 8 (cabelo grisalho): a faixa creme separa o gorro do cabelo |
| `r2-c24-presente-perna-luquinha-390.png`, `r2-c24-presente-gorro-luquinha-zoom.png`, `r2-c24-presente-perna-dudu-390.png` | C24 | Abertura do presente: Estraga-Natal com nuvem e o gorro novo, em escala 3 |
| `r2-c27-figurinha-carlao.png`, `r2-c27-til-inteiro-carlao.png` | C27 | Figurinha do Carlão (substitui a da volta 3): o til de "CARLÃO" inteiro abaixo da neve, sem encostar em "MEIA / RANKING 8" |
| `r2-c27-figurinha-paredao.png`, `r2-c27-til-inteiro-paredao.png` | C27, C28 | Figurinha do Paredão (goleiro, página do jogador): til inteiro, números de goleiro |

Texto de compartilhar da figurinha: no Perfil e na própria página do jogador, "Minha figurinha de Natal 2026 no Fut
Stats: Carlão"; na página de outro jogador, "Figurinha de Natal 2026 do Paredão no Fut Stats".

Regressão (C9, C12, C19, C22, C23, C25, C26, C29, C30, C31, C32 e chão no desktop) sem mudança em relação à volta 3:
mesmas frases por rodada para Carlão e Bruninho (rodada 6, 7 e 8), cena de rodapé `static` acima da barra em
320/390/430/1280, trenó fora do título e ausente com reduzir movimento, chão com a largura da barra em 431/768/1280.
Os prints `r2-c24-gorro-murcho-zoom.png`, `r2-c24-resultado-perna-390.png`, `r2-c24-dudu-resultado-390.png` e
`r2-c24-presente-perna-390.png` da volta 3 mostram as cores antigas do gorro murcho; os desta volta valem.

## Volta 5

Commit conferido: `af6ae0a` (Estraga-Natal como duende rabugento). No período (16 dez 2026) e com `clock` em 7 jan
2027. Comparado com o desenho aprovado `prototipo/portao-duende.png`: pele verde, orelhas pontudas, olhos vermelhos,
sobrancelha fechada, boca emburrada, braços cruzados no peito, cabelo do jogador, gorro murcho cinza e sem barba. Sem
pelo, focinho, sorriso ou gorro vermelho. Só o Perna de Pau do resultado e da abertura vira duende (um único desenho
verde por página do resultado; zero no Feed, Ranking, Histórico, Elenco, presença, Perfil, página do jogador e Times).

| Print | Cenário | O que olhar |
|---|---|---|
| `r3-c33-luquinha-presente-390.png`, `r3-c33-luquinha-presente-zoom.png` | C33 | Rodada 7, abertura (escala 3): duende de cara, olhos vermelhos, braços cruzados, gorro murcho; a barba (cavanhaque) sai |
| `r3-c33-luquinha-resultado-390.png`, `r3-c33-luquinha-resultado-zoom.png` | C33 | Rodada 7, página do resultado (escala 2): o verde e os olhos vermelhos se leem no quadradinho |
| `r3-c33-tavinho-presente-390.png`, `r3-c33-tavinho-presente-zoom.png` | C33 | Rodada 4 (cabelo comprido ruivo): o cabelo segue dos lados do rosto verde; o bigode sai |
| `r3-c33-tavinho-resultado-390.png`, `r3-c33-tavinho-resultado-zoom.png` | C33 | Rodada 4, escala 2 |
| `r3-c33-dudu-presente-390.png`, `r3-c33-dudu-presente-zoom.png` | C33 | Rodada 8 (grisalho, barba cheia): cabelo cinza segue, barba sai, o verde se separa do cinza |
| `r3-c33-dudu-resultado-390.png`, `r3-c33-dudu-resultado-zoom.png` | C33 | Rodada 8, escala 2 |
| `r3-c33-presente-320.png`, `r3-c33-presente-desktop.png` | C33, sobreposição | Abertura da rodada 7 em 320 e 1280 |
| `r3-c33-resultado-320.png`, `r3-c33-resultado-desktop.png` | C33, sobreposição | Página do resultado da rodada 7 em 320 e 1280 |
| `r3-c33-avatar-ranking-390.png`, `r3-c33-avatar-historico-390.png`, `r3-c33-avatar-elenco-390.png`, `r3-c33-avatar-presenca-390.png`, `r3-c33-avatar-jogador-390.png` | C33 | O mesmo Luquinha no resto do app: avatar de sempre, com gorro de Papai Noel |
| `r3-c33-depois-luquinha-presente-390.png`, `r3-c33-depois-dudu-presente-390.png`, `r3-c33-depois-luquinha-resultado-390.png`, `r3-c33-depois-dudu-resultado-390.png` | C33 | 7 jan 2027: Perna de Pau de hoje (Dudu com a barba), sem selo, sem duende, "pacote" |

Regressão (C9, C19, C22, C23, C24, C25, C27, C30, C31, C32, chão no desktop, reduzir movimento) sem mudança em relação
à volta 4: mesma sequência da abertura (Craque, Perna de Pau, sua carta), mesmas frases por rodada (rodada 7 "Foi pra
lista dos malcriados", rodada 8 "Jogou igual pisca-pisca: só funcionou metade"), imagem de compartilhar do Craque com
"BOM MENINO" e gorro vermelho, figurinha do Carlão e do Luquinha com o bonequinho normal de gorro, 0 animações com
reduzir movimento. Sobreposição no resultado e na abertura das rodadas 7 e 8 (320/390/430/1280): sem rolagem
horizontal; os únicos cruzamentos são os de antes (rótulos da barra de abas, carimbos de gols e assistências do Craque).

## Volta 6 (janela de novidades e aviso da release)

Commits conferidos: `e7cff27`, `21c1537` (janela de novidades), `6b7ee3a`..`ce36337` (aviso da release) e `f35bbbe`
(tempo do Perna de Pau). Cada cenário num contexto de navegador novo (sem `fut-stats:novidades-vistas`), logado como
Diegão. Nenhum push de verdade: o C42 é o teste de integração com sender falso.

| Print | Cenário | O que olhar |
|---|---|---|
| `r4-c34-janela-390.png` | C34 | Primeira abertura no Feed: Papai Noel pixel, título, texto do dono com "Figurinha de Natal", tecla amarela "BORA!" e o X; sem duende |
| `r4-c37-depois-6jan-390.png` | C37 | `clock` em 8 jan 2027, aparelho que nunca viu: sem janela e sem tema de Natal |
| `r4-c38-resultado-sem-janela-390.png`, `r4-c38-resultado-depois-390.png` | C38 | Quem chega direto no resultado da rodada 8 vê a abertura sem a janela; ao tocar em Feed, a janela aparece |
| `r4-c38-jogo-sem-janela-390.png`, `r4-c38-jogo-depois-390.png` | C38 | O mesmo na tela do jogo (`/rodadas/:id/jogo`) |
| `r4-c39-janela-320x568.png` | C39 | 320×568: desenho e texto menores, tudo cabe; X e BORA! à vista |
| `r4-c39-janela-320x640.png`, `r4-c39-janela-320x640-rolado.png` | C39 | 320×640: o texto rola dentro da janela até "Feliz Natal!"; título, X e BORA! fixos |
| `r4-c39-janela-375x667.png`, `r4-c39-janela-430.png` | C39 | 375 e 430 |
| `r4-c39-janela-desktop.png` | C39 | 1280×800: janela centralizada com a largura do app |

Medidas (320×568, 320×640, 375×667, 390×844, 430×932, 1280×800): sem rolagem horizontal, janela inteira na tela, X 44×44
e BORA! 56 px de altura sempre visíveis, nenhum cruzamento entre título, texto e teclas, nada cortado. Foco vai para a
janela, Tab e Shift+Tab ficam entre X e BORA!; BORA!, X e Esc fecham, e ela não volta ao navegar nem ao recarregar.
Com reduzir movimento, nenhuma animação (sem `moment-in`); leitor de tela: `dialog "HO HO HO! O NATAL CHEGOU NO APP!"`,
desenho `aria-hidden`. Tempo do Perna de Pau na abertura da rodada 8 (Diegão, nem Craque nem Perna de Pau): 4.758 ms
(Craque 4,75 s; sua carta 2.024 ms). Console sem erros.

## Volta 7 (resultado de Natal só para partida a partir de 17 dez)

QA da volta 7 (REPROVADO). Antigo = rodada 8 (partida 10 dez); novo = rodada 11 (partida 17 dez 20h, criada pela API
para o teste). Relógio real (16 dez, no período), exceto no C46 (`clock` em 7 jan 2027). Logado como Carlão, contexto
de navegador novo. O aviso antigo do Feed foi simulado trocando o `scheduledAt` da rodada 11 para 16 dez 23h59 na
resposta de `/feed/alerts` (a rodada 10 ainda está em votação).

| Print | Cenário | O que olhar |
|---|---|---|
| `r5-c44-feed-antigo-390.png` × `r5-c45-feed-novo-390.png` | C44/C45 | Aviso "O resultado saiu": pacote dourado e "ABRIR PACOTE" × presente e "ABRIR PRESENTE" |
| `r5-c44-fechado-antigo-390.png` × `r5-c45-fechado-novo-390.png` | C44/C45 | Palco fechado: pacote × presente (etiqueta CRAQUE / RODADA 11) |
| `r5-c44-perna-abertura-antigo-390.png` × `r5-c45-perna-abertura-novo-390.png` | C44/C45 | Perna de Pau na abertura: de sempre (gorro do tema, "Na próxima vai") × duende, nuvem, ESTRAGA-NATAL e frase de Natal |
| `r5-c44-cartas-antigo-390.png` × `r5-c45-cartas-novo-390.png` | C44/C45 | Final: "Cartas do pacote" × "Cartas do presente" com BOM MENINO e ESTRAGA-NATAL |
| `r5-c44-resultado-antigo-390.png`/`-320` × `r5-c45-resultado-novo-390.png`/`-320` | C44/C45 | Página do resultado: "Abrir o pacote de novo" × "Abrir o presente de novo" |
| `r5-c44-compartilhar-craque-antigo.png` × `r5-c45-compartilhar-craque-novo.png` | C44/C45 | Imagem do Craque: sem selo, frase de sempre × BOM MENINO e frase de Natal (gorro nos dois, é tema) |
| `r5-c46-fechado-depois-390.png`, `r5-c46-resultado-depois-390.png` | C46 | Rodada 11 com `clock` em 7 jan: pacote, sem selos nem duende |
| `r5-falha-c44-rodada7-perna-selo-nuvem-390.png`, `r5-falha-c44-rodada8-perna-selo.png` | C44 (falha) | Página do resultado de partida anterior (rodadas 4, 7, 8): o Perna de Pau ainda sai com o selo ESTRAGA-NATAL e a nuvem de chuva |
| `r5-falha-c19-etiqueta-rodada11-zoom.png` | C19 (falha) | Presente fechado com rodada de 2 dígitos: "RODADA 11" não cabe na etiqueta (o R entra no contorno, o 11 encosta na borda) |

Tempo na abertura (Carlão, nem Craque nem Perna de Pau), antigo e novo: Craque 4.750 ms, Perna de Pau 4.750 ms, sua carta
~2.020 ms.

## Volta 8 (correções do C44 e da etiqueta do presente)

QA da volta 8. Commits conferidos: `1db7d64` (selo e nuvem só no resultado de Natal; ids C45/C46 nos testes) e `57a11eb`
(etiqueta do presente até "RODADA 999"). Relógio real (17 dez, no período), exceto no C46 (`clock` em 7 jan 2027).
Logado como Carlão, contexto de navegador próprio. "RODADA 999" e "RODADA 100" forçados reescrevendo o número da
rodada 11 nas respostas da API no navegador (banco intocado).

| Print | Cenário | O que olhar |
|---|---|---|
| `r6-c44-rodada4-resultado-390.png`, `r6-c44-rodada7-resultado-390.png`, `r6-c44-rodada8-resultado-390.png` | C44 (correção) | Página do resultado de partida anterior: "Abrir o pacote de novo", Craque e Perna de Pau de sempre |
| `r6-c44-rodada4-perna-zoom.png`, `r6-c44-rodada7-perna-zoom.png`, `r6-c44-rodada8-perna-zoom.png` | C44 (correção) | Perna de Pau em zoom: sem selo ESTRAGA-NATAL, sem nuvem, sem duende, frase de sempre (gorro do tema) |
| `r6-c45-rodada11-resultado-390.png`, `r6-c45-rodada11-perna-zoom.png` | C45 | Rodada 11 (partida 17 dez): "Abrir o presente de novo", BOM MENINO, duende com nuvem e ESTRAGA-NATAL, "Foi pra lista dos malcriados" |
| `r6-c19-presente-fechado-rodada11-390.png` | C19 (correção) | Presente fechado da rodada 11 no palco |
| `r6-c19-etiqueta-rodada11-320-zoom.png`, `r6-c19-etiqueta-rodada11-390-zoom.png` | C19 (correção) | Etiqueta em 4×: "RODADA 11" inteira dentro do contorno (número em escala 2) |
| `r6-c19-etiqueta-rodada999-320-zoom.png`, `r6-c19-etiqueta-rodada999-390-zoom.png` | C19 (correção) | "RODADA 999" forçado: número em escala 1, dentro do contorno |
| `r6-c45-perna-abertura-390.png` | C45 | Abertura do presente: Perna de Pau duende, nuvem, ESTRAGA-NATAL e frase de Natal |
| `r6-c45-cartas-presente-390.png` | C45 | Final: "Cartas do presente" com BOM MENINO e ESTRAGA-NATAL |
| `r6-c45-compartilhar-craque.png` | C45 | Imagem do Craque (1080×1350): BOM MENINO e "Foi o presente do time" |
| `r6-c46-fechado-depois-390.png`, `r6-c46-resultado-depois-390.png` | C46 | Rodada 11 com `clock` em 7 jan 2027: pacote, "Abrir o pacote de novo", sem selos, nuvem nem duende |

Medidas da etiqueta (px no sprite de 176, miolo creme 24–152): "RODADA 11" de 29 a 147; "RODADA 999"/"RODADA 100" de 32
a 144. Tempo na abertura da rodada 11 (Carlão): Craque 4.756 ms, Perna de Pau 4.755 ms, sua carta 2.015 ms. Sem rolagem
horizontal em 320/390; console sem erros.

## Volta 9 (o novo Papai Noel da janela de novidades)

QA da volta 9. Commit conferido: `eda0692` (desenho aprovado em `prototipo/portao-santa.png`, mapas `NEW_A`/`NEW_B` de
`gen-santa.mjs`, idênticos a `SANTA_A`/`SANTA_B`). Relógio real (17 dez), logado como Carlão, contexto de navegador
próprio sem `fut-stats:novidades-vistas`. Quadros congelados pausando a animação `news-wave` (A em 200 ms, B em 1.200 ms).

| Print | Cenário | O que olhar |
|---|---|---|
| `r7-janela-quadro-a-390.png` × `r7-janela-quadro-b-390.png` | C34 / item 5 | Janela em 390: quadro A (mão levantada) × quadro B (mão e antebraço uma coluna à direita) |
| `r7-zoom-quadro-a.png`, `r7-zoom-quadro-b.png` | item 5 | Desenho em 4× (escala 5 × DPR 4): cotovelo, punho branco, mão com polegar, mão na cintura, botas marrons |
| `r7-janela-320x568.png` | item 5 | Tela baixa: desenho em escala 4 (80×92), X e BORA! visíveis |
| `r7-janela-320x640.png`, `r7-janela-desktop.png` | item 5 | Escala 5 (100×115), janela inteira na tela |
| `r7-reduzir-movimento-390.png` | item 5 | Reduzir movimento: parado no quadro A (sem animação) |

Aceno medido: A/B alternam em degraus a cada ~1.010 ms (`steps(1)`, ciclo de 2 s); com reduzir movimento, `animation:
none` e só o A visível. C35 (BORA!, X, Esc) e C37 (`clock` em 7 jan 2027) sem regressão; console sem erros.

> Depois da volta 9: o buraco de 1 px no ombro do quadro B (visível em `r7-zoom-quadro-b.png` e `r7-janela-quadro-b-390.png`) foi corrigido em `edf35bb` (o aceno só desloca as linhas 2 a 9), com teste em `santa-art.test.ts`.
