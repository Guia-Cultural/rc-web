import { apiRequest } from "./apiClient";

export const placesService = {
  getPublicPlaces(params = {}) {
    return apiRequest("/places", { params });
  },
  getPagedPlaces(params = {}, { signal } = {}) {
    return apiRequest("/places/paged", { params, signal });
  },
  getMyPlaces() {
    return apiRequest("/places/my");
  },
  getAdminPlaces(status) {
    return apiRequest("/places/admin", {
      params: status ? { status } : undefined,
    });
  },
  getById(id) {
    return apiRequest(`/places/${id}`);
  },
  create(data) {
    return apiRequest("/places", {
      method: "POST",
      body: data,
    });
  },
  update(id, data) {
    return apiRequest(`/places/${id}`, {
      method: "PUT",
      body: data,
    });
  },
  updateStatus(id, status, rejectionReason = null) {
    return apiRequest(`/places/${id}/status`, {
      method: "PATCH",
      body: { status, rejectionReason },
    });
  },
  remove(id) {
    return apiRequest(`/places/${id}`, {
      method: "DELETE",
    });
  },
  // Dono desiste da alteração enviada para um local aprovado
  cancelPendingEdit(id) {
    return apiRequest(`/places/${id}/pending-edit`, {
      method: "DELETE",
    });
  },
  // ADMIN: locais aprovados com alteração aguardando revisão
  getPendingEdits() {
    return apiRequest("/places/admin/pending-edits");
  },
  // ADMIN: aprova ou recusa (com motivo) a alteração proposta
  reviewPendingEdit(id, approve, rejectionReason = null) {
    return apiRequest(`/places/${id}/pending-edit`, {
      method: "PATCH",
      body: approve ? { approve: true } : { approve: false, rejectionReason },
    });
  },
  listImages(placeId) {
    return apiRequest(`/places/${placeId}/images`);
  },
  uploadImages(placeId, files, cover = false) {
    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append("files", file));
    return apiRequest(`/places/${placeId}/images`, {
      method: "POST",
      params: { cover },
      body: formData,
    });
  },
  // Define qual foto já enviada é a capa canônica do local
  setCoverImage(placeId, imageId) {
    return apiRequest(`/places/${placeId}/images/${imageId}/cover`, {
      method: "PATCH",
    });
  },
  deleteImage(placeId, imageId) {
    return apiRequest(`/places/${placeId}/images/${imageId}`, {
      method: "DELETE",
    });
  },
};
