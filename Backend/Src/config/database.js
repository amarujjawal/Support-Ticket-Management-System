const mongoose = require('mongoose');

async function connectDatabase() {
  const { MONGODB_URI } = process.env;
  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI is not configured. Add it to Backend/.env.');
  }

  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB.');
}

module.exports = connectDatabase;
