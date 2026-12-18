import net from 'node:net';
import {
  HEURISTIC_DISCLAIMER,
  buildRecommendations,
  calculateRiskScore,
  classifyRiskScore,
} from '../utils/riskScoring.js';
import { validateUrlInput } from '../utils/validators.js';

const URL_SHORTENERS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'ow.ly',
  'is.gd',
  'buff.ly',
  'rebrand.ly',
  'cutt.ly',
  'rb.gy',
  'shorturl.at',
  'tiny.cc',
]);

const SUSPICIOUS_TLDS = new Set([
  'tk',
  'ml',
  'ga',
  'cf',
  'gq',
  'xyz',
  'top',
  'click',
  'work',
  'zip',
  'mov',
  'support',
  'loan',
]);

const SUSPICIOUS_KEYWORDS = [
  'login',
  'signin',
  'verify',
  'secure',
  'update',
  'account',
  'password',
  'banking',
  'confirm',
  'suspend',
  'wallet',
  'webscr',
  'credential',
  'recover',
];

// Trusted root domains mapped to brand keywords so official URLs aren't flagged as impersonation
const BRAND_OFFICIAL_DOMAINS = {
  paypal: ['paypal.com'],
  microsoft: ['microsoft.com', 'live.com', 'office.com'],
  apple: ['apple.com', 'icloud.com'],
  amazon: ['amazon.com', 'amazon.in', 'aws.amazon.com'],
  google: ['google.com', 'accounts.google.com'],
  github: ['github.com'],
  netflix: ['netflix.com'],
  chase: ['chase.com'],
  linkedin: ['linkedin.com'],
};

const getRootDomain = (hostname) => {
  const parts = hostname.toLowerCase().split('.').filter(Boolean);
  if (parts.length <= 2) return hostname.toLowerCase();
  return parts.slice(-2).join('.');
};

/**
 * Performs static, rule-based phishing analysis on a URL string.
 * Security guarantee: Never opens, fetches, DNS-resolves, or connects to the URL.
 */
export const analyzeUrl = (rawUrl) => {
  const { normalizedUrl, parsedUrl } = validateUrlInput(rawUrl);
  const hostname = parsedUrl.hostname.toLowerCase();
  const bareHost = hostname.startsWith('[') && hostname.endsWith(']')
    ? hostname.slice(1, -1)
    : hostname;
  const fullLower = normalizedUrl.toLowerCase();
  const pathAndQuery = `${parsedUrl.pathname}${parsedUrl.search}`.toLowerCase();

  const indicators = [];

  // 1. Unencrypted HTTP scheme (+15)
  if (parsedUrl.protocol === 'http:') {
    indicators.push({
      code: 'INSECURE_HTTP',
      label: 'Unencrypted HTTP Connection',
      category: 'Transport Security',
      severity: 'medium',
      points: 15,
      explanation:
        'The link uses http:// instead of https://, meaning traffic is not encrypted in transit.',
    });
  }

  // 2. Direct IP address host (+35)
  const isIpHost = net.isIP(bareHost) !== 0;
  if (isIpHost) {
    indicators.push({
      code: 'IP_ADDRESS_HOST',
      label: 'IP Address Used Instead of Domain',
      category: 'Host Structure',
      severity: 'high',
      points: 35,
      explanation:
        'The URL points directly to a numeric IP address rather than a registered domain name, a common tactic to obscure ownership.',
    });
  }

  // 3. Known URL shortener (+30)
  const rootDomain = getRootDomain(hostname);
  if (!isIpHost && (URL_SHORTENERS.has(hostname) || URL_SHORTENERS.has(rootDomain))) {
    indicators.push({
      code: 'URL_SHORTENER',
      label: 'URL Shortener Service Detected',
      category: 'Destination Obfuscation',
      severity: 'medium',
      points: 30,
      explanation: `The domain "${hostname}" is a URL shortener that hides the final destination until clicked.`,
    });
  }

  // 4. '@' credential/redirect trick (+30)
  if (parsedUrl.username || parsedUrl.password || fullLower.includes('@')) {
    indicators.push({
      code: 'AT_SYMBOL_IN_URL',
      label: 'Misleading "@" Symbol in URL',
      category: 'Misleading Structure',
      severity: 'high',
      points: 30,
      explanation:
        'The URL contains an "@" character, which can make the text before "@" look like a trusted site while actually routing to the host after "@".',
    });
  }

  // 5. Punycode / IDN homograph check (+30)
  if (hostname.includes('xn--')) {
    indicators.push({
      code: 'PUNYCODE_HOMOGRAPH',
      label: 'Punycode (IDN) Domain Detected',
      category: 'Domain Spoofing',
      severity: 'high',
      points: 30,
      explanation:
        'The hostname uses "xn--" punycode encoding, which attackers sometimes use to impersonate well-known domains with lookalike characters.',
    });
  }

  // 6. High-risk / commonly abused TLD (+20)
  if (!isIpHost) {
    const tld = hostname.split('.').pop();
    if (tld && SUSPICIOUS_TLDS.has(tld)) {
      indicators.push({
        code: 'SUSPICIOUS_TLD',
        label: `Unusual or High-Abuse TLD (.${tld})`,
        category: 'Domain Reputation',
        severity: 'medium',
        points: 20,
        explanation: `The top-level domain ".${tld}" is frequently associated with disposable or phishing-related domains.`,
      });
    }
  }

  // 7. Excessive subdomains (+20)
  if (!isIpHost) {
    const labels = hostname.split('.').filter(Boolean);
    if (labels.length >= 4) {
      indicators.push({
        code: 'EXCESSIVE_SUBDOMAINS',
        label: 'Excessive Subdomain Nesting',
        category: 'Misleading Structure',
        severity: 'medium',
        points: 20,
        explanation: `The hostname contains ${labels.length} domain levels, which can be used to place familiar brand words ahead of an unrelated root domain.`,
      });
    }
  }

  // 8. Brand impersonation on unrelated domain (+25)
  const matchedBrands = Object.entries(BRAND_OFFICIAL_DOMAINS)
    .filter(([brand, officialDomains]) => {
      const mentionsBrand = hostname.includes(brand) || pathAndQuery.includes(brand);
      const isOfficial = officialDomains.some(
        (official) => hostname === official || hostname.endsWith(`.${official}`)
      );
      return mentionsBrand && !isOfficial;
    })
    .map(([brand]) => brand);

  if (matchedBrands.length > 0) {
    indicators.push({
      code: 'BRAND_IMPERSONATION',
      label: 'Brand Name on Unrelated Host',
      category: 'Impersonation',
      severity: 'high',
      points: 25,
      explanation: `The URL references "${matchedBrands.join(', ')}" outside of its official domain (${hostname}).`,
    });
  }

  // 9. Suspicious phishing keywords (+15 for 1 keyword, +25 for 2+ keywords)
  const matchedKeywords = SUSPICIOUS_KEYWORDS.filter(
    (keyword) => hostname.includes(keyword) || pathAndQuery.includes(keyword)
  );
  if (matchedKeywords.length >= 2) {
    indicators.push({
      code: 'SUSPICIOUS_KEYWORDS',
      label: 'Multiple Sensitive Action Keywords',
      category: 'Keyword Pattern',
      severity: 'high',
      points: 25,
      explanation: `The URL contains multiple account-related keywords (${matchedKeywords.slice(0, 5).join(', ')}), which are common in credential-harvesting links.`,
    });
  } else if (matchedKeywords.length === 1) {
    indicators.push({
      code: 'SUSPICIOUS_KEYWORDS',
      label: 'Sensitive Action Keyword in URL',
      category: 'Keyword Pattern',
      severity: 'low',
      points: 15,
      explanation: `The URL includes the keyword "${matchedKeywords[0]}". By itself this is common on legitimate login pages, so it only raises risk when combined with other indicators.`,
    });
  }

  // 10. Excessive encoding, double slashes in path, or many hyphens in hostname (+15)
  const encodedMatches = normalizedUrl.match(/%[0-9a-fA-F]{2}/g) || [];
  const hyphenCount = (hostname.match(/-/g) || []).length;
  const hasPathRedirectSlashes = parsedUrl.pathname.includes('//') || pathAndQuery.includes('http://') || pathAndQuery.includes('https://');

  if (encodedMatches.length >= 4 || hyphenCount >= 3 || hasPathRedirectSlashes) {
    indicators.push({
      code: 'OBFUSCATION_PATTERNS',
      label: 'Suspicious Encoding or Hyphenation',
      category: 'Obfuscation',
      severity: 'medium',
      points: 15,
      explanation:
        'The URL uses heavy percent-encoding, multiple hyphens in the domain, or embedded redirect patterns often used to disguise destinations.',
    });
  }

  // 11. Unusual URL length (+10)
  if (normalizedUrl.length > 100) {
    indicators.push({
      code: 'EXCESSIVE_URL_LENGTH',
      label: 'Unusually Long URL',
      category: 'Structure',
      severity: 'low',
      points: 10,
      explanation: `At ${normalizedUrl.length} characters, this URL is unusually long, which can hide the true domain on smaller screens.`,
    });
  }

  // 12. Non-standard port (+15)
  if (parsedUrl.port && parsedUrl.port !== '80' && parsedUrl.port !== '443') {
    indicators.push({
      code: 'NON_STANDARD_PORT',
      label: `Non-Standard Port (:${parsedUrl.port})`,
      category: 'Host Structure',
      severity: 'medium',
      points: 15,
      explanation: `The URL targets custom port :${parsedUrl.port} instead of standard web ports (80/443).`,
    });
  }

  const { riskScore, uniqueIndicators } = calculateRiskScore(indicators);
  const classification = classifyRiskScore(riskScore);

  const explanation =
    uniqueIndicators.length === 0
      ? `Static URL analysis of "${hostname}" found no common phishing structure or keyword indicators. Always confirm the destination before entering sensitive data.`
      : `Static URL analysis of "${hostname}" detected ${uniqueIndicators.length} indicator(s), resulting in a score of ${riskScore}/100 (${classification}).`;

  return {
    type: 'url',
    input: normalizedUrl,
    riskScore,
    classification,
    indicators: uniqueIndicators,
    explanation,
    recommendations: buildRecommendations(classification, 'url'),
    disclaimer: HEURISTIC_DISCLAIMER,
  };
};
