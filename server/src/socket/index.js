import { Server } from "socket.io";
import requireSocketAuth from "./auth.js";
import { registerRoomHandlers, joinUserRooms } from "./handlers.js";

export function createSocketServer(httpServer, clientURL) {
  const io = new Server(httpServer, {
    cors: { origin: clientURL, credentials: true },
  });
  io.use(requireSocketAuth);
  io.on("connection", (socket) => {
    console.log(`New connection! Client id: ${socket.id} `);
    registerRoomHandlers(io, socket);
    joinUserRooms(socket);
    
  });
}
