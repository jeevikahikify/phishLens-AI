import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeUrl } from '../services/urlAnalyzer.js';
import { analyzeMessage } from '../services/messageAnalyzer.js';

test('URL Analyzer: normal safe URL scores Low Risk', () => {
  const result = analyzeUrl('https://developer.mozilla.org/en-US/docs/Web/JavaScript');

  assert.equal(result.type, 'url');
  assert.equal(result.classification, 'Low Risk');
  assert.equal(result.riskScore, 0);
  assert.equal(result.indicators.length, 0);
  assert.match(result.disclaimer, /does not guarantee/i);
});

test('URL Analyzer: suspicious URL (shortener + keywords) scores Suspicious (30-69)', () => {
  const result = analyzeUrl('https://bit.ly/verify-account-now');

  assert.equal(result.classification, 'Suspicious');
  assert.ok(result.riskScore >= 30 && result.riskScore <= 69);
  const codes = result.indicators.map((i) => i.code);
  assert.ok(codes.includes('URL_SHORTENER'));
  assert.ok(codes.includes('SUSPICIOUS_KEYWORDS'));
});

test('URL Analyzer: high-risk URL (HTTP + IP + brand + keywords) scores High Risk (70-100)', () => {
  const result = analyzeUrl('http://192.168.1.45/paypal/login-verify.php?token=123');

  assert.equal(result.classification, 'High Risk');
  assert.ok(result.riskScore >= 70 && result.riskScore <= 100);
  const codes = result.indicators.map((i) => i.code);
  assert.ok(codes.includes('INSECURE_HTTP'));
  assert.ok(codes.includes('IP_ADDRESS_HOST'));
  assert.ok(codes.includes('BRAND_IMPERSONATION'));
  assert.ok(codes.includes('SUSPICIOUS_KEYWORDS'));
});

test('URL Analyzer: invalid URL throws validation error safely', () => {
  assert.throws(() => analyzeUrl('not-a-valid-url'), (err) => err.statusCode === 400);
});

test('URL Analyzer: excessive score triggers cap at 100 without duplicate indicators', () => {
  const result = analyzeUrl(
    'http://paypal.com@secure.login.verify.xn--pple-43d.tk/update/password/confirm/recover?next=https://evil.com%20%20%20%20'
  );

  assert.equal(result.riskScore, 100);
  assert.equal(result.classification, 'High Risk');
  const codes = result.indicators.map((i) => i.code);
  assert.equal(codes.length, new Set(codes).size);
});

test('Message Analyzer: normal message scores Low Risk and single keyword does not over-escalate', () => {
  const normal = analyzeMessage('Hi team, our weekly engineering standup is at 10:00 AM tomorrow.');
  assert.equal(normal.classification, 'Low Risk');
  assert.equal(normal.riskScore, 0);

  const singleKeyword = analyzeMessage('Urgent: please share the meeting notes before noon.');
  assert.equal(singleKeyword.classification, 'Low Risk');
  assert.ok(singleKeyword.riskScore < 30);
});

test('Message Analyzer: urgent suspicious message scores Suspicious (30-69)', () => {
  const result = analyzeMessage(
    'Urgent action required: verify your account within 24 hours to prevent service interruption.'
  );

  assert.equal(result.classification, 'Suspicious');
  assert.ok(result.riskScore >= 30 && result.riskScore <= 69);
  const codes = result.indicators.map((i) => i.code);
  assert.ok(codes.includes('URGENCY_PRESSURE'));
  assert.ok(codes.includes('ACCOUNT_SUSPENSION'));
});

test('Message Analyzer: password request with urgency/threat scores High Risk', () => {
  const result = analyzeMessage(
    'Final notice: your account has been suspended due to unauthorized access. Reply with your password immediately to restore access.'
  );

  assert.equal(result.classification, 'High Risk');
  assert.ok(result.riskScore >= 70 && result.riskScore <= 100);
  const codes = result.indicators.map((i) => i.code);
  assert.ok(codes.includes('PASSWORD_REQUEST'));
  assert.ok(codes.includes('URGENCY_PRESSURE'));
  assert.ok(codes.includes('ACCOUNT_SUSPENSION'));
});

test('Message Analyzer: empty message throws validation error', () => {
  assert.throws(() => analyzeMessage('   '), (err) => err.statusCode === 400);
});

test('Message Analyzer: message containing suspicious or high-risk URL flags embedded link', () => {
  const result = analyzeMessage(
    'Please review your account update immediately here: https://bit.ly/verify-account-now'
  );

  const codes = result.indicators.map((i) => i.code);
  assert.ok(codes.includes('EMBEDDED_SUSPICIOUS_URL'));
  assert.ok(result.riskScore >= 30);
});
