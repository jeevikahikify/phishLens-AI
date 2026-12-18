import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import dotenv from 'dotenv';
import app from '../app.js';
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

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDB();
});

test('GET /api/health returns 200 and connected database status', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  const data = await res.json();

  assert.equal(res.status, 200);
  assert.equal(data.success, true);
  assert.equal(data.status, 'ok');
  assert.equal(data.database.state, 'connected');
  assert.equal(data.database.mode, 'in-memory-dev');
});

test('GET /api/unknown-route returns 404 JSON from centralized error handler', async () => {
  const res = await fetch(`${baseUrl}/api/unknown-route`);
  const data = await res.json();

  assert.equal(res.status, 404);
  assert.equal(data.success, false);
  assert.match(data.message, /Route not found/);
});
