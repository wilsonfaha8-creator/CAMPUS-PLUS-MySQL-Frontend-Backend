import { apiRequest } from "../lib/api.js";

const endpointByType = {
  market: "products",
  skills: "services",
  opportunities: "opportunities",
};

export async function getListings(type, options = {}) {
  const endpoint = endpointByType[type];
  if (!endpoint) throw new Error("Type de publication inconnu.");
  const result = await apiRequest(`/listings/${endpoint}`, options);
  if (!Array.isArray(result.items)) {
    throw new Error("Le serveur a renvoyé une liste de publications invalide.");
  }
  return result.items;
}

export async function createListing(type, listing, images = []) {
  const endpoint = endpointByType[type];
  if (!endpoint) throw new Error("Type de publication inconnu.");
  const body = new FormData();
  Object.entries(listing).forEach(([key, value]) => {
    body.append(key, value == null ? "" : String(value));
  });
  images.forEach((image) => body.append("images", image));

  const result = await apiRequest(`/listings/${endpoint}`, {
    method: "POST",
    body,
  });
  if (!result.item || typeof result.item !== "object") {
    throw new Error("Le serveur n'a pas confirmé la publication.");
  }
  return result.item;
}

export async function getMyListings(options = {}) {
  const result = await apiRequest("/listings/mine", options);
  const sections = ["products", "services", "opportunities"];
  if (sections.some((section) => !Array.isArray(result[section]))) {
    throw new Error("Le serveur a renvoyé une liste de publications invalide.");
  }
  return result;
}

export async function deleteMyListing(type, id) {
  if (!["products", "services", "opportunities"].includes(type)) {
    throw new Error("Type de publication inconnu.");
  }
  return apiRequest(`/listings/${type}/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
