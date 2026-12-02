import type { RosterMember } from '@fut-stats/shared';
import { useEffect, useRef, useState } from 'react';
import { Button, IconButton } from '../../components/ui/button';
import { Icon } from '../../components/ui/icons';
import { apiErrorMessage } from '../../lib/api';
import { cn } from '../../lib/cn';
import { Sheet } from '../../components/ui/sheet';
import { claimShareText, claimUrl, claimWhatsappUrl } from './guest-link';
import { useGuestClaimLink } from './queries';

type Notice = 'copied' | 'copy-failed';

/**
 * "Convidar para o app": gera o link de vínculo do convidado ao abrir (o anterior para de valer) e mostra como o
 * `InviteCard`: o link, Copiar e Compartilhar. Quem abrir o link logado assume este jogador, com o histórico.
 */
export function ClaimLinkSheet({
  groupId,
  groupName,
  member,
  onClose,
}: {
  groupId: string;
  groupName: string;
  member: RosterMember;
  onClose: () => void;
}) {
  const claim = useGuestClaimLink(groupId, member.id);
  const [notice, setNotice] = useState<Notice | null>(null);
  const noticeTimer = useRef<number>(undefined);
  const { mutate } = claim;

  // Abriu a gaveta: gera o código (uma vez; o 2º disparo do modo estrito só pede o mesmo de novo)
  useEffect(() => {
    mutate();
  }, [mutate]);
  useEffect(() => () => window.clearTimeout(noticeTimer.current), []);

  const link = claim.data ? claimUrl(window.location.origin, claim.data.code) : null;
  const text = link ? claimShareText(member.nickname, groupName, link) : '';

  async function copy() {
    if (!link) return;
    window.clearTimeout(noticeTimer.current);
    try {
      await navigator.clipboard.writeText(link);
      setNotice('copied');
      noticeTimer.current = window.setTimeout(() => setNotice(null), 3000);
    } catch {
      setNotice('copy-failed');
    }
  }

  async function share() {
    if (!link) return;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ text });
        return;
      } catch (error) {
        // A pessoa fechou a folha de compartilhar: não abre outra
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    window.open(claimWhatsappUrl(text), '_blank', 'noopener');
  }

  return (
    <Sheet
      title={`Convidar ${member.nickname}`}
      onClose={onClose}
      actions={(close) => (
        <>
          <Button variant="outline" size={52} label="Voltar" className="flex-1" onClick={close} />
          <Button
            size={52}
            icon="share"
            label="Compartilhar"
            className="flex-1"
            disabled={!link}
            onClick={() => void share()}
          />
        </>
      )}
    >
      <div className="flex flex-col gap-3">
        <p className="text-sm">
          Quem abrir este link e entrar vira {member.nickname}, com o histórico dele. Cada link novo
          troca o anterior.
        </p>
        {claim.isError ? (
          <div className="flex flex-col gap-3">
            <p role="alert" className="text-sm text-[#fca5a5]">
              {apiErrorMessage(claim.error, 'Não deu para gerar o link agora. Tente de novo.')}
            </p>
            <Button
              variant="outline"
              size={48}
              icon="redo"
              label="Tentar de novo"
              block
              onClick={() => mutate()}
            />
          </div>
        ) : (
          <div className="flex gap-3">
            {link ? (
              <p className="flex min-h-11 min-w-0 flex-1 items-center bg-track px-3 py-2 text-sm break-all text-text shadow-card select-all">
                {link}
              </p>
            ) : (
              <div
                role="status"
                aria-label="Gerando o link"
                className="min-h-11 flex-1 bg-surface-raised shadow-card"
              />
            )}
            <IconButton
              icon={notice === 'copied' ? 'check' : 'copy'}
              label={notice === 'copied' ? 'Link copiado' : 'Copiar link'}
              disabled={!link}
              onClick={() => void copy()}
            />
          </div>
        )}
        <p
          role="status"
          className={cn('text-caption empty:hidden', notice === 'copy-failed' && 'text-[#fca5a5]')}
        >
          {notice === 'copied' && (
            <>
              <Icon
                name="check"
                size={14}
                strokeWidth={2.6}
                className="mr-1.5 inline-block align-[-2px] text-success"
              />
              Link copiado
            </>
          )}
          {notice === 'copy-failed' && 'Não deu para copiar. Toque e segure o link para copiar.'}
        </p>
      </div>
    </Sheet>
  );
}
