import {
  HEURISTIC_DISCLAIMER,
  buildRecommendations,
  calculateRiskScore,
  classifyRiskScore,
} from '../utils/riskScoring.js';
import { validateMessageInput } from '../utils/validators.js';
import { analyzeUrl } from './urlAnalyzer.js';

/**
 * Configurable rule definitions for message/email phishing analysis.
 * Individual rules use moderate weights so a single mild keyword does not
 * automatically classify a benign message as Suspicious or High Risk.
 */
export const MESSAGE_RULES = [
  {
    code: 'URGENCY_PRESSURE',
    label: 'Urgent or Threatening Language',
    category: 'Social Engineering',
    severity: 'medium',
    points: 20,
    patterns: [
      /\burgent(ly)?\b/i,
      /\bimmediately\b/i,
      /\bwithin\s+\d+\s*(hours?|hrs?|minutes?)\b/i,
      /\bact\s+now\b/i,
      /\bfinal\s+(notice|warning)\b/i,
      /\bexpires?\s+(today|soon)\b/i,
      /\baction\s+required\b/i,
      /\btime[- ]sensitive\b/i,
    ],
    explanation:
      'The message uses urgency or deadline pressure to push the reader into acting before verifying the request.',
  },
  {
    code: 'ACCOUNT_SUSPENSION',
    label: 'Account Suspension or Security Alert Claim',
    category: 'Fear Tactics',
    severity: 'medium',
    points: 20,
    patterns: [
      /\baccount\s+(has\s+been\s+|will\s+be\s+)?(suspended|locked|disabled|closed|terminated|restricted)\b/i,
      /\bunauthorized\s+(access|login|activity)\b/i,
      /\bunusual\s+(sign[- ]in|activity)\b/i,
      /\bverify\s+your\s+account\b/i,
      /\breactivate\s+your\s+account\b/i,
      /\baccount\s+compromised\b/i,
    ],
    explanation:
      'Claims of impending account suspension or unauthorized access are frequently used to trigger panic and hasty clicks.',
  },
  {
    code: 'PASSWORD_REQUEST',
    label: 'Password or Login Credential Request',
    category: 'Credential Harvesting',
    severity: 'high',
    points: 30,
    patterns: [
      /\b(enter|confirm|verify|send|reply\s+with|provide|share|update)\s+(your\s+)?(current\s+)?password\b/i,
      /\bpassword\s+(reset|verification|expired)\b/i,
      /\b(login|sign[- ]in)\s+credentials\b/i,
      /\busername\s+and\s+password\b/i,
      /\b(one[- ]time\s+passcode|otp|verification\s+code|pin\s+number)\b/i,
    ],
    explanation:
      'The message asks for passwords, login credentials, or one-time security codes. Legitimate services rarely ask for passwords or OTPs via messages.',
  },
  {
    code: 'SENSITIVE_INFO_REQUEST',
    label: 'Sensitive Personal or Financial Data Request',
    category: 'Data Harvesting',
    severity: 'high',
    points: 25,
    patterns: [
      /\b(social\s+security|ssn)\b/i,
      /\b(credit\s+card|debit\s+card|cvv|card\s+number)\b/i,
      /\b(bank\s+account|routing\s+number|iban)\b/i,
      /\b(date\s+of\s+birth|tax\s+id|passport\s+number)\b/i,
      /\bverify\s+your\s+identity\b/i,
    ],
    explanation:
      'The message solicits highly sensitive identity or financial details that could enable identity theft or fraud.',
  },
  {
    code: 'PAYMENT_PRESSURE',
    label: 'Financial or Payment Pressure',
    category: 'Financial Fraud',
    severity: 'high',
    points: 25,
    patterns: [
      /\b(wire\s+transfer|gift\s+cards?|bitcoin|crypto\s+wallet)\b/i,
      /\b(overdue\s+invoice|pending\s+payment|pay\s+immediately)\b/i,
      /\b(processing\s+fee|release\s+funds|claim\s+your\s+prize|refund\s+waiting)\b/i,
      /\bupdate\s+(your\s+)?(billing|payment)\s+(details|info|information|method)\b/i,
    ],
    explanation:
      'The message urges immediate payment, billing updates, or untraceable payment methods like gift cards or cryptocurrency.',
  },
  {
    code: 'IMPERSONATION_CUES',
    label: 'Generic Greeting or Authority Impersonation',
    category: 'Impersonation',
    severity: 'low',
    points: 15,
    patterns: [
      /\bdear\s+(valued\s+)?(customer|user|member|client)\b/i,
      /\b(it\s+helpdesk|security\s+department|billing\s+team|customer\s+support\s+team)\b/i,
      /\b(paypal|microsoft|apple|amazon|irs)\s+(security|support|team)\b/i,
    ],
    explanation:
      'The message uses generic salutations or broad authority titles common in mass phishing templates.',
  },
];

const URL_EXTRACT_REGEX = /https?:\/\/[^\s<>"'`]+/gi;

const extractUniqueUrls = (text) => {
  const matches = text.match(URL_EXTRACT_REGEX) || [];
  const cleaned = matches.map((raw) => raw.replace(/[.,);:\]!?]+$/, ''));
  return Array.from(new Set(cleaned));
};

/**
 * Performs static, rule-based phishing analysis on an email or text message.
 * Also inspects any embedded URL strings without ever visiting them.
 */
export const analyzeMessage = (rawMessage) => {
  const message = validateMessageInput(rawMessage);
  const indicators = [];

  // 1. Evaluate configurable linguistic & social-engineering rules
  for (const rule of MESSAGE_RULES) {
    const matched = rule.patterns.some((regex) => regex.test(message));
    if (matched) {
      indicators.push({
        code: rule.code,
        label: rule.label,
        category: rule.category,
        severity: rule.severity,
        points: rule.points,
        explanation: rule.explanation,
      });
    }
  }

  // 2. Extract and statically inspect any embedded URLs
  const extractedUrls = extractUniqueUrls(message);
  let highestUrlScore = 0;
  let flaggedUrl = null;
  let malformedUrlDetected = false;

  for (const url of extractedUrls) {
    try {
      const urlResult = analyzeUrl(url);
      if (urlResult.riskScore > highestUrlScore) {
        highestUrlScore = urlResult.riskScore;
        flaggedUrl = urlResult;
      }
    } catch {
      malformedUrlDetected = true;
    }
  }

  if (flaggedUrl && highestUrlScore >= 70) {
    indicators.push({
      code: 'EMBEDDED_HIGH_RISK_URL',
      label: 'High-Risk Link Embedded in Message',
      category: 'Suspicious Link',
      severity: 'high',
      points: 35,
      explanation: `Embedded link "${flaggedUrl.input}" scored ${flaggedUrl.riskScore}/100 on URL checks (${flaggedUrl.indicators.map((i) => i.label).join('; ')}).`,
    });
  } else if (flaggedUrl && highestUrlScore >= 30) {
    indicators.push({
      code: 'EMBEDDED_SUSPICIOUS_URL',
      label: 'Suspicious Link Embedded in Message',
      category: 'Suspicious Link',
      severity: 'medium',
      points: 20,
      explanation: `Embedded link "${flaggedUrl.input}" scored ${flaggedUrl.riskScore}/100 on URL checks (${flaggedUrl.indicators.map((i) => i.label).join('; ')}).`,
    });
  } else if (malformedUrlDetected) {
    indicators.push({
      code: 'MALFORMED_EMBEDDED_URL',
      label: 'Malformed Link Inside Message',
      category: 'Suspicious Link',
      severity: 'medium',
      points: 15,
      explanation:
        'The message contains a link with an irregular or malformed URL structure.',
    });
  }

  const { riskScore, uniqueIndicators } = calculateRiskScore(indicators);
  const classification = classifyRiskScore(riskScore);

  const explanation =
    uniqueIndicators.length === 0
      ? 'Static message analysis found no common phishing indicators such as credential requests, urgency pressure, or suspicious links. Still verify unexpected senders.'
      : `Static message analysis detected ${uniqueIndicators.length} indicator(s), resulting in a score of ${riskScore}/100 (${classification}).`;

  return {
    type: 'message',
    input: message,
    riskScore,
    classification,
    indicators: uniqueIndicators,
    explanation,
    recommendations: buildRecommendations(classification, 'message'),
    disclaimer: HEURISTIC_DISCLAIMER,
  };
};
