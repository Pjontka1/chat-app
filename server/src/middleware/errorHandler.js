import HttpError from "../lib/errors.js";

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    next(err);
  } else if (err instanceof HttpError) {
    res.status(err.status).json({ message: err.message, errors: err.errors });
  } else if (err.type === "entity.parse.failed") {
    res.status(400).json({ message: "Invalid JSON" });
  } else {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};
export default errorHandler;
