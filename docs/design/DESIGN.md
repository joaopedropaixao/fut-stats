# Design system v1.4: regras para construir as telas

Este é o documento que o front segue. As peças aparecem desenhadas na folha
[`folha/design-system-v1.3.html`](folha/design-system-v1.3.html), gerada por `python3 folha/build.py`, e os
valores estão em [`tokens.css`](tokens.css). Na dúvida, vale a folha.

## Ideia

Um app de pelada com cara de jogo de fliperama. O fundo é um gramado à noite com holofote no topo, e Branco x
Preto é a identidade. A nostalgia de jogo 2D aparece em três camadas:
- **formato:** canto reto, contorno duro e botão em tecla;
- **letra:** pixel em toda a interface;
- **grandes momentos:** VS, pacote do Craque e revelação do resultado, com pixel art inteira.

É um DS só, sem "modos".

## Cor

| Papel | Token | Uso |
|---|---|---|
| Fundo padrão "Gramado" | `--color-bg` e superfícies | Verde. O tema **"Noite"** (escuro) é opção nas configurações e troca só os tokens de fundo. |
| Texto | `--color-text` (creme) | Branco puro só no time Branco. |
| Ação | `--color-accent` (amarelo) | Só tecla de ação, **uma por tela**, sem brilho. Exceções aprovadas: o **ícone do cartão amarelo** da reação do Feed (ícone, não tecla; decisão do dono, 16 nov 2026); na página da votação, a tecla de quem vota e o **"Encerrar votação"** do admin, juntas e com o bloco do admin separado (rótulo ADMIN e divisor); a palavra **VS** (`--color-game`), o **Desfazer** dentro do aviso, o selo **ADMIN** e o bloco **"?"** do seletor de times, em dourado da família `--color-gold` (com `--color-gold-light` e `--color-gold-shadow`), pois a moeda é recompensa (decisão do dono, 30 out 2026). |
| Recompensa | `--color-gold` (+ `--color-gold-light`, `--color-gold-shadow`) | Craque, 1º lugar do ranking, aviso de resultado, bloco "?" e moeda do seletor. |
| Pódio | `--color-silver` e `--color-bronze` (+ `-light`, `-shadow`) | 2º e 3º lugar do ranking: medalha pixel e moldura do card do topo (o 1º usa o ouro). A medalha é o sinal (coroa no 1º, medalha no 2º e no 3º, com o número ao lado e o nome para leitor de tela); a cor sozinha não basta. Nunca o amarelo de ação. |
| Atenção | `--color-warning` | Prazo e aviso da Hora da Resenha. |
| Votação | `--color-silver` (+ textura de listras na faixa) | Identidade do aviso de votação aberta: moldura, faixa do cabeçalho com listras de cédula, ícone da urna e faixa da linha. A textura e a urna separam do prata do pódio (2º lugar). Nunca é tecla de ação. |
| Convite / vitória | `--color-success` | Presença confirmada, aviso de presença, vitória. |
| Perigo / derrota | `--color-danger` | Ausência, remover, derrota. |
| Zoeira | `--color-flop` (madeira) | Perna de Pau. |

**Cor nunca é o único sinal**, porque há pelo menos um jogador daltônico no grupo. Em protanopia e deuteranopia,
ouro e laranja, verde e vermelho, e amarelo e ouro se confundem. Por isso toda cor vem com ícone, forma ou texto:
- ✓ e ×;
- ▲ e ▼;
- selo "ESCOLHIDO";
- interruptor com LIGADO e DESLIGADO;
- aviso com ícone e título que dizem o tipo.

A seção "Daltonismo" da folha tem a simulação.

## Letra

| Fonte | Onde |
|---|---|
| **Silkscreen** (pixel) | Toda a interface: títulos, botões, abas, selos, rótulos curtos, nomes de jogador, capa. Só caixa alta e **só em 16, 24 ou 32px** (a grade dela é de 8px; fora disso borra). |
| **Dígitos pixel próprios** (SVG, grade 6×9, traço de 2px) | Todo número: nota, posição, placar, contagens, datas. Altura = 9 × escala inteira. O 4 é aberto, o 0 tem risco, o 2 tem topo curvo (não é Z) e a vírgula tem rabicho. |
| **Chakra Petch** | Texto corrido (mais de uma linha), mensagens de erro, explicações e o texto digitado nos campos. Mínimo 13px, entrelinha ≥ 1,4. Cantos quadrados, cara de placar eletrônico: conversa com o canto reto e a Silkscreen sem virar pixel. Pesos 400, 500 e 600. Trocou a Inter na v1.4 (decisão do dono, 23 out 2026). |

- **Em pixel não se abrevia:** "RODADA 12", não "R12"; posição por extenso (Goleiro, Zagueiro, Ala, Meia, Atacante).
  Data e hora são exceção ("SÁB, 24 OUT · 9H").
- **Apelido tem até 10 letras** e aparece inteiro em todo lugar, sem corte.
- **Iniciais do avatar:** as 2 primeiras letras do apelido.
- Rótulo de botão se escreve inteiro. Se não couber, o botão ocupa a linha toda.

## Forma

- Canto reto (raio 0) em tudo. Redondos: avatar, ponto, bolinha do slider, o selo "G" de goleiro e a moeda pixel
  com o G do Google no botão "Entrar com Google" (decisão do dono, 23 out 2026).
- **Exceção "controle redondo":** a barra de abas tem raio 20 e flutua. Só a aba ativa mostra o nome, numa pílula
  de raio 14 com um quadradinho creme em cima; as outras são só ícone, com nome para leitor de tela. Ao trocar de
  aba, a pílula cresce até caber o nome (250 ms, ease-out).
- Card e lista: contorno de 2px (`--shadow-card`), sem sombra.
- **Card de grande momento** (placar do jogo, resultado YOU WIN / YOU LOSE / EMPATE, "Em jogo" e "Hora da Resenha" do
  início): contorno de 3px (`--color-border-strong`) e sombra dura `4px 4px 0` (`moment-frame` no `index.css`), com
  entrada em degraus de 320 ms. Nunca card chapado (decisão do dono, 25 out 2026).
- **Avisos do Feed** (decisão do dono, 16 nov 2026): cada tipo tem a sua **cor de identidade**, na moldura de 3px, na
  faixa do cabeçalho e no ícone do aviso grande, e numa faixa à esquerda e no ícone da linha. A tecla do aviso grande
  é **sempre a amarela** (`--color-accent`); a identidade nunca vai na tecla e o amarelo nunca vai na moldura. A
  linha de aviso tem contorno neutro e faixa colorida à esquerda, sem amarelo. Cor nunca é o único sinal: o ícone e o
  título dizem o tipo.

  | Aviso | Identidade | Tecla do aviso grande |
  |---|---|---|
  | Jogo rolando | vermelho (`--color-danger`) + selo AO VIVO piscando em degraus (parado com reduzir movimento) | Ir para o jogo |
  | Hora da Resenha | laranja (`--color-warning`) | Lançar meus lances / Ir para a Resenha / Ver o jogo |
  | O resultado saiu | ouro (`--color-gold`) | Abrir pacote / Ver resultado |
  | Votação aberta | prata (`--color-silver`), com a urna e a faixa listrada | Dar minhas notas / Ver meus votos / Ver votação |
  | Os times saíram | branco e preto, com o corte diagonal do placar | Ver os times |
  | Presença aberta | verde (`--color-success`) | **Exceção, sem tecla amarela:** CONFIRMAR verde / AUSÊNCIA vermelha, iguais ao detalhe da rodada (decisão do dono, 17 nov 2026) |

  **Votação, decisão do dono (16 nov 2026):** o azul (`--color-vote`) foi retirado por destoar do app. Duas opções da
  família do app foram montadas: (a) **prata** com a urna e a faixa listrada, que é a aplicada
  (`docs/design/prints/feed/design-2/opcoes/`), e (b) o verde-luz do refletor (`#d6fabe`), descartada em 17 nov 2026. O prata ganhou pela
  leitura de "cédula" e por ter caráter; a faixa listrada e a urna evitam que se confunda com a medalha de prata do
  pódio. Contraste do prata sobre as superfícies verdes ≥ 4,5:1 (testado).

- O que flutua (aviso, barra de abas, gaveta, menu): contorno + sombra sólida `4px 4px 0` preta (`--shadow-float`).
  No tema Noite a sombra vira cinza-escuro (`--color-shadow-night`), porque o preto some no fundo quase preto
  (decisão do dono, 23 out 2026).
- Botão principal é **tecla**: amarelo chapado, borda preta de 3px e sombra dura. Pressionado, desce 4px e perde a
  sombra.

## Componentes (na folha)

| Grupo | Peças |
|---|---|
| Base | Cores, fundo Gramado/Noite com holofote, tipografia, pixel legível, forma e profundidade |
| Ações | Tecla (normal, pressionada, foco, carregando), contorno, desabilitado, perigo, ícone 44×44 |
| Identidade | Selos (times, Craque, Perna de Pau, posição, prazo), avatares com anel do time e goleiro |
| Entrada | Presença (CONFIRMAR / AUSÊNCIA, 64px), campos de texto com foco e erro |
| Partida | Placar com corte diagonal (assinatura 1), campo 1-2-3-1 com banco, seleção e desfazer (assinatura 2), figurinhas |
| Notas e votos | Nota (stepper + slider, sem pular jogador), revisão, voto em 2 passos (Craque, depois Perna de Pau), Fim de jogo, "Seus votos" editável até o prazo e encerrado |
| Estados | Aviso com desfazer, esqueleto, vazio, erro com "Tentar de novo", gavetas de confirmação, "A votação fechou" |
| Feed | Um aviso grande por vez (resultado > votação > presença); os outros em linha. Ranking com média da temporada |
| Grandes momentos | VS (entrada, choque, quadro final) e pacote do Craque (suspense, rasgo, revelação), com tempos |
| Navegação | Barra de abas redonda, 5 abas, pílula ativa |
| Configurações e admin | Interruptor (Fundo Noite), data e hora da rodada, linha de elenco com menu, encerrar votação, remover jogador |

## Movimento

- Microinterações de 150 a 250 ms, ease-out. O dígito do placar e dos contadores que muda "bate" (escala em 3 degraus,
  220 ms).
- Gaveta: abre em até 200 ms e fecha em até 150 ms; a gaveta de confirmação fecha na hora e a chamada segue por trás.
- **Grandes momentos:** até 2 s no total, sempre com "Pular". A pixel art anda em degraus, sem suavizar. Som
  desligado por padrão. **Exceção (dono, 23 dez 2026):** a revelação dos Melhores do ano vai a ~5 s por prêmio, ~9 s no
  Craque do Ano e ~6 s por jogador na Seleção da temporada, com "Pular" visível desde o primeiro quadro
  (`docs/specs/melhores-do-ano.md` › Volta 2).
- **Reduzir movimento:** os grandes momentos vão direto para o quadro final com um fade, e o resto troca sem animar.

## Pisos de qualidade

- Alvo de toque ≥ 44px.
- Texto ≥ 13px.
- Contraste AA em texto.
- Contornos clicáveis com `--color-border-strong`.
- Nenhum dia da semana fixo nos textos: o dia é o **dia da pelada**, escolhido pelo admin.

## Regras de produto que o design assume

Estas regras foram decididas pelo dono em 22 e 23 out 2026 e estão registradas no `CONTEXT.md` (1 e 3 já
implementadas no domínio; 2 vai no perfil do jogador):
1. **Nota para todos:** quem vota dá nota a todos que jogaram, menos a si mesmo, sem pular. Votar continua opcional
   como um todo.
2. **Apelido com até 10 letras.**
3. **Notas e votos podem ser alterados até o fim do prazo da votação.** O prazo em si ainda não está definido (a
   folha usa "22h" só como exemplo).
