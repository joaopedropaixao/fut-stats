import type { Badge as RankingBadge } from '@fut-stats/shared';
import type { ReactNode } from 'react';
import { PixelText } from '../../components/ui/pixel-text';
import { cn } from '../../lib/cn';
import { BadgeIcon } from './record-icons';
import { BADGE_LABELS } from './records-text';

type RankBadgesProps = {
  badges: readonly RankingBadge[];
  /**
   * `icon`: só o ícone, na linha do ranking, ao lado do apelido (o nome vai em `aria-label` e `title`).
   * `chip`: o chip com o nome ("ARTILHEIRO"), na figurinha e no Perfil (a tinta vem de `--chip-ink`, ouro por padrão).
   */
  variant: 'icon' | 'chip';
  className?: string;
};

/** O selo na linha do ranking: só o ícone, com o nome em `aria-label` e `title`. */
export function IconBadge({ icon, label }: { icon: ReactNode; label: string }) {
  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className="inline-flex size-6 items-center justify-center text-gold"
    >
      {icon}
    </span>
  );
}

/** O selo na figurinha e no Perfil: o chip com o ícone e o nome. */
export function ChipBadge({ icon, label }: { icon: ReactNode; label: string }) {
  return (
    <span className="inline-flex h-8 items-center gap-1.5 bg-[color-mix(in_srgb,currentColor_14%,transparent)] px-2 text-[color:var(--chip-ink,var(--color-gold))] shadow-[inset_0_0_0_2px_currentColor]">
      {icon}
      <PixelText>{label}</PixelText>
    </span>
  );
}

/**
 * Os selos de quem lidera um recorde (Artilheiro, Garçom, Paredão), prêmio em ouro com o ícone e, no chip, o nome: a
 * cor nunca é o único sinal. Sem selo, não desenha nada. A API manda quem tem selo; aqui só se mostra.
 */
export function RankBadges({ badges, variant, className }: RankBadgesProps) {
  if (badges.length === 0) return null;
  const Badge = variant === 'icon' ? IconBadge : ChipBadge;
  return (
    <span className={cn('inline-flex flex-wrap items-center gap-1.5', className)}>
      {badges.map((badge) => (
        <Badge
          key={badge}
          icon={<BadgeIcon badge={badge} size={24} />}
          label={BADGE_LABELS[badge]}
        />
      ))}
    </span>
  );
}
