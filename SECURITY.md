# Security Guidelines

## 🔒 Credential Management

### Environment Variables
- **NEVER** commit `.env` file to version control
- Always use `.env.example` as a template for required variables
- Keep sensitive data in environment variables only

### .env Protection
```bash
# These files are automatically ignored by .gitignore
.env
.env.local
.env.production
```

### .env.example (Safe to Commit)
```env
# Placeholder values only - users fill with their own credentials
API_KEY=your-secure-api-key-here
EMAIL_PASSWORD=your-app-specific-password
```

---

## 🔐 API Security

### API Key Validation
- All endpoints except `/health` require `X-API-Key` header
- Invalid keys return 403 Forbidden
- Missing keys return 401 Unauthorized

### Rate Limiting
- Email sending: **10 requests per 15 minutes** per IP
- General API: **30 requests per 15 minutes** per IP
- Auth failures: **5 requests per 15 minutes** per IP (stricter)

### Password Security
- Email passwords should be **app-specific passwords**, not main account passwords
- For Gmail: Use [App Passwords](https://support.google.com/accounts/answer/185833)
- For cPanel: Use email account credentials
- Never use production credentials in development

---

## 📧 Email Server Security

### SMTP Security
- Use TLS/SSL for secure SMTP connections
- Verify server certificates in production
- Common ports:
  - 587 (TLS/StartTLS) - **Recommended**
  - 465 (SSL/TLS) - Also supported
  - 25 (No encryption) - **Not recommended**

### IMAP Security
- Use SSL/TLS for IMAP connections
- Port 993 (SSL/TLS) - **Recommended**
- Port 143 (StartTLS) - Also supported
- Never use plain text IMAP

---

## 🛡️ Production Deployment

### Required Steps
1. ✅ Generate secure API key (40+ characters):
   ```bash
   npm run generate-api-key
   # or
   node generate-api-key.js
   ```

2. ✅ Set `NODE_ENV=production`

3. ✅ Use environment variables for all secrets:
   ```bash
   export SMTP_HOST=mail.example.com
   export IMAP_HOST=mail.example.com
   export EMAIL_USER=user@example.com
   export EMAIL_PASSWORD=secure-password
   export API_KEY=generated-secure-key
   export NODE_ENV=production
   ```

4. ✅ Enable HTTPS in production (use reverse proxy):
   ```bash
   # Nginx example
   proxy_pass http://localhost:3000;
   proxy_set_header X-Forwarded-For $remote_addr;
   ```

5. ✅ Monitor logs for suspicious activity:
   ```bash
   tail -f logs/combined.log | grep "401\|403\|error"
   ```

---

## 🚨 Security Checklist

Before deploying to production:

- [ ] `.env` file is in `.gitignore`
- [ ] All credentials use strong passwords (20+ characters)
- [ ] API key is 40+ characters (use generator)
- [ ] `NODE_ENV=production` is set
- [ ] HTTPS reverse proxy is configured
- [ ] Rate limiting is enabled
- [ ] Logs are being monitored
- [ ] SMTP/IMAP use TLS/SSL
- [ ] No secrets in code comments
- [ ] No test credentials in repository

---

## 📝 Credential Storage Best Practices

### Development
```bash
# Create .env from .env.example
cp .env.example .env

# Edit with your dev credentials
nano .env
```

### Production
```bash
# Use environment variables
export API_KEY=$(node generate-api-key.js)
export EMAIL_PASSWORD="your-secure-password"
export SMTP_HOST="mail.yourdomain.com"
```

### Docker (if using containers)
```dockerfile
# Use build-time secrets
RUN --mount=type=secret,id=api_key \
    export API_KEY=$(cat /run/secrets/api_key)
```

---

## 🔍 Secrets Scanning

The repository uses `.gitignore` to prevent accidental commits of:
- `.env` files with credentials
- `logs/` directory with sensitive data
- `node_modules/` with dependencies
- IDE configuration files

---

## 📞 Security Issues

If you discover a security vulnerability, please:

1. **Do NOT** open a public GitHub issue
2. **Do NOT** commit any test credentials
3. Email details to the maintainer privately
4. Include proof of concept (if safe to share)
5. Allow time for a fix before disclosure

---

## 🔗 Additional Resources

- [OWASP API Security](https://owasp.org/www-project-api-security/)
- [Secure Password Storage](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- [Environment Variable Best Practices](https://12factor.net/config)
- [Express.js Security](https://expressjs.com/en/advanced/best-practice-security.html)

---

**Last Updated:** April 16, 2026  
**Status:** ✅ Security Review Complete
