import findRoomMember from "../services/rooms.js";
import prisma from "../lib/prisma.js";

export function registerRoomHandlers(io, socket) {
  socket.on("joinRoom", async (roomId, ack) => {
    const numericRoomId = Number(roomId);
    if (checkPositiveInteger(numericRoomId)) {
      return checkAck(false, ack, "RoomId must be an positive integer");
    }

    const userId = socket.data.userId;

    const member = await findRoomMember(userId, numericRoomId);

    if (member === null) {
      return checkAck(false, ack, "No room member");
    }
    joinRoom(socket, numericRoomId);
    return checkAck(true, ack);
  });

  socket.on("sendMessage", async (payload, ack) => {
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      return checkAck(false, ack, "Payload is not an object");
    }
    const { roomId, content } = payload;
    const numericRoomId = Number(roomId);

    if (checkPositiveInteger(numericRoomId)) {
      return checkAck(false, ack, "RoomId must be an positive integer");
    }
    if (typeof content !== "string" || content.trim() === "") {
      return checkAck(false, ack, "Content must be a String");
    }
    const userId = socket.data.userId;

    const member = await findRoomMember(userId, numericRoomId);
    if (member === null) {
      return checkAck(false, ack, "No room member");
    }
    try {
      const message = await prisma.message.create({
        data: {
          content: content.trim(),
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
      return checkAck(true, ack);
    } catch (error) {
      return checkAck(false, ack, "Error in sending message");
    }
  });
}

function joinRoom(socket, roomId) {
  socket.join(`room:${roomId}`);
}

function checkAck(status, ack, message) {
  if (typeof ack === "function") {
    return ack({ ok: status, message: message });
  } else return;
}
function checkPositiveInteger(num) {
  return num <= 0 || !Number.isInteger(num);
}
