import HttpError from "../lib/errors.js";

const notFound = (req, res, next) => {
  const httpError = new HttpError(404, "Route not found!");
  next(httpError);
};

export default notFound;
