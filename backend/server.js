require("dotenv").config();
const mongoose = require("mongoose");
const app = require("./app");

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is not set. Copy .env.example to .env and fill it in.");
    }
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not set. Copy .env.example to .env and fill it in.");
    }
    if (process.env.JWT_SECRET.length < 32) {
      throw new Error(
        "JWT_SECRET is too short. Use at least 32 random characters (e.g. `openssl rand -hex 32`)."
      );
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (err) {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  }
}

start();
