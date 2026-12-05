import { Router } from "express";
import { registerSchema, loginSchema } from "../schemas/auth.js";

const router = Router();

router.post("/register", async (req, res) => {
  res.status(200).json({ message: "Register endpoint is working" });
});

export default router;
