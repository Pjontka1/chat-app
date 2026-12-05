import { z } from "zod";

const registerSchema = z.object({
  username: z
    .string("Username is required")
    .trim()
    .min(3, "Username must be at least 3 characters long")
    .regex(
      /^[a-zA-Z0-9_]+$/,
      "Username can only contain letters, numbers, and underscores",
    )
    .max(20, "Username must be at most 20 characters long"),
  email: z
    .string("Email is required")
    .trim()
    .toLowerCase()
    .max(50, "Email must be at most 50 characters long")
    .pipe(z.email("Invalid email address")),

  password: z
    .string("Password is required")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/\d/, "Password must contain at least one number")
    .regex(/[\W_]/, "Password must contain at least one special character")
    .min(8, "Password must be at least 8 characters long")
    .max(50, "Password must be at most 50 characters long"),
});

const loginSchema = z.object({
  usernameOrEmail: z
    .string("Username or email is required")
    .trim()
    .min(1, "Username or email is required")
    .max(50, "Username or email must be at most 50 characters long")
    .transform((value) => (value.includes("@") ? value.toLowerCase() : value)),
  password: z
    .string("Password is required")
    .nonempty("Password is required")
    .max(50, "Password must be at most 50 characters long"),
});

export { registerSchema, loginSchema };
