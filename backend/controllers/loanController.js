const mongoose = require("mongoose");
const Loan = require("../models/Loan");
const Book = require("../models/Book");

async function runWithOptionalTransaction(fn) {
  const session = await mongoose.startSession();
  try {
    return await session.withTransaction(() => fn(session));
  } catch (err) {
    if (err.code === 20 || /Transaction numbers are only allowed/i.test(err.message)) {
      return await fn(null);
    }
    throw err;
  } finally {
    await session.endSession();
  }
}

async function borrowBook(req, res, next) {
  try {
    const createdLoan = await runWithOptionalTransaction(async (session) => {
      const opts = session ? { session } : {};
      const activeLoan = await Loan.findOne(
        { book: req.body.bookId, user: req.user._id, returnedAt: null },
        null,
        opts
      );
      if (activeLoan) {
        const error = new Error("You already have an active loan for this book");
        error.statusCode = 409;
        throw error;
      }

      const book = await Book.findOneAndUpdate(
        { _id: req.body.bookId, copiesAvailable: { $gt: 0 } },
        { $inc: { copiesAvailable: -1 } },
        { new: true, ...opts }
      );
      if (!book) {
        const exists = await Book.exists({ _id: req.body.bookId }).session(session || null);
        const error = new Error(exists ? "No copies available" : "Book not found");
        error.statusCode = exists ? 409 : 404;
        throw error;
      }

      try {
        const [loan] = await Loan.create(
          [{ book: book._id, user: req.user._id }],
          opts
        );
        return loan;
      } catch (createErr) {
        if (!session) {
          await Book.updateOne({ _id: book._id }, { $inc: { copiesAvailable: 1 } });
        }
        throw createErr;
      }
    });
    res.status(201).json({ loan: createdLoan });
  } catch (err) {
    next(err);
  }
}

async function returnBook(req, res, next) {
  try {
    const updatedLoan = await runWithOptionalTransaction(async (session) => {
      const opts = session ? { session } : {};
      const loan = await Loan.findById(req.params.id, null, opts);
      if (!loan) {
        const error = new Error("Loan not found");
        error.statusCode = 404;
        throw error;
      }
      if (req.user.role !== "admin" && String(loan.user) !== String(req.user._id)) {
        const error = new Error("You cannot modify this loan");
        error.statusCode = 403;
        throw error;
      }
      const returned = await Loan.findOneAndUpdate(
        { _id: loan._id, returnedAt: null },
        { $set: { returnedAt: new Date() } },
        { new: true, ...opts }
      );
      if (!returned) {
        const error = new Error("Loan already returned");
        error.statusCode = 409;
        throw error;
      }
      const bookUpdate = await Book.updateOne(
        { _id: loan.book, $expr: { $lt: ["$copiesAvailable", "$copiesTotal"] } },
        { $inc: { copiesAvailable: 1 } },
        opts
      );
      if (bookUpdate.matchedCount !== 1) {
        const error = new Error("Book inventory could not be reconciled; administrator review required");
        error.statusCode = 409;
        throw error;
      }
      return returned;
    });
    res.json({ loan: updatedLoan });
  } catch (err) {
    next(err);
  }
}

async function myLoans(req, res, next) {
  try {
    const loans = await Loan.find({ user: req.user._id })
      .populate("book", "title author")
      .sort({ createdAt: -1 });
    res.json({ loans });
  } catch (err) {
    next(err);
  }
}

module.exports = { borrowBook, returnBook, myLoans };
