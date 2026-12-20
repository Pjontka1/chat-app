import { Router } from "express";
import { createRoomSchema } from "../schemas/rooms.js";
import prisma from "../lib/prisma.js";
import { formatZodError } from "../lib/validation.js";

const roomsRouter = Router();

roomsRouter.post("/", async (req, res) => {
  const result = createRoomSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json(formatZodError(result.error));
  }
  const room = await prisma.room.create({
    data: {
      name: result.data.name,
      isPrivate: result.data.isPrivate,
      roomMembers: {
        create: [
          {
            userId: req.user.id,
            role: "OWNER",
          },
        ],
      },
    },
    select: {
      id: true,
      name: true,
      isPrivate: true,
      createdAt: true,
    },
  });
  res.status(201).json({ message: "Room created!", room });
});

export default roomsRouter;
