import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import bcrypt from 'bcryptjs';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-test-secret-test-secret-123';
process.env.CLIENT_URL = 'http://localhost:5173';
// Behind a proxy that reports a different client address on every request (as seen behind a Vercel /api rewrite).
process.env.TRUST_PROXY = '1';

const EMAIL = 'owner@example.test';
const PASSWORD = 'correct-password-12345';

let mongod;
let server;
let baseUrl;
let mongoose;
let counter = 0;
const outbox = [];

const post = async (path, body) => {
  counter += 1;
  const res = await fetch(`${baseUrl}/api/v1${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': `203.0.113.${counter % 250}` },
    body: JSON.stringify(body),
  });
  return { status: res.status, body: await res.json().catch(() => null) };
};

before(async () => {
  mongod = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongod.getUri();
  const { connectDatabase } = await import('../src/config/db.js');
  const { createApp } = await import('../src/app.js');
  const { setMailSender } = await import('../src/modules/auth/mailer.js');
  const { AdminUser } = await import('../src/modules/auth/adminUser.model.js');
  mongoose = (await import('mongoose')).default;
  setMailSender(async (message) => outbox.push(message));
  await connectDatabase();
  await AdminUser.create({ email: EMAIL, passwordHash: await bcrypt.hash(PASSWORD, 10) });
  server = createApp().listen(0);
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  server?.close();
  await mongoose?.disconnect();
  await mongod?.stop();
});

describe('per-account rate limits (independent of client IP)', () => {
  it('locks login attempts for one account even when every request comes from a different IP', async () => {
    const statuses = [];
    for (let i = 0; i < 12; i += 1) statuses.push((await post('/auth/login', { email: EMAIL, password: 'wrong-password' })).status);
    assert.deepEqual(statuses.slice(0, 8), Array(8).fill(401));
    assert.ok(statuses.slice(8).every((s) => s === 429), `expected 429 after 8 failures, got ${statuses.join(',')}`);

    // Even the right password is refused while the account is locked.
    assert.equal((await post('/auth/login', { email: EMAIL, password: PASSWORD })).status, 429);
  });

  it('does not lock other accounts', async () => {
    const res = await post('/auth/login', { email: 'someone-else@example.test', password: 'wrong-password' });
    assert.equal(res.status, 401);
  });

  it('limits password-reset emails per account', async () => {
    const statuses = [];
    for (let i = 0; i < 5; i += 1) statuses.push((await post('/auth/forgot-password', { email: 'reset-target@example.test' })).status);
    assert.deepEqual(statuses, [200, 200, 200, 429, 429]);
  });
});
