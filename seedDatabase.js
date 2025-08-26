const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Item = require("./models/Item");
const furnitureData = require("./furnitureData.js"); // ✅ use require, not import

dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");
  } catch (err) {
    console.error("DB connection error:", err);
    process.exit(1);
  }
};

const seedDatabase = async () => {
  try {
    await connectDB();

    if (!Array.isArray(furnitureData)) {
      throw new Error("Furniture data must be an array!");
    }

    await Item.deleteMany();
    console.log("Cleared existing items");

    await Item.insertMany(furnitureData);
    console.log("Database seeded successfully!");

    mongoose.connection.close();
  } catch (err) {
    console.error("Error seeding database:", err);
    mongoose.connection.close();
  }
};

seedDatabase();
