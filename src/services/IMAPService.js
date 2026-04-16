import Imap from 'imap';
import {
    simpleParser
} from 'mailparser';
import logger from '../utils/logger.js';
import emailConfig from '../config/email.js';

class IMAPService {
    constructor() {
        this.imap = null;
        this.config = {
            user: emailConfig.imap.user,
            password: emailConfig.imap.password,
            host: emailConfig.imap.host,
            port: emailConfig.imap.port,
            tls: emailConfig.imap.tls,
            tlsOptions: {
                rejectUnauthorized: false
            }
        };
    }

    /**
     * Connect to IMAP server
     */
    async connect() {
        return new Promise((resolve, reject) => {
            try {
                this.imap = new Imap(this.config);

                this.imap.on('ready', () => {
                    logger.info('IMAP connected successfully');
                    resolve(true);
                });

                this.imap.on('error', (err) => {
                    logger.error(`IMAP connection error: ${err.message}`);
                    reject(err);
                });

                this.imap.connect();
            } catch (error) {
                logger.error(`Failed to connect to IMAP: ${error.message}`);
                reject(error);
            }
        });
    }

    /**
     * Disconnect from IMAP server
     */
    async disconnect() {
        return new Promise((resolve) => {
            try {
                if (this.imap) {
                    this.imap.end();
                    this.imap = null;
                    logger.info('IMAP disconnected');
                }
                resolve();
            } catch (error) {
                logger.error(`Error disconnecting IMAP: ${error.message}`);
                resolve();
            }
        });
    }

    /**
     * Fetch emails from INBOX
     * @param {Object} options
     * @param {string} options.criteria - IMAP search criteria (default: "UNSEEN")
     * @param {number} options.limit - Maximum emails to fetch (default: 10)
     * @param {string} options.mailbox - Mailbox name (default: "INBOX")
     * @returns {Promise<Array>} Array of email metadata
     */
    async fetchEmails(options = {}) {
        const {
            criteria = 'UNSEEN', limit = 10, mailbox = 'INBOX'
        } = options;

        return new Promise(async (resolve, reject) => {
            try {
                await this.connect();

                this.imap.openBox(mailbox, false, (err, box) => {
                    if (err) {
                        this.disconnect();
                        reject(err);
                        return;
                    }

                    // Parse criteria
                    const searchCriteria = criteria === 'ALL' ? ['ALL'] : ['UNSEEN'];

                    this.imap.search(searchCriteria, (err, results) => {
                        if (err) {
                            this.disconnect();
                            reject(err);
                            return;
                        }

                        if (results.length === 0) {
                            this.disconnect();
                            resolve([]);
                            return;
                        }

                        // Get last N emails
                        const toFetch = results.slice(-limit).reverse();
                        const emails = [];
                        let processed = 0;

                        const f = this.imap.fetch(toFetch, {
                            bodies: ''
                        });

                        f.on('message', (msg, seqno) => {
                            // The msg object emits 'body' event with the actual stream
                            msg.on('body', (stream) => {
                                simpleParser(stream, async (err, parsed) => {
                                    if (err) {
                                        logger.warn(`Error parsing email ${seqno}: ${err.message}`);
                                        processed++;
                                        return;
                                    }

                                    try {
                                        emails.push({
                                            id: seqno,
                                            seq: seqno,
                                            from: parsed.from?.text || 'unknown',
                                            to: parsed.to?.text || '',
                                            cc: parsed.cc?.text || '',
                                            subject: parsed.subject || '(no subject)',
                                            date: parsed.date,
                                            text: parsed.text?.substring(0, 500) || '',
                                            html: parsed.html?.substring(0, 500) || '',
                                            textAsHtml: parsed.textAsHtml?.substring(0, 500) || '',
                                            hasAttachments: (parsed.attachments?.length || 0) > 0,
                                            messageId: parsed.messageId || ''
                                        });
                                    } catch (e) {
                                        logger.warn(`Error processing email ${seqno}: ${e.message}`);
                                    }

                                    processed++;

                                    if (processed === toFetch.length) {
                                        logger.info(`Fetched ${emails.length} emails from ${mailbox}`);
                                        f.on('error', () => {
                                            // ignore errors after fetch complete
                                        });
                                        this.disconnect();
                                        resolve(emails.reverse());
                                    }
                                });
                            });
                        });

                        f.on('error', (err) => {
                            logger.error(`Fetch error: ${err.message}`);
                            this.disconnect();
                            reject(err);
                        });
                    });
                });
            } catch (error) {
                logger.error(`Failed to fetch emails: ${error.message}`);
                reject(error);
            }
        });
    }

    /**
     * Get full email message by sequence number
     */
    async getEmailMessage(seq, mailbox = 'INBOX') {
        return new Promise(async (resolve, reject) => {
            try {
                await this.connect();

                this.imap.openBox(mailbox, false, (err) => {
                    if (err) {
                        this.disconnect();
                        reject(err);
                        return;
                    }

                    const f = this.imap.fetch(seq, {
                        bodies: ''
                    });

                    f.on('message', (msg) => {
                        msg.on('body', (stream) => {
                            simpleParser(stream, async (err, parsed) => {
                                this.disconnect();
                                if (err) {
                                    reject(err);
                                } else {
                                    resolve(parsed);
                                }
                            });
                        });
                    });

                    f.on('error', reject);
                });
            } catch (error) {
                logger.error(`Failed to get email: ${error.message}`);
                reject(error);
            }
        });
    }

    /**
     * Mark email as read/unread
     */
    async markAsRead(seq, read = true, mailbox = 'INBOX') {
        return new Promise(async (resolve, reject) => {
            try {
                await this.connect();

                this.imap.openBox(mailbox, false, (err) => {
                    if (err) {
                        this.disconnect();
                        reject(err);
                        return;
                    }

                    this.imap.addFlags(seq, read ? ['\\Seen'] : ['\\Unseen'], (err) => {
                        this.disconnect();
                        if (err) {
                            reject(err);
                        } else {
                            logger.info(`Email ${seq} marked as ${read ? 'read' : 'unread'}`);
                            resolve({
                                success: true,
                                seq,
                                read
                            });
                        }
                    });
                });
            } catch (error) {
                logger.error(`Failed to mark email: ${error.message}`);
                reject(error);
            }
        });
    }

    /**
     * Mark as unread (convenience method)
     */
    async markAsUnread(seq, mailbox = 'INBOX') {
        return this.markAsRead(seq, false, mailbox);
    }

    /**
     * Delete email (move to trash)
     */
    async deleteEmail(seq, mailbox = 'INBOX') {
        return new Promise(async (resolve, reject) => {
            try {
                await this.connect();

                this.imap.openBox(mailbox, false, (err) => {
                    if (err) {
                        this.disconnect();
                        reject(err);
                        return;
                    }

                    this.imap.addFlags(seq, ['\\Deleted'], (err) => {
                        if (err) {
                            this.disconnect();
                            reject(err);
                            return;
                        }

                        this.imap.expunge((err) => {
                            this.disconnect();
                            if (err) {
                                reject(err);
                            } else {
                                logger.info(`Email ${seq} deleted`);
                                resolve({
                                    success: true,
                                    seq
                                });
                            }
                        });
                    });
                });
            } catch (error) {
                logger.error(`Failed to delete email: ${error.message}`);
                reject(error);
            }
        });
    }
}

export default IMAPService;