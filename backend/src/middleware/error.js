const errorResponse = (res, status, code, message) => {
  return res.status(status).json({
    success: false,
    code,
    message
  });
};

const notFound = (req, res, next) => {
  return errorResponse(res, 404, "NOT_FOUND", "Not found");
};

const errorHandler = (err, req, res, next) => {
  console.error(err);
  if (err && err.code === 11000) {
    return errorResponse(res, 409, "DUPLICATE_KEY", "Duplicate record");
  }
  const status = err.status || 500;
  const code = err.code || "SERVER_ERROR";
  const message = err.message || "Server error";
  return errorResponse(res, status, code, message);
};

module.exports = { notFound, errorHandler, errorResponse };
