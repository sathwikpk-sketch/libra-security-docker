const express = require("express");
const { body, param } = require("express-validator");
const validate = require("../middleware/validate");
const { requireAuth } = require("../middleware/auth");
const { borrowBook, returnBook, myLoans } = require("../controllers/loanController");

const router = express.Router();

router.get("/mine", requireAuth, myLoans);

router.post(
  "/borrow",
  requireAuth,
  [body("bookId").isMongoId().withMessage("Invalid book id")],
  validate,
  borrowBook
);

router.put(
  "/:id/return",
  requireAuth,
  [param("id").isMongoId().withMessage("Invalid loan id")],
  validate,
  returnBook
);

module.exports = router;
