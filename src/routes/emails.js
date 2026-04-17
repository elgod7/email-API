import express from 'express';
import EmailService from '../services/EmailService.js';
import IMAPService from '../services/IMAPService.js';
import ParseService from '../services/ParseService.js';
import logger from '../utils/logger.js';
import {
    validateEmail,
    sanitizeHtml,
    validateSendPayload,
    validateReplyPayload
} from '../utils/validators.js';
import {
    asyncHandler
} from '../middleware/errorHandler.js';
import {
    sendEmailLimiter
} from '../middleware/rateLimiter.js';

const router = express.Router();
const emailService = new EmailService();
const imapService = new IMAPService();
const parseService = new ParseService();

/**
 * POST /api/emails/send
 * Send an email
 */
router.post('/send', sendEmailLimiter, asyncHandler(async (req, res) => {
    const {
        to,
        subject,
        html,
        text,
        cc,
        bcc,
        attachments
    } = req.body;

    // Validate payload
    const validation = validateSendPayload({
        to,
        subject,
        html,
        text
    });
    if (!validation.valid) {
        logger.warn(`Invalid send payload: ${validation.errors.join(', ')}`);
        return res.status(400).json({
            error: 'Validation Error',
            details: validation.errors
        });
    }

    // Sanitize HTML
    const sanitizedHtml = html ? sanitizeHtml(html) : undefined;

    try {
        const result = await emailService.sendEmail({
            to,
            subject,
            html: sanitizedHtml,
            text,
            cc,
            bcc,
            attachments
        });

        res.json({
            success: true,
            message: `Email sent to ${to}`,
            data: result
        });
    } catch (error) {
        logger.error(`Send email failed: ${error.message}`);
        res.status(500).json({
            error: 'Failed to send email',
            message: error.message
        });
    }
}));

/**
 * GET /api/emails/inbox
 * Fetch emails from inbox
 */
router.get('/inbox', asyncHandler(async (req, res) => {
    const {
        criteria = 'UNSEEN', limit = 10, mailbox = 'INBOX'
    } = req.query;

    try {
        const emails = await imapService.fetchEmails({
            criteria,
            limit: Math.min(parseInt(limit) || 10, 50), // Max 50 at once
            mailbox
        });

        res.json({
            success: true,
            count: emails.length,
            data: emails
        });
    } catch (error) {
        logger.error(`Fetch inbox failed: ${error.message}`);
        res.status(503).json({
            error: 'Failed to fetch emails',
            message: 'Email service temporarily unavailable',
            details: error.message
        });
    }
}));

/**
 * GET /api/emails/:id
 * Get full email message by sequence number
 */
router.get('/:id', asyncHandler(async (req, res) => {
    const {
        id
    } = req.params;
    const {
        mailbox = 'INBOX'
    } = req.query;

    const seq = parseInt(id);
    if (isNaN(seq)) {
        return res.status(400).json({
            error: 'Invalid email ID',
            message: 'Email ID must be a number'
        });
    }

    try {
        const emailMessage = await imapService.getEmailMessage(seq, mailbox);
        const parsed = await parseService.parseEmail(emailMessage.source);

        res.json({
            success: true,
            data: parsed
        });
    } catch (error) {
        logger.error(`Get email failed: ${error.message}`);
        res.status(503).json({
            error: 'Failed to fetch email',
            message: 'Email service temporarily unavailable'
        });
    }
}));

/**
 * POST /api/emails/reply
 * Reply to an email
 */
router.post('/reply', sendEmailLimiter, asyncHandler(async (req, res) => {
    const {
        emailId,
        subject,
        html,
        text,
        attachments
    } = req.body;

    // Validate payload
    const validation = validateReplyPayload({
        emailId,
        html,
        text
    });
    if (!validation.valid) {
        logger.warn(`Invalid reply payload: ${validation.errors.join(', ')}`);
        return res.status(400).json({
            error: 'Validation Error',
            details: validation.errors
        });
    }

    const seq = parseInt(emailId);
    if (isNaN(seq)) {
        return res.status(400).json({
            error: 'Invalid email ID',
            message: 'Email ID must be a number'
        });
    }

    try {
        // Fetch original email
        const originalEmail = await imapService.getEmailMessage(seq);
        const parsed = await parseService.parseEmail(originalEmail.source);

        // Extract recipient
        const replyTo = parsed.from || parsed.to;
        if (!replyTo) {
            return res.status(400).json({
                error: 'Cannot determine reply recipient'
            });
        }

        // Sanitize HTML
        const sanitizedHtml = html ? sanitizeHtml(html) : undefined;

        // Send reply
        const result = await emailService.sendEmail({
            to: replyTo,
            subject: subject || `Re: ${parsed.subject}`,
            html: sanitizedHtml,
            text,
            attachments,
            inReplyTo: parsed.messageId
        });

        res.json({
            success: true,
            message: `Reply sent to ${replyTo}`,
            data: result
        });
    } catch (error) {
        logger.error(`Reply email failed: ${error.message}`);
        res.status(503).json({
            error: 'Failed to send reply',
            message: 'Email service temporarily unavailable'
        });
    }
}));

/**
 * PATCH /api/emails/:id/read
 * Mark email as read or unread
 */
router.patch('/:id/read', asyncHandler(async (req, res) => {
    const {
        id
    } = req.params;
    const {
        isRead = true, mailbox = 'INBOX'
    } = req.body;

    const seq = parseInt(id);
    if (isNaN(seq)) {
        return res.status(400).json({
            error: 'Invalid email ID',
            message: 'Email ID must be a number'
        });
    }

    try {
        if (isRead) {
            await imapService.markAsRead(seq, true, mailbox);
        } else {
            await imapService.markAsUnread(seq, mailbox);
        }

        res.json({
            success: true,
            message: `Email marked as ${isRead ? 'read' : 'unread'}`
        });
    } catch (error) {
        logger.error(`Mark read failed: ${error.message}`);
        res.status(503).json({
            error: 'Failed to update email status',
            message: 'Email service temporarily unavailable'
        });
    }
}));

/**
 * DELETE /api/emails/:id
 * Delete an email
 */
router.delete('/:id', asyncHandler(async (req, res) => {
    const {
        id
    } = req.params;
    const {
        mailbox = 'INBOX'
    } = req.query;

    const seq = parseInt(id);
    if (isNaN(seq)) {
        return res.status(400).json({
            error: 'Invalid email ID',
            message: 'Email ID must be a number'
        });
    }

    try {
        await imapService.deleteEmail(seq, mailbox);

        res.json({
            success: true,
            message: 'Email deleted'
        });
    } catch (error) {
        logger.error(`Delete email failed: ${error.message}`);
        res.status(503).json({
            error: 'Failed to delete email',
            message: 'Email service temporarily unavailable'
        });
    }
}));

/**
 * GET /api/emails/mailboxes
 * List available mailboxes
 */
router.get('/mailboxes/list', asyncHandler(async (req, res) => {
    try {
        const mailboxes = await imapService.listMailboxes();

        res.json({
            success: true,
            count: mailboxes.length,
            data: mailboxes
        });
    } catch (error) {
        logger.error(`List mailboxes failed: ${error.message}`);
        res.status(503).json({
            error: 'Failed to list mailboxes',
            message: 'Email service temporarily unavailable'
        });
    }
}));

export default router;