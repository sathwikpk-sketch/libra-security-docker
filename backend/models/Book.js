const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    author: { type: String, required: true, trim: true, maxlength: 120 },
    isbn: { type: String, required: true, trim: true, maxlength: 20 },
    genre: { type: String, trim: true, maxlength: 60, default: "General" },
    copiesTotal: { type: Number, required: true, min: 0, default: 1 },
    copiesAvailable: { type: Number, required: true, min: 0, default: 1 },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Book", bookSchema);
