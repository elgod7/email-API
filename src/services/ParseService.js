import {
    simpleParser
} from 'mailparser';
import logger from '../utils/logger.js';

class ParseService {
    /**
     * Parse raw email message
     * @param {string|Buffer} source - Raw email source
     * @returns {Promise<Object>} Parsed email object
     */
    async parseEmail(source) {
        try {
            const parsed = await simpleParser(source);

            return {
                from: parsed.from?.text || '',
                to: parsed.to?.text || '',
                cc: parsed.cc?.text || '',
                bcc: parsed.bcc?.text || '',
                subject: parsed.subject || '(no subject)',
                text: parsed.text || '',
                html: parsed.html || '',
                date: parsed.date || new Date(),
                messageId: parsed.messageId || '',
                inReplyTo: parsed.inReplyTo || '',
                references: parsed.references || [],
                attachments: (parsed.attachments || []).map(att => ({
                    filename: att.filename,
                    contentType: att.contentType,
                    size: att.size,
                    // Note: actual file content would need to be handled separately
                    // This just indicates attachment presence
                }))
            };
        } catch (error) {
            logger.error(`Failed to parse email: ${error.message}`);
            throw error;
        }
    }

    /**
     * Extract plain text from email
     */
    async extractText(source) {
        try {
            const parsed = await simpleParser(source);
            return parsed.text || this.stripHtml(parsed.html || '');
        } catch (error) {
            logger.error(`Failed to extract text: ${error.message}`);
            throw error;
        }
    }

    /**
     * Extract HTML body
     */
    async extractHtml(source) {
        try {
            const parsed = await simpleParser(source);
            return parsed.html || '';
        } catch (error) {
            logger.error(`Failed to extract HTML: ${error.message}`);
            throw error;
        }
    }

    /**
     * Extract attachments from parsed email
     */
    extractAttachments(parsedEmail) {
        return (parsedEmail.attachments || []).map(att => ({
            filename: att.filename,
            contentType: att.contentType,
            size: att.size
            // To get actual file content, use: att.content.toString('base64')
        }));
    }

    /**
     * Strip HTML tags from string (simple regex, not production-grade)
     */
    stripHtml(html) {
        return html.replace(/<[^>]*>/g, '').trim();
    }

    /**
     * Extract email addresses from string
     */
    extractEmailAddresses(text) {
        const emailRegex = /[^\s@]+@[^\s@]+\.[^\s@]+/g;
        return (text || '').match(emailRegex) || [];
    }

    /**
     * Validate email structure
     */
    validateParsedEmail(parsed) {
        const errors = [];

        if (!parsed.from) {
            errors.push('Missing from address');
        }

        if (!parsed.subject && !parsed.text && !parsed.html) {
            errors.push('Email has no content');
        }

        return {
            valid: errors.length === 0,
            errors
        };
    }
}

export default ParseService;