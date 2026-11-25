import { apiRequest } from "../lib/api.js";

export function getAdminStats(days = 7) {
  return apiRequest(`/admin/stats?days=${days}`);
}

export async function getAdminItems(resource, search = "") {
  const query = search ? `?search=${encodeURIComponent(search)}` : "";
  const result = await apiRequest(`/admin/${resource}${query}`);
  if (!Array.isArray(result.items)) {
    throw new Error("Le serveur a renvoyé une liste invalide.");
  }
  return result.items;
}

export function deleteAdminItem(resource, id) {
  return apiRequest(`/admin/${resource}/${id}`, { method: "DELETE" });
}
