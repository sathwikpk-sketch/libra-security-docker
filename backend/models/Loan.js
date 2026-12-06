const mongoose = require("mongoose");

const loanSchema = new mongoose.Schema(
  {
    book: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    borrowedAt: { type: Date, default: Date.now },
    returnedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// A member may have only one active loan for a given book.
loanSchema.index(
  { book: 1, user: 1 },
  { unique: true, partialFilterExpression: { returnedAt: null } }
);

module.exports = mongoose.model("Loan", loanSchema);
