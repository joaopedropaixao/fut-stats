import {
  POST_BODY_MAX_LENGTH,
  POST_TITLE_MAX_LENGTH,
  postInputSchema,
  type Post,
} from '@fut-stats/shared';
import { useEffect, useState, type FormEvent } from 'react';
import { Navigate, useBlocker, useNavigate } from 'react-router';
import { Button } from '../../components/ui/button';
import { PixelText } from '../../components/ui/pixel-text';
import { Sheet } from '../../components/ui/sheet';
import { ErrorState, SkeletonList } from '../../components/ui/states';
import { TextArea } from '../../components/ui/text-area';
import { TextField } from '../../components/ui/text-field';
import { useNotice } from '../../components/ui/use-notice';
import { PostLimitNote } from '../../features/feed/post-limit';
import { isDailyLimitError, postsLeftText, showPostsLeft } from '../../features/feed/posts-left';
import { useCreatePost, usePost, usePosts, useUpdatePost } from '../../features/feed/queries';
import { countCharacters } from '../../features/feed/text-count';
import { flashState } from '../../features/group/flash';
import { useCurrentGroup } from '../../features/group/use-current-group';
import { RouteButton } from '../../features/rounds/route-button';
import { apiErrorMessage } from '../../lib/api';

/**
 * /resenhas/nova: todo membro escreve. Quantas vagas sobram hoje vem da API (`postsLeftToday` da lista: `null` é
 * admin, sem limite); com 0, o quadro do limite e o "Voltar" tomam o lugar do formulário.
 */
export function NewPostPage() {
  const { group } = useCurrentGroup();
  if (!group) return null;
  return <NewPost groupId={group.id} isAdmin={group.role === 'ADMIN'} />;
}

function NewPost({ groupId, isAdmin }: { groupId: string; isAdmin: boolean }) {
  const posts = usePosts(groupId);
  const fetched = posts.data?.pages[0]?.postsLeftToday;
  // Guarda a primeira resposta: publicar refaz a lista e o formulário não pode sumir no meio do envio
  const [left, setLeft] = useState(fetched);
  if (left === undefined && fetched !== undefined) setLeft(fetched);

  // Admin não tem limite: o formulário não espera a lista
  if (isAdmin) return <PostForm groupId={groupId} postsLeft={null} />;
  if (left === undefined && posts.isError)
    return (
      <>
        <Back />
        <ErrorState
          title="Não deu para abrir a tela"
          message="Confira a internet e tente de novo."
          onRetry={() => void posts.refetch()}
          retrying={posts.isFetching}
        />
      </>
    );
  if (left === undefined)
    return (
      <>
        <Back />
        <SkeletonList rows={3} label="Carregando" />
      </>
    );
  if (left === 0)
    return (
      <>
        <title>Nova resenha · Fut Stats</title>
        <Back />
        <PixelText as="h1" size={24} wrap className="outline-none">
          Nova resenha
        </PixelText>
        <PostLimitNote />
      </>
    );
  return <PostForm groupId={groupId} postsLeft={left} />;
}

/** /resenhas/:postId/editar: edita quem pode (`canManage` da resenha: admin em qualquer uma, jogador na sua); os outros voltam ao Feed. */
export function EditPostPage({ postId }: { postId: string }) {
  const { group } = useCurrentGroup();
  const post = usePost(group?.id ?? '', group ? postId : undefined);
  if (!group) return null;

  if (post.isError)
    return (
      <>
        <Back />
        <ErrorState
          title="Não deu para abrir a resenha"
          message="Confira a internet e tente de novo."
          onRetry={() => void post.refetch()}
          retrying={post.isFetching}
        />
      </>
    );
  if (post.data === undefined)
    return (
      <>
        <Back />
        <SkeletonList rows={3} label="Carregando a resenha" />
      </>
    );
  if (post.data === null)
    return (
      <>
        <Back />
        <ErrorState title="Resenha não encontrada" message="Ela pode ter sido apagada." />
      </>
    );
  if (!post.data.canManage) return <Navigate to="/" replace />;
  return <PostForm groupId={group.id} post={post.data} />;
}

function Back({ onClick }: { onClick?: () => void }) {
  if (onClick)
    return (
      <Button
        label="Voltar"
        icon="chevronLeft"
        variant="outline"
        size={44}
        className="self-start"
        onClick={onClick}
      />
    );
  return (
    <RouteButton
      to="/"
      label="Voltar"
      icon="chevronLeft"
      variant="outline"
      size={44}
      className="self-start"
    />
  );
}

/** Erro de cada campo, pelo `path` de cada problema do schema do shared. */
type FieldErrors = { title?: string; body?: string };

function PostForm({
  groupId,
  post,
  postsLeft,
}: {
  groupId: string;
  post?: Post;
  /** Vagas de hoje do jogador (só ao criar); `null` é sem limite (admin): nenhuma linha. */
  postsLeft?: number | null;
}) {
  const navigate = useNavigate();
  const notice = useNotice();
  const [title, setTitle] = useState(post?.title ?? '');
  const [body, setBody] = useState(post?.body ?? '');
  const [errors, setErrors] = useState<FieldErrors>({});
  // O Publicar esbarrou no limite do dia: a linha de vagas some e não volta nesta tela
  const [limitReached, setLimitReached] = useState(false);

  const create = useCreatePost(groupId);
  const update = useUpdatePost(groupId, post?.id ?? '');
  const saving = create.isPending || update.isPending;

  // Escreveu algo e não salvou: sair (voltar, abas, gesto do sistema) pede confirmação
  const dirty = title !== (post?.title ?? '') || body !== (post?.body ?? '');
  const [saved, setSaved] = useState(false);
  const blocker = useBlocker(dirty && !saved);

  // Salvou: só navega depois que o bloqueio já soube (o estado vale antes da navegação)
  useEffect(() => {
    if (!saved) return;
    void navigate('/', {
      replace: true,
      state: flashState(post ? 'Resenha salva' : 'Resenha publicada'),
    });
  }, [saved, navigate, post]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    const parsed = postInputSchema.safeParse({ title, body });
    if (!parsed.success) {
      const found: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] === 'title' ? 'title' : 'body';
        found[field] ??= issue.message;
      }
      setErrors(found);
      return;
    }
    setErrors({});
    const done = () => setSaved(true);
    const fail = (err: unknown) => {
      if (isDailyLimitError(err)) setLimitReached(true);
      notice.show({
        kind: 'error',
        title: 'Não deu para salvar',
        message: apiErrorMessage(err, 'Falha de conexão. Tente de novo.'),
      });
    };
    if (post) update.mutate(parsed.data, { onSuccess: done, onError: fail });
    else create.mutate(parsed.data, { onSuccess: done, onError: fail });
  };

  const leave = () => void navigate('/');
  const titleCount = countCharacters(title.trim());
  const bodyCount = countCharacters(body.trim());

  return (
    <>
      <title>{`${post ? 'Editar resenha' : 'Nova resenha'} · Fut Stats`}</title>
      <Back onClick={leave} />
      <PixelText as="h1" size={24} wrap className="outline-none">
        {post ? 'Editar resenha' : 'Nova resenha'}
      </PixelText>
      <form onSubmit={submit} className="flex flex-col gap-6" noValidate>
        <TextField
          label="Título"
          value={title}
          placeholder="Que jogão"
          hint="Opcional."
          error={errors.title}
          counter={{ current: titleCount, max: POST_TITLE_MAX_LENGTH }}
          onChange={(e) => {
            setTitle(e.target.value);
            setErrors((prev) => ({ ...prev, title: undefined }));
          }}
        />
        <TextArea
          label="Texto"
          rows={8}
          value={body}
          placeholder="Conte como foi a pelada"
          error={errors.body}
          counter={{ current: bodyCount, max: POST_BODY_MAX_LENGTH }}
          onChange={(e) => {
            setBody(e.target.value);
            setErrors((prev) => ({ ...prev, body: undefined }));
          }}
        />
        {postsLeft != null && showPostsLeft(postsLeft, limitReached) && (
          <p className="text-sm text-text-muted">{postsLeftText(postsLeft)}</p>
        )}
        <Button
          type="submit"
          label={post ? 'Salvar' : 'Publicar'}
          icon="check"
          loading={saving}
          block
        />
      </form>
      {blocker.state === 'blocked' && (
        <Sheet
          title={post ? 'Sair sem salvar?' : 'Sair sem publicar?'}
          onClose={() => blocker.reset()}
          actions={(close) => (
            <>
              <Button label="Voltar" variant="outline" className="flex-1" onClick={close} />
              <Button
                label="Sair"
                icon="x"
                variant="danger"
                className="flex-1"
                onClick={() => blocker.proceed()}
              />
            </>
          )}
        >
          O que você escreveu vai ser perdido.
        </Sheet>
      )}
      {notice.node}
    </>
  );
}
