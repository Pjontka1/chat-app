import { getOnlineUsers } from "../services/presence.js";

export function registerPresenceHandlers(socket) {
  socket.on("getOnlineUsers", (ack) => {
    if (typeof ack === "function") {
      return ack({ ok: true, onlineUsers: getOnlineUsers() });
    } else return;
  });
}
