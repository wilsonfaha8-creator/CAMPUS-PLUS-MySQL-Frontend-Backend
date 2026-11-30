import { apiRequest } from "../lib/api.js";

function saveSession(data) {
  if (data.token) localStorage.setItem("campus_token", data.token);
  return data;
}

export async function signUpWithEmail({ email, password, fullName, phone, whatsappNumber, facebookUsername }) {
  const data = await apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, password, fullName, phone: phone || undefined, whatsappNumber, facebookUsername: facebookUsername || undefined })
  });
  return saveSession(data);
}

export async function signUpWithPhone({ phone, password, fullName, whatsappNumber, facebookUsername }) {
  const data = await apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify({ phone, password, fullName, whatsappNumber, facebookUsername: facebookUsername || undefined })
  });
  return saveSession(data);
}

export async function signInWithEmail({ email, password }) {
  const data = await apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify({ identifier: email, password })
  });
  return saveSession(data);
}

export async function signInWithPhone({ phone, password }) {
  const data = await apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify({ identifier: phone, password })
  });
  return saveSession(data);
}

export async function getCurrentUser() {
  if (!localStorage.getItem("campus_token")) return null;
  try {
    const data = await apiRequest("/auth/me");
    return {
      ...data.user,
      filiere: data.user.filiere || data.user.studyProgram || ""
    };
  } catch (error) {
    if (error.status === 401) {
      localStorage.removeItem("campus_token");
      return null;
    }
    throw error;
  }
}

export async function updateProfile(profile) {
  const data = await apiRequest("/auth/me", {
    method: "PATCH",
    body: JSON.stringify(profile)
  });
  return {
    ...data.user,
    filiere: data.user.filiere || data.user.studyProgram || ""
  };
}

export async function uploadProfilePhoto(file) {
  const body = new FormData();
  body.append("image", file);
  const data = await apiRequest("/auth/profile/photo", {
    method: "POST",
    body
  });
  if (typeof data.avatarUrl !== "string" || !data.avatarUrl) {
    throw new Error("Le serveur n'a pas confirmé l'enregistrement de la photo.");
  }
  return data.avatarUrl;
}

export async function signOut() {
  localStorage.removeItem("campus_token");
}
