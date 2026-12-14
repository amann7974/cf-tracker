import dotenv from "dotenv";
import mongoose from "mongoose";
import { createApp } from "./app.js";

dotenv.config();

const PORT = Number(process.env.PORT) || 5000;
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/cf-tracker";

async function start() {
  const app = createApp();

  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
    app.locals.mongoError = null;
    console.log(`Connected to MongoDB (${mongoose.connection.name})`);
  } catch (err) {
    app.locals.mongoError = err.message;
    console.error(
      "MongoDB connection failed. Ensure MongoDB is running or update MONGODB_URI in server/.env:",
      err.message
    );
  }

  app.listen(PORT, () => {
    console.log(`CF Tracker server listening on http://localhost:${PORT}`);
  });
}

start();
