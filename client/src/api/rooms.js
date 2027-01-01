import { apiFetch } from "./client.js";

export async function list() {
  const data = await apiFetch("/rooms", { method: "GET" });
  return { myRooms: data.myRooms, publicRooms: data.publicRooms };
}

export async function create(roomData) {
  const data = await apiFetch("/rooms", { method: "POST", body: roomData });
  return data.room;
}

export async function join(roomId) {
  const data = await apiFetch(`/rooms/${roomId}/join`, { method: "POST" });
  return data.room;
}
export async function messages(roomId, { before, after, limit } = {}) {
  const params = new URLSearchParams();

  if (before !== null && before !== undefined) {
    params.set("before", before);
  }
  if (limit !== null && limit !== undefined) {
    params.set("limit", limit);
  }

  if (after !== null && after !== undefined) {
    params.set("after", after);
  }
  const queryString = params.toString();

  const url = queryString
    ? `/rooms/${roomId}/messages?${queryString}`
    : `/rooms/${roomId}/messages`;

  const data = await apiFetch(url, { method: "GET" });
  return { messages: data.messages, hasMore: data.hasMore };
}
