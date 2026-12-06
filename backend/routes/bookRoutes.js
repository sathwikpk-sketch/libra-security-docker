const express = require("express");
const { body, param } = require("express-validator");
const validate = require("../middleware/validate");
const { requireAuth, requireRole } = require("../middleware/auth");
const {
  listBooks,
  getBook,
  createBook,
  updateBook,
  deleteBook,
} = require("../controllers/bookController");

const router = express.Router();

const idCheck = [param("id").isMongoId().withMessage("Invalid book id")];

const bookChecks = [
  // Note: we don't HTML-escape here — React escapes on render by default,
  // and double-escaping would corrupt titles containing & or apostrophes.
  // Length caps + type checks are what stop injection into the DB query layer.
  body("title").trim().notEmpty().isLength({ max: 200 }),
  body("author").trim().notEmpty().isLength({ max: 120 }),
  body("isbn")
    .trim()
    .notEmpty()
    .matches(/^[0-9X-]{10,20}$/)
    .withMessage("ISBN must be 10-20 characters: digits, hyphens, or a trailing X"),
  body("genre").optional().trim().isLength({ max: 60 }),
  body("copiesTotal")
    .isInt({ min: 0, max: 100000 })
    .withMessage("copiesTotal must be a non-negative integer"),
];

// Anyone logged in can browse the catalogue
router.get("/", requireAuth, listBooks);
router.get("/:id", requireAuth, idCheck, validate, getBook);

// Only admins can modify the catalogue
router.post("/", requireAuth, requireRole("admin"), bookChecks, validate, createBook);
router.put(
  "/:id",
  requireAuth,
  requireRole("admin"),
  idCheck,
  bookChecks.map((c) => c.optional()),
  validate,
  updateBook
);
router.delete("/:id", requireAuth, requireRole("admin"), idCheck, validate, deleteBook);

module.exports = router;
