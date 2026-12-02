import { ALREADY_MEMBER_LABEL, POSITION_LABELS } from '@fut-stats/shared';
import { useEffect } from 'react';
import { useParams } from 'react-router';
import { QueryServerWait } from '../../app/server-wait';
import { Button, ButtonLink, LinkButton } from '../../components/ui/button';
import { GoogleMark } from '../../components/ui/google-mark';
import { PixelText } from '../../components/ui/pixel-text';
import { clearPendingDestination, savePendingDestination } from '../../features/group/invite-code';
import { guestClaimKey, useClaimGuest, useGuestClaimPreview } from '../../features/guests/queries';
import { useSession } from '../../features/session/use-session';
import { ApiError, LOGIN_URL } from '../../lib/api';
import { ChalkCorner } from './chalk';

/**
 * /vincular/:code: o convidado abre o link que o admin mandou. Sem sessão, entra com o Google e volta para cá; logado,
 * vê "Você é o Zé da Pelada X?" e toca "Sou eu, entrar" para assumir o jogador (com o histórico) e cair no app.
 */
export function GuestClaimPage() {
  const { code = '' } = useParams();
  const session = useSession();
  // Se a pessoa voltou do login por aqui, o destino guardado já cumpriu o papel
  useEffect(() => {
    if (session.data) clearPendingDestination();
  }, [session.data]);
  const signedIn = Boolean(session.data);
  // Sem conseguir saber a sessão: o caminho é entrar com o Google e voltar para cá
  const signedOut = session.data === null || (session.data === undefined && session.isError);

  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-6 px-4 pt-6 pb-10">
      <title>Vincular convidado · Fut Stats</title>
      {signedOut && <SignInStep code={code} />}
      {signedIn && <Claim code={code} />}
      {!signedOut && !signedIn && <ClaimSkeleton />}
    </div>
  );
}

function SignInStep({ code }: { code: string }) {
  return (
    <>
      <header className="relative flex flex-col gap-4 overflow-hidden bg-surface-raised p-5 shadow-card">
        <ChalkCorner />
        <PixelText className="relative text-success">Convite de jogador</PixelText>
        <PixelText as="h1" size={32} wrap className="relative pr-10 outline-none">
          Você jogou com a gente?
        </PixelText>
      </header>
      <div className="flex flex-col gap-4">
        <p className="text-base text-text-muted">
          Entre com o Google para ficar com o seu jogador e o seu histórico. Depois do login você
          volta direto para cá.
        </p>
        <ButtonLink
          href={LOGIN_URL}
          label="Entrar com Google"
          mark={<GoogleMark />}
          block
          onClick={() => savePendingDestination(`/vincular/${code}`)}
        />
      </div>
    </>
  );
}

function Claim({ code }: { code: string }) {
  const preview = useGuestClaimPreview(code, true);
  const claim = useClaimGuest(code);
  const notFound = preview.error instanceof ApiError && preview.error.status === 404;

  // A prévia ainda não veio (ou falhou, menos o 404 do link inválido): a espera do servidor, como na abertura do app
  if (preview.data === undefined && !notFound) {
    return (
      <QueryServerWait
        query={preview}
        queryKey={guestClaimKey(code)}
        skeleton={<ClaimSkeleton />}
      />
    );
  }
  if (!preview.data) return <InvalidClaim />;

  const { nickname, groupName, primaryPosition } = preview.data;
  const alreadyMember =
    claim.error instanceof ApiError && claim.error.status === 409
      ? (claim.error.body?.message ?? ALREADY_MEMBER_LABEL)
      : null;
  return (
    <>
      <header className="relative flex flex-col gap-4 overflow-hidden bg-surface-raised p-5 shadow-card">
        <ChalkCorner />
        <PixelText className="relative text-success">Convite de jogador</PixelText>
        <PixelText as="h1" size={32} wrap className="relative pr-10 outline-none">
          {`Você é o ${nickname} da ${groupName}?`}
        </PixelText>
        <PixelText className="relative text-text-muted">
          {POSITION_LABELS[primaryPosition]}
        </PixelText>
      </header>
      <p className="text-base text-text-muted">
        Sua conta passa a ser este jogador e o histórico dele fica com você.
      </p>
      {claim.isError && (
        <p role="alert" className="text-sm text-[#fca5a5]">
          {alreadyMember ?? 'Não deu para concluir agora. Tente de novo em instantes.'}
        </p>
      )}
      <Button
        label="Sou eu, entrar"
        block
        loading={claim.isPending || claim.isSuccess}
        onClick={() => claim.mutate()}
      />
    </>
  );
}

function ClaimSkeleton() {
  return (
    <div
      role="status"
      aria-label="Carregando convite"
      className="flex flex-col gap-4 bg-surface-raised p-5 shadow-card"
    >
      <div className="h-5 w-24 bg-surface-3 shadow-card" />
      <div className="h-9 w-3/4 bg-surface-3 shadow-card" />
      <div className="h-7 w-1/2 bg-surface-3 shadow-card" />
    </div>
  );
}

/** Código errado, já usado ou trocado por um link novo: o campinho vazio e o caminho para o início. */
function InvalidClaim() {
  return (
    <div className="flex flex-col items-center gap-4 px-6 py-10 text-center shadow-card">
      <svg width="96" height="56" viewBox="0 0 96 56" fill="none" strokeWidth="2" aria-hidden>
        <rect x="2" y="2" width="92" height="52" className="stroke-chalk" />
        <line x1="48" y1="2" x2="48" y2="54" className="stroke-chalk" />
        <circle cx="48" cy="28" r="10" className="stroke-chalk" />
      </svg>
      <PixelText as="h1" size={24} wrap className="justify-center outline-none">
        Link inválido ou já usado
      </PixelText>
      <p role="alert" className="max-w-70 text-sm text-text-muted">
        Peça um link novo ao admin da pelada.
      </p>
      <LinkButton to="/" variant="outline" label="Ir para o início" block />
    </div>
  );
}
