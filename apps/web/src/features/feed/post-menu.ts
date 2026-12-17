/** As ações do "⋯" de uma resenha. Compartilhar é de todos; editar e apagar só quando a API diz `canManage`. */
export type PostMenuAction = 'edit' | 'share' | 'delete';

export function postMenuActions(canManage: boolean): PostMenuAction[] {
  return canManage ? ['edit', 'share', 'delete'] : ['share'];
}
