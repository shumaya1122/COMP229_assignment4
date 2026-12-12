//import express from "express";
//var express = require("express");
//var app = express();
import app from "./server/express.js";
import router from "./server/assets-router.js";



import mongoose from "mongoose";
import cors from "cors";
import express from "express";
import contactRouter from "./routes/contact.routes.js";
import qualificationRouter from "./routes/qualification.routes.js";
import projectRouter from "./routes/project.routes.js";
import userRouter from "./routes/user.routes.js";
import User from "./models/user.model.js";
import bcrypt from "bcryptjs";


import dotenv from "dotenv";

dotenv.config();

if (process.env.NODE_ENV === "production" && process.env.JWT_SECRET === "dev_secret_change_me_please") {
  console.warn("WARNING: Using default JWT_SECRET in production. Set a strong JWT_SECRET.");
}

app.use(cors());
app.use(express.json());
app.use("/api/contacts", contactRouter);
app.use("/api/qualifications", qualificationRouter);
app.use("/api/projects", projectRouter);
app.use("/api/users", userRouter);


//const assetsRouter = require("./server/assets-router");
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to My Portfolio application."
  });
});

//module.exports = app;



const seedAdmin = async () => {
  if (process.env.SEED_ADMIN !== "true") {
    console.log("Admin seeding disabled (set SEED_ADMIN=true to enable).");
    return;
  }
  try {
    const adminExists = await User.findOne({ email: "admin@portfolio.com" });
    if (!adminExists) {
      const hashed = await bcrypt.hash("Admin123!", 10);
      await new User({
        name: "Admin",
        email: "admin@portfolio.com",
        password: hashed,
        role: "admin",
      }).save();
      console.log("Default admin user created: admin@portfolio.com / Admin123!");
    }
  } catch (err) {
    console.log("Admin seeding skipped:", err.message);
  }
};

const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('MongoDB database connected successfully');
    await seedAdmin();
    app.listen(PORT, () => console.log(`App running in port ${PORT}`));
  })
  .catch(err => console.log('MongoDB connection failed:', err.message));


export default app;

