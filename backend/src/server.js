require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDatabase, getDbMode } = require('./config/db');
const employeeRoutes = require('./routes/employee.routes');

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || '*',
  })
);
app.use(express.json());

// Request logger
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    database: getDbMode(),
    supported_databases: ['postgres', 'mongodb'],
    timestamp: new Date().toISOString(),
  });
});

// Employee REST API routes
app.use('/api/employees', employeeRoutes);

// 404 fallback
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'API route not found.',
  });
});

async function startServer() {
  try {
    await connectDatabase();
    app.listen(PORT, () => {
      console.log(`[Server] Employee REST API running at http://localhost:${PORT}`);
      console.log(`[Server] Active Database: ${getDbMode().toUpperCase()}`);
    });
  } catch (error) {
    console.error('[Startup Error] Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
