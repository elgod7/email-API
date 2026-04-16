import app from './src/app.js';
import emailConfig from './src/config/email.js';
import logger from './src/utils/logger.js';

const PORT = emailConfig.api.port;
const NODE_ENV = emailConfig.api.nodeEnv;

// Start server
const server = app.listen(PORT, () => {
    logger.info(`Email API Server running on port ${PORT} in ${NODE_ENV} mode`);
    logger.info(`SMTP: ${emailConfig.smtp.host}:${emailConfig.smtp.port}`);
    logger.info(`IMAP: ${emailConfig.imap.host}:${emailConfig.imap.port}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
    logger.info('SIGTERM signal received: closing HTTP server');
    server.close(() => {
        logger.info('HTTP server closed');
        process.exit(0);
    });
});

process.on('SIGINT', () => {
    logger.info('SIGINT signal received: closing HTTP server');
    server.close(() => {
        logger.info('HTTP server closed');
        process.exit(0);
    });
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
    logger.error(`Uncaught Exception: ${err.message}`);
    logger.error(err.stack);
    process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
    logger.error(`Unhandled Rejection at: ${promise}, reason: ${reason}`);
});

export default server;