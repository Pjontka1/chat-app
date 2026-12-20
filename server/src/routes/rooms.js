import { Router } from "express";
import { createRoomSchema } from "../schemas/rooms.js";
import prisma from "../lib/prisma.js";
import { formatZodError } from "../lib/validation.js";

const roomsRouter = Router();
const roomSelect = {
  id: true,
  name: true,
  isPrivate: true,
  createdAt: true,
};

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
    select: roomSelect,
  });
  res.status(201).json({ message: "Room created!", room });
});

roomsRouter.get("/", async (req, res) => {
  const [myRooms, publicRooms] = await Promise.all([
    prisma.room.findMany({
      where: {
        roomMembers: {
          some: {
            userId: req.user.id,
          },
        },
      },
      orderBy: {
        createdAt: "asc",
      },
      select: roomSelect,
    }),
    prisma.room.findMany({
      where: {
        isPrivate: false,
        roomMembers: {
          none: {
            userId: req.user.id,
          },
        },
      },
      orderBy: {
        createdAt: "asc",
      },
      select: roomSelect,
    }),
  ]);
  res.status(200).json({ myRooms, publicRooms });
});

export default roomsRouter;
