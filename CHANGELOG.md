# Changelog

All notable changes to this project will be documented in this file.

## [1.0.4] - 2026-04-17

### ✨ Added
- **OpenClaw Skill**: Created `OPENCLAW_SKILL.md` and `OPENCLAW_EMAIL_SKILL.yaml` for native integration.
- **Flagged Emails**: Added support for `criteria=FLAGGED` in the inbox endpoint to retrieve important emails.

### 🛡️ Security & Safety
- **Strict Permission Protocol**: Implemented a mandatory "Human-in-the-loop" instruction in the OpenClaw skill to prevent unauthorized email sending.
- **Credential Masking**: Hidden API keys and hostnames behind environment variables in skill definitions.

---

## [1.0.3] - 2026-04-17

### 🔧 Fixed
- **IMAP Object Parsing**: Fixed `substring is not a function` error when processing emails with no HTML or plain text body.
- **cPanel/VPS Compatibility**: Added SNI support by passing `servername` in `tlsOptions`, resolving handshake timeouts on many cPanel-managed VPS environments.
- **Improved Logging**: Added protocol-level tracing when `IMAP_DEBUG=true` is enabled.

---

## [1.0.2] - 2026-04-17

### 🔧 Fixed
- **IMAP Request Timeout**: Resolved "Request Timeout" issue by rewriting `IMAPService.js` with explicit connection and authentication timeouts (15s).
- **Async Pattern Error**: Fixed `new Promise(async ...)` anti-pattern in `IMAPService` that caused requests to hang indefinitely on certain errors.
- **Route Argument Mismatch**: Fixed bug in `PATCH /api/emails/:id/read` where arguments were passed in the wrong order to `markAsRead`.
- **Connection Leak**: Implemented proper connection destruction and reference cleanup on failure to prevent resource exhaustion.
- **TLS Configuration**: Ensured `IMAP_TLS` environment variable is correctly respected with fallback logic.

### 📝 Changed
- Optimized `fetchEmails` to handle empty results without hanging.
- Added safety guards to `connect()` to kill stalled connection attempts.

---

## [1.0.1] - 2026-04-16

### 🔧 Fixed
- **IMAP Authentication Issue**: Replaced imapflow library with node-imap to resolve authentication failures with Dovecot mail servers
  - Issue: `AUTHENTICATIONFAILED` errors across all connection types
  - Solution: node-imap library works with Dovecot's authentication negotiation
  - All endpoints now functional for reading emails

- **Mailparser Stream Issue**: Fixed `TypeError: input.once(...).pipe is not a function`
  - Issue: mailparser expected a stream, not message object
  - Solution: Extract stream from node-imap message object before parsing
  - Email parsing now works correctly with full data extraction

### 📝 Changed
- Updated README.md to reference node-imap instead of imapflow
- Updated package.json: removed imapflow dependency, bumped version to 1.0.1
- Enhanced .gitignore with pnpm-lock.yaml exclusion

### 📄 Added
- SECURITY.md - Comprehensive security guidelines for production deployment
- CHANGELOG.md - This file for version tracking
- MAILPARSER_FIX.md - Technical documentation of mailparser fix
- FIX_COMPLETE.md - Detailed summary of all fixes

### ✅ Verified
- All 7 API endpoints working:
  - GET /health (health check)
  - GET /api/emails/inbox (list emails)
  - GET /api/emails/:id (get specific email)
  - POST /api/emails/send (send email)
  - POST /api/emails/reply (reply to email)
  - PATCH /api/emails/:id/read (mark as read/unread)
  - DELETE /api/emails/:id (delete email)

- Authentication & rate limiting: working
- Email retrieval: Returns actual emails with full details
- Email sending: Functional via SMTP

---

## [1.0.0] - 2026-04-15

### ✨ Initial Release

### Features
- ✅ Send emails via SMTP with attachments, CC, BCC
- ✅ Read emails from INBOX via IMAP
- ✅ Mark emails as read/unread
- ✅ Delete emails
- ✅ Reply to emails
- ✅ Parse full emails with structured data extraction
- ✅ Rate limiting for abuse prevention
- ✅ Structured logging with credential masking
- ✅ Graceful shutdown handling
- ✅ Connection pooling for SMTP

### Stack
- Node.js 22.17.1
- Express 4.22.1
- nodemailer 6.9.7 (SMTP)
- node-imap 0.8.19 (IMAP)
- mailparser 3.6.7 (Email parsing)
- winston 3.11.0 (Logging)

### Documentation
- README.md - Full API reference
- QUICK_START.md - Getting started guide
- API_KEY_SETUP.md - API key generation
- .env.example - Configuration template

---

## Version Numbering

- **Major (X.0.0)**: Breaking changes, significant feature additions
- **Minor (1.X.0)**: New features, non-breaking changes
- **Patch (1.0.X)**: Bug fixes, documentation updates

---

## Future Roadmap

### Planned Features
- [ ] OAuth2 support for Gmail, Outlook, Microsoft 365
- [ ] Webhook notifications for new emails
- [ ] Email caching with SQLite/PostgreSQL
- [ ] Full-text email search
- [ ] Multiple mailbox support
- [ ] Attachment download/streaming
- [ ] Email scheduling
- [ ] Template-based email sending
- [ ] Multi-provider support (SendGrid, AWS SES, etc.)

### Known Limitations
- Single mailbox (INBOX) support - can be extended
- No OAuth2 yet - requires stored credentials
- No real-time notifications
- Single connection per request - can be pooled

---

## Security Notes

- Always use `.env` for credentials (never commit)
- API key should be 40+ characters
- Use TLS/SSL for SMTP and IMAP in production
- Enable rate limiting in production environment
- Monitor logs for suspicious activity

See [SECURITY.md](SECURITY.md) for complete security guidelines.

---

**Last Updated:** 2026-04-17
