import winston from 'winston';
import dotenv from 'dotenv';

dotenv.config();

const logLevel = process.env.LOG_LEVEL || 'info';

// Custom format to mask sensitive data
const maskSensitive = (info) => {
    const sanitized = {
        ...info
    };

    // Mask credentials in logs
    if (sanitized.message) {
        sanitized.message = sanitized.message
            .replace(/password[=:]\s*["']?[^"'\s,}]+/gi, 'password=***')
            .replace(/api[_-]?key[=:]\s*["']?[^"'\s,}]+/gi, 'apiKey=***')
            .replace(/auth[=:]\s*["']?[^"'\s,}]+/gi, 'auth=***');
    }

    return sanitized;
};

const logger = winston.createLogger({
    level: logLevel,
    format: winston.format.combine(
        winston.format.timestamp({
            format: 'YYYY-MM-DD HH:mm:ss'
        }),
        winston.format.printf(maskSensitive),
        winston.format.printf(({
            timestamp,
            level,
            message
        }) => {
            return `${timestamp} [${level.toUpperCase()}] ${message}`;
        })
    ),
    transports: [
        new winston.transports.Console({
            format: winston.format.combine(
                winston.format.colorize(),
                winston.format.printf(({
                    timestamp,
                    level,
                    message
                }) => {
                    return `${timestamp} [${level}] ${message}`;
                })
            )
        }),
        new winston.transports.File({
            filename: 'logs/error.log',
            level: 'error',
            maxsize: 5242880, // 5MB
            maxFiles: 5
        }),
        new winston.transports.File({
            filename: 'logs/combined.log',
            maxsize: 5242880,
            maxFiles: 5
        })
    ],
    exceptionHandlers: [
        new winston.transports.File({
            filename: 'logs/exceptions.log'
        })
    ]
});

export default logger;