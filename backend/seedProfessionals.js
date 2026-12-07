require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

const professionals = [
  {
    name: "Rahul Menon",
    email: "rahul.demo@serviceloop.com",
    profession: "Electrician",
    experience: 8,
    rating: 4.9,
    reviewsCount: 124,
    startingPrice: 499,
    location: "Kozhikode",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400",
    verified: true,
  },
  {
    name: "Arun Kumar",
    email: "arun.demo@serviceloop.com",
    profession: "Plumber",
    experience: 6,
    rating: 4.8,
    reviewsCount: 98,
    startingPrice: 399,
    location: "Kozhikode",
    image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400",
    verified: true,
  },
  {
    name: "Vishnu Das",
    email: "vishnu.demo@serviceloop.com",
    profession: "Carpenter",
    experience: 10,
    rating: 4.7,
    reviewsCount: 86,
    startingPrice: 599,
    location: "Kozhikode",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400",
    verified: true,
  },
  {
    name: "Akhil Raj",
    email: "akhil.demo@serviceloop.com",
    profession: "Maintenance",
    experience: 5,
    rating: 4.6,
    reviewsCount: 73,
    startingPrice: 349,
    location: "Kozhikode",
    image: "https://images.unsplash.com/photo-1507591064344-4c6ce005b128?w=400",
    verified: true,
  },
];

async function seedProfessionals() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected!");

    const hashedPassword = await bcrypt.hash(
      "DemoProvider123!",
      10
    );

    for (const professional of professionals) {
      await User.findOneAndUpdate(
        { email: professional.email },
        {
          $set: {
            ...professional,
            password: hashedPassword,
            role: "provider",
            availability: "Available",
          },
        },
        {
          upsert: true,
          runValidators: true,
        }
      );
    }

    console.log("Four sample professionals added successfully!");
  } catch (error) {
    console.error("Seeding Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seedProfessionals();