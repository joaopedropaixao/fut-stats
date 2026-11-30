# Álbum `ajustes-v1-2`

Prints do QA (volta 1), com a barra de rolagem escondida. Sem rolagem horizontal em nenhum deles.

| Print | Cenário | O que olhar |
|---|---|---|
| `c2-votacao-fez-o-seu-390.png` | C2 (seed `votacao`) | Nota 7,0 com a frase "Fez o seu" sob os dígitos (e `aria-valuetext` "7,0, Fez o seu") |
| `c7-elenco-nota-atual-320.png` | C7 (seed `encerrada`) | A nota da linha é a atual (referência, uma casa): Bruninho 5,9, Carlão 7,3, Dedé 5,7; nada mais na linha |
| `c7-elenco-nota-atual-390.png` | C7 | O mesmo em 390 px |
| `c7-elenco-nota-atual-430.png` | C7 | O mesmo em 430 px |
| `c8-edicao-so-o-admin-390.png` | C8 (Leleco, seed `encerrada`) | Caixa "Só o admin": "Nota inicial (ponto de partida)" 6,0 no stepper, "Nota atual 7,3" só leitura e a frase das 5 últimas rodadas |
| `c8-edicao-so-o-admin-320.png` | C8 | O mesmo em 320 px; rótulo quebra em duas linhas sem cortar |
| `c9-presenca-goleiros-320.png` | C9 (seed `agendada`) | Card de presença com "JOGADORES 14" (3 rostos + "+11") e "GOLEIROS 2" em fileiras separadas; o "G" de cada goleiro visível, sem rosto por cima |
| `c9-presenca-goleiros-360.png` | C9 | O mesmo em 360 px |
| `c9-presenca-goleiros-430.png` | C9 | O mesmo em 430 px |
| `c10-sem-goleiro-390.png` | C10 (goleiros desconfirmados) | "GOLEIROS 0" e "Nenhum ainda" em cinza (`text-disabled`) |
| `c11-ninguem-confirmou-390.png` | C11 (todos desconfirmados) | "Ninguém confirmou ainda", como antes |

Para o card de presença aparecer grande no Feed do seed `agendada`, o QA recuou o `closedAt` da rodada 8 para fora
dos 7 dias de destaque do resultado (só no banco da equipe; o seed foi refeito no fim).
