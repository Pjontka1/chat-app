const getDuplicatedField = (error) => {
  const nameIdx = error.meta?.driverAdapterError?.cause?.constraint?.index;
  if (typeof nameIdx !== "string") {
    return null;
  }

  if (nameIdx.includes("email")) {
    return "email";
  }
  if (nameIdx.includes("username")) {
    return "username";
  }
  return null;
};

export { getDuplicatedField };
