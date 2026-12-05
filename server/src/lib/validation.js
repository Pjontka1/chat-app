import { z } from "zod";

const formatZodError = (error) => {
  const flattened = z.flattenError(error);

  const message = flattened.formErrors[0] ?? "Validation failed";
  const errors = flattened.fieldErrors;

  return { message, errors };
};

export { formatZodError };
