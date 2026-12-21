import { apiFetch } from "./client.js";

export async function login(credentials) {
  const data = await apiFetch("/auth/login", {
    method: "POST",
    body: credentials,
  });
  return data.user;
}

export async function register(credentials) {
  const data = await apiFetch("/auth/register", {
    method: "POST",
    body: credentials,
  });
  return data.user;
}

export async function logout() {
  await apiFetch("/auth/logout", {
    method: "POST",
  });
}

export async function getMe() {
  const data = await apiFetch("/auth/me", { method: "GET" });
  return data.user;
}
