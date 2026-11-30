# Álbum: recordistas (Portão 2)

Prints da volta de ajustes (30 nov 2026), seed `--cenario=encerrada`, logado como **Carlão** (admin, empatado em 1º no Garçom).
Larguras 320, 360 e 430 px com a barra de rolagem escondida, mais um desktop (1280). Mudanças desta volta: sem o recorde
Mais Pernas de Pau (5 cartões), empate compacto (um bloco ou uma linha, rostos lado a lado), chuteira de ouro no Artilheiro e
cartola no Garçom (escolhas do dono; os prints 11 e 12 registram as opções comparadas, nas páginas de dev que já saíram do código).

| Arquivo | O que olhar |
|---|---|
| `01-ranking-geral-selos-{320,360,430}.png` | Ranking Geral: segmentado em 2×2 (Geral · Posição · Goleiros · Recordes) e o selo-ícone ao lado do apelido (Felipinho Garçom com a cartola, Leleco Artilheiro com a chuteira de ouro) |
| `02-recordes-pagina-360.png` | Aba Recordes inteira em 360 px: os 5 cartões na ordem (Artilharia, Garçom, Paredão, Mais vitórias, Mais Craques), sem o Pernas de Pau (barra de abas escondida para não cobrir a página) |
| `03-empate-garcom-voce-{320,360,430}.png` | 2 empatados no 1º (Garçom): UM bloco ouro, o 4 uma vez, rostos lado a lado com o apelido embaixo, "VOCÊ" no rosto do Carlão; o 3º (Vini) embaixo |
| `03b-empate-mais-vitorias-{320,360,430}.png` | 5 empatados no 1º (Mais vitórias): um bloco só, cinco rostos que quebram de linha quando não cabem (cartão com ~360 px em vez dos ~530 de antes) |
| `03c-empate-mais-n-360.png` | 7 empatados: 5 rostos e "+2" (nomes por extenso no `aria-label`); eu apareço mesmo assim, no lugar do último rosto (resposta da API alterada no Playwright) |
| `03d-empate-2o-360.png` | Empate no 2º: uma linha só (posição, rostos, nomes, valor), com "VOCÊ" no nome (resposta da API alterada no Playwright) |
| `04-paredao-{320,360,430}.png` | Cartão do Paredão: "2,11 por jogo · 9 jogos", 2º Muralha e o aviso do mínimo de 3 jogos no gol |
| `05-linha-voce-{320,360,430}.png` | Linha do ranking com "VOCÊ" e o selo de Garçom (cartola) ao lado do apelido |
| `06-figurinha-artilheiro-{320,360,430}.png` | Figurinha (`/jogadores/:id`) do Leleco com o chip "ARTILHEIRO" (chuteira de ouro) |
| `07-perfil-garcom-{320,360,430}.png` | Perfil do Carlão com o chip "GARÇOM" (cartola) |
| `08-recordes-desktop.png` | Aba Recordes no desktop (1280) |
| `09-c13-ninguem-ainda-360.png` | C13: recorde vazio diz "Ninguém ainda" (resposta da API alterada no Playwright, o seed não tem esse caso) |
| `10-c12-sem-rodada-encerrada-360.png` | C12: grupo sem rodada encerrada mostra o "Ranking vazio" de hoje, sem a aba (resposta da API alterada no Playwright) |
| `11-garcom-opcoes-320.png` | Comparação dos ícones do Garçom em 320 px, cada um na linha do Ranking e como chip da figurinha: cartola de mágico (a escolhida), gravata-borboleta, monóculo com bigode e taça (página de dev `/dev/garcom`) |
| `12-artilheiro-opcoes-320.png` | Comparação dos ícones do Artilheiro em 320 px, cada um na linha do Ranking e como chip da figurinha: A chuteira, B chuteira de ouro (com faísca, a escolhida), C chuteira e bola, D chuteira voadora, E bola pegando fogo, de teste (página de dev `/dev/artilheiro`) |
