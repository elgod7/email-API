# API Key Generation Scripts

This directory contains multiple scripts to generate secure API keys for your Email API service. Choose the one that works best for your system.

## 🚀 Quick Start

### Windows (PowerShell)
```powershell
# Generate and display API key
.\generate-api-key.ps1

# Generate and automatically update .env
.\generate-api-key.ps1 -CopyToEnv

# Generate as hex format
.\generate-api-key.ps1 -Hex

# Generate longer key (64 bytes)
.\generate-api-key.ps1 -Length 64
```

### macOS / Linux (Bash)
```bash
# Make script executable
chmod +x generate-api-key.sh

# Generate and display API key
./generate-api-key.sh

# Generate and automatically update .env
./generate-api-key.sh --update-env

# Generate as hex format
./generate-api-key.sh --hex

# Generate longer key (64 bytes)
./generate-api-key.sh --length 64
```

### Python (All Platforms)
```bash
# Generate and display API key
python generate-api-key.py

# Generate and automatically update .env
python generate-api-key.py --update-env

# Generate as hex format
python generate-api-key.py --hex

# Generate longer key (64 bytes)
python generate-api-key.py --length 64
```

### Node.js (All Platforms)
```bash
# Generate and display API key
node generate-api-key.js

# Generate and automatically update .env
node generate-api-key.js --update-env

# Generate as hex format
node generate-api-key.js --hex

# Generate longer key (64 bytes)
node generate-api-key.js --length 64
```

---

## 📋 Script Comparison

| Script | OS | Requirements | Features |
|--------|----|--------------:|----------|
| `generate-api-key.ps1` | Windows | PowerShell 5+ | Auto clipboard, .env update |
| `generate-api-key.sh` | macOS/Linux | Bash, OpenSSL | Auto clipboard, .env update |
| `generate-api-key.py` | All | Python 3.6+ | Colored output, easy parsing |
| `generate-api-key.js` | All | Node.js 12+ | Works in Node.js projects |

---

## 🔑 What These Scripts Do

1. **Generate cryptographically secure random bytes**
   - Uses OS-level random number generators
   - Not predictable or weak

2. **Encode as Base64 or Hex**
   - Base64: Shorter, safer for URLs/headers (default)
   - Hex: All alphanumeric, if you prefer

3. **Copy to clipboard automatically**
   - Ready to paste into .env

4. **Optionally update .env file**
   - Automatically adds or updates `API_KEY=` line
   - Creates backup if needed

---

## 📝 Examples

### Example 1: Basic Generation
```bash
# PowerShell
.\generate-api-key.ps1
# Output:
# Your API Key:
# k8xJ9pQm2L5nV7dF4cH6bR3wT1sY8uI9...
```

### Example 2: Generate and Update .env
```bash
# Python
python generate-api-key.py --update-env
# Output:
# ✓ Added API_KEY to .env
```

### Example 3: Generate Longer Key (512 bits)
```bash
# Bash
./generate-api-key.sh --length 64
# Generates 64 bytes = 512 bits (more secure)
```

### Example 4: Hex Format
```bash
# Node.js
node generate-api-key.js --hex
# Output: 1A2B3C4D5E6F7G8H9I0J... (hex format)
```

---

## 🛡️ Security Details

### Key Generation
- **Algorithm**: Cryptographically secure random (CSPRNG)
- **Default Length**: 32 bytes = 256 bits
- **Entropy**: Sufficient for production use

### Format Comparison
```
Base64 (default):   k8xJ9pQm2L5nV7dF4cH6bR3wT1sY8uI9
Length:             44 characters
Alphabet:           64 characters (0-9, a-z, A-Z, +, /)

Hex:                1a2b3c4d5e6f7g8h9i0j1a2b3c4d5e6f
Length:             64 characters
Alphabet:           16 characters (0-9, a-f)
```

Both are equally secure. Choose based on preference.

---

## 🔄 How to Use Generated Key

### 1. Copy to .env
```env
API_KEY=k8xJ9pQm2L5nV7dF4cH6bR3wT1sY8uI9
```

### 2. Use in REST API Calls
```bash
curl -H "X-API-Key: k8xJ9pQm2L5nV7dF4cH6bR3wT1sY8uI9" \
  http://localhost:3000/api/emails/inbox
```

### 3. Use in Your AI Agent
```python
import requests

API_KEY = "k8xJ9pQm2L5nV7dF4cH6bR3wT1sY8uI9"
headers = {"X-API-Key": API_KEY}

response = requests.get(
    "http://localhost:3000/api/emails/inbox",
    headers=headers
)
```

---

## ⚠️ Best Practices

✅ **DO:**
- Generate a new key using these scripts
- Store it in `.env` file (never commit to git)
- Use in HTTP header: `X-API-Key: your-key`
- Rotate keys periodically (monthly/quarterly)
- Generate different keys for different services

❌ **DON'T:**
- Hardcode keys in source code
- Use weak/simple passwords
- Share the .env file
- Commit .env to version control
- Use the same key for multiple unrelated services

---

## 🆘 Troubleshooting

### PowerShell says "cannot be loaded because running scripts is disabled"

Run PowerShell as Admin and execute:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

Then try again.

### Python script says "ModuleNotFoundError: No module named 'secrets'"

You need Python 3.6+. Check your version:
```bash
python --version
python3 --version
```

### Bash script says "permission denied"

Make it executable first:
```bash
chmod +x generate-api-key.sh
./generate-api-key.sh
```

### OpenSSL not found on macOS

Install Homebrew first, then:
```bash
brew install openssl
```

---

## 📊 Output Format

All scripts output the API key in this format:

```
======================================================================
Email API - Secure API Key Generator
======================================================================

✓ Generated API Key
  Format: Base64
  Length: 32 bytes

Your API Key:

k8xJ9pQm2L5nV7dF4cH6bR3wT1sY8uI9...

✓ Copied to clipboard!

======================================================================
✓ API Key generation complete!
======================================================================

Usage Examples:
...
```

---

## 🎯 Recommended Approach

1. **Run the appropriate script for your OS**
   ```bash
   # Windows
   .\generate-api-key.ps1 -CopyToEnv
   
   # macOS/Linux
   ./generate-api-key.sh --update-env
   
   # Cross-platform
   python generate-api-key.py --update-env
   ```

2. **Script automatically updates .env file**

3. **Restart your Email API server**
   ```bash
   pnpm start
   ```

4. **Test with the new key**
   ```bash
   curl -H "X-API-Key: <your-key>" http://localhost:3000/health
   ```

---

## 📚 Related Documentation

- [QUICK_START.md](./QUICK_START.md) - Getting started with Email API
- [README.md](./README.md) - Complete API documentation
- [.env.example](./.env.example) - Environment variable template

---

**Generated keys are ready for production use!** 🚀
