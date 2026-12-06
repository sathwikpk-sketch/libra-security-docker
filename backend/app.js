const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const mongoSanitize = require("express-mongo-sanitize");

const authRoutes = require("./routes/authRoutes");
const bookRoutes = require("./routes/bookRoutes");
const loanRoutes = require("./routes/loanRoutes");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express(); // nosemgrep: javascript.express.security.audit.express-check-csurf-middleware-usage.express-check-csurf-middleware-usage
app.disable("x-powered-by");

// The API uses an explicit Authorization: Bearer header and does not authenticate from cookies.
// CSRF middleware is not applicable to this token transport; reassess if authentication moves to cookies.

// Apply security headers before CORS so preflight responses receive them too.
app.use(
  helmet({
    // Helmet emits HSTS. Browsers enforce it only when received over HTTPS.
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'none'"],
        baseUri: ["'self'"],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
        formAction: ["'self'"],
      },
    },
    crossOriginResourcePolicy: { policy: "same-site" },
  })
);

// Do not let browsers or shared proxies cache API data or authentication responses.
app.use((_req, res, next) => {
  res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate, private");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");
  next();
});

const allowedFrontendOrigin =
  process.env.FRONTEND_ORIGIN || "http://localhost:5174";

app.use(
  cors({
    origin: (origin, callback) => {
      // Only the configured browser frontend receives CORS permission.
      // Requests without an Origin header are ordinary server/tool requests and
      // do not need CORS headers; do not answer them with Access-Control-Allow-Origin: *.
      if (origin === allowedFrontendOrigin) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: false,
    optionsSuccessStatus: 204,
  })
);

app.use(express.json({ limit: "100kb" }));

// Prevent NoSQL operators in user-supplied objects.
app.use(
  mongoSanitize({
    onSanitize: ({ key }) => {
      console.warn(`Sanitized a potentially malicious key: ${key}`);
    },
  })
);

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.use("/api/auth", authRoutes);
app.use("/api/books", bookRoutes);
app.use("/api/loans", loanRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
