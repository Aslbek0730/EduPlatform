const mongoose = require("mongoose");

const connectDb = async () => {
  const uri = process.env.MONGO_URI || "mongodb://localhost:27017/eduplatform";
  await mongoose.connect(uri);
  if (process.env.NODE_ENV !== "production") {
    console.log("MongoDB connected");
  }
};

module.exports = { connectDb };
