#!/usr/bin/env python3
"""
Email API - Generate Secure API Key
Usage: python generate-api-key.py [--hex] [--length 32] [--update-env]

This script generates a cryptographically secure API key for your Email API service.
"""

import secrets
import base64
import argparse
import sys
import os
from pathlib import Path


def generate_api_key(length=32, use_hex=False):
    """Generate a secure random API key."""
    random_bytes = secrets.token_bytes(length)
    
    if use_hex:
        return random_bytes.hex().upper(), "HEX"
    else:
        return base64.b64encode(random_bytes).decode('utf-8'), "Base64"


def update_env_file(api_key, env_path=".env"):
    """Update or create .env file with the API key."""
    env_path = Path(env_path)
    
    if not env_path.exists():
        print(f"✗ .env file not found at: {env_path}")
        return False
    
    # Read current content
    try:
        content = env_path.read_text()
    except Exception as e:
        print(f"✗ Error reading .env: {e}")
        return False
    
    # Check if API_KEY already exists
    lines = content.split('\n')
    new_lines = []
    found = False
    
    for line in lines:
        if line.startswith('API_KEY='):
            new_lines.append(f'API_KEY={api_key}')
            found = True
        else:
            new_lines.append(line)
    
    if not found:
        # Append new API_KEY
        if content and not content.endswith('\n'):
            new_lines.append('')
        new_lines.append(f'API_KEY={api_key}')
    
    # Write back
    try:
        env_path.write_text('\n'.join(new_lines))
        if found:
            print(f"✓ Updated existing API_KEY in .env")
        else:
            print(f"✓ Added API_KEY to .env")
        return True
    except Exception as e:
        print(f"✗ Error writing .env: {e}")
        return False


def main():
    parser = argparse.ArgumentParser(
        description='Generate a secure API key for Email API service',
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog='''
Examples:
  python generate-api-key.py
  python generate-api-key.py --hex
  python generate-api-key.py --length 64
  python generate-api-key.py --update-env
        '''
    )
    parser.add_argument('--hex', action='store_true', help='Output as hex instead of base64')
    parser.add_argument('--length', type=int, default=32, help='Key length in bytes (default: 32)')
    parser.add_argument('--update-env', action='store_true', help='Automatically update .env file')
    
    args = parser.parse_args()
    
    print("=" * 70)
    print("Email API - Secure API Key Generator")
    print("=" * 70)
    print()
    
    # Generate key
    api_key, format_type = generate_api_key(args.length, args.hex)
    
    print(f"✓ Generated API Key")
    print(f"  Format: {format_type}")
    print(f"  Length: {args.length} bytes")
    print()
    print("Your API Key:")
    print()
    print(f"\033[47m\033[30m{api_key}\033[0m")  # White background, black text
    print()
    
    # Copy to clipboard (try multiple methods)
    try:
        # Try pyperclip first
        try:
            import pyperclip
            pyperclip.copy(api_key)
            print("✓ Copied to clipboard!")
            print()
        except ImportError:
            # Try xclip (Linux)
            import subprocess
            try:
                process = subprocess.Popen(['xclip', '-selection', 'clipboard'], stdin=subprocess.PIPE)
                process.communicate(api_key.encode('utf-8'))
                print("✓ Copied to clipboard!")
                print()
            except FileNotFoundError:
                # Try xsel (Linux)
                try:
                    process = subprocess.Popen(['xsel', '-bi'], stdin=subprocess.PIPE)
                    process.communicate(api_key.encode('utf-8'))
                    print("✓ Copied to clipboard!")
                    print()
                except FileNotFoundError:
                    print("(Clipboard copy not available on this system)")
                    print()
    except Exception:
        print()
    
    # Update .env if requested
    if args.update_env:
        update_env_file(api_key)
        print()
    else:
        print("To add this key to .env:")
        print()
        print("Option 1: Run with --update-env flag:")
        print(f"  python generate-api-key.py --update-env")
        print()
        print("Option 2: Manually edit .env and add:")
        print(f"  API_KEY={api_key}")
        print()
    
    print("=" * 70)
    print("✓ API Key generation complete!")
    print("=" * 70)
    print()
    
    # Usage examples
    print("Usage Examples:")
    print()
    print("1. Test the API with curl:")
    print(f'   curl -H "X-API-Key: {api_key}" http://localhost:3000/health')
    print()
    print("2. Test with Python:")
    print(f"   import requests")
    print(f"   headers = {{'X-API-Key': '{api_key}'}}")
    print(f"   requests.get('http://localhost:3000/api/emails/inbox', headers=headers)")
    print()
    print("3. Test with Node.js:")
    print(f"   const axios = require('axios');")
    print(f"   axios.get('http://localhost:3000/api/emails/inbox', {{")
    print(f"     headers: {{ 'X-API-Key': '{api_key}' }}")
    print(f"   }});")
    print()


if __name__ == '__main__':
    main()
