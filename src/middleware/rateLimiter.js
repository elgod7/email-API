import rateLimit from 'express-rate-limit';
import logger from '../utils/logger.js';

/**
 * Rate limiter for send email endpoint
 * Max 10 requests per 15 minutes
 */
export const sendEmailLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // Limit each IP to 10 requests per windowMs
    message: 'Too many emails sent, please try again later',
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
    handler: (req, res) => {
        logger.warn(`Rate limit exceeded for IP ${req.ip}`);
        res.status(429).json({
            error: 'Too Many Requests',
            message: 'Too many emails sent, please try again later',
            retryAfter: req.rateLimit.resetTime
        });
    },
    skip: (req) => {
        // Optional: Skip rate limiting for certain clients
        return false;
    },
    keyGenerator: (req) => {
        // Use client ID if authenticated, otherwise use IP
        return req.clientId || req.ip;
    }
});

/**
 * Rate limiter for general API endpoints
 * Max 30 requests per 15 minutes
 */
export const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 30, // Limit each IP to 30 requests per windowMs
    message: 'Too many requests, please try again later',
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        logger.warn(`API rate limit exceeded for IP ${req.ip}`);
        res.status(429).json({
            error: 'Too Many Requests',
            message: 'Too many requests, please try again later',
            retryAfter: req.rateLimit.resetTime
        });
    },
    keyGenerator: (req) => {
        return req.clientId || req.ip;
    }
});

/**
 * Strict rate limiter for authentication endpoints
 * Max 5 requests per 15 minutes
 */
export const strictLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: 'Too many request attempts, please try again later',
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => {
        // Don't rate limit admins
        return req.isAdmin;
    }
});