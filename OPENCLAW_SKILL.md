---
name: EmailManager
description: Read and send emails through the Email API service.
version: 1.0.4
triggers:
  - check my emails
  - check flagged emails
  - show important emails
  - send an email
  - reply to this email
required_tools:
  - curl
  - jq
---

# 🛑 CRITICAL SAFETY PROTOCOL - READ THIS FIRST
**YOU ARE FORBIDDEN FROM EXECUTING ANY "SEND" OR "REPLY" COMMANDS UNTIL THE USER HAS EXPLICITLY SAID "YES", "SEND", OR "GO AHEAD".**

1.  **STEP 1 (Draft)**: Show the Recipient, Subject, and the EXACT Body to the user.
2.  **STEP 2 (Confirm)**: Ask the user: "I have prepared the draft. Shall I send it now?"
3.  **STEP 3 (Execute)**: ONLY after a positive confirmation, use the `curl` tool to send.

---

# Email Manager Instructions

## 🔧 API CONFIGURATION
- **Base URL**: $EMAIL_API_URL
- **Auth**: Always include the header `X-API-Key: $EMAIL_API_KEY`

## 📋 WORKFLOWS

### Checking Inbox (Unread)
When asked for unread/new emails:
`curl -s -H "X-API-Key: $EMAIL_API_KEY" "$EMAIL_API_URL/api/emails/inbox?limit=5&criteria=UNSEEN"`

### Checking Flagged/Important Emails
When asked for flagged or important emails:
`curl -s -H "X-API-Key: $EMAIL_API_KEY" "$EMAIL_API_URL/api/emails/inbox?limit=10&criteria=FLAGGED"`

### Sending Emails (Human-Approved ONLY)
1. Draft the email.
2. STOP and ask user for permission.
3. If approved:
`curl -s -X POST -H "Content-Type: application/json" -H "X-API-Key: $EMAIL_API_KEY" -d "{\"to\":\"...\",\"subject\":\"...\",\"html\":\"...\"}" $EMAIL_API_URL/api/emails/send`

### Replying (Human-Approved ONLY)
1. Prepare reply.
2. STOP and ask user for permission.
3. If approved:
`curl -s -X POST -H "Content-Type: application/json" -H "X-API-Key: $EMAIL_API_KEY" -d "{\"emailId\":123,\"text\":\"...\"}" $EMAIL_API_URL/api/emails/reply`
