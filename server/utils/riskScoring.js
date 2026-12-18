/**
 * Shared heuristic risk-scoring thresholds, calculation, and disclaimer utilities.
 * Keeping scoring logic in one place guarantees consistent verdicts across URL and message scans.
 */

export const RISK_THRESHOLDS = {
  LOW_MAX: 29,
  SUSPICIOUS_MAX: 69,
  MAX_SCORE: 100,
};

export const RISK_CLASSIFICATIONS = {
  LOW: 'Low Risk',
  SUSPICIOUS: 'Suspicious',
  HIGH: 'High Risk',
};

export const HEURISTIC_DISCLAIMER =
  'Heuristic analysis evaluates observable structural and linguistic indicators only. A Low Risk score does not guarantee that a URL or message is safe, and detected indicators do not prove malicious intent.';

/**
 * Deduplicates indicators by their unique code, sums their weights,
 * and caps the total score between 0 and 100.
 */
export const calculateRiskScore = (indicators = []) => {
  const uniqueMap = new Map();

  for (const indicator of indicators) {
    if (!indicator || !indicator.code) continue;
    if (!uniqueMap.has(indicator.code)) {
      uniqueMap.set(indicator.code, indicator);
    }
  }

  const uniqueIndicators = Array.from(uniqueMap.values());
  const rawScore = uniqueIndicators.reduce((sum, item) => sum + (Number(item.points) || 0), 0);
  const riskScore = Math.min(RISK_THRESHOLDS.MAX_SCORE, Math.max(0, rawScore));

  return {
    riskScore,
    uniqueIndicators,
  };
};

/**
 * Maps a numeric 0-100 risk score to Low Risk, Suspicious, or High Risk.
 */
export const classifyRiskScore = (score) => {
  if (score <= RISK_THRESHOLDS.LOW_MAX) {
    return RISK_CLASSIFICATIONS.LOW;
  }
  if (score <= RISK_THRESHOLDS.SUSPICIOUS_MAX) {
    return RISK_CLASSIFICATIONS.SUSPICIOUS;
  }
  return RISK_CLASSIFICATIONS.HIGH;
};

/**
 * Generates practical next-step recommendations for users based on risk level.
 */
export const buildRecommendations = (classification, type) => {
  const target = type === 'url' ? 'link' : 'message';

  if (classification === RISK_CLASSIFICATIONS.HIGH) {
    return [
      `Do not click links, reply, or share credentials or payment details from this ${target}.`,
      'Navigate to the organization directly by typing its official domain in a new browser tab.',
      'If this arrived at work or school, report it to your IT or security team.',
    ];
  }

  if (classification === RISK_CLASSIFICATIONS.SUSPICIOUS) {
    return [
      `Treat this ${target} with caution until you independently verify who sent it.`,
      'Check the full domain name and sender address carefully for subtle misspellings.',
      'Verify any urgent request through an official phone number or app before taking action.',
    ];
  }

  return [
    `No major phishing patterns were detected in this ${target}, though heuristic checks are not a guarantee.`,
    'Still confirm you recognize the sender or destination domain before entering sensitive information.',
  ];
};
