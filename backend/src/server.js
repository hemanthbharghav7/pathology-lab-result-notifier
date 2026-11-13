const express = require('express');
const cors = require('cors');
const path = require('path');
const { PORT, MONGODB_URI } = require('./config/config');
const { connectDB, getDbMode } = require('./config/db');
const { errorHandler } = require('./middleware/errorHandler');

// Route Handlers
const authRoutes = require('./routes/authRoutes');
const reportRoutes = require('./routes/reportRoutes');
const handlerRoutes = require('./routes/handlerRoutes');
const routingRoutes = require('./routes/routingRoutes');
const simulationRoutes = require('./routes/simulationRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const testRoutes = require('./routes/testRoutes');

const app = express();

// Global Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health Check API
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ONLINE',
    service: 'Pathology Lab Result Notifier Backend',
    databaseMode: getDbMode(),
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/handlers', handlerRoutes);
app.use('/api/routing', routingRoutes);
app.use('/api/simulation', simulationRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/tests', testRoutes);

// Serve Frontend Static Build if available
const frontendDistPath = path.join(__dirname, '../../frontend/dist');
const fs = require('fs');
if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
}

// Centralized Error Handling
app.use(errorHandler);

// Server Bootstrapping
async function startServer() {
  try {
    await connectDB(MONGODB_URI);

    app.listen(PORT, () => {
      console.log('================================================================');
      console.log(`🏥 Pathology Lab Result Notifier Engine running on port ${PORT}`);
      console.log(`📊 DB Persistence Mode: ${getDbMode()}`);
      console.log(`🧪 Health Check: http://localhost:${PORT}/api/health`);
      console.log('================================================================');
    });
  } catch (err) {
    console.error('Failed to initialize server:', err);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };
