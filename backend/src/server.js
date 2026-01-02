// Set environment variables BEFORE importing modules that use them
import dotenv from 'dotenv';
dotenv.config();

// Allow HTTP for local development (must be set before oauth4webapi is loaded)
if (process.env.NODE_ENV === 'development' || process.env.OIDC_ALLOW_HTTP === 'true') {
  process.env.OAUTH_HTTP_ALLOWED = 'true';
}

import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { initializeOIDC } from './config/oidc.js';
import authRoutes from './routes/auth.js';
import eventsRoutes from './routes/events.js';
import calendarRoutes from './routes/calendar.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api/calendar', calendarRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
  });
});

// Initialize OIDC and start server
async function startServer() {
  try {
    // Initialize OpenID Connect configuration
    await initializeOIDC();
    console.log('✓ OpenID Connect initialized');
    
    app.listen(PORT, () => {
      console.log(`✓ Server running on http://localhost:${PORT}`);
      console.log(`✓ Health check: http://localhost:${PORT}/health`);
      console.log(`✓ API endpoints available at http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

