# OpenClaw AI Integration Guide

This document explains how to integrate the Email API with **OpenClaw.ai** AI agents to enable email capabilities.

## 🤖 What is OpenClaw?

[OpenClaw.ai](https://openclaw.ai/) is an advanced AI agent platform that allows you to:

- Build intelligent AI agents with custom tools
- Create agent workflows and automations
- Integrate external APIs and services
- Train agents on specific tasks

> [!TIP]
> Use the pre-configured [OPENCLAW_EMAIL_SKILL.yaml](./OPENCLAW_EMAIL_SKILL.yaml) for a quick setup with human-in-the-loop safety built-in.

---

## 🔌 Integration Overview

### Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    OpenClaw.ai Dashboard                     │
│                   (Agent Configuration)                      │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ↓
            ┌────────────────────────────┐
            │   OpenClaw AI Agent API    │
            │   (Orchestration Layer)    │
            └────────────┬───────────────┘
                         │
                         ↓
        ┌────────────────────────────────────┐
        │   Email API Service (Your VPS)     │
        │                                     │
        │  ├─ POST /api/emails/send         │
        │  ├─ GET /api/emails/inbox         │
        │  ├─ POST /api/emails/reply        │
        │  ├─ PATCH /api/emails/:id/read    │
        │  └─ DELETE /api/emails/:id        │
        │                                     │
        │  (Security: X-API-Key header)     │
        └────────────────────────────────────┘
                         │
                         ↓
        ┌────────────────────────────────────┐
        │   Mail Server (cPanel/IMAP/SMTP)   │
        │   mail.yourdomain.com              │
        └────────────────────────────────────┘
```

---

## 📋 Prerequisites

### Email API Requirements

- Email API running on VPS with public domain
- HTTPS configured (required by OpenClaw)
- Valid API key (40+ characters)
- Email credentials configured

### OpenClaw Requirements

- OpenClaw.ai account
- API key from OpenClaw dashboard
- Basic understanding of agent configuration

---

## 🚀 Step 1: Prepare Email API for OpenClaw

### 1.1 Ensure HTTPS is Active

```bash
# Verify HTTPS is working
curl -I https://your-domain.com/health

# Should return:
# HTTP/2 200
# Content-Type: application/json
```

### 1.2 Generate Strong API Key

```bash
# Generate a new API key (40+ characters)
cd /opt/email-api
node generate-api-key.js

# Example output:
# Your secure API key: aB3cD4eF5gH6iJ7kL8mN9oP0qR1sT2uV3wX4yZ5aB

# Update .env file
nano /opt/email-api/.env

# Add/update:
API_KEY=aB3cD4eF5gH6iJ7kL8mN9oP0qR1sT2uV3wX4yZ5aB

# Restart container
docker-compose -f docker-compose.prod.yml restart email-api
```

### 1.3 Test API Connectivity

```bash
# Test health endpoint (no auth required)
curl https://your-domain.com/health

# Test with API key
curl -H "X-API-Key: aB3cD4eF5gH6iJ7kL8mN9oP0qR1sT2uV3wX4yZ5aB" \
  https://your-domain.com/api/emails/inbox

# Expected response:
# {"success":true,"count":X,"data":[...]}
```

---

## 🔑 Step 2: Configure OpenClaw API Connection

### 2.1 Get Your API Endpoint

Your Email API endpoint will be:

```
https://your-domain.com
```

### 2.2 Login to OpenClaw Dashboard

1. Go to [openclaw.ai](https://openclaw.ai/)
2. Sign in to your account
3. Navigate to **Tools** or **Integrations** section
4. Click **Add New Tool** or **Add Integration**

### 2.3 Create Custom REST API Tool

In OpenClaw dashboard, fill in:

**Tool Name:** Email API

**Tool Description:** Email management service for sending, reading, and managing emails

**Base URL:** `https://your-domain.com`

**Authentication:**

- Type: **Header-based**
- Header Name: `X-API-Key`
- Header Value: `aB3cD4eF5gH6iJ7kL8mN9oP0qR1sT2uV3wX4yZ5aB`

**Test Connection:** Click "Test" button to verify

---

## 🌐 Bonus: Internal Docker Networking (VPS)

If both **OpenClaw** and **Email API** are running on the same VPS in Docker, you can connect them internally for better performance and security.

### 1. Identify the container name
By default, this API uses `container_name: email-api-prod`.

### 2. Configure OpenClaw Tool
Instead of using your public domain, use the container URL:
- **Base URL:** `http://email-api-prod:3000`

### 3. Ensure Shared Network
If they are in different `docker-compose.yml` files, ensure they share a network:

```yaml
# In both docker-compose files
networks:
  default:
    external: true
    name: common-vps-network
```

---

## 🛠️ Step 3: Define Email API Operations in OpenClaw

### 3.1 Send Email Operation

**Operation Name:** Send Email

**Endpoint:** `POST /api/emails/send`

**Request Body Schema:**

```json
{
  "type": "object",
  "properties": {
    "to": {
      "type": "string",
      "description": "Recipient email address"
    },
    "subject": {
      "type": "string",
      "description": "Email subject line"
    },
    "html": {
      "type": "string",
      "description": "HTML email content"
    },
    "text": {
      "type": "string",
      "description": "Plain text email content"
    },
    "cc": {
      "type": "string",
      "description": "CC recipients (optional)"
    },
    "bcc": {
      "type": "string",
      "description": "BCC recipients (optional)"
    }
  },
  "required": ["to", "subject", "html"]
}
```

**Response Schema:**

```json
{
  "type": "object",
  "properties": {
    "success": {
      "type": "boolean",
      "description": "Whether email was sent successfully"
    },
    "messageId": {
      "type": "string",
      "description": "Unique message identifier"
    },
    "timestamp": {
      "type": "string",
      "description": "When email was sent"
    }
  }
}
```

### 3.2 Get Inbox Operation

**Operation Name:** Get Inbox

**Endpoint:** `GET /api/emails/inbox?limit=10`

**Query Parameters:**

```
limit: 10 (max emails to retrieve)
```

**Response Schema:**

```json
{
  "type": "object",
  "properties": {
    "success": {
      "type": "boolean"
    },
    "count": {
      "type": "integer",
      "description": "Number of emails returned"
    },
    "data": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": { "type": "integer" },
          "from": { "type": "string" },
          "to": { "type": "string" },
          "subject": { "type": "string" },
          "date": { "type": "string" },
          "text": { "type": "string" },
          "html": { "type": "string" }
        }
      }
    }
  }
}
```

### 3.3 Get Specific Email Operation

**Operation Name:** Get Email Details

**Endpoint:** `GET /api/emails/{id}`

**URL Parameters:**

```
id: integer (email ID from inbox)
```

### 3.4 Reply to Email Operation

**Operation Name:** Reply to Email

**Endpoint:** `POST /api/emails/reply`

**Request Schema:**

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer",
      "description": "Email ID to reply to"
    },
    "subject": {
      "type": "string",
      "description": "Reply subject"
    },
    "text": {
      "type": "string",
      "description": "Reply message (plain text)"
    },
    "html": {
      "type": "string",
      "description": "Reply message (HTML)"
    }
  },
  "required": ["id", "text"]
}
```

### 3.5 Mark Email Operation

**Operation Name:** Mark Email as Read

**Endpoint:** `PATCH /api/emails/{id}/read`

**URL Parameters:**

```
id: integer (email ID)
```

**Request Body:**

```json
{
  "markAs": "read"
}
```

---

## 🤖 Step 4: Create AI Agent Workflow

### 4.1 Agent Configuration Example

In OpenClaw, configure an agent with these tools:

```yaml
Name: Email Management Agent
Description: Handles all email operations
Tools:
  - Send Email (Custom REST API)
  - Get Inbox (Custom REST API)
  - Get Email Details (Custom REST API)
  - Reply to Email (Custom REST API)
  - Mark as Read (Custom REST API)

Instructions: |
  You are an email assistant. You can:
  1. Read incoming emails from the user's inbox
  2. Send emails on behalf of the user
  3. Reply to emails with appropriate responses
  4. Mark emails as read after processing
  
  Always:
  - Be professional in email tone
  - Include relevant context from previous emails
  - Confirm actions before sending
  - Report success/failure of operations
```

### 4.2 Agent Prompt Example

```
You are an intelligent email assistant integrated with the Email API.

Your capabilities:
- Read and analyze incoming emails
- Send professional emails with proper formatting
- Reply to emails maintaining conversation context
- Organize emails by marking them as read

Guidelines:
1. Always check inbox first to understand context
2. Draft responses in HTML format for better formatting
3. Include proper subject lines (Re: for replies)
4. Confirm email sending before execution
5. Report any errors clearly

Example workflow:
1. User: "Check my emails"
   → Call Get Inbox with limit=5
   → Display summary to user

2. User: "Reply to John about the project"
   → Get details of John's email
   → Compose professional response
   → Call Reply Email endpoint
   → Confirm successful send
```

---

## 📝 Step 5: Test Integration

### 5.1 Test in OpenClaw Dashboard

1. Navigate to your agent
2. Click **Test** or **Chat** mode
3. Send a test message:

```
Check my inbox and show me the first 3 emails
```

### 5.2 Test Send Email

```
Send an email to test@example.com with subject "Test" and message "Hello from OpenClaw"
```

### 5.3 Expected Response

```
Email sent successfully!
- Recipient: test@example.com
- Subject: Test
- Message ID: <12345@yourdomain.com>
- Time: 2026-04-16T15:30:45.123Z
```

---

## 🔐 Security Considerations

### API Key Protection

```yaml
Security Measures:
  - Store API key in OpenClaw secure vault
  - Never commit API key to git
  - Rotate API key every 90 days
  - Use HTTPS only (no HTTP)
  - Enable rate limiting on Email API
```

### Rate Limiting in OpenClaw

Configure OpenClaw to respect rate limits:

```
- Send Email: Max 10/15 minutes per IP
- Get Inbox: Max 30/15 minutes per IP
- Other operations: Max 30/15 minutes per IP
```

### Monitoring and Alerts

```bash
# Monitor OpenClaw API calls to Email API
docker logs email-api | grep "POST\|GET" | tail -20

# Set up alerts for failed requests
docker logs email-api | grep "error\|400\|401\|403"
```

---

## 🚀 Advanced Features

### 4.1 Scheduled Tasks

Create scheduled workflows in OpenClaw:

```yaml
Schedule: Daily at 9:00 AM
Task: Check Inbox and Summarize
Steps:
  1. Get all emails from today
  2. Analyze sender and subject
  3. Create summary digest
  4. Send summary email to user
```

### 4.2 Conditional Logic

```yaml
If unread emails > 5:
  - Get inbox
  - Filter by priority
  - Reply with auto-response
  - Mark as read
```

### 4.3 Multi-step Workflows

```yaml
Workflow: Reply to Customer Inquiry
Steps:
  1. Get inbox (limit=50)
  2. Find emails from domain "customers.com"
  3. Read latest email
  4. Generate response using AI
  5. Send reply
  6. Mark original as read
  7. Log action in database
```

---

## 🔗 Complete Integration Example

### User Query in OpenClaw

```
"I received an email from john@company.com about the Q2 project. 
Please read it and send him a response saying we're on track."
```

### Agent Execution Flow

```
1. Agent calls: GET /api/emails/inbox?limit=10
   ↓ Response: [email1, email2, ..., email10]

2. Agent identifies: john@company.com, subject "Q2 Project"

3. Agent calls: GET /api/emails/3 (assuming email ID 3)
   ↓ Response: Full email details

4. Agent analyzes content and generates response

5. Agent calls: POST /api/emails/reply
   Body: {
     "id": 3,
     "subject": "Re: Q2 Project",
     "html": "<p>Hi John,</p><p>We're on track...</p>"
   }
   ↓ Response: Success, messageId sent

6. Agent calls: PATCH /api/emails/3/read
   Body: { "markAs": "read" }
   ↓ Response: Success

7. Agent reports to user: "Email sent successfully to john@company.com"
```

---

## 🛠️ Troubleshooting

### Connection Issues

```bash
# Test endpoint from VPS
curl -v https://your-domain.com/api/emails/inbox \
  -H "X-API-Key: your-api-key"

# Check firewall rules
sudo ufw status

# Verify DNS resolution
nslookup your-domain.com
```

### OpenClaw Not Retrieving Emails

```bash
# Check API key is correct
echo "Check API_KEY in .env matches OpenClaw config"

# Verify IMAP credentials
docker exec email-api \
  node -e "console.log(process.env.EMAIL_USER, process.env.IMAP_HOST)"

# Test SMTP connection
docker logs email-api | grep "IMAP"
```

### Rate Limit Errors

```bash
# Check current limits
cat /opt/email-api/src/middleware/rateLimiter.js

# Increase if needed (careful not to abuse resources)
# Restart container
docker-compose -f docker-compose.prod.yml restart email-api
```

---

## 📊 Monitoring OpenClaw Integration

### Logs to Monitor

```bash
# Watch for API calls from OpenClaw
docker logs email-api -f | \
  grep -i "openclaw\|api-key\|x-api-key" \
  --color

# Monitor response times
docker logs email-api | grep "response-time"

# Track errors
docker logs email-api | grep "error\|exception" --color
```

### Metrics to Track

```
- Emails sent per day
- Inbox fetch frequency
- Average response time
- Error rate
- Failed authentication attempts
```

---

## 🔄 Updating Integration

### When Email API Updates

```bash
# Pull latest code
cd /opt/email-api
git pull origin main

# Rebuild image
docker build -t email-api:1.0.2 .

# Update docker-compose.prod.yml tag
nano docker-compose.prod.yml
# Change: email-api:1.0.1 → email-api:1.0.2

# Restart container (zero downtime with health checks)
docker-compose -f docker-compose.prod.yml up -d

# Verify OpenClaw connection still works
# (It should, APIs backwards compatible)
```

### When OpenClaw Updates

```
- OpenClaw maintains backwards compatibility
- Your Email API integration continues working
- Check OpenClaw docs for new capabilities
- Optional: Add new Email API features to agents
```

---

## 📚 API Reference Quick Guide

| Operation | Method | Endpoint | Auth |
|-----------|--------|----------|------|
| Send Email | POST | /api/emails/send | X-API-Key |
| Get Inbox | GET | /api/emails/inbox | X-API-Key |
| Get Email | GET | /api/emails/{id} | X-API-Key |
| Reply Email | POST | /api/emails/reply | X-API-Key |
| Mark Read | PATCH | /api/emails/{id}/read | X-API-Key |
| Delete Email | DELETE | /api/emails/{id} | X-API-Key |
| Health Check | GET | /health | None |

---

## ✅ Integration Checklist

- [ ] Email API deployed on VPS with HTTPS
- [ ] API key generated (40+ characters)
- [ ] HTTPS certificate valid
- [ ] Email credentials working (test sending email)
- [ ] OpenClaw account created
- [ ] Email API tool added to OpenClaw
- [ ] All 5 operations configured in OpenClaw
- [ ] Test email send successful
- [ ] Test inbox read successful
- [ ] Agent creates and runs without errors
- [ ] Monitoring and alerts configured
- [ ] Firewall rules allow HTTPS traffic
- [ ] Backups scheduled
- [ ] Documentation updated

---

**Last Updated:** April 17, 2026  
**Version:** 1.0.3  
**OpenClaw Compatibility:** All versions
