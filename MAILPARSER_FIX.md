# Mailparser Stream Fix - April 16, 2026

## Problem
The Email API was crashing when trying to read emails with the error:
```
TypeError: input.once(...).pipe is not a function
    at module.exports (mailparser/lib/simple-parser.js:122:14)
```

## Root Cause
The `simpleParser` function from mailparser expects a **stream object**, not a message object directly. The node-imap library emits a `body` event that contains the actual stream.

**Incorrect:**
```javascript
simpleParser(msg, (err, parsed) => { ... });  // ❌ msg is not a stream
```

**Correct:**
```javascript
msg.on('body', (stream) => {
  simpleParser(stream, (err, parsed) => { ... });  // ✅ stream is the actual stream
});
```

## Solution
Modified `src/services/IMAPService.js` to properly handle the node-imap message stream:

1. **In `fetchEmails()` method:**
   - Changed from: `simpleParser(msg, ...)`
   - Changed to: `msg.on('body', (stream) => { simpleParser(stream, ...) })`

2. **In `getEmailMessage()` method:**
   - Applied the same fix for consistency

## Changes Made

### File: `src/services/IMAPService.js`

**Before (Line ~119):**
```javascript
f.on('message', (msg, seqno) => {
  simpleParser(msg, async (err, parsed) => {
    // ... parsing logic
  });
});
```

**After:**
```javascript
f.on('message', (msg, seqno) => {
  msg.on('body', (stream) => {
    simpleParser(stream, async (err, parsed) => {
      // ... parsing logic
    });
  });
});
```

## Test Results

### Before Fix
```
2026-04-16 11:44:59 [error] Uncaught Exception: input.once(...).pipe is not a function
2026-04-16 11:44:59 [error] TypeError: input.once(...).pipe is not a function
ELIFECYCLE  Command failed with exit code 1.
```

### After Fix
```
✅ SUCCESS - Inbox Retrieval Working!

Emails Retrieved: 9

Sample Emails:
  1. RE: Marin and Maskin- 1280 Mixer Tank Issue
  2. Videojet: Supporting Growth & Compliance in the Dairy Sector
  3. Re: Videojet: Supporting Growth & Compliance in the Dairy Sector
```

## Verification

Run the test to verify:
```bash
node test-final.js
```

Expected output:
- ✅ Server running without errors
- ✅ Inbox returns actual emails (count > 0)
- ✅ Email fields populated (from, subject, date, etc.)

## Technical Details

### Why This Matters
- **mailparser** is a robust email parsing library that expects Node.js streams
- **node-imap** emits message objects with a `body` event containing the stream
- The stream contains the raw email data that mailparser can parse
- Without the stream, mailparser cannot pipe the data through its parsing logic

### Stream Handling
```javascript
// node-imap message object structure:
msg.on('body', (stream) => {
  // stream is a readable stream containing the email data
  // This is what mailparser expects
});

msg.on('attributes', (attrs) => {
  // attrs contains metadata like flags, date, etc.
});
```

## Impact
- ✅ Email reading now works correctly
- ✅ All email fields are properly parsed
- ✅ No more crashes on inbox retrieval
- ✅ Server remains stable during email operations

## Files Modified
- `src/services/IMAPService.js` - Fixed stream handling in 2 methods

## Related Files
- `test-final.js` - Verification test
- `test-inbox-fix.js` - Alternative test
- `IMAP_FIX_SUMMARY.md` - Previous IMAP library fix documentation
