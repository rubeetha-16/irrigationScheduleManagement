require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/db');

const PORT = process.env.PORT || 5000;

// Start Express server
const server = app.listen(PORT, () => {
  console.log(`===================================================`);
  console.log(` 🌱 Irrigation Schedule API Server running on port ${PORT}`);
  console.log(` 🚀 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`===================================================`);
});

// Connect to MongoDB Atlas
connectDB()
  .then(() => {
    console.log('[Database] Connected to MongoDB Atlas successfully.');
  })
  .catch((err) => {
    console.error('[Database] Atlas connection attempt note:', err.message);
  });

