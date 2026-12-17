import { POSITION_LABELS, type PlayerAvatar, type PlayerProfile } from '@fut-stats/shared';
import { formatAverage } from '../ranking/ranking-text';

/** O nome do botão no Perfil e na página do jogador (a janela de novidades manda tocar nele pelo nome). */
export const STICKER_BUTTON_LABEL = 'Figurinha de Natal';

/** O selo da figurinha de Natal. */
export const STICKER_EDITION = 'Edição limitada · Natal 2026';

export type StickerStat = { label: string; value: string };

/** O que a figurinha de Natal mostra, já em texto: tudo vem do perfil que a API já entrega (sem back). */
export type StickerData = {
  nickname: string;
  avatar: PlayerAvatar;
  /** "Meia", "Goleiro"... */
  position: string;
  /** "Ranking 8" (a fonte pixel não tem o "º"), "Poucos jogos" ou "Avulso" (fora do ranking). */
  rank: string;
  /** A média em uma casa ("7,2"), ou "-" sem nota. */
  average: string;
  /** Os cinco números: jogos, vitórias, gols e assistências (goleiro: sem sofrer gol e gols sofridos) e Craques. */
  stats: StickerStat[];
};

const num = (value: number): string => String(value);

/** Monta os textos da figurinha a partir do perfil do jogador (`PlayerProfile`). */
export function stickerData(profile: PlayerProfile): StickerData {
  const { stats } = profile;
  const keeper = stats.goalkeeper;
  const middle: StickerStat[] =
    keeper && keeper.games > 0
      ? [
          { label: 'Sem sofrer gol', value: num(keeper.cleanSheets) },
          { label: 'Gols sofridos', value: num(keeper.conceded) },
        ]
      : [
          { label: 'Gols', value: num(stats.goals) },
          { label: 'Assistências', value: num(stats.assists) },
        ];
  return {
    nickname: profile.nickname,
    avatar: profile.avatar,
    position: POSITION_LABELS[profile.primaryPosition],
    rank:
      profile.rank !== null
        ? `Ranking ${profile.rank}`
        : profile.inRanking === false
          ? 'Avulso'
          : 'Poucos jogos',
    average: stats.average !== null ? formatAverage(stats.average) : '-',
    stats: [
      { label: 'Jogos', value: num(stats.games) },
      { label: 'Vitórias', value: num(stats.wins) },
      ...middle,
      { label: 'Craques', value: num(stats.mvps) },
    ],
  };
}

/** O nome do arquivo da imagem: o apelido em minúsculas, sem acento nem símbolo. */
export function stickerFileName(nickname: string): string {
  const slug = nickname
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `fut-stats-figurinha-natal-2026-${slug || 'jogador'}.png`;
}

/** O texto que vai junto da imagem: "Minha figurinha..." na sua, "Figurinha de Natal 2026 do <apelido>" na de outro jogador. */
export function stickerShareText(nickname: string, mine: boolean): string {
  return mine
    ? `Minha figurinha de Natal 2026 no Fut Stats: ${nickname}`
    : `Figurinha de Natal 2026 do ${nickname} no Fut Stats`;
}
