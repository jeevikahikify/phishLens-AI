export const CLIENT_INPUT_LIMITS = {
  URL_MAX_LENGTH: 2048,
  MESSAGE_MAX_LENGTH: 10000,
};

/**
 * Validates a URL string on the client without ever opening or fetching it.
 */
export const validateUrlInput = (rawUrl) => {
  if (typeof rawUrl !== 'string') {
    return { valid: false, error: 'Please enter a valid URL.' };
  }

  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, error: 'URL input cannot be empty.' };
  }

  if (trimmed.length > CLIENT_INPUT_LIMITS.URL_MAX_LENGTH) {
    return {
      valid: false,
      error: `URL exceeds the maximum length of ${CLIENT_INPUT_LIMITS.URL_MAX_LENGTH} characters.`,
    };
  }

  if (/\s/.test(trimmed)) {
    return {
      valid: false,
      error: 'URLs cannot contain spaces or line breaks.',
    };
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      error: 'Invalid URL format. Include http:// or https:// (e.g., https://example.com).',
    };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return {
      valid: false,
      error: `Unsupported protocol "${parsed.protocol}". Only http:// and https:// URLs are supported.`,
    };
  }

  const host = parsed.hostname;
  const isIpv4 = /^(\d{1,3}\.){3}\d{1,3}$/.test(host);
  const isIpv6 = host.startsWith('[') && host.endsWith(']');
  const hasDomainDot = host.includes('.') && !host.startsWith('.') && !host.endsWith('.');

  if (!host || (!isIpv4 && !isIpv6 && !hasDomainDot && host !== 'localhost')) {
    return {
      valid: false,
      error: 'Invalid URL hostname. Provide a valid domain name or IP address.',
    };
  }

  return { valid: true, normalized: trimmed };
};

/**
 * Validates a pasted email or SMS message on the client.
 */
export const validateMessageInput = (rawMessage) => {
  if (typeof rawMessage !== 'string') {
    return { valid: false, error: 'Please enter a message to analyze.' };
  }

  const trimmed = rawMessage.trim();
  if (!trimmed) {
    return { valid: false, error: 'Message input cannot be empty.' };
  }

  if (trimmed.length > CLIENT_INPUT_LIMITS.MESSAGE_MAX_LENGTH) {
    return {
      valid: false,
      error: `Message exceeds the maximum length of ${CLIENT_INPUT_LIMITS.MESSAGE_MAX_LENGTH.toLocaleString()} characters.`,
    };
  }

  return { valid: true, normalized: trimmed };
};
