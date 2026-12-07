import { apiRequest } from "./apiClient";

export const catalogService = {
  // ADMIN: situação da importação automática do catálogo (OpenStreetMap)
  getSyncStatus() {
    return apiRequest("/catalog/sync/status");
  },
};
