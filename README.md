# Email API Service

A secure REST API for managing email operations (send, read, reply, delete) for AI agents and applications. Designed for **cPanel-hosted emails** with planned support for **Gmail, Outlook, SendGrid, and other providers**.

**Stack**: Node.js + Express | **Libraries**: nodemailer (SMTP), node-imap (IMAP), mailparser | **Auth**: Simple API key validation | **Database**: None (start simple, add later)

---

## Features

- ✅ **Send emails** via SMTP with attachments, CC, BCC
- ✅ **Read emails** from INBOX via IMAP with filtering
- ✅ **Mark as read/unread** for email status tracking
- ✅ **Delete emails** safely (move to trash)
- ✅ **Reply to emails** in original thread
- ✅ **Parse full emails** with structured data extraction (from, to, subject, body, attachments)
- ✅ **List mailboxes** to discover available folders
- ✅ **Connection pooling** for high-volume sending
- ✅ **Retry logic** with exponential backoff for transient failures
- ✅ **Rate limiting** to prevent abuse
- ✅ **Structured logging** with credential masking
- ✅ **Graceful shutdown** on SIGTERM/SIGINT

---

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Environment Variables

Copy `.env.example` to `.env` and fill in your email credentials:

```bash
cp .env.example .env
```

Edit `.env`:
```env
# SMTP Configuration (for sending emails)
SMTP_HOST=mail.yourdomain.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_TLS=true

# IMAP Configuration (for reading emails)
IMAP_HOST=mail.yourdomain.com
IMAP_PORT=993

# Email Account Credentials
EMAIL_USER=your-email@yourdomain.com
EMAIL_PASSWORD=your-app-specific-password

# API Configuration
API_KEY=your-secure-api-key-here
PORT=3000
NODE_ENV=development
```

### 3. Run the Server

**Development (with auto-reload):**
```bash
npm run dev
```

**Production:**
```bash
npm start
```

Server will start on `http://localhost:3000`

### 4. Test Health Check

```bash
curl http://localhost:3000/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2026-04-16T10:30:45.123Z",
  "uptime": 5.432
}
```

---

## 🐳 Docker Deployment

### Run with Docker Compose (Recommended)

```bash
# Build and start container
docker-compose up -d

# View logs
docker-compose logs -f email-api

# Test API
curl -H "X-API-Key: your-api-key" http://localhost:3000/api/emails/inbox

# Stop container
docker-compose down
```

### Build Docker Image

```bash
# Build image
docker build -t email-api:1.0.1 .

# Run container
docker run -d \
  --name email-api \
  -p 3000:3000 \
  -e SMTP_HOST=mail.example.com \
  -e IMAP_HOST=mail.example.com \
  -e EMAIL_USER=user@example.com \
  -e EMAIL_PASSWORD=password \
  -e API_KEY=your-secure-key \
  email-api:1.0.1
```

**For complete Docker guide, see [DOCKER.md](DOCKER.md)**

---

## cPanel Email Setup

### Find SMTP/IMAP Host and Credentials

1. **Log into cPanel**
2. Navigate to **Email Accounts** → Click on your email account
3. Look for **Mail Server Information** section:
   - **IMAP Host**: Usually `mail.yourdomain.com` or `imapx.cpanel.net`
   - **IMAP Port**: Usually `993` (SSL/TLS)
   - **SMTP Host**: Usually `mail.yourdomain.com` or `smtpx.cpanel.net`
   - **SMTP Port**: Usually `587` (TLS) or `465` (SSL)

### Create App-Specific Password

⚠️ **Important**: Never use your main cPanel password in the API

1. In cPanel, go to **Email Accounts**
2. Find your email account
3. Click **"Configure Mail Client"** or look for **"Generate Password"**
4. Generate a new password specifically for this API
5. Copy it to `.env` as `EMAIL_PASSWORD`

### Verify Credentials

Once configured, the server will validate SMTP/IMAP connection on startup. Check logs for any connection errors.

---

## API Endpoints

All endpoints (except `/health`) require the `X-API-Key` header:

```bash
curl -H "X-API-Key: your-secure-api-key-here" http://localhost:3000/api/emails/...
```

### 1. Send Email

**POST** `/api/emails/send`

```bash
curl -X POST http://localhost:3000/api/emails/send \
  -H "X-API-Key: your-api-key" \
  -H "Content-Type: application/json" \
  -d '{
    "to": "recipient@example.com",
    "subject": "Hello from Email API",
    "html": "<h1>Welcome</h1><p>This is an HTML email.</p>",
    "text": "This is an HTML email.",
    "cc": "cc@example.com",
    "bcc": "bcc@example.com",
    "attachments": [
      {
        "filename": "file.txt",
        "content": "File contents as string or base64"
      }
    ]
  }'
```

**Response** (200 OK):
```json
{
  "success": true,
  "message": "Email sent to recipient@example.com",
  "data": {
    "success": true,
    "messageId": "<12345@yourdomain.com>",
    "timestamp": "2026-04-16T10:30:45.123Z"
  }
}
```

**Rate Limit**: 10 emails per 15 minutes (returns 429 if exceeded)

---

### 2. Fetch Inbox Emails

**GET** `/api/emails/inbox`

```bash
curl http://localhost:3000/api/emails/inbox \
  -H "X-API-Key: your-api-key"
```

**Query Parameters**:
- `criteria` (default: `UNSEEN`) - IMAP search criteria (e.g., `UNSEEN`, `ALL`, `SEEN`, `FLAGGED`)
- `limit` (default: `10`) - Maximum emails to fetch (max 50)
- `mailbox` (default: `INBOX`) - Mailbox name

**Response** (200 OK):
```json
{
  "success": true,
  "count": 3,
  "data": [
    {
      "id": 42,
      "seq": 42,
      "from": "sender@example.com",
      "to": ["you@yourdomain.com"],
      "subject": "Important Message",
      "date": "2026-04-16T10:00:00.000Z",
      "size": 2048,
      "flags": ["\\Seen"],
      "hasAttachments": false
    }
  ]
}
```

---

### 3. Get Full Email Message

**GET** `/api/emails/:id`

```bash
curl http://localhost:3000/api/emails/42 \
  -H "X-API-Key: your-api-key"
```

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "from": "sender@example.com",
    "to": "you@yourdomain.com",
    "cc": "",
    "bcc": "",
    "subject": "Important Message",
    "text": "This is the plain text version.",
    "html": "<p>This is the HTML version.</p>",
    "date": "2026-04-16T10:00:00.000Z",
    "messageId": "<unique-id@example.com>",
    "inReplyTo": "",
    "references": [],
    "attachments": [
      {
        "filename": "document.pdf",
        "contentType": "application/pdf",
        "size": 102400
      }
    ]
  }
}
```

---

### 4. Mark Email as Read/Unread

**PATCH** `/api/emails/:id/read`

```bash
curl -X PATCH http://localhost:3000/api/emails/42/read \
  -H "X-API-Key: your-api-key" \
  -H "Content-Type: application/json" \
  -d '{
    "isRead": true,
    "mailbox": "INBOX"
  }'
```

**Response** (200 OK):
```json
{
  "success": true,
  "message": "Email marked as read"
}
```

---

### 5. Delete Email

**DELETE** `/api/emails/:id`

```bash
curl -X DELETE 'http://localhost:3000/api/emails/42?mailbox=INBOX' \
  -H "X-API-Key: your-api-key"
```

**Response** (200 OK):
```json
{
  "success": true,
  "message": "Email deleted"
}
```

---

### 6. Reply to Email

**POST** `/api/emails/reply`

```bash
curl -X POST http://localhost:3000/api/emails/reply \
  -H "X-API-Key: your-api-key" \
  -H "Content-Type: application/json" \
  -d '{
    "emailId": 42,
    "subject": "RE: Important Message",
    "html": "<p>Thanks for your message!</p>",
    "text": "Thanks for your message!",
    "attachments": []
  }'
```

**Response** (200 OK):
```json
{
  "success": true,
  "message": "Reply sent to sender@example.com",
  "data": {
    "success": true,
    "messageId": "<12346@yourdomain.com>",
    "timestamp": "2026-04-16T10:31:00.123Z"
  }
}
```

---

### 7. List Available Mailboxes

**GET** `/api/emails/mailboxes/list`

```bash
curl http://localhost:3000/api/emails/mailboxes/list \
  -H "X-API-Key: your-api-key"
```

**Response** (200 OK):
```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      "name": "INBOX",
      "path": "INBOX",
      "flags": ["\\Noselect"],
      "specialUse": "\\All"
    },
    {
      "name": "Drafts",
      "path": "Drafts",
      "flags": [],
      "specialUse": "\\Drafts"
    }
  ]
}
```

---

## Security Best Practices

### API Key Management

1. **Generate a strong API key** (use a password manager or `openssl`):
   ```bash
   openssl rand -base64 32
   ```

2. **Store API key in `.env`** (NEVER commit to git):
   ```env
   API_KEY=your-strong-random-key-here
   ```

3. **Rotate API keys periodically** (especially after any breach)

4. **Use HTTPS in production** (API keys transmitted in headers)

### Email Credential Security

1. **Use app-specific passwords**, not your main cPanel password
2. **Rotate credentials periodically**
3. **Never log or expose credentials** — the logger automatically masks them
4. **Use a `.env` file** (excluded from git) for all sensitive data
5. **Limit API server access** to trusted networks only

### API Security Checklist

- ✅ HTTPS enabled in production (use reverse proxy like nginx)
- ✅ API key validation on every protected endpoint
- ✅ Rate limiting enabled (10 emails/15min, 30 API calls/15min)
- ✅ Request size limits (50MB max for JSON/form-data)
- ✅ HTML input sanitized (removes script tags, event handlers)
- ✅ Credentials masked in logs
- ✅ Error messages don't expose sensitive data
- ✅ Graceful error handling (500 errors don't leak stack traces in production)

---

## Configuration

### Environment Variables

| Variable | Default | Required | Description |
|----------|---------|----------|-------------|
| `SMTP_HOST` | - | ✅ | SMTP server hostname |
| `SMTP_PORT` | `587` | - | SMTP port (587 for TLS, 465 for SSL) |
| `SMTP_SECURE` | `false` | - | Use SSL/TLS (true for port 465) |
| `SMTP_TLS` | `true` | - | Require TLS encryption |
| `IMAP_HOST` | - | ✅ | IMAP server hostname |
| `IMAP_PORT` | `993` | - | IMAP port (993 for SSL) |
| `EMAIL_USER` | - | ✅ | Email account username |
| `EMAIL_PASSWORD` | - | ✅ | Email account password (app-specific) |
| `API_KEY` | - | ✅ | API key for authentication |
| `PORT` | `3000` | - | Server port |
| `NODE_ENV` | `development` | - | Environment (development, production) |
| `LOG_LEVEL` | `info` | - | Logging level (error, warn, info, debug) |

---

## Error Handling

### Common Error Responses

**400 Bad Request** — Invalid input:
```json
{
  "error": "Validation Error",
  "details": ["to must be a valid email", "subject is required"]
}
```

**401 Unauthorized** — Missing API key:
```json
{
  "error": "Unauthorized",
  "message": "Missing X-API-Key header"
}
```

**403 Forbidden** — Invalid API key:
```json
{
  "error": "Forbidden",
  "message": "Invalid API key"
}
```

**429 Too Many Requests** — Rate limit exceeded:
```json
{
  "error": "Too Many Requests",
  "message": "Too many emails sent, please try again later",
  "retryAfter": "2026-04-16T10:45:00.000Z"
}
```

**503 Service Unavailable** — Email service down:
```json
{
  "error": "Failed to fetch emails",
  "message": "Email service temporarily unavailable",
  "details": "ECONNREFUSED connecting to mail server"
}
```

---

## Logs

Logs are stored in:
- **Console**: Real-time output (colored in development)
- **`logs/combined.log`**: All logs (max 5 rotated files, 5MB each)
- **`logs/error.log`**: Errors only
- **`logs/exceptions.log`**: Uncaught exceptions

Sensitive data (passwords, API keys, auth tokens) are automatically masked in logs.

---

## Project Structure

```
email-api/
├── server.js                         # Entry point
├── src/
│   ├── app.js                        # Express setup
│   ├── config/
│   │   └── email.js                  # Load & validate config
│   ├── services/
│   │   ├── EmailService.js           # SMTP sending + pooling
│   │   ├── IMAPService.js            # IMAP reading + operations
│   │   └── ParseService.js           # Email parsing (mailparser)
│   ├── routes/
│   │   └── emails.js                 # All 5 email endpoints
│   ├── middleware/
│   │   ├── auth.js                   # API key validation
│   │   ├── rateLimiter.js            # Express rate limiting
│   │   └── errorHandler.js           # Error handling & 404
│   └── utils/
│       ├── logger.js                 # Winston logging
│       ├── validators.js             # Input validation
│       └── retry.js                  # Exponential backoff
├── .env                              # (NOT IN GIT)
├── .env.example                      # Template
├── .gitignore
├── package.json
└── README.md
```

---

## Phase 2 Roadmap

### Coming Soon (Priority Order)

1. **Multi-account Support** — One API key for multiple email accounts (specify account in request)
2. **OAuth2 Integration** — Let users connect their own Gmail/Outlook accounts
3. **Webhook Support** — Real-time notifications for new emails instead of polling
4. **Database Persistence** — SQLite/PostgreSQL for:
   - Email activity audit log
   - Email caching (reduce IMAP queries)
   - API key management
5. **Multiple Email Providers**:
   - Gmail (via OAuth2 + Gmail API)
   - Outlook (via OAuth2 + Microsoft Graph)
   - SendGrid (via SendGrid API)
   - AWS SES
   - Generic IMAP/SMTP (cPanel, Namecheap, etc.)
6. **Advanced Features**:
   - Email templates and rendering
   - Batch sending with tracking
   - Scheduled emails
   - Email search with full-text indexing
   - Attachment download/streaming
   - Email signature management

---

## Testing

### Manual Test with cURL

**1. Health Check:**
```bash
curl http://localhost:3000/health
```

**2. Send Email (requires valid credentials in .env):**
```bash
curl -X POST http://localhost:3000/api/emails/send \
  -H "X-API-Key: your-api-key" \
  -H "Content-Type: application/json" \
  -d '{
    "to": "test@example.com",
    "subject": "Test Email",
    "text": "This is a test."
  }'
```

**3. Fetch Inbox:**
```bash
curl http://localhost:3000/api/emails/inbox \
  -H "X-API-Key: your-api-key"
```

**4. Rate Limiter Test:**
```bash
# Send 11 rapid requests
for i in {1..11}; do curl -X POST http://localhost:3000/api/emails/send \
  -H "X-API-Key: your-api-key" \
  -H "Content-Type: application/json" \
  -d '{"to":"test@test.com","subject":"Test","text":"Test"}'; done
# 11th request should return 429 (Too Many Requests)
```

### Integration Tests (Future)

```bash
npm test
```

(jest/supertest configuration coming soon)

---

## Troubleshooting

### "SMTP connection failed"

**Cause**: SMTP credentials or host incorrect

**Fix**:
1. Verify `SMTP_HOST`, `SMTP_PORT`, `EMAIL_USER`, `EMAIL_PASSWORD` in `.env`
2. Check cPanel for correct Mail Server Information
3. Ensure app-specific password is being used (not main cPanel password)
4. Test connection manually: `telnet mail.yourdomain.com 587`

### "IMAP connection timeout"

**Cause**: IMAP server unreachable or firewall blocking

**Fix**:
1. Verify `IMAP_HOST`, `IMAP_PORT` in `.env`
2. Check IMAP is enabled in cPanel
3. Test: `telnet mail.yourdomain.com 993`
4. Check firewall/ISP isn't blocking outbound port 993

### "Email sent but not received"

**Cause**: Spam filtering or recipient filtering

**Fix**:
1. Check spam/junk folder
2. Verify recipient email is correct
3. Check email logs in cPanel
4. Sender domain reputation (SPF/DKIM/DMARC)

### "Rate limit hit"

**Cause**: Too many requests in the time window

**Fix**:
1. Wait 15 minutes between requests (or use lower rate limit if you own the service)
2. Update `sendEmailLimiter` in `src/middleware/rateLimiter.js` if needed

---

## Support & Contributing

- **Issues**: Create an issue in the GitHub repo
- **Questions**: Open a discussion or reach out
- **Contributing**: PRs welcome! Follow existing code style and patterns

---

## License

MIT — Feel free to use, modify, and distribute!
