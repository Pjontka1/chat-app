import { Router } from "express";
import { createRoomSchema, roomIdParamsSchema } from "../schemas/rooms.js";
import prisma from "../lib/prisma.js";
import { formatZodError } from "../lib/validation.js";
import HttpError from "../lib/errors.js";
import findRoomMember from "../services/rooms.js";
import { Prisma } from "../generated/prisma/client.ts";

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
    const errorResult = formatZodError(result.error);
    const errorMessage = errorResult.message;
    const error = errorResult.errors;
    throw new HttpError(400, errorMessage, error);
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

roomsRouter.post("/:id/join", async (req, res) => {
  const result = roomIdParamsSchema.safeParse(req.params);
  if (!result.success) {
    const errorResult = formatZodError(result.error);
    const errorMessage = errorResult.message;
    const error = errorResult.errors;
    throw new HttpError(400, errorMessage, error);
  }
  const roomId = result.data.id;
  const userId = req.user.id;
  const room = await prisma.room.findUnique({
    where: {
      id: roomId,
    },
    select: roomSelect,
  });
  if (!room) {
    throw new HttpError(404, "Room not found");
  }
  if (room.isPrivate) {
    throw new HttpError(403, "This room is private");
  }
  if ((await findRoomMember(userId, roomId)) !== null) {
    throw new HttpError(409, "You are already a member of this room");
  }
  try {
    await prisma.roomMember.create({
      data: {
        roomId: roomId,
        userId: userId,
        role: "MEMBER",
      },
    });
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      throw new HttpError(409, "You are already a member of this room");
    } else throw err;
  }
  res.status(201).json({ room });
});

roomsRouter.get("/:id/messages", async (req, res) => {
  const result = roomIdParamsSchema.safeParse(req.params);
  if (!result.success) {
    const errorResult = formatZodError(result.error);
    const errorMessage = errorResult.message;
    const error = errorResult.errors;
    throw new HttpError(400, errorMessage, error);
  }
  const roomId = result.data.id;
  const userId = req.user.id;
  const room = await prisma.room.findUnique({
    where: {
      id: roomId,
    },
    select: roomSelect,
  });
  if (!room) {
    throw new HttpError(404, "Room not found");
  }
  if ((await findRoomMember(userId, roomId)) === null) {
    throw new HttpError(403, "You are not a member of this room");
  }

  const messages = await prisma.message.findMany({
    where: {
      roomId: roomId,
    },
    orderBy: [
      {
        createdAt: "desc",
      },
      { id: "desc" },
    ],
    take: 50,
    select: {
      id: true,
      content: true,
      createdAt: true,
      user: {
        select: {
          username: true,
          id: true,
        },
      },
    },
  });
  messages.reverse();
  res.status(200).json({ messages });
});

export default roomsRouter;
