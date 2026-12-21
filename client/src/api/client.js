import ApiError from "./ApiError.js";

export const API_URL = import.meta.env.VITE_API_URL;

if (API_URL === undefined || API_URL.trim().length <= 0) {
  throw new Error("There is no API_URL in .env file!");
}

export async function apiFetch(path, options = {}) {
  const url = `${API_URL}${path}`;
  const method = options.method;
  const headers = { ...(options.headers || {}) };

  let body = options.body;

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(body);
  }

  const response = await fetch(url, {
    credentials: "include",
    method: method,
    headers: headers,
    body: body,
  });
  if (!response.ok) {
    const errorBody = await response.json();
    throw new ApiError(response.status, errorBody.message, errorBody.errors);
  }
  if (response.status === 204) {
    return null;
  }
  const data = await response.json();
  return data;
}
