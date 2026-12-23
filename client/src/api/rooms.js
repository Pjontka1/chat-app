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
export async function messages(roomId) {
  const data = await apiFetch(`/rooms/${roomId}/messages`, { method: "GET" });
  return data.messages;
}
