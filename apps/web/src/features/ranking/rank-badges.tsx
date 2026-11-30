import type { Badge as RankingBadge } from '@fut-stats/shared';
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

/**
 * Os selos de quem lidera um recorde (Artilheiro, Garçom, Paredão), prêmio em ouro com o ícone e, no chip, o nome: a
 * cor nunca é o único sinal. Sem selo, não desenha nada. A API manda quem tem selo; aqui só se mostra.
 */
export function RankBadges({ badges, variant, className }: RankBadgesProps) {
  if (badges.length === 0) return null;
  return (
    <span className={cn('inline-flex flex-wrap items-center gap-1.5', className)}>
      {badges.map((badge) =>
        variant === 'icon' ? (
          <span
            key={badge}
            role="img"
            aria-label={BADGE_LABELS[badge]}
            title={BADGE_LABELS[badge]}
            className="inline-flex size-6 items-center justify-center text-gold"
          >
            <BadgeIcon badge={badge} size={24} />
          </span>
        ) : (
          <span
            key={badge}
            className="inline-flex h-8 items-center gap-1.5 bg-[color-mix(in_srgb,currentColor_14%,transparent)] px-2 text-[color:var(--chip-ink,var(--color-gold))] shadow-[inset_0_0_0_2px_currentColor]"
          >
            <BadgeIcon badge={badge} size={24} />
            <PixelText>{BADGE_LABELS[badge]}</PixelText>
          </span>
        ),
      )}
    </span>
  );
}
