#!/usr/bin/env node

/**
 * Email API - Generate Secure API Key
 * Usage: node generate-api-key.js [--hex] [--length 32] [--update-env]
 * 
 * This script generates a cryptographically secure API key for your Email API service.
 */

import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

// Parse command line arguments
const args = process.argv.slice(2);
let useHex = false;
let length = 32;
let updateEnv = false;

for (const arg of args) {
    if (arg === '--hex') {
        useHex = true;
    } else if (arg === '--update-env') {
        updateEnv = true;
    } else if (arg.startsWith('--length')) {
        const parts = arg.split('=');
        length = parseInt(parts[1] || 32);
    }
}

/**
 * Generate a secure random API key
 */
function generateApiKey(byteLength = 32, hex = false) {
    const randomBytes = crypto.randomBytes(byteLength);

    if (hex) {
        return randomBytes.toString('hex').toUpperCase();
    } else {
        return randomBytes.toString('base64');
    }
}

/**
 * Update or create .env file with the API key
 */
function updateEnvFile(apiKey, envPath = '.env') {
    try {
        let content = '';

        if (fs.existsSync(envPath)) {
            content = fs.readFileSync(envPath, 'utf-8');
        }

        // Check if API_KEY already exists
        const apiKeyRegex = /^API_KEY\s*=.*/m;

        if (apiKeyRegex.test(content)) {
            // Replace existing API_KEY
            content = content.replace(apiKeyRegex, `API_KEY=${apiKey}`);
            console.log('✓ Updated existing API_KEY in .env');
        } else {
            // Append new API_KEY
            if (content && !content.endsWith('\n')) {
                content += '\n';
            }
            content += `API_KEY=${apiKey}`;
            console.log('✓ Added API_KEY to .env');
        }

        // Write back
        fs.writeFileSync(envPath, content);
        return true;
    } catch (error) {
        console.error(`✗ Error updating .env: ${error.message}`);
        return false;
    }
}

/**
 * Main function
 */
function main() {
    const formatType = useHex ? 'HEX' : 'Base64';
    const apiKey = generateApiKey(length, useHex);

    console.log('\x1b[36m' + '='.repeat(70) + '\x1b[0m');
    console.log('\x1b[36mEmail API - Secure API Key Generator\x1b[0m');
    console.log('\x1b[36m' + '='.repeat(70) + '\x1b[0m');
    console.log('');

    console.log('\x1b[32m✓ Generated API Key\x1b[0m');
    console.log(`\x1b[90m  Format: ${formatType}\x1b[0m`);
    console.log(`\x1b[90m  Length: ${length} bytes\x1b[0m`);
    console.log('');

    console.log('Your API Key:');
    console.log('');
    console.log('\x1b[47m\x1b[30m' + apiKey + '\x1b[0m'); // White background, black text
    console.log('');

    // Try to copy to clipboard
    try {
        const clipboardy = require('clipboardy');
        clipboardy.writeSync(apiKey);
        console.log('\x1b[32m✓ Copied to clipboard!\x1b[0m');
        console.log('');
    } catch (error) {
        // Clipboard not available, that's okay
    }

    // Update .env if requested
    if (updateEnv) {
        updateEnvFile(apiKey);
        console.log('');
    } else {
        console.log('To add this key to .env:');
        console.log('');
        console.log('Option 1: Run with --update-env flag:');
        console.log('  node generate-api-key.js --update-env');
        console.log('');
        console.log('Option 2: Manually edit .env and add:');
        console.log(`  API_KEY=${apiKey}`);
        console.log('');
    }

    console.log('\x1b[36m' + '='.repeat(70) + '\x1b[0m');
    console.log('\x1b[32m✓ API Key generation complete!\x1b[0m');
    console.log('\x1b[36m' + '='.repeat(70) + '\x1b[0m');
    console.log('');

    // Usage examples
    console.log('Usage Examples:');
    console.log('');
    console.log('1. Test the API with curl:');
    console.log(`   curl -H "X-API-Key: ${apiKey}" http://localhost:3000/health`);
    console.log('');
    console.log('2. Test with Node.js (axios):');
    console.log('   const axios = require("axios");');
    console.log('   axios.get("http://localhost:3000/api/emails/inbox", {');
    console.log(`     headers: { "X-API-Key": "${apiKey}" }`);
    console.log('   });');
    console.log('');
    console.log('3. Test with Python:');
    console.log('   import requests');
    console.log(`   headers = {"X-API-Key": "${apiKey}"}`);
    console.log('   requests.get("http://localhost:3000/api/emails/inbox", headers=headers)');
    console.log('');
}

// Run main function
main();