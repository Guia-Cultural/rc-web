// Rótulos amigáveis para valores internos (enums) que vêm da API.
// Os valores originais continuam sendo enviados à API; isto só muda o texto exibido.
const LABELS = {
  EM_AVALIACAO: "Em avaliação",
  APROVADO: "Aprovado",
  REJEITADO: "Rejeitado",
  USUARIO: "Usuário",
  NATIVO: "Nativo",
  ADMIN: "Administrador",
};

export function friendlyLabel(value) {
  return LABELS[value] || value || "";
}

// Selo do autor de uma avaliação: "Nativo de {cidade}" quando o autor é NATIVO da cidade do local,
// senão "Comunidade". Retorna null quando a API ainda não envia esses campos (comportamento antigo).
export function reviewAuthorBadge(review) {
  if (!review || (review.authorLocalNative === undefined && review.authorRole === undefined)) return null;
  if (review.authorLocalNative && review.authorCity) {
    return { kind: "native", text: `Nativo de ${review.authorCity}` };
  }
  return { kind: "community", text: "Comunidade" };
}
