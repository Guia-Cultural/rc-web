import { apiRequest } from "./apiClient";

// Denúncias de locais (contrato §2.4): usuário denuncia, ADMIN modera
export const REPORT_REASONS = [
  ["INFORMACAO_INCORRETA", "Informação incorreta"],
  ["CONTEUDO_IMPROPRIO", "Conteúdo impróprio"],
  ["LOCAL_FECHADO", "Local fechado"],
  ["FOTO_INADEQUADA", "Foto inadequada"],
  ["OUTRO", "Outro"],
];

export const REPORT_STATUS_LABEL = { ABERTA: "Aberta", RESOLVIDA: "Resolvida", DESCARTADA: "Descartada" };

export function reportReasonLabel(reason) {
  return REPORT_REASONS.find(([value]) => value === reason)?.[1] || reason;
}

export const reportsService = {
  create(data) {
    return apiRequest("/reports", { method: "POST", body: data });
  },
  getMine() {
    return apiRequest("/reports/me");
  },
  getAll(status) {
    return apiRequest(status ? `/reports?status=${encodeURIComponent(status)}` : "/reports");
  },
  moderate(id, data) {
    return apiRequest(`/reports/${id}`, { method: "PATCH", body: data });
  },
};
