import crypto from 'crypto';
import emailConfig from '../config/email.js';
import logger from '../utils/logger.js';

/**
 * Hash API key using SHA256
 */
function hashApiKey(key) {
    return crypto.createHash('sha256').update(key).digest('hex');
}

/**
 * API Key validation middleware
 * Accepts API key in X-API-Key header
 */
export const validateApiKey = (req, res, next) => {
    const apiKey = req.headers['x-api-key'];

    if (!apiKey) {
        logger.warn('Request missing X-API-Key header');
        return res.status(401).json({
            error: 'Unauthorized',
            message: 'Missing X-API-Key header'
        });
    }

    const hashedIncoming = hashApiKey(apiKey);
    const hashedConfigured = hashApiKey(emailConfig.api.apiKey);

    if (hashedIncoming !== hashedConfigured) {
        logger.warn('Request with invalid API key attempt');
        return res.status(403).json({
            error: 'Forbidden',
            message: 'Invalid API key'
        });
    }

    // Attach client info to request
    req.clientId = 'default-client';
    logger.debug('API key validated for request');

    next();
};

/**
 * Optional API key validation (for health check, etc.)
 */
export const optionalApiKey = (req, res, next) => {
    const apiKey = req.headers['x-api-key'];

    if (!apiKey) {
        req.authenticated = false;
        return next();
    }

    const hashedIncoming = hashApiKey(apiKey);
    const hashedConfigured = hashApiKey(emailConfig.api.apiKey);

    if (hashedIncoming === hashedConfigured) {
        req.authenticated = true;
        req.clientId = 'default-client';
    } else {
        req.authenticated = false;
    }

    next();
};