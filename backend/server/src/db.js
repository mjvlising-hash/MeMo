const mongoose = require("mongoose")

async function connectDb(uri) {
  mongoose.set("strictQuery", true)
  await mongoose.connect(uri)
  console.log("db connected")
}

module.exports = { connectDb }
