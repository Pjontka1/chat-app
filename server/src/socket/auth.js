import { verifyToken, cookie } from "../lib/jwt.js";
import { parseCookie } from "cookie";
import prisma from "../lib/prisma.js";
const requireSocketAuth = async (socket, next) => {
  const token = socket.handshake.headers.cookie;
  if (!token) {
    const err = new Error("No token");
    return next(err);
  }
  const parsedToken = parseCookie(token);
  if (parsedToken[cookie] === undefined) {
    return next(new Error("No token"));
  }
  try {
    const payload = verifyToken(parsedToken[cookie]);

    const { sub } = payload;
    const numericSub = Number(sub);
    if (!Number.isInteger(numericSub) || numericSub <= 0) {
      const err = new Error("Invalid token");
      return next(err);
    }
    const user = await prisma.user.findUnique({
      where: {
        id: numericSub,
      },
      select: {
        username: true,
      },
    });
    if (!user) {
      return next(new Error("User not found"));
    }
    socket.data.username = user.username;
    socket.data.userId = numericSub;
    next();
  } catch (err) {
    return next(err);
  }
};
export default requireSocketAuth;
