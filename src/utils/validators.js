// Email validation regex (basic pattern)
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email) {
    if (!email || typeof email !== 'string') {
        return {
            valid: false,
            error: 'Email must be a non-empty string'
        };
    }

    if (!EMAIL_REGEX.test(email)) {
        return {
            valid: false,
            error: 'Invalid email format'
        };
    }

    if (email.length > 254) {
        return {
            valid: false,
            error: 'Email too long (max 254 characters)'
        };
    }

    return {
        valid: true
    };
}

export function validateEmails(emails) {
    if (!Array.isArray(emails)) {
        return {
            valid: false,
            error: 'Must be array of emails'
        };
    }

    const results = emails.map(email => validateEmail(email));
    const invalid = results.find(r => !r.valid);

    if (invalid) {
        return invalid;
    }

    return {
        valid: true
    };
}

export function sanitizeHtml(html) {
    if (!html || typeof html !== 'string') {
        return '';
    }

    // Basic sanitization - remove script tags and event handlers
    return html
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .replace(/on\w+\s*=\s*["'][^"']*["']/gi, '');
}

export function validateSubject(subject) {
    if (!subject || typeof subject !== 'string') {
        return {
            valid: false,
            error: 'Subject must be a non-empty string'
        };
    }

    if (subject.length > 255) {
        return {
            valid: false,
            error: 'Subject too long (max 255 characters)'
        };
    }

    return {
        valid: true
    };
}

export function validateSendPayload(payload) {
    const errors = [];

    if (!payload.to) {
        errors.push('Missing recipient (to field)');
    } else {
        const toValidation = validateEmail(payload.to);
        if (!toValidation.valid) {
            errors.push(`Invalid recipient email: ${toValidation.error}`);
        }
    }

    if (!payload.subject) {
        errors.push('Missing subject');
    } else {
        const subjectValidation = validateSubject(payload.subject);
        if (!subjectValidation.valid) {
            errors.push(`Invalid subject: ${subjectValidation.error}`);
        }
    }

    if (!payload.html && !payload.text) {
        errors.push('Must provide either html or text content');
    }

    if (payload.html && typeof payload.html !== 'string') {
        errors.push('HTML must be a string');
    }

    if (payload.text && typeof payload.text !== 'string') {
        errors.push('Text must be a string');
    }

    return errors.length === 0 ?
        {
            valid: true
        } :
        {
            valid: false,
            errors
        };
}

export function validateReplyPayload(payload) {
    const errors = [];

    if (!payload.emailId) {
        errors.push('Missing emailId');
    }

    if (!payload.html && !payload.text) {
        errors.push('Must provide either html or text content');
    }

    return errors.length === 0 ?
        {
            valid: true
        } :
        {
            valid: false,
            errors
        };
}