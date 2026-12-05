import { Router } from "express";
import { registerSchema, loginSchema } from "../schemas/auth.js";
import { formatZodError } from "../lib/validation.js";

const router = Router();

router.post("/register", async (req, res) => {
  const result = registerSchema.safeParse(req.body);
  if (!result.success) {
    const errorResponse = formatZodError(result.error);
    return res.status(400).json(errorResponse);
  }

  return res.status(200).json({ data: result.data });
});

export default router;
