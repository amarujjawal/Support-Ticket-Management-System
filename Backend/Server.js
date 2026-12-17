require('dotenv').config({ path: require('node:path').resolve(__dirname, '.env') });
const app = require('./Src/app');
const connectDatabase = require('./Src/config/database');

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is not configured. Add it to Backend/.env.');
    }
    await connectDatabase();
    app.listen(PORT, () => {
      console.log(`Support ticket API listening on port ${PORT}`);
    });
  } catch (error) {
    console.error('Unable to start the API:', error.message);
    process.exitCode = 1;
  }
}

startServer();
