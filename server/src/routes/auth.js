import { Router } from "express";
import { registerSchema, loginSchema } from "../schemas/auth.js";
import { formatZodError } from "../lib/validation.js";
import { getDuplicatedField } from "../lib/prismaErrors.js";
import { Prisma } from "../generated/prisma/client.ts";
import prisma from "../lib/prisma.js";
import bcrypt from "bcrypt";

const router = Router();
const rounds = Number(process.env.BCRYPT_ROUNDS) || 12;

const DUPLICATE_MESSAGES = {
  username: "Username is already used!",
  email: "Email is already used!",
};

router.post("/register", async (req, res) => {
  const result = registerSchema.safeParse(req.body);
  if (!result.success) {
    const errorResponse = formatZodError(result.error);
    return res.status(400).json(errorResponse);
  }
  const password = result.data.password;
  const hashed = await bcrypt.hash(password, rounds);
  try {
    const user = await prisma.user.create({
      data: {
        username: result.data.username,
        email: result.data.email,
        passwordHash: hashed,
      },
      select: {
        id: true,
        username: true,
        email: true,
        createdAt: true,
      },
    });

    return res.status(201).json({ user });
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      const field = getDuplicatedField(err);
      if (field) {
        const info = DUPLICATE_MESSAGES[field];
        return res
          .status(409)
          .json({ message: info, errors: { [field]: [info] } });
      }
      return res
        .status(409)
        .json({ message: "Username or email is already taken!", errors: {} });
    }

    throw err;
  }
});

export default router;
