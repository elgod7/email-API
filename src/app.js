import express from 'express';
import emailConfig from './config/email.js';
import logger from './utils/logger.js';
import {
    validateApiKey
} from './middleware/auth.js';
import {
    apiLimiter
} from './middleware/rateLimiter.js';
import {
    errorHandler,
    notFoundHandler
} from './middleware/errorHandler.js';
import emailRoutes from './routes/emails.js';

const app = express();

// Middleware
app.use(express.json({
    limit: '50mb'
}));
app.use(express.urlencoded({
    limit: '50mb',
    extended: true
}));

// Request logging
app.use((req, res, next) => {
    logger.info(`${req.method} ${req.path}`);
    next();
});

// Apply rate limiting to all routes except health check
app.use(apiLimiter);

// Health check endpoint (no API key required)
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

// API routes (all require API key)
app.use('/api/emails', validateApiKey, emailRoutes);

// 404 handler
app.use(notFoundHandler);

// Error handler (must be last)
app.use(errorHandler);

export default app;