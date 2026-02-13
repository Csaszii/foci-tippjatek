import { apiRequest, setToken, parseJwt, clearToken } from "./api";

export async function login(name, password) {
  const res = await apiRequest("/auth/login", {
    method: "POST",
    body: { name, password },
  });

  if (!res?.token) throw new Error("A backend nem adott vissza tokent.");

  setToken(res.token);

  const payload = parseJwt(res.token);
  localStorage.setItem("userId", payload.id);
  localStorage.setItem("userName", payload.name);
  localStorage.setItem("isAdmin", payload.isAdmin ? "1" : "0");

  return { token: res.token, user: res.user };
}

export async function register(name, password) {
  return apiRequest("/auth/register", {
    method: "POST",
    body: { name, password },
  });
}

export async function logout() {
  try {
    await apiRequest("/auth/logout", { method: "POST" });
  } finally {
    clearToken();
  }
}

export function getCurrentUser() {
  const token = localStorage.getItem("token");
  if (!token) return null;

  const payload = parseJwt(token);
  if (!payload) return null;

  return {
    id: payload.id,
    name: payload.name,
    isAdmin: payload.isAdmin,
  };
}
