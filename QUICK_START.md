# Quick Start Guide - Email API Service

## ✅ What's Ready

Your Email API service is **fully implemented and operational** with:

- ✅ **5 REST endpoints** for email operations (send, read, reply, delete, mark as read)
- ✅ **Authentication** via X-API-Key header validation
- ✅ **Rate limiting** (10 sends/min, 30 general requests/min)
- ✅ **Error handling** with credential masking
- ✅ **Structured logging** with Winston
- ✅ **Retry logic** with exponential backoff
- ✅ **Connection pooling** for high-volume operations

---

## 🚀 Steps to Get Running

### 1. Update Your .env File

Edit `d:\projects\developing\2026\email-API\.env` with your actual cPanel credentials:

```env
# Get these from cPanel Email Accounts
SMTP_HOST=mail.yourdomain.com          # Your mail server (e.g., mail.yourdomain.com)
SMTP_PORT=587                           # Usually 587 for TLS
SMTP_SECURE=false                       # false for port 587, true for port 465

IMAP_HOST=mail.yourdomain.com           # Same as SMTP
IMAP_PORT=993                           # Usually 993

EMAIL_USER=your-email@yourdomain.com    # Full email address
EMAIL_PASSWORD=app-specific-password    # Generated in cPanel (Security → Generate Password)

API_KEY=your-secure-random-key          # Change this to a strong random value
PORT=3000                               # Server port
NODE_ENV=development                    # or production
LOG_LEVEL=info                          # debug, info, warn, error
```

### 2. Get cPanel Email Setup

1. **Log into cPanel**
2. Go to **Email Accounts**
3. Find your email and note:
   - **Mail server host** (Usually `mail.yourdomain.com`)
   - **Ports**: SMTP 587 (TLS) or 465 (SSL), IMAP 993
4. **Generate app-specific password**:
   - Click on your email → **Configure Mail Client**
   - Look for "Generate Password" or security settings
   - Copy the generated password to `.env` as `EMAIL_PASSWORD`

⚠️ **DO NOT use your main cPanel password** — always use app-specific password

### 3. Start the Server

```bash
# Development (with auto-reload on file changes)
pnpm run dev

# Production
pnpm start
```

You'll see:
```
2026-04-16 10:05:57 [info] EmailService initialized with SMTP pooling
2026-04-16 10:05:57 [info] Email API Server running on port 3000 in development mode
2026-04-16 10:05:57 [info] SMTP: mail.yourdomain.com:587
2026-04-16 10:05:57 [info] IMAP: mail.yourdomain.com:993
```

### 4. Test the API

Open PowerShell and run:
```bash
cd d:\projects\developing\2026\email-API
.\TEST_API.ps1
```

This will test:
- ✅ Health check (no auth)
- ✅ Missing API key (should fail with 401)
- ✅ Invalid API key (should fail with 403)
- ✅ Valid API key + fetch inbox
- ✅ Send test email
- ✅ Rate limiter

---

## 📡 API Endpoints

All endpoints require `X-API-Key: your-secure-random-key` header (except `/health`)

### Health Check (No Auth)
```bash
curl http://localhost:3000/health
```

### Send Email
```bash
curl -X POST http://localhost:3000/api/emails/send \
  -H "X-API-Key: your-api-key" \
  -H "Content-Type: application/json" \
  -d '{
    "to": "recipient@example.com",
    "subject": "Hello",
    "html": "<p>Email body</p>",
    "text": "Email body"
  }'
```

### Get Inbox Emails
```bash
curl http://localhost:3000/api/emails/inbox \
  -H "X-API-Key: your-api-key"
```

### Get Full Email
```bash
curl http://localhost:3000/api/emails/42 \
  -H "X-API-Key: your-api-key"
```

### Reply to Email
```bash
curl -X POST http://localhost:3000/api/emails/reply \
  -H "X-API-Key: your-api-key" \
  -H "Content-Type: application/json" \
  -d '{
    "emailId": 42,
    "subject": "Re: Hello",
    "text": "Thanks for your email!"
  }'
```

### Mark as Read
```bash
curl -X PATCH http://localhost:3000/api/emails/42/read \
  -H "X-API-Key: your-api-key" \
  -H "Content-Type: application/json" \
  -d '{"isRead": true}'
```

### Delete Email
```bash
curl -X DELETE http://localhost:3000/api/emails/42 \
  -H "X-API-Key: your-api-key"
```

---

## 🤖 Integration with Your AI Agent

Example Python code to use this API:

```python
import requests

class EmailAPIClient:
    def __init__(self, api_url, api_key):
        self.api_url = api_url
        self.headers = {'X-API-Key': api_key}
    
    def get_inbox(self, limit=10):
        response = requests.get(
            f'{self.api_url}/api/emails/inbox',
            headers=self.headers,
            params={'limit': limit}
        )
        return response.json()['data']
    
    def send_email(self, to, subject, text):
        response = requests.post(
            f'{self.api_url}/api/emails/send',
            headers=self.headers,
            json={'to': to, 'subject': subject, 'text': text}
        )
        return response.json()['data']
    
    def reply_to_email(self, email_id, text):
        response = requests.post(
            f'{self.api_url}/api/emails/reply',
            headers=self.headers,
            json={'emailId': email_id, 'text': text}
        )
        return response.json()['data']

# Usage
client = EmailAPIClient('http://localhost:3000', 'your-api-key')

# Check inbox
emails = client.get_inbox(limit=5)
for email in emails:
    print(f"From: {email['from']}, Subject: {email['subject']}")

# Reply to first email
if emails:
    client.reply_to_email(
        emails[0]['id'],
        'Thanks for reaching out! I will process this shortly.'
    )
```

---

## 📁 Project Structure

```
email-api/
├── src/
│   ├── config/email.js          # Environment configuration
│   ├── services/
│   │   ├── EmailService.js      # SMTP (sending)
│   │   ├── IMAPService.js       # IMAP (reading)
│   │   └── ParseService.js      # Email parsing
│   ├── routes/emails.js         # API endpoints
│   ├── middleware/
│   │   ├── auth.js              # API key validation
│   │   ├── errorHandler.js      # Error handling
│   │   └── rateLimiter.js       # Rate limiting
│   ├── utils/
│   │   ├── logger.js            # Logging setup
│   │   ├── validators.js        # Input validation
│   │   └── retry.js             # Retry logic
│   └── app.js                   # Express app
├── server.js                    # Entry point
├── .env                         # Environment (secrets)
├── .env.example                 # Template
├── package.json                 # Dependencies
├── README.md                    # Full documentation
├── QUICK_START.md              # This file
└── TEST_API.ps1                # Testing script
```

---

## 🛠️ Common Issues & Solutions

### "SMTP connection failed"
- ✅ Verify `SMTP_HOST`, `SMTP_PORT`, `EMAIL_USER` in .env
- ✅ Confirm you're using **app-specific password**, not main password
- ✅ Check port: 587 (TLS) vs 465 (SSL) — update `SMTP_SECURE` accordingly
- ✅ Try connecting manually: `telnet mail.yourdomain.com 587`

### "Cannot connect to IMAP"
- ✅ Verify IMAP is enabled for your email account in cPanel
- ✅ Confirm `IMAP_HOST` and `IMAP_PORT` (usually 993)
- ✅ Check firewall allows outbound port 993

### "Rate limit exceeded (429)"
- ✅ Wait 15 minutes or use different API key
- ✅ Implement exponential backoff in your AI agent

### "Access Denied (403)"
- ✅ Verify API_KEY value is correct
- ✅ Ensure header is `X-API-Key: value` (not `Authorization`)

### "Email not showing in inbox"
- ✅ Check `GET /api/emails/inbox?unread=true` for unread emails
- ✅ Verify recipient email account exists and is not full
- ✅ Check spam folder if email doesn't arrive

---

## 📚 Full Documentation

See [README.md](./README.md) for complete API documentation, configuration details, and troubleshooting.

---

## 🎯 Next Steps (Phase 2)

The foundation is solid. Future enhancements:
- OAuth2 authentication for user-connected accounts
- Webhook support for real-time email notifications
- Multi-provider support (Gmail, Outlook, SendGrid, Amazon SES)
- Database integration for email history/audit logs
- Email templates and scheduling
- Advanced search and filtering

---

## 🤝 Need Help?

1. Check server logs:
   ```bash
   cat logs/combined.log
   cat logs/error.log
   ```

2. Test API endpoints with TEST_API.ps1 script

3. Verify .env configuration matches your cPanel settings

4. Check email account is active and properly configured in cPanel

---

**Server Status**: ✅ Ready to integrate with your AI agent!
