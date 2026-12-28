import { Router } from "express";
import { registerSchema, loginSchema } from "../schemas/auth.js";
import { formatZodError } from "../lib/validation.js";
import { getDuplicatedField } from "../lib/prismaErrors.js";
import { Prisma } from "../generated/prisma/client.ts";
import prisma from "../lib/prisma.js";
import { limiter } from "../middleware/rateLimit.js";
import bcrypt from "bcrypt";
import requireAuth from "../middleware/requireAuth.js";
import {
  signToken,
  cookie,
  cookieOptions,
  noMaxAgeCookieOptions,
} from "../lib/jwt.js";

const router = Router();
const rounds = Number(process.env.BCRYPT_ROUNDS) || 12;

const DUPLICATE_MESSAGES = {
  username: "Username is already used!",
  email: "Email is already used!",
};

router.post("/register", limiter, async (req, res) => {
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

router.post("/login", limiter, async (req, res) => {
  const result = loginSchema.safeParse(req.body);
  if (!result.success) {
    const errorResponse = formatZodError(result.error);
    return res.status(400).json(errorResponse);
  }
  const identificator = result.data.usernameOrEmail;
  const where = identificator.includes("@")
    ? { email: identificator }
    : { username: identificator };

  const user = await prisma.user.findUnique({
    where: where,
    select: {
      id: true,
      username: true,
      email: true,
      createdAt: true,
      passwordHash: true,
    },
  });

  if (user === null) {
    return res.status(401).json({ message: "Invalid credentials!" });
  }
  const loginCheck = await bcrypt.compare(
    result.data.password,
    user.passwordHash,
  );
  if (!loginCheck) {
    return res.status(401).json({ message: "Invalid credentials!" });
  }
  const token = signToken(user.id);

  res.cookie(cookie, token, cookieOptions);

  const { passwordHash, ...rest } = user;

  return res.status(200).json({
    user: rest,
  });
});

router.post("/logout", (req, res) => {
  res.clearCookie(cookie, noMaxAgeCookieOptions);
  res.status(204).end();
});

router.get("/me", requireAuth, async (req, res) => {
  const userId = req.user.id;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      username: true,
      id: true,
      email: true,
      createdAt: true,
    },
  });
  if (user === null) {
    return res.status(401).json({ message: "No user in database!" });
  }
  return res.status(200).json({ user });
});

export default router;
