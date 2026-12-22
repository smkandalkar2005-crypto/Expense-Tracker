// Centralize API errors so responses and status codes remain consistent.
module.exports = (error, request, response, next) => {
  if (error.name === "ValidationError") {
    const errors = Object.values(error.errors).map((detail) => detail.message);
    return response.status(400).json({
      success: false,
      message: "Validation failed",
      errors,
    });
  }

  if (error.name === "CastError") {
    return response.status(400).json({
      success: false,
      message: `Invalid value for field "${error.path}"`,
    });
  }

  if (
    error instanceof SyntaxError &&
    error.status === 400 &&
    "body" in error
  ) {
    return response.status(400).json({
      success: false,
      message: "Malformed JSON body",
    });
  }

  return response.status(500).json({
    success: false,
    message: "Internal server error",
  });
};
