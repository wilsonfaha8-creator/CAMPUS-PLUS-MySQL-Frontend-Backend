const API_URL = import.meta.env.VITE_API_URL?.replace(/\/$/, "");

if (!API_URL) {
  console.error("VITE_API_URL n'est pas configurée.");
}

export async function apiRequest(path, options = {}) {
  if (!API_URL) {
    throw new Error("L'adresse du backend n'est pas configurée.");
  }

  const token = localStorage.getItem("campus_token");

  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        ...(options.body instanceof FormData
          ? {}
          : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers
      }
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Impossible de joindre le backend. Vérifie l'URL et la configuration CORS."
      );
    }
    throw error;
  }

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error("Le serveur a renvoyé une réponse illisible.");
  }

  if (!response.ok) {
    const error = new Error(data.message || "Une erreur est survenue.");
    error.status = response.status;
    throw error;
  }

  return data;
}