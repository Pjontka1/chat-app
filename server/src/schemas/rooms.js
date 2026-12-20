import { z } from "zod";

const createRoomSchema = z.object({
  name: z
    .string("Room name is required")
    .trim()
    .min(3, "Room name must be at least 3 characters long")
    .max(20, "Room name must be at most 20 characters long"),
  isPrivate: z.boolean().default(false),
});

const roomIdParamsSchema = z.object({
  id: z.coerce
    .number("Room id must be a number")
    .int("Room id must be an int type")
    .positive("Room id must be above 0"),
});

export { createRoomSchema, roomIdParamsSchema };
