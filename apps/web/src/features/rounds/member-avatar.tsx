import type { PlayerAvatar } from '@fut-stats/shared';
import { FaceDisc, type AvatarSize } from '../../components/ui/avatar';
import { withNeutralShirt } from '../../lib/avatar';
import { PixelText } from '../../components/ui/pixel-text';

/**
 * Avatar sem time: o rosto com a camiseta pessoal; "G" no goleiro contratado. `neutralShirt` é para o banco de quem
 * ainda não tem time (montagem dos times): ali a camisa é a neutra, a pessoal fica de fora.
 */
export function MemberAvatar({
  nickname,
  avatar,
  goalkeeper,
  size = 40,
  neutralShirt = false,
}: {
  nickname: string;
  avatar: PlayerAvatar;
  goalkeeper?: boolean;
  size?: AvatarSize;
  neutralShirt?: boolean;
}) {
  return (
    <span className="relative inline-flex shrink-0" role="img" aria-label={nickname}>
      <FaceDisc avatar={neutralShirt ? withNeutralShirt(avatar) : avatar} team={null} size={size} />
      {goalkeeper && (
        <span
          aria-hidden
          className="absolute -right-2 -bottom-2 inline-flex size-5 items-center justify-center rounded-full bg-text pl-px text-team-black shadow-[0_0_0_2px_var(--color-surface)]"
        >
          <PixelText className="leading-none">G</PixelText>
        </span>
      )}
    </span>
  );
}
