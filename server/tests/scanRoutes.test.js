import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import app from '../app.js';
import Scan from '../models/Scan.js';
import { connectDB, disconnectDB } from '../config/db.js';

dotenv.config();

let server;
let baseUrl;

test.before(async () => {
  process.env.NODE_ENV = 'test';
  process.env.USE_IN_MEMORY_DB = 'true';
  await connectDB();

  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

test.beforeEach(async () => {
  await Scan.deleteMany({});
});

test.after(async () => {
  await Scan.deleteMany({});
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDB();
});

const postJson = async (path, body) => {
  const res = await fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return { status: res.status, data: await res.json() };
};

test('1. POST /api/scans/url saves a valid URL scan and ignores client-supplied score overrides', async () => {
  const { status, data } = await postJson('/api/scans/url', {
    url: 'http://192.168.1.45/paypal/login-verify.php',
    riskScore: 0,
    classification: 'Low Risk',
  });

  assert.equal(status, 201);
  assert.equal(data.success, true);
  assert.equal(data.message, 'Scan completed successfully');
  assert.equal(data.data.scan.type, 'url');
  assert.equal(data.data.scan.classification, 'High Risk');
  assert.ok(data.data.scan.riskScore >= 70);

  const count = await Scan.countDocuments();
  assert.equal(count, 1);
});

test('2. POST /api/scans/message saves a valid message scan', async () => {
  const { status, data } = await postJson('/api/scans/message', {
    message:
      'Urgent: your account has been suspended. Reply with your password immediately.',
  });

  assert.equal(status, 201);
  assert.equal(data.success, true);
  assert.equal(data.data.scan.type, 'message');
  assert.equal(data.data.scan.classification, 'High Risk');
  assert.ok(data.data.scan.indicators.length >= 3);
});

test('3. POST /api/scans/url returns 400 for an invalid URL', async () => {
  const { status, data } = await postJson('/api/scans/url', {
    url: 'not-a-valid-url',
  });

  assert.equal(status, 400);
  assert.equal(data.success, false);
  assert.match(data.message, /Invalid URL format/i);
});

test('4. POST /api/scans/message returns 400 for an empty message', async () => {
  const { status, data } = await postJson('/api/scans/message', {
    message: '   ',
  });

  assert.equal(status, 400);
  assert.equal(data.success, false);
  assert.match(data.message, /cannot be empty/i);
});

test('5 & 6. GET /api/scans returns all scans newest-first and supports pagination', async () => {
  const now = Date.now();
  await Scan.create([
    {
      type: 'url',
      input: 'https://example.com/1',
      riskScore: 0,
      classification: 'Low Risk',
      explanation: 'Safe 1',
      createdAt: new Date(now - 3000),
    },
    {
      type: 'url',
      input: 'https://bit.ly/verify-account',
      riskScore: 55,
      classification: 'Suspicious',
      explanation: 'Suspicious 2',
      createdAt: new Date(now - 2000),
    },
    {
      type: 'message',
      input: 'Hello team meeting at 3pm',
      riskScore: 0,
      classification: 'Low Risk',
      explanation: 'Safe 3',
      createdAt: new Date(now - 1000),
    },
  ]);

  const allRes = await fetch(`${baseUrl}/api/scans`);
  const allJson = await allRes.json();

  assert.equal(allRes.status, 200);
  assert.equal(allJson.success, true);
  assert.equal(allJson.data.scans.length, 3);
  assert.equal(allJson.data.scans[0].input, 'Hello team meeting at 3pm');

  const pageRes = await fetch(`${baseUrl}/api/scans?page=2&limit=2`);
  const pageJson = await pageRes.json();

  assert.equal(pageRes.status, 200);
  assert.equal(pageJson.data.scans.length, 1);
  assert.equal(pageJson.data.pagination.total, 3);
  assert.equal(pageJson.data.pagination.page, 2);
  assert.equal(pageJson.data.pagination.totalPages, 2);
  assert.equal(pageJson.data.pagination.hasPrevPage, true);
  assert.equal(pageJson.data.pagination.hasNextPage, false);

  const badPageRes = await fetch(`${baseUrl}/api/scans?page=0`);
  assert.equal(badPageRes.status, 400);
});

test('7 & 8. GET /api/scans supports filtering by type, classification, and search', async () => {
  await Scan.create([
    {
      type: 'url',
      input: 'https://docs.python.org',
      riskScore: 0,
      classification: 'Low Risk',
      explanation: 'Clean URL',
    },
    {
      type: 'url',
      input: 'https://bit.ly/verify-account',
      riskScore: 55,
      classification: 'Suspicious',
      explanation: 'Shortened URL',
    },
    {
      type: 'message',
      input: 'Urgent password reset required now',
      riskScore: 80,
      classification: 'High Risk',
      explanation: 'Credential harvesting',
    },
  ]);

  const urlTypeRes = await fetch(`${baseUrl}/api/scans?type=url`);
  const urlTypeJson = await urlTypeRes.json();
  assert.equal(urlTypeRes.status, 200);
  assert.equal(urlTypeJson.data.scans.length, 2);

  const highRiskRes = await fetch(`${baseUrl}/api/scans?classification=High%20Risk`);
  const highRiskJson = await highRiskRes.json();
  assert.equal(highRiskRes.status, 200);
  assert.equal(highRiskJson.data.scans.length, 1);
  assert.equal(highRiskJson.data.scans[0].type, 'message');

  const searchRes = await fetch(`${baseUrl}/api/scans?search=bit.ly`);
  const searchJson = await searchRes.json();
  assert.equal(searchRes.status, 200);
  assert.equal(searchJson.data.scans.length, 1);
  assert.equal(searchJson.data.scans[0].classification, 'Suspicious');
});

test('9. GET /api/scans/:id returns a scan by valid ObjectId', async () => {
  const created = await Scan.create({
    type: 'url',
    input: 'https://github.com',
    riskScore: 0,
    classification: 'Low Risk',
    explanation: 'No indicators found.',
  });

  const res = await fetch(`${baseUrl}/api/scans/${created._id}`);
  const json = await res.json();

  assert.equal(res.status, 200);
  assert.equal(json.success, true);
  assert.equal(json.data.scan.input, 'https://github.com');
});

test('10. GET /api/scans/:id returns 400 for invalid ObjectId', async () => {
  const res = await fetch(`${baseUrl}/api/scans/not-an-object-id`);
  const json = await res.json();

  assert.equal(res.status, 400);
  assert.equal(json.success, false);
  assert.match(json.message, /Invalid scan record ID/i);
});

test('11. GET /api/scans/:id returns 404 for nonexistent scan', async () => {
  const missingId = new mongoose.Types.ObjectId();
  const res = await fetch(`${baseUrl}/api/scans/${missingId}`);
  const json = await res.json();

  assert.equal(res.status, 404);
  assert.equal(json.success, false);
  assert.match(json.message, /not found/i);
});

test('12. DELETE /api/scans/:id deletes an existing scan', async () => {
  const created = await Scan.create({
    type: 'message',
    input: 'Test message to delete',
    riskScore: 0,
    classification: 'Low Risk',
    explanation: 'Safe',
  });

  const res = await fetch(`${baseUrl}/api/scans/${created._id}`, {
    method: 'DELETE',
  });
  const json = await res.json();

  assert.equal(res.status, 200);
  assert.equal(json.success, true);
  assert.equal(json.data.deletedId, String(created._id));

  const remaining = await Scan.findById(created._id);
  assert.equal(remaining, null);
});

test('13. DELETE /api/scans/:id returns 404 for nonexistent scan', async () => {
  const missingId = new mongoose.Types.ObjectId();
  const res = await fetch(`${baseUrl}/api/scans/${missingId}`, {
    method: 'DELETE',
  });
  const json = await res.json();

  assert.equal(res.status, 404);
  assert.equal(json.success, false);
  assert.match(json.message, /not found/i);
});

test('14. GET /api/scans/stats returns accurate aggregated dashboard statistics', async () => {
  await Scan.create([
    {
      type: 'url',
      input: 'https://github.com',
      riskScore: 0,
      classification: 'Low Risk',
      explanation: 'Safe',
    },
    {
      type: 'url',
      input: 'https://bit.ly/verify-account',
      riskScore: 55,
      classification: 'Suspicious',
      explanation: 'Suspicious',
    },
    {
      type: 'message',
      input: 'Reply with password urgently!',
      riskScore: 85,
      classification: 'High Risk',
      explanation: 'High risk',
    },
  ]);

  const res = await fetch(`${baseUrl}/api/scans/stats`);
  const json = await res.json();

  assert.equal(res.status, 200);
  assert.equal(json.success, true);
  assert.deepEqual(json.data.stats, {
    totalScans: 3,
    lowRiskScans: 1,
    suspiciousScans: 1,
    highRiskScans: 1,
    urlScans: 2,
    messageScans: 1,
  });
  assert.equal(json.data.recentScans.length, 3);
});

test('15. GET /api/health continues to work alongside scan routes', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  const json = await res.json();

  assert.equal(res.status, 200);
  assert.equal(json.success, true);
  assert.equal(json.status, 'ok');
});

test('Duplicate submission within 5 seconds reuses recent scan without creating duplicate DB row', async () => {
  const first = await postJson('/api/scans/url', {
    url: 'https://developer.mozilla.org/en-US/',
  });
  const second = await postJson('/api/scans/url', {
    url: 'https://developer.mozilla.org/en-US/',
  });

  assert.equal(first.status, 201);
  assert.equal(second.status, 200);
  assert.equal(first.data.data.scan._id, second.data.data.scan._id);
  assert.equal(await Scan.countDocuments(), 1);
});
