import { verifyToken, cookie } from "../lib/jwt.js";

const requireAuth = (req, res, next) => {
  const token = req.cookies[cookie];
  if (!token) {
    return res.status(401).json({ message: "No token!" });
  }

  try {
    const payload = verifyToken(token);
    const { sub } = payload;
    const numericSub = Number(sub);
    if (!Number.isInteger(numericSub) || numericSub <= 0) {
      return res.status(401).json({ message: "Invalid token!" });
    }

    req.user = { id: numericSub };
  } catch {
    return res.status(401).json({ message: "Invalid token!" });
  }

  next();
};

export default requireAuth;
