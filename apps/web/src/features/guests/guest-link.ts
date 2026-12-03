/** Link de vínculo do convidado, para copiar e compartilhar. */
export function claimUrl(origin: string, code: string): string {
  return `${origin}/vincular/${code}`;
}

/** A mensagem que acompanha o link (WhatsApp e folha de compartilhar do celular). */
export function claimShareText(nickname: string, groupName: string, link: string): string {
  return `${nickname}, entre na pelada ${groupName} pelo Fut Stats e fique com o seu histórico: ${link}`;
}

/** Link do WhatsApp com a mensagem pronta. */
export function claimWhatsappUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
