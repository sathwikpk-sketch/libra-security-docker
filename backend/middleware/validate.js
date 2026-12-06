const { validationResult } = require("express-validator");

function validate(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const errors = result.array().map((error) => ({
      field: error.path || error.param || "input",
      location: error.location,
      message: error.msg,
    }));
    return res.status(400).json({ message: "Validation failed", errors });
  }
  next();
}

module.exports = validate;
