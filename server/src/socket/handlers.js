import findRoomMember from "../services/rooms.js";
import prisma from "../lib/prisma.js";
import {
  sendMessageSchema,
  joinRoomSchema,
  typingSchema,
} from "../schemas/socket.js";
import { formatZodError } from "../lib/validation.js";
import { canSend } from "./messageRateLimit.js";

export function registerRoomHandlers(io, socket) {
  socket.on("joinRoom", async (roomId, ack) => {
    try {
      const result = joinRoomSchema.safeParse(roomId);
      if (!result.success) {
        const errorResponse = formatZodError(result.error);
        const firstError = Object.values(errorResponse.errors).flat()[0];
        return checkAck(
          false,
          ack,
          firstError ? firstError : errorResponse.message,
        );
      }
      const numericRoomId = result.data;

      const userId = socket.data.userId;

      const member = await findRoomMember(userId, numericRoomId);

      if (member === null) {
        return checkAck(false, ack, "No room member");
      }
      joinRoom(socket, numericRoomId);
      return checkAck(true, ack);
    } catch (err) {
      console.error(err);
      checkAck(false, ack, "Error in joining room");
    }
  });
  function registerTypingEvent(eventName) {
    socket.on(eventName, async (payload) => {
      try {
        const result = typingSchema.safeParse(payload);
        if (!result.success) {
          return;
        }
        const userId = socket.data.userId;
        const username = socket.data.username;
        const roomId = result.data;
        const member = await findRoomMember(userId, roomId);
        if (member === null) {
          return;
        }
        socket.to(`room:${roomId}`).emit(eventName, {
          roomId,
          userId,
          username,
        });
      } catch (err) {
        console.error(err);
      }
    });
  }
  registerTypingEvent("typing");
  registerTypingEvent("stopTyping");
  socket.on("sendMessage", async (payload, ack) => {
    try {
      const result = sendMessageSchema.safeParse(payload);
      if (!result.success) {
        const errorResponse = formatZodError(result.error);
        const firstError = Object.values(errorResponse.errors).flat()[0];
        return checkAck(
          false,
          ack,
          firstError ? firstError : errorResponse.message,
        );
      }

      const numericRoomId = result.data.roomId;

      const content = result.data.content;

      const userId = socket.data.userId;

      const member = await findRoomMember(userId, numericRoomId);
      if (member === null) {
        return checkAck(false, ack, "No room member");
      }

      const sendAllowed = canSend(userId);
      if (!sendAllowed) {
        return checkAck(false, ack, "Too many messages");
      }

      const message = await prisma.message.create({
        data: {
          content: content,
          roomId: numericRoomId,
          userId: userId,
        },
        select: {
          id: true,
          content: true,
          createdAt: true,
          roomId: true,
          user: {
            select: {
              id: true,
              username: true,
            },
          },
        },
      });
      io.to(`room:${numericRoomId}`).emit("newMessage", message);
      if (typeof ack === "function") {
        return ack({ ok: true, savedMessage: message });
      }
    } catch (error) {
      console.error(error);
      return checkAck(false, ack, "Error in sending message");
    }
  });
}
export async function joinUserRooms(socket) {
  try {
    const roomMembers = await prisma.roomMember.findMany({
      where: {
        userId: socket.data.userId,
      },
      select: {
        roomId: true,
      },
    });
    const mappedRoomMembers = roomMembers.map(
      (roomMember) => `room:${roomMember.roomId}`,
    );
    if (mappedRoomMembers.length === 0) {
      return;
    }
    await socket.join(mappedRoomMembers);
  } catch (err) {
    console.error(err);
  }
}

function joinRoom(socket, roomId) {
  socket.join(`room:${roomId}`);
}

function checkAck(status, ack, message) {
  if (typeof ack === "function") {
    return ack({ ok: status, message: message });
  } else return;
}
