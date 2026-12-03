// Dados fictícios do seed de desenvolvimento: o grupo, os membros e o roteiro das rodadas.
// A lógica que transforma isto em linhas do banco (validando tudo pelo domínio) fica em `seed.ts`.
import {
  AVATAR_BEARDS,
  AVATAR_HAIR_COLORS,
  AVATAR_HAIRS,
  AVATAR_SHIRTS,
  AVATAR_SKINS,
  type MatchScore,
  type PlayerAvatar,
  type PostReaction,
} from '@fut-stats/domain';
import type { PlayerType, Position, Role } from '../generated/prisma/enums';

/** O login de dev e quem já tem banco local dependem do slug e do convite: não mudar. */
export const SEED_GROUP = {
  name: 'Pelada de Quinta',
  slug: 'pelada-de-quinta',
  inviteCode: 'convite-dev',
} as const;

export const SEED_LOCATION = 'Society do Bairro';

/** Semente do sorteio (times, autores dos lances): mesma semente, mesmos dados. */
export const SEED_RANDOM = 20261024;

export interface SeedMember {
  name: string;
  nickname: string;
  role?: Role;
  primaryPosition: Position;
  secondaryPositions: Position[];
  initialRating: number;
  isHiredGoalkeeper?: boolean;
  /** Padrão: mensalista. */
  playerType?: PlayerType;
}

/**
 * Bonequinho do membro número `index` do seed: fixo e variado, sem sorteio. Pele e cabelo andam em ciclos de 5 e 6
 * (só repetem a dupla a cada 30 membros) e a cor do cabelo anda de 2 em 2, então nenhum dos 21 membros repete
 * o bonequinho e toda opção das três listas aparece. Barba (ciclo de 5) e camiseta (de 5 em 5 sobre as 16) também
 * variam: tem careca de barba, e as 16 camisetas aparecem entre os 22 membros.
 */
export function seedAvatarFor(index: number): PlayerAvatar {
  return {
    skin: AVATAR_SKINS[index % AVATAR_SKINS.length]!,
    hair: AVATAR_HAIRS[index % AVATAR_HAIRS.length]!,
    hairColor: AVATAR_HAIR_COLORS[(index * 2 + 1) % AVATAR_HAIR_COLORS.length]!,
    beard: AVATAR_BEARDS[index % AVATAR_BEARDS.length]!,
    shirt: AVATAR_SHIRTS[(index * 5) % AVATAR_SHIRTS.length]!,
  };
}

/**
 * Mensalista que saiu do grupo: inativo, fora de todas as rodadas (o Elenco mostra a seção Inativos). Só o seed
 * de dev cria; mora fora de `MEMBERS` para não entrar nos sorteios e nas rodadas.
 */
export const INACTIVE_MEMBER: SeedMember = {
  name: 'Wellington Prado',
  nickname: 'Sumido',
  primaryPosition: 'MIDFIELDER',
  secondaryPositions: [],
  initialRating: 6,
};

/**
 * Avulsos do seed (`playerType: 'CASUAL'`): Felipinho joga quase toda semana e tem bons números (mostra o avulso
 * fora do ranking enquanto o interruptor do grupo está desligado), Igão falta as últimas rodadas e Tavinho joga pouco.
 */
export const MEMBERS: readonly SeedMember[] = [
  // Admins (também jogam)
  {
    name: 'Carlos Andrade',
    nickname: 'Carlão',
    role: 'ADMIN',
    primaryPosition: 'MIDFIELDER',
    secondaryPositions: ['WINGER'],
    initialRating: 7,
  },
  {
    name: 'Rafael Moura',
    nickname: 'Rafa',
    role: 'ADMIN',
    primaryPosition: 'DEFENDER',
    secondaryPositions: ['MIDFIELDER'],
    initialRating: 6.5,
  },
  // Jogadores de linha
  {
    name: 'Bruno Lima',
    nickname: 'Bruninho',
    primaryPosition: 'DEFENDER',
    secondaryPositions: ['WINGER'],
    initialRating: 6,
  },
  {
    name: 'Diego Souza',
    nickname: 'Diegão',
    primaryPosition: 'DEFENDER',
    secondaryPositions: [],
    initialRating: 7.5,
  },
  {
    name: 'Eduardo Ramos',
    nickname: 'Dudu',
    primaryPosition: 'DEFENDER',
    secondaryPositions: ['MIDFIELDER'],
    initialRating: 5.5,
  },
  {
    name: 'André Fontes',
    nickname: 'Dedé',
    primaryPosition: 'DEFENDER',
    secondaryPositions: [],
    initialRating: 6,
  },
  {
    name: 'Felipe Costa',
    nickname: 'Felipinho',
    primaryPosition: 'WINGER',
    secondaryPositions: ['FORWARD'],
    initialRating: 8,
    playerType: 'CASUAL',
  },
  {
    name: 'Gustavo Pereira',
    nickname: 'Guga',
    primaryPosition: 'WINGER',
    secondaryPositions: ['DEFENDER'],
    initialRating: 6.5,
  },
  {
    name: 'Henrique Alves',
    nickname: 'Rique',
    primaryPosition: 'WINGER',
    secondaryPositions: ['MIDFIELDER'],
    initialRating: 7,
  },
  {
    name: 'Igor Martins',
    nickname: 'Igão',
    primaryPosition: 'WINGER',
    secondaryPositions: ['DEFENDER'],
    initialRating: 5,
    playerType: 'CASUAL',
  },
  {
    name: 'Vinícius Prado',
    nickname: 'Vini',
    primaryPosition: 'WINGER',
    secondaryPositions: ['FORWARD'],
    initialRating: 7,
  },
  {
    name: 'João Ferreira',
    nickname: 'Jota',
    primaryPosition: 'MIDFIELDER',
    secondaryPositions: ['FORWARD'],
    initialRating: 8.5,
  },
  {
    name: 'Lucas Rocha',
    nickname: 'Luquinha',
    primaryPosition: 'MIDFIELDER',
    secondaryPositions: ['WINGER', 'DEFENDER'],
    initialRating: 6,
  },
  {
    name: 'Thiago Rezende',
    nickname: 'Thiaguinho',
    primaryPosition: 'MIDFIELDER',
    secondaryPositions: ['DEFENDER'],
    initialRating: 6.5,
  },
  {
    name: 'Marcelo Dias',
    nickname: 'Marcelinho',
    primaryPosition: 'FORWARD',
    secondaryPositions: ['WINGER'],
    initialRating: 7.5,
  },
  {
    name: 'Nicolas Teixeira',
    nickname: 'Nico',
    primaryPosition: 'FORWARD',
    secondaryPositions: ['MIDFIELDER'],
    initialRating: 6.5,
  },
  {
    name: 'Otávio Barros',
    nickname: 'Tavinho',
    primaryPosition: 'FORWARD',
    secondaryPositions: [],
    initialRating: 5.5,
    playerType: 'CASUAL',
  },
  {
    name: 'Leandro Carvalho',
    nickname: 'Leleco',
    primaryPosition: 'FORWARD',
    secondaryPositions: ['WINGER'],
    initialRating: 6,
  },
  // Goleiros: 2 contratados e 1 mensalista que joga no gol
  {
    name: 'Paulo Santos',
    nickname: 'Paredão',
    primaryPosition: 'GOALKEEPER',
    secondaryPositions: [],
    initialRating: 7.5,
    isHiredGoalkeeper: true,
  },
  {
    name: 'Ricardo Nunes',
    nickname: 'Muralha',
    primaryPosition: 'GOALKEEPER',
    secondaryPositions: [],
    initialRating: 7,
    isHiredGoalkeeper: true,
  },
  {
    name: 'Sérgio Melo',
    nickname: 'Serginho',
    primaryPosition: 'GOALKEEPER',
    secondaryPositions: [],
    initialRating: 6,
  },
];

/**
 * Presença de uma rodada, por apelido. Quem não está em `declined` nem em `noAnswer` confirmou
 * (e, numa rodada com times, jogou). Os goleiros entram nas mesmas listas.
 */
export interface AttendancePlan {
  declined: readonly string[];
  noAnswer: readonly string[];
}

/** Roteiro de uma rodada passada (encerrada). */
export interface PastRoundPlan extends AttendancePlan {
  score: MatchScore;
  /** Gols contra a favor de cada time (feitos por quem é do outro). Padrão: nenhum. */
  ownGoalsFor?: Partial<MatchScore>;
  /** Um jogador do time que mais fez gols marca exatamente 3. */
  hatTrick?: boolean;
}

/**
 * As 8 rodadas passadas, da mais antiga (8 semanas atrás) para a mais recente (semana passada).
 * São 18 de linha e 3 goleiros: confirmados de linha entre 12 e 16 = de 0 a 2 reservas por time.
 * O Igão falta as últimas 4 (e não responde a atual).
 */
export const PAST_ROUNDS: readonly PastRoundPlan[] = [
  // 16 de linha: 2 reservas em cada time
  {
    declined: ['Serginho', 'Leleco'],
    noAnswer: ['Dedé'],
    score: { WHITE: 3, BLACK: 2 },
  },
  // Empate; 15 de linha: 2 x 1 reservas
  {
    declined: ['Serginho', 'Dudu', 'Thiaguinho'],
    noAnswer: ['Vini'],
    score: { WHITE: 2, BLACK: 2 },
  },
  // Placar curto; 12 de linha: sem reservas
  {
    declined: ['Serginho', 'Felipinho', 'Nico', 'Luquinha'],
    noAnswer: ['Tavinho', 'Dedé', 'Leleco'],
    score: { WHITE: 0, BLACK: 1 },
  },
  // Goleada com hat-trick; 14 de linha: 1 reserva em cada time
  {
    declined: ['Serginho', 'Diegão', 'Rique', 'Thiaguinho'],
    noAnswer: ['Bruninho'],
    score: { WHITE: 7, BLACK: 1 },
    hatTrick: true,
  },
  // Com gol contra; 13 de linha: 1 x 0 reservas. Igão começa a faltar.
  {
    declined: ['Serginho', 'Igão', 'Guga', 'Marcelinho'],
    noAnswer: ['Jota', 'Leleco'],
    score: { WHITE: 4, BLACK: 3 },
    ownGoalsFor: { BLACK: 1 },
  },
  // 0 x 0; Muralha não vem e o Serginho vai pro gol; 12 de linha: sem reservas
  {
    declined: ['Muralha', 'Igão', 'Vini', 'Nico'],
    noAnswer: ['Dudu', 'Carlão', 'Leleco'],
    score: { WHITE: 0, BLACK: 0 },
  },
  // Com gol contra; 16 de linha: 2 reservas em cada time
  {
    declined: ['Serginho', 'Igão'],
    noAnswer: ['Tavinho'],
    score: { WHITE: 3, BLACK: 1 },
    ownGoalsFor: { WHITE: 1 },
  },
  // Semana passada: jogo aberto, com gol contra; 14 de linha
  {
    declined: ['Igão', 'Luquinha', 'Dedé'],
    noAnswer: ['Serginho', 'Thiaguinho'],
    score: { WHITE: 4, BLACK: 5 },
    ownGoalsFor: { WHITE: 1 },
  },
];

/** Presença da rodada atual: 16 confirmados (2 goleiros e 14 de linha), 3 recusas e 2 sem resposta. */
export const CURRENT_ROUND: AttendancePlan = {
  declined: ['Serginho', 'Dudu', 'Leleco'],
  noAnswer: ['Igão', 'Thiaguinho'],
};

/** Cenário `resenha`: placar final já lançado e, dos lances, só parte (faltam gols e assistências). */
export const RESENHA_SCORE: MatchScore = { WHITE: 3, BLACK: 2 };

/** Gols lançados na `resenha` (um deles é gol contra do Preto, que conta para o Branco). */
export const RESENHA_GOALS: MatchScore = { WHITE: 2, BLACK: 1 };

/** Gols contra entre os lançados da `resenha`, por time que ganhou o gol. */
export const RESENHA_OWN_GOALS_FOR: Partial<Record<'WHITE' | 'BLACK', number>> = { WHITE: 1 };

/**
 * Quem fica sem votar no cenário `votacao`: os dois admins, que são quem se entra como no login de dev
 * (a tela de votar aparece para eles e o admin ainda vê quem falta).
 */
export const DEV_WITHOUT_VOTE: ReadonlySet<string> = new Set(['Carlão', 'Rafa']);

/** Resenha de exemplo do Feed: o autor é admin; `hoursAgo` conta de "agora" do seed; reações e comentários por apelido. */
export interface SeedPost {
  author: string;
  title: string | null;
  body: string;
  hoursAgo: number;
  reactions: readonly (readonly [nickname: string, reaction: PostReaction])[];
  /** `minutesLater` depois da resenha. */
  comments: readonly { author: string; text: string; minutesLater: number }[];
}

/**
 * Três resenhas para o Feed não nascer vazio: a mais nova é longa e com quebra de linha, a do meio não tem título
 * e a mais velha é curta. Sem dia da semana escrito à mão (o dia da pelada é do grupo).
 */
export const SEED_POSTS: readonly SeedPost[] = [
  {
    author: 'Carlão',
    title: 'Quem mandou bem na última rodada',
    body: [
      'Gente, que jogo foi esse. O Branco virou no segundo tempo e o Preto quase empatou nos acréscimos, com o Muralha fechando o gol de um jeito que eu não via há tempos.',
      '',
      'Destaques:',
      '- Defesa do Branco sem tomar susto depois do intervalo',
      '- Meio-campo do Preto acordou tarde, mas acordou',
      '- Os dois goleiros merecem palmas',
      '',
      'Quem não confirmou presença perdeu um joguinho de verdade. Na próxima rodada a ideia é a mesma: chegar cedo, trazer o colete e aquecer antes de a bola rolar. Quem puder, leve a bomba de ar, porque a bola do society está murchando de novo.',
      '',
      'Abre a votação assim que os times saírem. Capricha nas notas, vale pelo grupo todo.',
    ].join('\n'),
    hoursAgo: 6,
    reactions: [
      ['Rafa', 'CATFISH'],
      ['Bruninho', 'YELLOW_CARD'],
      ['Diegão', 'CATFISH'],
      ['Dudu', 'BALL'],
      ['Muralha', 'YELLOW_CARD'],
      ['Paredão', 'OSS'],
    ],
    comments: [
      {
        author: 'Muralha',
        text: 'Valeu, Carlão! Bola murcha não me assusta, mas a bomba eu levo.',
        minutesLater: 25,
      },
      { author: 'Bruninho', text: 'Segundo tempo foi coisa de cinema.', minutesLater: 70 },
      { author: 'Rafa', text: 'Vou trazer a bomba e o colete extra.', minutesLater: 140 },
    ],
  },
  {
    author: 'Rafa',
    title: null,
    body: 'Lembrete rápido: quem for faltar avisa na presença antes de os times saírem. Fechar o time na última hora é o que mais estraga a rodada.',
    hoursAgo: 52,
    reactions: [
      ['Carlão', 'YELLOW_CARD'],
      ['Dedé', 'BALL'],
      ['Igão', 'POPCORN'],
    ],
    comments: [{ author: 'Igão', text: 'Fui eu, né? Pode falar.', minutesLater: 40 }],
  },
  {
    author: 'Carlão',
    title: 'Bem-vindos ao Feed',
    body: 'A partir de agora as resenhas ficam aqui. Reaja, comente e apareça nos grandes momentos.',
    hoursAgo: 120,
    reactions: [['Rafa', 'CATFISH']],
    comments: [],
  },
];
