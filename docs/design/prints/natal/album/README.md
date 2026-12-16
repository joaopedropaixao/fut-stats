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
