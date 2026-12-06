
require("dotenv").config();

const mongoose = require("mongoose");
const User = require("../models/User");
const Book = require("../models/Book");

const books = [
  ["The Hobbit", "J.R.R. Tolkien", "9780547928227", "Fantasy", 4],
  ["1984", "George Orwell", "9780451524935", "Dystopian", 4],
  ["The Great Gatsby", "F. Scott Fitzgerald", "9780743273565", "Classic", 3],
  ["The Alchemist", "Paulo Coelho", "9780062315007", "Fiction", 4],
  ["Atomic Habits", "James Clear", "9780735211292", "Self-help", 4],
  ["Deep Work", "Cal Newport", "9781455586691", "Productivity", 2],
  ["Clean Code", "Robert C. Martin", "9780132350884", "Technology", 2],
  ["The Pragmatic Programmer", "David Thomas", "9780135957059", "Technology", 2],
  ["Sapiens", "Yuval Noah Harari", "9780062316097", "History", 3],
  ["A Brief History of Time", "Stephen Hawking", "9780553380163", "Science", 2],
  ["Pride and Prejudice", "Jane Austen", "9780141439518", "Classic", 3],
  ["To Kill a Mockingbird", "Harper Lee", "9780061120084", "Classic", 3],
  ["The Book Thief", "Markus Zusak", "9780375842207", "Historical Fiction", 2],
  ["The Lean Startup", "Eric Ries", "9780307887894", "Business", 2],
  ["Thinking, Fast and Slow", "Daniel Kahneman", "9780374533557", "Psychology", 2],
  ["The Psychology of Money", "Morgan Housel", "9780857197689", "Finance", 3],
  ["The Silent Patient", "Alex Michaelides", "9781250301697", "Thriller", 2],
  ["The Midnight Library", "Matt Haig", "9780525559474", "Fiction", 3],
  ["Educated", "Tara Westover", "9780399590504", "Memoir", 2],
  ["Dune", "Frank Herbert", "9780441172719", "Science Fiction", 3],
  ["The Martian", "Andy Weir", "9780553418026", "Science Fiction", 2],
  ["The Little Prince", "Antoine de Saint-Exupery", "9780156012195", "Classic", 3],
  ["The Design of Everyday Things", "Don Norman", "9780465050659", "Design", 2],
  ["Designing Data-Intensive Applications", "Martin Kleppmann", "9781449373320", "Technology", 2]
];

async function run() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI missing in .env");
  }

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME || "LIBRA Administrator";

  if (!email || !password || password.length < 12) {
    throw new Error("Configure ADMIN_EMAIL and a 12+ character ADMIN_PASSWORD in .env");
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB Atlas");

  let admin = await User.findOne({ email });

  if (!admin) {
    admin = await User.create({
      name,
      email,
      password,
      role: "admin"
    });
    console.log("Admin account created:", email);
  } else if (admin.role !== "admin") {
    if (process.env.PROMOTE_EXISTING_USER !== "true") {
      throw new Error(
        "This email already belongs to a member. Choose a separate ADMIN_EMAIL or explicitly enable promotion."
      );
    }

    admin.role = "admin";
    await admin.save();
    console.log("Existing account promoted to admin:", email);
  } else {
    console.log("Existing admin account found:", email);
  }

  let inserted = 0;
  let unchanged = 0;

  for (const [title, author, isbn, genre, copies] of books) {
    const result = await Book.updateOne(
      { isbn },
      {
        $setOnInsert: {
          title,
          author,
          isbn,
          genre,
          copiesTotal: copies,
          copiesAvailable: copies,
          addedBy: admin._id
        }
      },
      { upsert: true, runValidators: true }
    );

    if (result.upsertedCount === 1) {
      inserted++;
    } else {
      unchanged++;
    }
  }

  console.log("--------------------------------");
  console.log("LIBRA DATABASE SEED COMPLETED");
  console.log("Books inserted:", inserted);
  console.log("Existing books unchanged:", unchanged);
  console.log("Admin email:", email);
  console.log("--------------------------------");
}

run()
  .catch((error) => {
    console.error("SEED FAILED:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect().catch(() => {});
  });
