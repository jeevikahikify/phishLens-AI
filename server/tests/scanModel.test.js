import test from 'node:test';
import assert from 'node:assert/strict';
import dotenv from 'dotenv';
import Scan from '../models/Scan.js';
import { connectDB, disconnectDB } from '../config/db.js';
import { analyzeUrl } from '../services/urlAnalyzer.js';

dotenv.config();

test.before(async () => {
  process.env.NODE_ENV = 'test';
  process.env.USE_IN_MEMORY_DB = 'true';
  await connectDB();
});

test.after(async () => {
  await Scan.deleteMany({});
  await disconnectDB();
});

test('Scan model saves a valid analyzed scan with createdAt timestamp', async () => {
  const analysis = analyzeUrl('https://bit.ly/verify-account-now');
  const saved = await Scan.create(analysis);

  assert.ok(saved._id);
  assert.equal(saved.type, 'url');
  assert.equal(saved.classification, 'Suspicious');
  assert.ok(saved.createdAt instanceof Date);
});

test('Scan model rejects empty input, invalid type, and out-of-range riskScore', async () => {
  await assert.rejects(
    Scan.create({
      type: 'url',
      input: '   ',
      riskScore: 10,
      classification: 'Low Risk',
      explanation: 'Test',
    }),
    (err) => err.name === 'ValidationError'
  );

  await assert.rejects(
    Scan.create({
      type: 'file',
      input: 'test.exe',
      riskScore: 10,
      classification: 'Low Risk',
      explanation: 'Test',
    }),
    (err) => err.name === 'ValidationError'
  );

  await assert.rejects(
    Scan.create({
      type: 'url',
      input: 'https://example.com',
      riskScore: 150,
      classification: 'High Risk',
      explanation: 'Test',
    }),
    (err) => err.name === 'ValidationError'
  );
});
