require("dotenv").config();
const mongoose = require("mongoose");
const Service = require("./models/Service");

const services = [
  {
    name: "Electrician",
    description: "Wiring, repairs & installations",
    category: "Electrician",
    icon: "Zap",
  },
  {
    name: "Plumber",
    description: "Leaks, pipes & fittings",
    category: "Plumber",
    icon: "Droplets",
  },
  {
    name: "Carpenter",
    description: "Furniture & woodwork",
    category: "Carpenter",
    icon: "Hammer",
  },
  {
    name: "Tailor",
    description: "Alterations & stitching",
    category: "Tailor",
    icon: "Scissors",
  },
  {
    name: "Maintenance",
    description: "General repairs & upkeep",
    category: "Maintenance",
    icon: "Wrench",
  },
];

async function seedServices() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected!");

    for (const service of services) {
      await Service.findOneAndUpdate(
        { category: service.category },
        { $set: service },
        { upsert: true, new: true, runValidators: true }
      );
    }

    console.log("Five service categories added successfully!");
  } catch (error) {
    console.error("Seeding Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seedServices();