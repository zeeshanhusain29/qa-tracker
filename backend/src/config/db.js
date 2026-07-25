const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/qa_tracker';
  try {
    await mongoose.connect(uri);
    console.log('MongoDB connected:', uri);
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    // Retry after a delay - useful when db container isn't ready yet
    setTimeout(connectDB, 5000);
  }
}

module.exports = connectDB;
