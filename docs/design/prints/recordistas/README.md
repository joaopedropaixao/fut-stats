# Álbum: recordistas (Portão 2)

Prints do QA (volta 1, 30 nov 2026), seed `--cenario=encerrada`, logado como **Carlão** (admin, empatado em 1º no Garçom).
Larguras 320, 360 e 430 px com a barra de rolagem escondida, mais um desktop (1280).

| Arquivo | O que olhar |
|---|---|
| `01-ranking-geral-selos-{320,360,430}.png` | Ranking Geral: segmentado em 2×2 (Geral · Posição · Goleiros · Recordes) e o selo-ícone ao lado do apelido (Felipinho Garçom, Leleco Artilheiro) |
| `02-recordes-pagina-{320,360,430}.png` | Aba Recordes, página inteira: os 6 cartões na ordem (Artilharia, Garçom, Paredão, Mais vitórias, Mais Craques, Mais Pernas de Pau) |
| `03-empate-garcom-voce-{320,360,430}.png` | Cartão com empate no 1º (Carlão e Felipinho em ouro), "VOCÊ" na própria linha e o 3º (Vini) embaixo |
| `03b-empate-mais-vitorias-{320,360,430}.png` | Empate de 5 no 1º: cinco blocos de líder empilhados (o cartão fica alto, ~530 px) |
| `04-paredao-{320,360,430}.png` | Cartão do Paredão: "2,11 por jogo · 9 jogos", 2º Muralha e o aviso do mínimo de 3 jogos no gol |
| `05-linha-voce-{320,360,430}.png` | Linha do ranking com "VOCÊ" e o selo de Garçom ao lado do apelido |
| `06-figurinha-artilheiro-{320,360,430}.png` | Figurinha (`/jogadores/:id`) do Leleco com o chip "ARTILHEIRO" |
| `07-perfil-garcom-{320,360,430}.png` | Perfil do Carlão com o chip "GARÇOM" |
| `08-recordes-desktop.png` | Aba Recordes no desktop (1280) |
| `09-c13-ninguem-ainda-360.png` | C13: recorde vazio diz "Ninguém ainda" (Garçom e Paredão; resposta da API alterada no Playwright, o seed não tem esse caso) |
| `10-c12-sem-rodada-encerrada-360.png` | C12: grupo sem rodada encerrada mostra o "Ranking vazio" de hoje, sem a aba (resposta da API alterada no Playwright) |
