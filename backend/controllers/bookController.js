const mongoose = require("mongoose");
const Book = require("../models/Book");
const Loan = require("../models/Loan");
const { escapeRegex } = require("../utils/search");

async function listBooks(req, res, next) {
  try {
    const { search } = req.query;
    const filter = {};
    if (search) {
      const safe = escapeRegex(String(search).slice(0, 100));
      filter.$or = [
        { title: { $regex: safe, $options: "i" } },
        { author: { $regex: safe, $options: "i" } },
      ];
    }
    const books = await Book.find(filter).sort({ createdAt: -1 });
    res.json({ books });
  } catch (err) { next(err); }
}

async function getBook(req, res, next) {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Book not found" });
    res.json({ book });
  } catch (err) { next(err); }
}

async function createBook(req, res, next) {
  try {
    const { title, author, isbn, genre, copiesTotal } = req.body;
    const book = await Book.create({
      title, author, isbn, genre, copiesTotal,
      copiesAvailable: copiesTotal, addedBy: req.user._id,
    });
    res.status(201).json({ book });
  } catch (err) { next(err); }
}

async function updateBook(req, res, next) {
  const session = await mongoose.startSession();
  try {
    let book;
    await session.withTransaction(async () => {
      book = await Book.findById(req.params.id).session(session);
      if (!book) {
        const error = new Error("Book not found");
        error.statusCode = 404;
        throw error;
      }
      const { title, author, isbn, genre, copiesTotal } = req.body;
      if (title !== undefined) book.title = title;
      if (author !== undefined) book.author = author;
      if (isbn !== undefined) book.isbn = isbn;
      if (genre !== undefined) book.genre = genre;

      if (copiesTotal !== undefined) {
        const activeLoans = await Loan.countDocuments({
          book: book._id, returnedAt: null,
        }).session(session);
        if (copiesTotal < activeLoans) {
          const error = new Error(`Total copies cannot be less than active loans (${activeLoans})`);
          error.statusCode = 409;
          throw error;
        }
        book.copiesTotal = copiesTotal;
        book.copiesAvailable = copiesTotal - activeLoans;
      }
      await book.save({ session });
    });
    res.json({ book });
  } catch (err) { next(err); }
  finally { await session.endSession(); }
}

async function deleteBook(req, res, next) {
  const session = await mongoose.startSession();
  try {
    let deleted;
    await session.withTransaction(async () => {
      const book = await Book.findById(req.params.id).session(session);
      if (!book) {
        const error = new Error("Book not found");
        error.statusCode = 404;
        throw error;
      }
      const activeLoans = await Loan.countDocuments({
        book: book._id, returnedAt: null,
      }).session(session);
      if (activeLoans > 0) {
        const error = new Error("Cannot delete a book with active loans");
        error.statusCode = 409;
        throw error;
      }
      await Book.deleteOne({ _id: book._id }, { session });
      deleted = true;
    });
    res.json({ message: deleted ? "Book deleted" : "Book not deleted" });
  } catch (err) { next(err); }
  finally { await session.endSession(); }
}

module.exports = { listBooks, getBook, createBook, updateBook, deleteBook };
