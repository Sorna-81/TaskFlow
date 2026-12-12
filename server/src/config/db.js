const mongoose = require('mongoose')

async function connectDatabase() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is required. Configure server/.env before starting the API.')
  }

  await mongoose.connect(process.env.MONGODB_URI)
  console.log(`MongoDB connected: ${mongoose.connection.host}`)
}

module.exports = connectDatabase
