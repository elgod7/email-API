import dotenv from 'dotenv';

dotenv.config();

const emailConfig = {
    smtp: {
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: process.env.SMTP_SECURE === 'true',
        requireTLS: process.env.SMTP_TLS === 'true',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASSWORD
        },
        pool: {
            maxConnections: 5,
            maxMessages: 100,
            rateDelta: 20000,
            rateLimit: 5
        },
        connectionTimeout: 30000,
        socketTimeout: 30000,
        greetingTimeout: 30000
    },
    imap: {
        host: process.env.IMAP_HOST,
        port: parseInt(process.env.IMAP_PORT || '993'),
        user: process.env.EMAIL_USER,
        password: process.env.EMAIL_PASSWORD,
        tls: process.env.IMAP_TLS === 'true'
    },
    api: {
        apiKey: process.env.API_KEY,
        port: parseInt(process.env.PORT || '3000'),
        nodeEnv: process.env.NODE_ENV || 'development'
    }
};

// Validate required configuration
const requiredFields = [
    'emailConfig.smtp.host',
    'emailConfig.smtp.auth.user',
    'emailConfig.smtp.auth.pass',
    'emailConfig.imap.host',
    'emailConfig.api.apiKey'
];

function validateConfig() {
    const errors = [];

    if (!emailConfig.smtp.host) errors.push('SMTP_HOST not set');
    if (!emailConfig.smtp.auth.user) errors.push('EMAIL_USER not set');
    if (!emailConfig.smtp.auth.pass) errors.push('EMAIL_PASSWORD not set');
    if (!emailConfig.imap.host) errors.push('IMAP_HOST not set');
    if (!emailConfig.api.apiKey) errors.push('API_KEY not set');

    if (errors.length > 0) {
        console.error('Configuration errors:');
        errors.forEach(err => console.error(`  - ${err}`));
        throw new Error('Missing required environment variables');
    }
}

validateConfig();

export default emailConfig;