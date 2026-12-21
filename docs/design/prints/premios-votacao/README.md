# Álbum: premios-votacao (26a)

QA volta 4, 19 dez 2026. Back `1127df5`, front `be366b9`. Apelidos de teste (só no banco da equipe):
MMMMMMMMMM (zagueiro), ÁÉÍÓÚÃÕÇÂÊ (ala), WWWWWWWWWW (atacante), Marcelinho e o convidado Zezinho.

## Cenários em 390 px, na ordem do fluxo
1. `c23-admin-configura.png`: admin antes de abrir. Olhar Data e Hora do prazo inteiros, com o ícone dentro da caixa, e as escolhas −/N/+ dentro de cada categoria.
2. `c23-admin-configura-mexido.png`: zagueiros com 3 escolhas e o Avulso do Ano desligado. Olhar o "Desligado" e o controle de escolhas, que some da categoria desligada.
3. `c21-inicio-votar.png`: card do Início com prazo, "13 de 21 já votaram" e VOTAR.
4. `c21-premiacao-jogador.png`: /premiacao/2026 do jogador com a votação aberta.
5. `c22-cedula-goleiro.png`: cédula no passo 1 de 8, com a faixa de passos e o rosto escolhido.
6. `c22-cedula-zagueiros.png`: zagueiros pedem 2. MMMMMMMMMM marcado sem sair do quadrado.
7. `c22-cedula-alas.png`: alas com Zezinho (selo CONVIDADO) e Felipinho marcados.
8. `c24-cedula-convidado-avulso.png`: Avulso do Ano só com avulsos, com o convidado na lista.
9. `c22-cedula-ultima.png`: Craque do ano com ENVIAR VOTO; teclas Voltar e Enviar no lugar.
10. `c22-voto-enviado.png`: "Voto enviado!" com o resumo. Olhar os apelidos longos e os nomes "Avulso do Ano" e "Revelação do Ano".
11. `c21-inicio-mudar-voto.png`: Início depois de votar: "Você já votou" e "Mudar voto".
12. `c23-admin-faltam-votar.png`: admin com 13 de 21 e a lista "Faltam votar · 8" com ÁÉÍÓÚÃÕÇÂÊ e WWWWWWWWWW. Categorias da votação travadas com o aviso.
13. `c23-admin-votacao-aberta.png`: admin logo depois de abrir, com 1 voto: "1 de 21" e as categorias travadas.
14. `c23-admin-prazo-adiado.png`: prazo adiado para SEG, 28 DEZ e "Fecha em 9 dias".
15. `c23-admin-encerrar-confirma.png`: confirmação de encerrar com a contagem de votos.
16. `c23-admin-encerrada.png`: votação encerrada, com "Prêmios guardados até a confraternização".
17. `c21-inicio-encerrada.png`: card do Início com a votação encerrada.
18. `c23-admin-liberada.png`: admin com a premiação liberada.
19. `c21-inicio-liberada.png`: card do Início com a premiação liberada.

## Telas novas em 320 px e no desktop
- `inicio-320.png` / `inicio-desktop.png`: card do Início com a votação aberta.
- `premiacao-admin-abrindo-320.png` / `premiacao-admin-abrindo-desktop.png`: admin abrindo. Em 320, Data e Hora ficam um embaixo do outro e as escolhas descem de linha.
- `premiacao-admin-aberta-320.png` / `premiacao-admin-aberta-desktop.png`: admin com a votação aberta, os ajustes e a lista de quem falta.
- `premiacao-admin-fechada-320.png` / `premiacao-admin-fechada-desktop.png`: admin com a votação fechada.
- `premiacao-admin-liberada-320.png` / `premiacao-admin-liberada-desktop.png`: admin com a premiação liberada.
- `premiacao-jogador-320.png` / `premiacao-jogador-desktop.png`: jogador com a votação aberta.
- `cedula-320.png` / `cedula-desktop.png`: /premiacao/2026/votar no passo do goleiro.
- `voto-enviado-320.png` / `voto-enviado-desktop.png`: "Voto enviado!" com o resumo.

## Apelidos compridos
- `apelidos-longos-cedula-320.png`: zagueiros em 320 px com MMMMMMMMMM e Diegão marcados. O nome quebra dentro do quadrado.
- `apelidos-longos-cedula-390.png`: a mesma cédula na grade de 2 colunas em 390 px.
- `apelidos-acentos-cedula-320.png`: alas em 320 px com ÁÉÍÓÚÃÕÇÂÊ marcado. Acentos e cedilha inteiros dentro da caixa.
