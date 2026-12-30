import { Server } from "socket.io";
import requireSocketAuth from "./auth.js";
import { registerRoomHandlers, joinUserRooms } from "./handlers.js";
import { addSocket, removeSocket } from "../services/presence.js";
import { registerPresenceHandlers } from "./presenceHandlers.js";
export function createSocketServer(httpServer, clientURL) {
  const io = new Server(httpServer, {
    cors: { origin: clientURL, credentials: true },
  });
  io.use(requireSocketAuth);
  io.on("connection", (socket) => {
    if (addSocket(socket.data.userId, socket.data.username)) {
      io.emit("userOnline", {
        id: socket.data.userId,
        username: socket.data.username,
      });
    }
    socket.on("disconnect", () => {
      console.log("Client disconnected");
      if (removeSocket(socket.data.userId)) {
        io.emit("userOffline", {
          id: socket.data.userId,
          username: socket.data.username,
        });
      }
    });
    console.log(`New connection! Client id: ${socket.id} `);
    registerRoomHandlers(io, socket);
    registerPresenceHandlers(socket);
    joinUserRooms(socket);
  });
}
