const { errorResponse } = require("./error");

const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      return errorResponse(res, 400, "VALIDATION_ERROR", "Validation error");
    }

    req.body = value;
    return next();
  };
};

module.exports = { validate };
