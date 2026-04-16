import logger from './logger.js';

/**
 * Retry function with exponential backoff
 * @param {Function} fn - Async function to retry
 * @param {number} maxRetries - Maximum number of retries (default: 3)
 * @param {number} initialDelayMs - Initial delay in milliseconds (default: 1000)
 * @param {Function} shouldRetry - Function to determine if error is retryable (default: all errors)
 * @returns {Promise} Result of the function
 */
export async function retryWithBackoff(
    fn,
    maxRetries = 3,
    initialDelayMs = 1000,
    shouldRetry = (error) => true
) {
    let lastError;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
            return await fn();
        } catch (error) {
            lastError = error;

            if (attempt === maxRetries || !shouldRetry(error)) {
                logger.error(`Failed after ${attempt + 1} attempt(s): ${error.message}`);
                throw error;
            }

            const delayMs = initialDelayMs * Math.pow(2, attempt);
            logger.warn(
                `Attempt ${attempt + 1}/${maxRetries + 1} failed: ${error.message}. ` +
                `Retrying in ${delayMs}ms...`
            );

            await new Promise(resolve => setTimeout(resolve, delayMs));
        }
    }
}

/**
 * Determine if an error is retryable based on error type/code
 */
export function isRetryableError(error) {
    const retryableCodes = [
        'ETIMEDOUT', // Network timeout
        'ECONNREFUSED', // Connection refused
        'ECONNRESET', // Connection reset
        'EHOSTUNREACH', // Host unreachable
        'ENETUNREACH', // Network unreachable
        'ENOTFOUND' // DNS lookup failure
    ];

    if (retryableCodes.includes(error.code)) {
        return true;
    }

    // Retry on specific messages
    const retryableMessages = [
        'timeout',
        'ECONNRESET',
        'EHOSTUNREACH',
        'ENETUNREACH',
        'temporarily unavailable'
    ];

    return retryableMessages.some(msg =>
        error.message.toLowerCase().includes(msg)
    );
}

/**
 * Timeout wrapper for promises
 */
export function withTimeout(promise, timeoutMs = 30000) {
    return Promise.race([
        promise,
        new Promise((_, reject) =>
            setTimeout(
                () => reject(new Error(`Operation timeout after ${timeoutMs}ms`)),
                timeoutMs
            )
        )
    ]);
}