// Adds the question categories. Safe to run more than once: npm run seed:categories
import "dotenv/config";
import mongoose from "mongoose";
import Category from "../models/Category.js";

const categories = [
  { name: "Courses", description: "Subjects, assignments and exams" },
  { name: "Professors", description: "Teaching styles and expectations" },
  { name: "Hostel", description: "Hostel and campus life" },
  { name: "Internships", description: "Finding and doing internships" },
  { name: "Placements", description: "Interviews and job preparation" },
];

if (!process.env.MONGO_URI) {
  console.error("Set MONGO_URI in backend/.env");
  process.exit(1);
}

try {
  await mongoose.connect(process.env.MONGO_URI);
  for (const category of categories) {
    await Category.updateOne({ name: category.name }, category, { upsert: true });
  }
  console.log(`${categories.length} categories are ready.`);
} catch (error) {
  console.error("Seeding failed:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
