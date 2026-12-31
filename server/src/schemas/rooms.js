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
    .positive("Room id must be above 0")
    .max(2147483647, "Room id is too large"),
});

const messageHistoryQuerySchema = z
  .object({
    before: z.coerce
      .number("Before must be a number")
      .int("Before must be an int type")
      .positive("Before must be above 0")
      .max(2147483647, "Before is too large")
      .optional(),
    after: z.coerce
      .number("After must be a number")
      .int("After must be an int type")
      .positive("After must be above 0")
      .max(2147483647, "After is too large")
      .optional(),
    limit: z.coerce
      .number("Limit must be a number")
      .int("Limit must be an int type")
      .min(1, "Limit must be at least 1")
      .max(100, "Limit must be at most 100")
      .optional(),
  })
  .refine((data) => data.before === undefined || data.after === undefined, {
    message: "Before and after can not be in the same request",
    path: ["after"],
  });

export { createRoomSchema, roomIdParamsSchema, messageHistoryQuerySchema };
