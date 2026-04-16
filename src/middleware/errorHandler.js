import logger from '../utils/logger.js';

/**
 * Error handler middleware
 * Should be registered last in the middleware chain
 */
export const errorHandler = (err, req, res, next) => {
    // Log the error (without sensitive data)
    logger.error(`Error: ${err.message} | Path: ${req.path} | Method: ${req.method}`);

    // Determine status code
    let statusCode = err.statusCode || err.status || 500;
    let message = err.message || 'Internal Server Error';
    let details = {};

    // Handle specific error types
    if (err.name === 'ValidationError') {
        statusCode = 400;
        message = 'Validation Error';
        details = err.details || {};
    } else if (err.name === 'AuthenticationError') {
        statusCode = 401;
        message = 'Authentication Failed';
    } else if (err.name === 'AuthorizationError') {
        statusCode = 403;
        message = 'Access Forbidden';
    } else if (err.code === 'ECONNREFUSED' || err.code === 'ETIMEDOUT') {
        statusCode = 503;
        message = 'Email service temporarily unavailable';
    }

    // Build response
    const response = {
        error: {
            message,
            status: statusCode
        }
    };

    // Add details if available
    if (Object.keys(details).length > 0) {
        response.error.details = details;
    }

    // Add trace in development
    if (process.env.NODE_ENV === 'development') {
        response.error.trace = err.stack;
    }

    // Send error response
    res.status(statusCode).json(response);
};

/**
 * Async error wrapper to catch promise rejections in route handlers
 */
export const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

/**
 * 404 Not Found handler
 */
export const notFoundHandler = (req, res) => {
    logger.warn(`Route not found: ${req.method} ${req.url}`);
    res.status(404).json({
        error: {
            message: 'Not Found',
            status: 404,
            path: req.url
        }
    });
};