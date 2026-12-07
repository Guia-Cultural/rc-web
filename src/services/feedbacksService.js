import { apiRequest } from "./apiClient";

export const feedbacksService = {
  getAll() {
    return apiRequest("/feedbacks");
  },
  getMine() {
    return apiRequest("/feedbacks/me");
  },
  getByPlace(locId) {
    return apiRequest(`/feedbacks/place/${locId}`);
  },
  create(data) {
    return apiRequest("/feedbacks", {
      method: "POST",
      body: data,
    });
  },
  update(id, data) {
    return apiRequest(`/feedbacks/${id}`, {
      method: "PUT",
      body: data,
    });
  },
  remove(id) {
    return apiRequest(`/feedbacks/${id}`, {
      method: "DELETE",
    });
  },
};
