require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

async function seedPlanner() {
  try {
    if (!process.env.MONGODB_URI || !process.env.PLANNER_EMAIL || !process.env.PLANNER_PASSWORD) {
      throw new Error("Set MONGODB_URI, PLANNER_EMAIL and PLANNER_PASSWORD in .env first.");
    }

    await mongoose.connect(process.env.MONGODB_URI, {
      dbName: process.env.MONGODB_DB_NAME || "test"
    });
    const email = process.env.PLANNER_EMAIL.toLowerCase();
    const existing = await User.findOne({ email });

    if (existing) {
      console.log("A user with the planner email already exists.");
      return;
    }

    const password = await bcrypt.hash(process.env.PLANNER_PASSWORD, 10);
    await User.create({
      name: process.env.PLANNER_NAME || "Wedding Planner",
      email,
      password,
      role: "planner"
    });
    console.log("Planner account created successfully.");
  } catch (error) {
    console.error("Could not create planner:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedPlanner();
