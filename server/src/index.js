import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import http from "node:http";
import { Server } from "socket.io";
import prisma from "./lib/prisma.js";
import router from "./routes/auth.js";
import notFound from "./middleware/notFound.js";
import errorHandler from "./middleware/errorHandler.js";
import roomsRouter from "./routes/rooms.js";
import requireAuth from "./middleware/requireAuth.js";

const app = express();
const authRouter = router;
const httpServer = http.createServer(app);
const clientURL = process.env.CLIENT_URL;
if (clientURL === undefined || clientURL.trim().length <= 0) {
  throw new Error("There is no clientURL in .env file!");
}
const server = new Server(httpServer, {
  cors: { origin: clientURL, credentials: true },
});

server.on("connection", (socket) => {
  console.log(`New connection! Client id: ${socket.id} `);
});
app.use(cors({ origin: clientURL, credentials: true }));
app.use(cookieParser());
app.use(express.json());

app.use("/auth", authRouter);

app.use("/rooms", requireAuth, roomsRouter);

app.get("/health", async (req, res) => {
  try {
    const count = await prisma.user.count();
    res.status(200).json({
      status: "ok",
      message: "Database connection successful",
      count,
    });
  } catch (error) {
    console.error("Health check failed:", error);
    res
      .status(503)
      .json({ status: "error", message: "Database connection failed" });
  }
});

app.use(notFound);

const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

app.use(errorHandler);
