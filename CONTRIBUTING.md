# Contributing Guidelines

Thank you for your interest in contributing to the Email API project! This document provides guidelines for contributing.

## 🤝 How to Contribute

### Bug Reports
1. Check [Issues](https://github.com/yourusername/email-api/issues) for existing reports
2. Create a new issue with:
   - Clear title and description
   - Steps to reproduce
   - Expected vs actual behavior
   - Environment details (Node version, OS, etc.)
   - **Do NOT include credentials**

### Feature Requests
1. Check existing issues and discussions
2. Describe the feature and use case
3. Explain the expected behavior
4. Link to any related issues

### Pull Requests
1. Fork the repository
2. Create a feature branch: `git checkout -b feature/description`
3. Make your changes following code style
4. Write or update tests
5. Update documentation
6. Commit with clear messages (see Commit Style below)
7. Push to your fork
8. Open a PR with clear description

---

## 📋 Commit Style

Use conventional commits for clarity:

```bash
# Feature
git commit -m "feat: add OAuth2 support for Gmail"

# Bug fix
git commit -m "fix: resolve IMAP authentication timeout issue"

# Documentation
git commit -m "docs: update README with new API examples"

# Refactor
git commit -m "refactor: extract email parsing logic to separate module"

# Tests
git commit -m "test: add unit tests for IMAPService"
```

### Commit Message Format
```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat` - New feature
- `fix` - Bug fix
- `docs` - Documentation
- `style` - Code style (formatting, semicolons, etc.)
- `refactor` - Code refactoring
- `test` - Tests
- `chore` - Build, dependencies, etc.

**Example:**
```bash
git commit -m "fix(imap): handle connection timeout errors properly

- Add retry logic for transient IMAP failures
- Implement exponential backoff
- Log detailed error information

Fixes #123"
```

---

## 🎯 Development Setup

### 1. Clone and Install
```bash
git clone https://github.com/yourusername/email-api.git
cd email-api
npm install
# or with pnpm
pnpm install
```

### 2. Setup Environment
```bash
cp .env.example .env
# Edit .env with your test email credentials
nano .env
```

### 3. Run Development Server
```bash
npm run dev
# Server runs with auto-reload on file changes
```

### 4. Run Tests
```bash
npm test
# Testing framework to be added
```

---

## 📝 Code Style

### JavaScript Standards
- Use ES modules (`import`/`export`)
- Use async/await for asynchronous operations
- Use meaningful variable names
- Add JSDoc comments for functions
- Maximum line length: 100 characters

### Example Function
```javascript
/**
 * Send email via SMTP
 * @param {Object} options - Email options
 * @param {string} options.to - Recipient email address
 * @param {string} options.subject - Email subject
 * @param {string} options.html - Email HTML content
 * @returns {Promise<Object>} Result with messageId
 */
async function sendEmail(options) {
  // Implementation
}
```

### Error Handling
```javascript
try {
  // Operation
} catch (error) {
  logger.error('Operation failed', {
    error: error.message,
    code: error.code,
    stack: error.stack
  });
  throw error;
}
```

---

## 🧪 Testing

### Test Files
- Naming: `src/services/__tests__/IMAPService.test.js`
- Framework: Jest (to be added)
- Coverage goal: >80%

### Test Example
```javascript
describe('IMAPService', () => {
  describe('fetchEmails', () => {
    it('should return emails from inbox', async () => {
      // Test implementation
    });

    it('should handle connection errors gracefully', async () => {
      // Test implementation
    });
  });
});
```

---

## 📚 Documentation

### Files to Update
- `README.md` - Main documentation
- `CHANGELOG.md` - Version history
- `SECURITY.md` - Security guidelines
- Code comments - Inline documentation

### Documentation Standards
- Clear and concise
- Include examples
- Update for all user-facing changes
- Use proper markdown formatting

---

## 🔒 Security Considerations

### When Contributing
- ✅ Never commit `.env` files
- ✅ Never commit credentials
- ✅ Never commit API keys
- ✅ Review `.gitignore` before pushing
- ✅ Use placeholder values in examples
- ✅ Avoid logging sensitive data

### Security Review
- All PRs are reviewed for security
- Dependencies checked for vulnerabilities
- Secrets scanning enabled
- Report vulnerabilities privately

---

## 📦 Release Process

Maintainers use semantic versioning:

1. Update version in `package.json`
2. Update `CHANGELOG.md`
3. Commit: `chore: release v1.0.1`
4. Tag: `git tag v1.0.1`
5. Push: `git push origin --tags`
6. Create GitHub Release

---

## 🐛 Debug Tips

### Enable Verbose Logging
```javascript
// In .env
LOG_LEVEL=debug
```

### Test Individual Endpoints
```bash
# Health check
curl http://localhost:3000/health

# Fetch inbox (requires valid API key)
curl -H "X-API-Key: your-api-key" \
  http://localhost:3000/api/emails/inbox
```

### Test IMAP Connection
```bash
node -e "
import IMAPService from './src/services/IMAPService.js';
const imap = new IMAPService();
await imap.connect();
console.log('✅ Connected!');
await imap.disconnect();
"
```

---

## 🚫 Do Not Contribute

- Commit credentials or secrets
- Remove security checks
- Break existing API contracts
- Add dependencies without discussion
- Change license without discussion

---

## 📞 Getting Help

- **Questions**: Open a Discussion
- **Bugs**: Create an Issue
- **Security**: Email maintainer privately
- **Ideas**: Open an Issue with feature-request label

---

## 📄 License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

**Thank you for contributing!** 🙏

For more details, see:
- [README.md](README.md) - Project overview
- [SECURITY.md](SECURITY.md) - Security guidelines
- [CHANGELOG.md](CHANGELOG.md) - Version history
