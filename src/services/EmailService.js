import nodemailer from 'nodemailer';
import emailConfig from '../config/email.js';
import logger from '../utils/logger.js';
import {
    retryWithBackoff,
    isRetryableError,
    withTimeout
} from '../utils/retry.js';

class EmailService {
    constructor() {
        this.transporter = nodemailer.createTransport({
            host: emailConfig.smtp.host,
            port: emailConfig.smtp.port,
            secure: emailConfig.smtp.secure,
            requireTLS: emailConfig.smtp.requireTLS,
            auth: {
                user: emailConfig.smtp.auth.user,
                pass: emailConfig.smtp.auth.pass
            },
            pool: emailConfig.smtp.pool,
            connectionTimeout: emailConfig.smtp.connectionTimeout,
            socketTimeout: emailConfig.smtp.socketTimeout,
            greetingTimeout: emailConfig.smtp.greetingTimeout
        });

        logger.info('EmailService initialized with SMTP pooling');
    }

    /**
     * Send an email
     * @param {Object} options - Email options
     * @param {string} options.to - Recipient email address
     * @param {string} options.subject - Email subject
     * @param {string} options.html - HTML body
     * @param {string} options.text - Plain text body
     * @param {Array} options.attachments - File attachments
     * @param {string} options.cc - CC recipients
     * @param {string} options.bcc - BCC recipients
     * @returns {Promise<Object>} Send result with messageId
     */
    async sendEmail(options) {
        const mailOptions = {
            from: emailConfig.smtp.auth.user,
            to: options.to,
            subject: options.subject,
            html: options.html,
            text: options.text,
            cc: options.cc,
            bcc: options.bcc,
            attachments: options.attachments || []
        };

        try {
            const info = await retryWithBackoff(
                () => withTimeout(
                    this.transporter.sendMail(mailOptions),
                    30000
                ),
                3,
                1000,
                isRetryableError
            );

            logger.info(`Email sent successfully to ${options.to}. MessageId: ${info.messageId}`);

            return {
                success: true,
                messageId: info.messageId,
                timestamp: new Date().toISOString()
            };
        } catch (error) {
            logger.error(`Failed to send email to ${options.to}: ${error.message}`);
            throw error;
        }
    }

    /**
     * Verify SMTP connection
     */
    async verifyConnection() {
        try {
            await this.transporter.verify();
            logger.info('SMTP connection verified');
            return {
                success: true
            };
        } catch (error) {
            logger.error(`SMTP verification failed: ${error.message}`);
            throw error;
        }
    }

    /**
     * Close the transporter
     */
    async close() {
        this.transporter.close();
        logger.info('EmailService closed');
    }
}

export default EmailService;