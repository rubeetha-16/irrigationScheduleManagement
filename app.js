const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const errorHandler = require('./middlewares/errorHandler');

// Route imports
const authRoutes = require('./routes/authRoutes');
const landRoutes = require('./routes/landRoutes');
const cropRoutes = require('./routes/cropRoutes');
const scheduleRoutes = require('./routes/scheduleRoutes');
const historyRoutes = require('./routes/historyRoutes');
const waterUsageRoutes = require('./routes/waterUsageRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const reportRoutes = require('./routes/reportRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// Core Middlewares
app.use(helmet());
app.use(cors());
app.use(express.json());
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Root API Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    system: 'Irrigation Schedule Management System API',
    timestamp: new Date(),
  });
});

// API Routes Mounting
app.use('/api/auth', authRoutes);
app.use('/api/lands', landRoutes);
app.use('/api/crops', cropRoutes);
app.use('/api/schedules', scheduleRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/water-usage', waterUsageRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/admin', adminRoutes);


// Global Error Handler
app.use(errorHandler);

module.exports = app;
