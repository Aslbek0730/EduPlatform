const jwt = require("jsonwebtoken");
const { errorResponse } = require("./error");

const authRequired = (req, res, next) => {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) {
    return errorResponse(res, 401, "AUTH_REQUIRED", "Unauthorized");
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || "dev_secret");
    if (!payload.centerId || !payload.role) {
      return errorResponse(res, 401, "AUTH_INVALID", "Invalid token");
    }
    req.user = payload;
    return next();
  } catch (err) {
    return errorResponse(res, 401, "AUTH_INVALID", "Invalid token");
  }
};

const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return errorResponse(res, 403, "PERMISSION_DENIED", "Forbidden");
    }
    return next();
  };
};

module.exports = { authRequired, requireRole };
