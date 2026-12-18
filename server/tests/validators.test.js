import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INPUT_LIMITS,
  validateMessageInput,
  validateScanType,
  validateUrlInput,
} from '../utils/validators.js';
import {
  calculateRiskScore,
  classifyRiskScore,
} from '../utils/riskScoring.js';

test('validateUrlInput accepts valid https and http URLs', () => {
  const { normalizedUrl, parsedUrl } = validateUrlInput('  https://github.com/openai/node  ');
  assert.equal(normalizedUrl, 'https://github.com/openai/node');
  assert.equal(parsedUrl.hostname, 'github.com');
});

test('validateUrlInput rejects empty, malformed, oversized, and unsupported URLs', () => {
  assert.throws(() => validateUrlInput(''), /cannot be empty/i);
  assert.throws(() => validateUrlInput('   '), /cannot be empty/i);
  assert.throws(() => validateUrlInput(null), /must be a text string/i);
  assert.throws(() => validateUrlInput('not-a-valid-url'), /Invalid URL format/i);
  assert.throws(() => validateUrlInput('https://bad url.com'), /cannot contain spaces/i);
  assert.throws(() => validateUrlInput('ftp://example.com/file'), /Unsupported URL protocol/i);
  assert.throws(() => validateUrlInput('https://localhostless'), /valid domain or IP/i);

  const tooLong = `https://example.com/${'a'.repeat(INPUT_LIMITS.URL_MAX_LENGTH)}`;
  assert.throws(() => validateUrlInput(tooLong), /exceeds maximum allowed length/i);
});

test('validateMessageInput rejects empty, non-string, and oversized messages', () => {
  assert.throws(() => validateMessageInput(''), /cannot be empty/i);
  assert.throws(() => validateMessageInput('   \n\t  '), /cannot be empty/i);
  assert.throws(() => validateMessageInput(12345), /must be a text string/i);

  const tooLong = 'x'.repeat(INPUT_LIMITS.MESSAGE_MAX_LENGTH + 1);
  assert.throws(() => validateMessageInput(tooLong), /exceeds maximum allowed length/i);

  assert.equal(validateMessageInput('  Hello team  '), 'Hello team');
});

test('validateScanType accepts url/message and rejects unsupported types', () => {
  assert.equal(validateScanType('URL'), 'url');
  assert.equal(validateScanType('message'), 'message');
  assert.throws(() => validateScanType('pdf'), /Unsupported scan type/i);
});

test('riskScoring enforces exact thresholds (0-29, 30-69, 70-100), deduplication, and 100 cap', () => {
  assert.equal(classifyRiskScore(0), 'Low Risk');
  assert.equal(classifyRiskScore(29), 'Low Risk');
  assert.equal(classifyRiskScore(30), 'Suspicious');
  assert.equal(classifyRiskScore(69), 'Suspicious');
  assert.equal(classifyRiskScore(70), 'High Risk');
  assert.equal(classifyRiskScore(100), 'High Risk');

  const { riskScore, uniqueIndicators } = calculateRiskScore([
    { code: 'RULE_A', points: 60 },
    { code: 'RULE_A', points: 60 }, // duplicate should be ignored
    { code: 'RULE_B', points: 70 },
  ]);

  assert.equal(uniqueIndicators.length, 2);
  assert.equal(riskScore, 100);
});
