import { Server } from "socket.io";
import requireSocketAuth from "./auth.js";

export function createSocketServer(httpServer, clientURL) {
  const server = new Server(httpServer, {
    cors: { origin: clientURL, credentials: true },
  });
  server.use(requireSocketAuth);
  server.on("connection", (socket) => {
    console.log(`New connection! Client id: ${socket.id} `);
  });
}
