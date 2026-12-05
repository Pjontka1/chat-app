import jwt from "jsonwebtoken";
const jwtSecret = process.env.JWT_SECRET;
const jwtExpirationDays = Number(process.env.JWT_EXPIRES_IN);
const nodeEnv = process.env.NODE_ENV;

if (jwtSecret === undefined || jwtSecret.trim().length <= 0) {
  throw new Error("There is no jwtSecret!");
}
if (!Number.isFinite(jwtExpirationDays) || jwtExpirationDays <= 0) {
  throw new Error("There is no jwtExpiration set!");
}

const signToken = (userId) => {
  const token = jwt.sign({ sub: String(userId) }, jwtSecret, {
    expiresIn: jwtExpirationDays * 3600 * 24 + "s",
  });
  return token;
};

const verifyToken = (token) => {
  return jwt.verify(token, jwtSecret);
};

const cookieOptions = {
  httpOnly: true,
  secure: nodeEnv === "production" ? true : false,
  sameSite: "lax",
  maxAge: jwtExpirationDays * 3600 * 24 * 1000,
};

const { maxAge, ...rest } = cookieOptions;
const noMaxAgeCookieOptions = rest;
const cookie = "token";

export { signToken, verifyToken, cookieOptions, cookie, noMaxAgeCookieOptions };
