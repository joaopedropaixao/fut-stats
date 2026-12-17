import { POST_DAILY_LIMIT_LABEL } from '@fut-stats/shared';

/**
 * O quadro do limite do dia (contorno de 3px, sombra dura): aparece no Feed e no formulário quando a API diz que
 * não sobrou vaga (`postsLeftToday === 0`). A mensagem é a do contrato.
 */
export function PostLimitNote({ id, className }: { id?: string; className?: string }) {
  return (
    <p
      id={id}
      className={`border-[3px] border-border-strong bg-surface px-3 py-2 text-sm text-text-muted shadow-[3px_3px_0_0_#000] ${className ?? ''}`}
    >
      {POST_DAILY_LIMIT_LABEL}
    </p>
  );
}
