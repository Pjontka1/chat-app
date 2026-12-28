import { z } from "zod";

const sendMessageSchema = z.object({
  roomId: z.coerce
    .number("Room id must be a number")
    .int("Room id must be an int type")
    .positive("Room id must be above 0"),
  content: z
    .string("Message content is required")
    .trim()
    .min(1, "Message can not be empty")
    .max(500, "Message can be maximum 500 characters long"),
});

const joinRoomSchema = z.coerce
  .number("Room id must be a number")
  .int("Room id must be an int type")
  .positive("Room id must be above 0");

export { sendMessageSchema, joinRoomSchema };
