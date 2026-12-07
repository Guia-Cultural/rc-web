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
