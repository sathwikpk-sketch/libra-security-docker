function notFound(_req, res) {
  res.status(404).json({ message: "Route not found" });
}

function errorHandler(err, _req, res, _next) {
  // Stack details stay in server logs; never return them to the client.
  console.error(err.stack);

  let status = err.statusCode || 500;
  let message =
    status === 500 ? "Internal server error" : err.message || "Something went wrong";

  if (err.name === "CastError") {
    status = 400;
    message = "Invalid identifier supplied";
  }
  if (err.name === "ValidationError") {
    status = 400;
    message = "Invalid data supplied";
  }
  if (err.code === 11000) {
    status = 409;
    message = "A record with that value already exists";
  }

  res.status(status).json({ message });
}

module.exports = { notFound, errorHandler };
