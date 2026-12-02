const mongoose = require("mongoose");

// MongoDB connection. Set MONGO_URI in your .env, e.g.:
//   MONGO_URI=mongodb://127.0.0.1:27017/itrplus         (local mongod)
//   MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/itrplus  (Atlas)
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/itrplus";

async function connectDB() {
  mongoose.set("strictQuery", true);
  await mongoose.connect(MONGO_URI);
  console.log(`MongoDB connected -> ${mongoose.connection.host}/${mongoose.connection.name}`);
  return mongoose.connection;
}

module.exports = { mongoose, connectDB };
