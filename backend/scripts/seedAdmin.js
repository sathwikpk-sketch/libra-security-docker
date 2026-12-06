// Run with: node scripts/seedAdmin.js
// Creates (or promotes) an admin account from env vars for first-time setup.
require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/User");

async function run() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME || "Admin";

  if (!email || !password) {
    console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD env vars before running this script.");
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);

  let user = await User.findOne({ email });
  if (user) {
    user.role = "admin";
    await user.save();
    console.log(`Promoted existing user ${email} to admin.`);
  } else {
    user = await User.create({ name, email, password, role: "admin" });
    console.log(`Created admin user ${email}.`);
  }

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
