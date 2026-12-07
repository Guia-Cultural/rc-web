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

// Data e hora em pt-BR. Datas com fuso (Z ou +00:00) são mostradas no horário de Brasília;
// datas sem fuso (LocalDateTime do backend) já estão no horário de Brasília e são mostradas como vieram.
export function formatDateTimeBR(value) {
  if (!value) return "";
  const text = String(value);
  const date = new Date(text);
  if (Number.isNaN(date.getTime())) return text;
  const hasZone = /(z|[+-]\d{2}:?\d{2})$/i.test(text);
  return date.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    ...(hasZone ? { timeZone: "America/Sao_Paulo" } : {}),
  });
}
