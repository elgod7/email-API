import Imap from 'imap';
import { simpleParser } from 'mailparser';
import logger from '../utils/logger.js';
import emailConfig from '../config/email.js';

// How long to wait (ms) for IMAP connection before giving up
const CONNECT_TIMEOUT_MS = 30000;

class IMAPService {
    constructor() {
        this.imap = null;
        this.config = {
            user: emailConfig.imap.user,
            password: emailConfig.imap.password,
            host: emailConfig.imap.host,
            port: emailConfig.imap.port,
            tls: emailConfig.imap.tls,          // true = TLS/SSL (port 993)
            tlsOptions: {
                rejectUnauthorized: false,       // allow self-signed certs (cPanel)
                servername: emailConfig.imap.host // Required for SNI on many cPanel servers
            },
            connTimeout: CONNECT_TIMEOUT_MS,    // ms before connection attempt gives up
            authTimeout: CONNECT_TIMEOUT_MS,    // ms before auth gives up
            debug: process.env.IMAP_DEBUG === 'true' ? (log) => logger.debug(`IMAP Trace: ${log}`) : null
        };
    }

    /**
     * Connect to IMAP server (with timeout guard)
     */
    connect() {
        return new Promise((resolve, reject) => {
            // Safety timeout in case node-imap never fires 'ready' or 'error'
            const timer = setTimeout(() => {
                try { this.imap && this.imap.destroy(); } catch (_) {}
                this.imap = null;
                reject(new Error(`IMAP connection timed out after ${CONNECT_TIMEOUT_MS / 1000}s`));
            }, CONNECT_TIMEOUT_MS);

            try {
                this.imap = new Imap(this.config);

                this.imap.once('ready', () => {
                    clearTimeout(timer);
                    logger.info('IMAP connected successfully');
                    resolve(true);
                });

                this.imap.once('error', (err) => {
                    clearTimeout(timer);
                    this.imap = null;
                    logger.error(`IMAP connection error: ${err.message}`);
                    reject(err);
                });

                this.imap.once('end', () => {
                    // Connection ended externally, clean up reference
                    this.imap = null;
                });

                this.imap.connect();
            } catch (error) {
                clearTimeout(timer);
                this.imap = null;
                logger.error(`Failed to connect to IMAP: ${error.message}`);
                reject(error);
            }
        });
    }

    /**
     * Disconnect from IMAP server
     */
    disconnect() {
        try {
            if (this.imap) {
                this.imap.end();
                this.imap = null;
                logger.info('IMAP disconnected');
            }
        } catch (error) {
            logger.error(`Error disconnecting IMAP: ${error.message}`);
            this.imap = null;
        }
    }

    /**
     * Fetch emails from a mailbox
     * @param {Object} options
     * @param {string} options.criteria  - IMAP search keyword (default: 'UNSEEN')
     * @param {number} options.limit     - Max emails to return (default: 10)
     * @param {string} options.mailbox   - Mailbox name (default: 'INBOX')
     * @returns {Promise<Array>}
     */
    async fetchEmails(options = {}) {
        const { criteria = 'UNSEEN', limit = 10, mailbox = 'INBOX' } = options;

        try {
            await this.connect();
        } catch (err) {
            throw err;
        }

        return new Promise((resolve, reject) => {
            const done = (err, result) => {
                this.disconnect();
                if (err) reject(err);
                else resolve(result);
            };

            this.imap.openBox(mailbox, true /* read-only */, (err) => {
                if (err) return done(err);

                // Map plain string criteria to IMAP search array
                const searchCriteria = criteria === 'ALL' ? ['ALL'] : ['UNSEEN'];

                this.imap.search(searchCriteria, (err, results) => {
                    if (err) return done(err);

                    if (!results || results.length === 0) {
                        logger.info(`No emails found in ${mailbox} with criteria: ${criteria}`);
                        return done(null, []);
                    }

                    // Take the last N (most recent) UIDs
                    const toFetch = results.slice(-Math.min(limit, results.length));
                    const emails = [];
                    let processed = 0;
                    const total = toFetch.length;

                    const f = this.imap.fetch(toFetch, { bodies: '', struct: false });

                    f.on('message', (msg, seqno) => {
                        msg.on('body', (stream) => {
                            simpleParser(stream, (parseErr, parsed) => {
                                if (parseErr) {
                                    logger.warn(`Error parsing email seqno ${seqno}: ${parseErr.message}`);
                                } else {
                                    try {
                                        emails.push({
                                            id: seqno,
                                            seq: seqno,
                                            from: parsed.from?.text || 'unknown',
                                            to: parsed.to?.text || '',
                                            cc: parsed.cc?.text || '',
                                            subject: parsed.subject || '(no subject)',
                                            date: parsed.date || null,
                                            text: (typeof parsed.text === 'string') ? parsed.text.substring(0, 500) : '',
                                            html: (typeof parsed.html === 'string') ? parsed.html.substring(0, 500) : '',
                                            textAsHtml: (typeof parsed.textAsHtml === 'string') ? parsed.textAsHtml.substring(0, 500) : '',
                                            hasAttachments: (parsed.attachments?.length || 0) > 0,
                                            messageId: parsed.messageId || ''
                                        });
                                    } catch (e) {
                                        logger.warn(`Error building email object seqno ${seqno}: ${e.message}`);
                                    }
                                }

                                processed++;
                                if (processed === total) {
                                    logger.info(`Fetched ${emails.length}/${total} emails from ${mailbox}`);
                                    // Sort newest first
                                    done(null, emails.reverse());
                                }
                            });
                        });
                    });

                    f.once('error', (fetchErr) => {
                        logger.error(`Fetch stream error: ${fetchErr.message}`);
                        done(fetchErr);
                    });
                });
            });
        });
    }

    /**
     * Get a single full email by sequence number
     * @param {number} seq      - Sequence number
     * @param {string} mailbox  - Mailbox name (default: 'INBOX')
     * @returns {Promise<Object>} Parsed mailparser object
     */
    async getEmailMessage(seq, mailbox = 'INBOX') {
        try {
            await this.connect();
        } catch (err) {
            throw err;
        }

        return new Promise((resolve, reject) => {
            const done = (err, result) => {
                this.disconnect();
                if (err) reject(err);
                else resolve(result);
            };

            this.imap.openBox(mailbox, true, (err) => {
                if (err) return done(err);

                const f = this.imap.fetch(seq, { bodies: '' });

                f.on('message', (msg) => {
                    msg.on('body', (stream) => {
                        simpleParser(stream, (parseErr, parsed) => {
                            if (parseErr) return done(parseErr);
                            done(null, parsed);
                        });
                    });
                });

                f.once('error', done);
            });
        });
    }

    /**
     * Mark email as read or unread
     * @param {number}  seq      - Sequence number
     * @param {boolean} read     - true = mark read, false = mark unread
     * @param {string}  mailbox  - Mailbox name (default: 'INBOX')
     */
    async markAsRead(seq, read = true, mailbox = 'INBOX') {
        try {
            await this.connect();
        } catch (err) {
            throw err;
        }

        return new Promise((resolve, reject) => {
            const done = (err, result) => {
                this.disconnect();
                if (err) reject(err);
                else resolve(result);
            };

            this.imap.openBox(mailbox, false, (err) => {
                if (err) return done(err);

                const flag = read ? '\\Seen' : '\\Unseen';
                const method = read ? 'addFlags' : 'delFlags';

                this.imap[method](seq, [flag], (flagErr) => {
                    if (flagErr) return done(flagErr);
                    logger.info(`Email ${seq} marked as ${read ? 'read' : 'unread'}`);
                    done(null, { success: true, seq, read });
                });
            });
        });
    }

    /**
     * Mark email as unread (convenience)
     */
    async markAsUnread(seq, mailbox = 'INBOX') {
        return this.markAsRead(seq, false, mailbox);
    }

    /**
     * Delete email by moving to Trash (sets \\Deleted + expunge)
     * @param {number} seq
     * @param {string} mailbox
     */
    async deleteEmail(seq, mailbox = 'INBOX') {
        try {
            await this.connect();
        } catch (err) {
            throw err;
        }

        return new Promise((resolve, reject) => {
            const done = (err, result) => {
                this.disconnect();
                if (err) reject(err);
                else resolve(result);
            };

            this.imap.openBox(mailbox, false, (err) => {
                if (err) return done(err);

                this.imap.addFlags(seq, ['\\Deleted'], (flagErr) => {
                    if (flagErr) return done(flagErr);

                    this.imap.expunge((expErr) => {
                        if (expErr) return done(expErr);
                        logger.info(`Email ${seq} deleted`);
                        done(null, { success: true, seq });
                    });
                });
            });
        });
    }

    /**
     * List all available mailboxes
     * @returns {Promise<Array>}
     */
    async listMailboxes() {
        try {
            await this.connect();
        } catch (err) {
            throw err;
        }

        return new Promise((resolve, reject) => {
            this.imap.getBoxes((err, boxes) => {
                this.disconnect();
                if (err) return reject(err);

                const list = [];
                const flatten = (obj, prefix = '') => {
                    for (const [name, box] of Object.entries(obj || {})) {
                        const path = prefix ? `${prefix}${box.delimiter || '/'}${name}` : name;
                        list.push({
                            name,
                            path,
                            flags: box.attribs || [],
                            specialUse: box.special_use || null
                        });
                        if (box.children) flatten(box.children, path);
                    }
                };

                flatten(boxes);
                resolve(list);
            });
        });
    }
}

export default IMAPService;