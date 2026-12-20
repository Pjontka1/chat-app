import prisma from "../lib/prisma.js";

const findRoomMember = async (userId, roomId) => {
  const result = await prisma.roomMember.findUnique({
    where: {
      userId_roomId: {
        userId,
        roomId,
      },
    },
  });
  return result;
};
export default findRoomMember;
