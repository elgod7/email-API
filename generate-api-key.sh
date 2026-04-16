#!/bin/bash

# Email API - Generate Secure API Key
# Usage: ./generate-api-key.sh [--hex] [--length 32] [--update-env]
#
# This script generates a cryptographically secure API key for your Email API service.

# Variables
LENGTH=32
USE_HEX=false
UPDATE_ENV=false
ENV_FILE=".env"

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
WHITE='\033[1;37m'
NC='\033[0m' # No Color

# Parse arguments
while [[ $# -gt 0 ]]; do
  case $1 in
    --hex)
      USE_HEX=true
      shift
      ;;
    --length)
      LENGTH="$2"
      shift 2
      ;;
    --update-env)
      UPDATE_ENV=true
      shift
      ;;
    *)
      echo "Unknown option: $1"
      exit 1
      ;;
  esac
done

# Generate random bytes and convert to key
if [ "$USE_HEX" = true ]; then
  API_KEY=$(openssl rand -hex $LENGTH)
  FORMAT_TYPE="HEX"
else
  API_KEY=$(openssl rand -base64 $LENGTH)
  FORMAT_TYPE="Base64"
fi

# Display banner
echo -e "${CYAN}$(printf '=%.0s' {1..70})${NC}"
echo -e "${CYAN}Email API - Secure API Key Generator${NC}"
echo -e "${CYAN}$(printf '=%.0s' {1..70})${NC}"
echo ""

# Display key information
echo -e "${GREEN}✓ Generated API Key${NC}"
echo -e "${CYAN}  Format: ${FORMAT_TYPE}${NC}"
echo -e "${CYAN}  Length: ${LENGTH} bytes${NC}"
echo ""

echo "Your API Key:"
echo ""
echo -e "${WHITE}${API_KEY}${NC}"
echo ""

# Try to copy to clipboard
if command -v xclip &> /dev/null; then
  echo "$API_KEY" | xclip -selection clipboard
  echo -e "${GREEN}✓ Copied to clipboard!${NC}"
  echo ""
elif command -v xsel &> /dev/null; then
  echo "$API_KEY" | xsel -bi
  echo -e "${GREEN}✓ Copied to clipboard!${NC}"
  echo ""
elif command -v pbcopy &> /dev/null; then
  echo "$API_KEY" | pbcopy
  echo -e "${GREEN}✓ Copied to clipboard!${NC}"
  echo ""
fi

# Update .env if requested
if [ "$UPDATE_ENV" = true ]; then
  if [ -f "$ENV_FILE" ]; then
    # Check if API_KEY already exists
    if grep -q "^API_KEY=" "$ENV_FILE"; then
      # Update existing API_KEY
      sed -i.bak "s/^API_KEY=.*/API_KEY=$API_KEY/" "$ENV_FILE"
      echo -e "${GREEN}✓ Updated existing API_KEY in .env${NC}"
    else
      # Append new API_KEY
      if [ -s "$ENV_FILE" ] && [ -z "$(tail -c 1 "$ENV_FILE")" ]; then
        echo "API_KEY=$API_KEY" >> "$ENV_FILE"
      else
        echo "" >> "$ENV_FILE"
        echo "API_KEY=$API_KEY" >> "$ENV_FILE"
      fi
      echo -e "${GREEN}✓ Added API_KEY to .env${NC}"
    fi
    echo ""
  else
    echo -e "${RED}✗ .env file not found at: $ENV_FILE${NC}"
  fi
else
  echo "To add this key to .env:"
  echo ""
  echo "Option 1: Run with --update-env flag:"
  echo "  ./generate-api-key.sh --update-env"
  echo ""
  echo "Option 2: Manually edit .env and add:"
  echo "  API_KEY=$API_KEY"
  echo ""
fi

# Display completion
echo -e "${CYAN}$(printf '=%.0s' {1..70})${NC}"
echo -e "${GREEN}✓ API Key generation complete!${NC}"
echo -e "${CYAN}$(printf '=%.0s' {1..70})${NC}"
echo ""

# Usage examples
echo "Usage Examples:"
echo ""
echo "1. Test the API with curl:"
echo "   curl -H \"X-API-Key: $API_KEY\" http://localhost:3000/health"
echo ""
echo "2. Test with Python:"
echo "   import requests"
echo "   headers = {'X-API-Key': '$API_KEY'}"
echo "   requests.get('http://localhost:3000/api/emails/inbox', headers=headers)"
echo ""
echo "3. Test with Node.js:"
echo "   const axios = require('axios');"
echo "   axios.get('http://localhost:3000/api/emails/inbox', {"
echo "     headers: { 'X-API-Key': '$API_KEY' }"
echo "   });"
echo ""
