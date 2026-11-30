import type { ReactNode } from 'react';
import { PixelText } from '../../components/ui/pixel-text';
import { MemberAvatar } from '../../features/rounds/member-avatar';
import { ChipBadge, IconBadge } from '../../features/ranking/rank-badges';
import { PixelGrid, PixelIcon } from '../../features/ranking/record-icons';

/** As candidatas ao ícone do selo Garçom além da cartola (que é a do app). Grade 12 x 12, `#` aceso. */
const BOWTIE = [
  '............',
  '............',
  '#..........#',
  '###......###',
  '####.##.####',
  '####.##.####',
  '###......###',
  '#..........#',
  '............',
  '............',
  '............',
  '............',
] as const;

const MONOCLE_MUSTACHE = [
  '............',
  '...#####....',
  '..#.....#...',
  '..#.....#...',
  '..#.....#.#.',
  '...#####..#.',
  '..........#.',
  '............',
  '#..######..#',
  '.##.####.##.',
  '............',
  '............',
] as const;

const CUP = [
  '............',
  '..########..',
  '###.####.###',
  '#.#.####.#.#',
  '###.####.###',
  '...######...',
  '....####....',
  '.....##.....',
  '.....##.....',
  '....####....',
  '...######...',
  '............',
] as const;

const OPTIONS: { name: string; icon: (size: number) => ReactNode }[] = [
  {
    name: '1 · Cartola de mágico (a do app)',
    icon: (size) => <PixelIcon name="hat" size={size} />,
  },
  { name: '2 · Gravata-borboleta', icon: (size) => <PixelGrid rows={BOWTIE} size={size} /> },
  {
    name: '3 · Monóculo com bigode',
    icon: (size) => <PixelGrid rows={MONOCLE_MUSTACHE} size={size} />,
  },
  { name: '4 · Taça', icon: (size) => <PixelGrid rows={CUP} size={size} /> },
];

const AVATAR = { skin: 'TAN', hair: 'CURLY', hairColor: 'BLACK' } as const;

/**
 * Comparação dos ícones do selo Garçom, cada um na linha do Ranking (só o ícone) e como chip da figurinha.
 * Só em dev (`/dev/garcom`); não é tela de produto.
 */
export function GarcomOptionsPage() {
  return (
    <main className="mx-auto flex max-w-mobile flex-col gap-3 px-4 pt-6 pb-6">
      <title>Garçom: opções de ícone · Fut Stats</title>
      <h1>
        <PixelText wrap className="text-gold">
          Selo Garçom: ícones
        </PixelText>
      </h1>
      <ul className="flex flex-col gap-3">
        {OPTIONS.map((option) => (
          <li
            key={option.name}
            className="flex flex-col gap-2 bg-surface-raised p-3 shadow-[inset_0_0_0_3px_var(--color-border-strong)]"
          >
            <PixelText wrap>{option.name}</PixelText>
            <div className="flex items-center gap-2.5">
              <MemberAvatar nickname="Felipinho" avatar={AVATAR} />
              <PixelText>Felipinho</PixelText>
              <IconBadge icon={option.icon(24)} label="Garçom" />
            </div>
            <span className="flex">
              <ChipBadge icon={option.icon(24)} label="Garçom" />
            </span>
          </li>
        ))}
      </ul>
    </main>
  );
}
