# Álbum `premios-revelacao` (26b), QA volta 1 e volta 2, 22 dez 2026

Volta 2 refez os prints das telas mexidas no fix `67b2917`: `c7b`, `c13`, `hub-320`, `hub-desktop`, `admin-hub-320` e `admin-hub-desktop`.

Playwright contra a API real (porta 3200) e o web (5373), banco da equipe. Jogador: Leleco. Admin: Carlão.
Cenários do seed: `premiacao-fechada` (R12, R4, R1…), `premiacao` (R15 na votação) e, no fim, `premiacao-liberada`.
O tema de Natal do app (gorro, luzes) aparece em todos os prints; não é da fatia.
Apelido de 10 letras largas: "WMWMWMWMWM" (Carlão renomeado só para o teste, o seed desfaz).

## Na ordem do fluxo (390 px, salvo indicação)
1. `c12-pacote-trancado.png`: jogador, votação fechada e nada liberado; pacote cinza com cadeado e "A premiação sai na confraternização".
2. `c4a-admin-hub-nada-liberado.png`: admin cai direto no hub; bloco "Próximo prêmio · 1 de 14" com LIBERAR PRÓXIMO e "Liberar todos".
3. `c4b-admin-liberando.png`: tecla "LIBERANDO…" enquanto a rota responde (rede atrasada de propósito).
4. `c4c-admin-artilheiro-liberado.png`: Artilheiro destrancado no admin, o bloco passa para o Garçom, "1 de 14".
5. `c4d-admin-erro-ja-liberado.png`: erro simulado 409 em texto ("Esse prêmio já foi liberado"), a grade não mexe.
6. `c1a-inicio-liberou.png`: card do Início "LIBEROU A PREMIAÇÃO DOS MELHORES DO ANO!" com VER A PREMIAÇÃO.
7. `c1b-pacote-principal.png`: pacote roxo e dourado com emblemas, "Pular" e "Toque para abrir".
8. `c1c-pacote-rasgando.png`: o rasgo (aba e luzes).
9. `c1d-pacotinhos-saindo.png`: os pacotinhos saindo do centro para as células.
10. `c1e-hub-1-liberado.png`: hub com 1 liberado (balançando, ABRIR) e 13 trancados.
11. `c2a-entrada-artilheiro.png`: entrada própria (bola de fogo / chuteira) com "Pular".
12. `c2b-carta-artilheiro-voce.png`: a carta que fica, com COMPARTILHAR e o selo VOCÊ! (R8: Leleco ganhou).
13. `c2c-hub-artilheiro-aberto.png`: de volta ao hub, Artilheiro aberto com o rosto e o apelido.
14. `c3-trancado-gaveta.png`: toque num trancado: gaveta "Esse ainda está trancado…", nada abre.
15. `c4e-jogador-destrancou-ao-vivo.png`: no jogador, o Garçom destrancou sozinho (~5 s depois do admin).
16. `c14-pulou-carta-garcom.png`: Enter na entrada vai direto à carta; foco no título.
17. `c7c-hub-10-liberados.png`: hub com abertos, liberados (balançando) e trancados.
18. `c6-melhor-nota-podio.png`: pódio 2º-1º-3º com foco no 1º e "O prêmio é do 1º".
19. `c7a-empate-5-mais-vitorias.png`: empate de 5 lado a lado, "5 empatados".
20. `c7b-vaga-de-2-zagueiros.png` (volta 2): minicampo com Dedé e Rafa nas duas vagas de zagueiro, "7 e 7 votos", COMPARTILHAR.
21. `c10-reduzir-movimento-paredao.png`: com reduzir movimento, a carta aparece direto (sem entrada).
22. `c11-volta-direto-no-hub.png`: voltando à tela, abre no hub com os abertos guardados.
23. `c5a-liberar-todos-confirma.png`: confirmação "Liberar os 4 que faltam?".
24. `c5b-admin-todos-liberados.png`: admin com 14 de 14; o bloco do admin some.
25. `c5c-jogador-todos-liberados.png`: jogador recebe os 14 liberados sozinho.
26. `entrada-craque-do-ano.png`: a coroa cai com holofote.
27. `c8-craque-do-ano.png`: carta holográfica com moldura dourada.
28. `carta-revelacao-do-ano.png`, `carta-avulso-do-ano.png`: as menções.
29. `c9a-imagem-1080x1350-artilheiro.png`: imagem do COMPARTILHAR (1080×1350, sem VOCÊ!).
30. `c9b-imagem-craque-10-letras.png`: imagem do Craque do Ano com apelido de 10 letras largas.
31. `c13-hub-14-abertos-390.png` (volta 2): hub com os 14 abertos. Zagueiros mostra "Dedé / Rafa" e Alas "Felipinho / Vini" (vaga de 2, sem empate); Mais vitórias segue "5 empatados" (F1 corrigida).
32. `c15a-carta-10-letras-390.png`: carta com "WMWMWMWMWM" numa linha só.
33. `c15b-cedula-10-letras-430.png`, `c15c-cedula-10-letras-320.png`: cédula (Craque do Ano) com o apelido numa linha.
34. `c15d-resumo-10-letras-430.png`: "Voto enviado!" com o apelido numa linha.
35. `c15e-faltam-votar-10-letras-320.png`: "Faltam votar" do admin.
36. `c15f-inicio-10-letras-320.png`: Início (resenha do Carlão) com o apelido numa linha.

## 320 px e desktop por tela
- `pacote-trancado-320.png`, `pacote-trancado-desktop.png`: pacote trancado.
- `pacote-principal-320.png`, `pacote-principal-desktop.png`: pacote principal.
- `admin-hub-320.png`, `admin-hub-desktop.png` (volta 2): hub do admin com 2 de 14 liberados e o bloco "Próximo prêmio · Garçom"; no desktop o bloco e a grade ficam em 430 px, centralizados.
- `hub-320.png`, `hub-desktop.png` (volta 2): hub com os 14 abertos; vaga de 2 com os dois apelidos. No desktop a grade fica limitada a 430 px e centralizada (o título e as contagens seguem alinhados à esquerda da coluna).
- `carta-320.png`, `carta-desktop.png`: carta do Craque do Ano com 10 letras.

## Volta 2: ritmo com suspense e Seleção da temporada (QA, 23 dez 2026)
Prints contra a API real (banco da equipe), 390 px salvo indicação. Dados de teste: Alas com 3 empatados em 2 vagas
(Felipinho, Jota e Vini) e Atacante sem votos, para mostrar EMPATE e camisa vazia. Na volta 2 do QA (correções F1–F3), os prints
marcados como refeitos ou novos usam Alas com Felipinho, Jota e Vini empatados e Zagueiros com Rafa sozinho e Dedé e Guga empatados
(banco da equipe, restaurado depois).

1. `v2-r12-pacote-trancado.png`: nada liberado, o jogador vê o pacote trancado "A premiação sai na confraternização".
2. `v2-s7a-pacote-principal-10.png`: pacote principal com "10 pacotinhos".
3. `v2-s7b-hub-jogador-10-celulas.png`: hub do jogador, 6 de 10, a Seleção larga e trancada ("5 posições, um pacote").
4. `v2-s9-selecao-trancada-aviso.png`: tocar na Seleção trancada abre a gaveta do trancado.
5. `v2-s10a-admin-libera-selecao.png`: admin com "Próximo prêmio: Seleção da temporada" logo depois do toque (5 POSTs em sequência).
6. `v2-s11-falha-no-meio.png`: falha no 2º POST: erro em texto, a Seleção segue trancada (o 409 do goleiro foi pulado).
7. `v2-s3a-artilheiro-perna.png`, `v2-s3b-artilheiro-gol.png`: a perna arma e chuta; a bola na rede e o "GOL!".
8. `v2-s1a-holofote-silhueta.png`, `v2-s1b-walkout-cor-e-nome.png`, `v2-s1c-carta-artilheiro.png`: holofote e silhueta, cor e faixa com o apelido, a carta (sem rótulo nem Pular).
9. `v2-garcom-cartola.png`, `v2-paredao-muro.png`, `v2-mais-vitorias-taca.png`, `v2-avulso-bola.png`, `v2-revelacao-foguete.png`: os adereços da volta 1 no novo tempo.
10. `v2-mais-vitorias-carta-empate.png`: carta de Mais vitórias com 5 empatados.
11. `v2-s4a-mais-craques-maestro.png`, `v2-s4b-mais-craques-estrelas.png`, `v2-s4c-mais-craques-anel-batuta.png`: maestro, estrelas sobrepostas, anel e batuta no walkout.
12. `v2-s5a-melhor-nota-3o.png`, `v2-s5b-melhor-nota-2o.png`, `v2-s5c-melhor-nota-1o.png`, `v2-s5d-melhor-nota-carta.png`: o pódio sobe 3º, 2º e 1º; carta sem "O prêmio é só do 1º".
13. `v2-s6a-craque-coroa-desce.png`, `v2-s6b-craque-silhueta.png`, `v2-s6c-craque-coroa-na-cabeca.png`, `v2-s6d-craque-carta.png`: Craque do Ano (~8,5 s): a coroa desce, a silhueta, a coroa pousa na cabeça com o confete, a carta.
14. `v2-s12a-selecao-campo.png`: campo 1-2-3-1 com as cartas viradas, "VEZ: GOLEIRO" e o TOQUE no goleiro.
15. `v2-s12b-selecao-silhueta.png`, `v2-s12c-selecao-walkout-nome.png`, `v2-s12d-selecao-voa-para-vaga.png`: walkout do goleiro, apelido na faixa preta e o voo até a vaga.
16. `v2-s12e-vaga-de-2-segundo.png`: vaga de 2 com um toque só: o segundo zagueiro entrando depois do primeiro.
17. `v2-s13a-empate-walkout.png`, `v2-s13b-empate-na-vaga.png` (refeitos na volta 2 do QA): três alas empatados (Felipinho, Jota e Vini) entram juntos, menores, com EMPATE, e ficam nas vagas com a etiqueta; durante o walkout os apelidos das vagas já preenchidas somem e não ficam por baixo dos bonecos.
18. `v2-s13c-sem-votos.png`: Atacante sem votos: SEM VOTOS e a camisa vazia, curto.
18a. `v2-s13d-vencedor-sozinho-sem-empate.png` (320 px, novo): Zagueiros com Rafa sozinho acima e Dedé e Guga empatados na 2ª vaga: só a vaga do empate leva EMPATE.
18b. `v2-s13e-empate-na-foto.png` (320 px, novo): foto do time com os empates juntos e menores, a etiqueta EMPATE em cada bloco e a legenda "(empate na zaga)" / "(empate nas alas)"; COMPARTILHAR A FOTO numa linha.
18c. `v2-s13f-imagem-1080x1350-empate.png` (novo): a imagem do COMPARTILHAR A FOTO com os dois empates na foto e na legenda (4 linhas).
19. `v2-s14a-selecao-completa.png` (refeito): "SELEÇÃO COMPLETA" com todos nas vagas (dados da volta 2 do QA: empate na zaga e nas alas, sem posição sem votos).
20. `v2-s14b-foto-em-pe.png`, `v2-s14c-foto-contagem.png`, `v2-s14d-foto-final.png` (refeitos): a foto: em pé e agachados com a contagem, o flash, e a moldura inclinada com a legenda; os empatados juntos, menores, com EMPATE (F1 corrigida).
21. `v2-s14e-imagem-1080x1350-selecao.png` (refeito): imagem do COMPARTILHAR A FOTO (1080×1350) sem empate, com os vencedores originais do banco da equipe.
22. `v2-s15a-hub-selecao-aberta.png`: hub com a Seleção aberta: o campinho com os rostos (empatados menores) e a camisa vazia.
23. `v2-s15b-reabrir-foto-direto.png`: reabrir a Seleção vai direto à foto pronta, sem Pular.
24. `v2-s16a-reduzir-carta-direto.png`, `v2-s16b-reduzir-selecao-sem-walkout.png`, `v2-s16c-reduzir-foto-direta.png`: reduzir movimento: carta direto, vencedor na vaga sem walkout, foto sem contagem.
25. `v2-s8a-posicoes-desligadas-campo.png`: Alas e Atacante desligados: o campo só tem GOL, ZAG, ZAG e MEI.
26. `v2-s8b-sem-selecao-9-celulas.png`: as 5 posições desligadas: sem célula da Seleção, "9 de 9".

### 320 px e desktop por tela (volta 2)
- `v2-admin-hub-320.png`, `v2-admin-hub-desktop.png`: hub do admin, 6 de 10, "Próximo prêmio · 7 de 10: Seleção da temporada".
- `v2-hub-jogador-320.png`, `v2-hub-jogador-desktop.png`: hub do jogador com as 10 células.
- `v2-<prêmio>-entrada-320.png`, `v2-<prêmio>-entrada-desktop.png`: um quadro do meio da entrada de cada prêmio (artilheiro, garcom, paredao, mais-vitorias, mais-craques, melhor-nota, avulso-do-ano, revelacao-do-ano, craque-do-ano). Olhar: rótulo do prêmio sem encostar no Pular.
- `v2-<prêmio>-carta-320.png`, `v2-<prêmio>-carta-desktop.png`: a carta de cada prêmio.
- `v2-selecao-campo-320.png`, `v2-selecao-campo-desktop.png` (refeitos): em 320 px, "VEZ: ZAGUEIROS (2)" numa linha, 16 px longe do Pular (F2 corrigida); no desktop, o campo com "VEZ: GOLEIRO".
- `v2-selecao-walkout-320.png`, `v2-selecao-walkout-desktop.png` (refeitos): walkout do empate dos alas; os apelidos das vagas preenchidas ficam escondidos enquanto o boneco está na frente.
- `v2-selecao-vagas-320.png`, `v2-selecao-vagas-desktop.png` (refeitos): goleiro, zagueiros (Rafa sozinho; Dedé e Guga com EMPATE) e os 3 alas empatados nas vagas, com a vez no meio-campo.
- `v2-selecao-foto-320.png`, `v2-selecao-foto-desktop.png` (refeitos): a foto do time com os dois empates e a legenda; COMPARTILHAR A FOTO numa linha em 320 px.
