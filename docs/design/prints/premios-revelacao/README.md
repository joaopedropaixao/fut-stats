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
