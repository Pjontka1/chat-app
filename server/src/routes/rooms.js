import { Router } from "express";
import {
  createRoomSchema,
  roomIdParamsSchema,
  messageHistoryQuerySchema,
} from "../schemas/rooms.js";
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

  const resultMessages = messageHistoryQuerySchema.safeParse(req.query);
  if (!resultMessages.success) {
    const errorResult = formatZodError(resultMessages.error);
    const errorMessage = errorResult.message;
    const error = errorResult.errors;
    throw new HttpError(400, errorMessage, error);
  }
  const roomId = result.data.id;
  const userId = req.user.id;
  const { after, before, limit = 30 } = resultMessages.data;
  const direction = after ? "asc" : "desc";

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

  const cursorId = before ?? after;

  if (cursorId) {
    const message = await prisma.message.findFirst({
      where: {
        id: cursorId,
        roomId: roomId,
      },
      select: { id: true },
    });
    if (message === null) {
      throw new HttpError(400, "Message does not exist");
    }
  }

  const messages = await prisma.message.findMany({
    where: {
      roomId: roomId,
    },
    orderBy: [{ createdAt: direction }, { id: direction }],
    take: limit + 1,
    ...(cursorId && {
      cursor: { id: cursorId },
      skip: 1,
    }),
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
  const hasMore = messages.length > limit;
  if (hasMore) {
    messages.pop();
  }
  if (!after) {
    messages.reverse();
  }
  res.status(200).json({ messages, hasMore });
});

export default roomsRouter;
