import type { ReactNode } from 'react';
import { PixelText } from '../../components/ui/pixel-text';
import { MemberAvatar } from '../../features/rounds/member-avatar';
import { ChipBadge, IconBadge } from '../../features/ranking/rank-badges';
import { PixelGrid, PixelIcon } from '../../features/ranking/record-icons';

/** As candidatas ao ícone do selo Artilheiro além da chuteira do app. Grade 12 x 12, `#` aceso. */
// B: a chuteira com uma faísca no alto, como a Bola de Ouro
const GOLDEN_BOOT = [
  '.........#..',
  '.####...###.',
  '.####....#..',
  '.####.......',
  '.#####......',
  '.#.#####....',
  '.##.#######.',
  '.##########.',
  '.##########.',
  '############',
  '.#.#..#..#..',
  '............',
] as const;

// C: a chuteira menor chutando uma bolinha
const BOOT_AND_BALL = [
  '............',
  '####........',
  '####........',
  '####........',
  '#####....##.',
  '#.####..#.##',
  '##.####.##.#',
  '#######..##.',
  '#######.....',
  '########....',
  '#.#..#.#....',
  '............',
] as const;

// D: a chuteira "voadora", com linhas de velocidade atrás
const FLYING_BOOT = [
  '............',
  '....####....',
  '....####....',
  '....####....',
  '##..#####...',
  '....#.####..',
  '###.##.#####',
  '....########',
  '.##.########',
  '....########',
  '....#.#..#.#',
  '............',
] as const;

// E (teste): a bola pegando fogo; a bola na cor do selo e as chamas em laranja
const FIRE_BALL = [
  '............',
  '............',
  '............',
  '............',
  '............',
  '.....####...',
  '....##..##..',
  '....#.##.#..',
  '....#.##.#..',
  '....##..##..',
  '.....####...',
  '............',
] as const;
const FIRE_FLAMES = [
  '...#....#...',
  '..##...##.#.',
  '.###..###.#.',
  '.###.#####..',
  '###########.',
  '####.....###',
  '.###......##',
  '###.........',
  '.##.........',
  '###.........',
  '.#..........',
  '............',
] as const;

/** A bola de fogo em duas camadas: a bola em `currentColor` e as chamas em laranja. */
function FireBall({ size }: { size: number }) {
  return (
    <span className="relative inline-flex shrink-0" style={{ width: size, height: size }}>
      <PixelGrid rows={FIRE_BALL} size={size} />
      <span className="absolute inset-0 text-warning">
        <PixelGrid rows={FIRE_FLAMES} size={size} />
      </span>
    </span>
  );
}

const OPTIONS: { name: string; icon: (size: number) => ReactNode }[] = [
  { name: 'A. Chuteira (a do app)', icon: (size) => <PixelIcon name="boot" size={size} /> },
  { name: 'B. Chuteira de ouro', icon: (size) => <PixelGrid rows={GOLDEN_BOOT} size={size} /> },
  { name: 'C. Chuteira e bola', icon: (size) => <PixelGrid rows={BOOT_AND_BALL} size={size} /> },
  { name: 'D. Chuteira voadora', icon: (size) => <PixelGrid rows={FLYING_BOOT} size={size} /> },
  { name: 'E. Bola pegando fogo (teste)', icon: (size) => <FireBall size={size} /> },
];

const AVATAR = { skin: 'TAN', hair: 'CURLY', hairColor: 'BLACK' } as const;

/**
 * Comparação dos ícones do selo Artilheiro, cada um na linha do Ranking (só o ícone) e como chip da figurinha.
 * Só em dev (`/dev/artilheiro`); não é tela de produto.
 */
export function ArtilheiroOptionsPage() {
  return (
    <main className="mx-auto flex max-w-mobile flex-col gap-3 px-4 pt-6 pb-6">
      <title>Artilheiro: opções de ícone · Fut Stats</title>
      <h1>
        <PixelText wrap className="text-gold">
          Selo Artilheiro: ícones
        </PixelText>
      </h1>
      <ol className="flex flex-col gap-3">
        {OPTIONS.map((option) => (
          <li
            key={option.name}
            className="flex flex-col gap-2 bg-surface-raised p-3 shadow-[inset_0_0_0_3px_var(--color-border-strong)]"
          >
            <PixelText wrap>{option.name}</PixelText>
            <div className="flex items-center gap-2.5">
              <MemberAvatar nickname="Leleco" avatar={AVATAR} />
              <PixelText>Leleco</PixelText>
              <IconBadge icon={option.icon(24)} label="Artilheiro" />
            </div>
            <span className="flex">
              <ChipBadge icon={option.icon(24)} label="Artilheiro" />
            </span>
          </li>
        ))}
      </ol>
    </main>
  );
}
