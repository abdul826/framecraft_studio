import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { after, before, describe, it } from 'node:test';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-test-secret-test-secret-123';
process.env.CLIENT_URL = 'http://localhost:5173';
process.env.CLOUDINARY_CLOUD_NAME = '';
process.env.CLOUDINARY_API_KEY = '';
process.env.CLOUDINARY_API_SECRET = '';

const EMAIL = 'owner@example.test';
const OLD_PASSWORD = 'old-password-12345';
const NEW_PASSWORD = 'brand-new-password-678';

let mongod;
let server;
let baseUrl;
let mongoose;
let AdminUser;
const outbox = [];

async function api(method, path, body, cookie = '') {
  const res = await fetch(`${baseUrl}/api/v1${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const setCookie = res.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
  return { status: res.status, body: await res.json().catch(() => null), cookie: setCookie };
}

async function waitForMail(count) {
  for (let i = 0; i < 50 && outbox.length < count; i += 1) await new Promise((r) => setTimeout(r, 20));
  return outbox[count - 1];
}

const tokenFromMail = (mail) => new URL(mail.text.match(/https?:\/\/\S+/)[0]).searchParams.get('token');

// Mirrors the server's per-user reset key derivation to craft otherwise-valid tokens.
const resetKey = (hash) => crypto.createHmac('sha256', process.env.JWT_SECRET).update(`reset:${hash}`).digest('hex');

before(async () => {
  mongod = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongod.getUri();
  const { connectDatabase } = await import('../src/config/db.js');
  const { createApp } = await import('../src/app.js');
  const { setMailSender } = await import('../src/modules/auth/mailer.js');
  mongoose = (await import('mongoose')).default;
  AdminUser = (await import('../src/modules/auth/adminUser.model.js')).AdminUser;
  setMailSender(async (message) => {
    outbox.push(message);
  });
  await connectDatabase();
  await AdminUser.create({ email: EMAIL, passwordHash: await bcrypt.hash(OLD_PASSWORD, 10) });
  server = createApp().listen(0);
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  server?.close();
  await mongoose?.disconnect();
  await mongod?.stop();
});

describe('forgot / reset password', () => {
  let firstToken;

  it('responds identically for known and unknown emails, and only mails real admins', async () => {
    const unknown = await api('POST', '/auth/forgot-password', { email: 'nobody@example.test' });
    const known = await api('POST', '/auth/forgot-password', { email: EMAIL });
    assert.equal(unknown.status, 200);
    assert.equal(known.status, 200);
    assert.deepEqual(unknown.body, known.body);

    const mail = await waitForMail(1);
    assert.equal(outbox.length, 1);
    assert.equal(mail.to, EMAIL);
    assert.match(mail.text, /\/admin\/reset-password\?token=/);
    firstToken = tokenFromMail(mail);
    assert.ok(firstToken.split('.').length === 3, 'token is a JWT');
  });

  it('validates the email format', async () => {
    assert.equal((await api('POST', '/auth/forgot-password', { email: 'not-an-email' })).status, 400);
  });

  it('rejects garbage, forged, expired and weak-password reset attempts', async () => {
    const admin = await AdminUser.findOne({ email: EMAIL }).select('+passwordHash');
    const forgedWithSessionSecret = jwt.sign({ sub: String(admin._id), purpose: 'password-reset' }, process.env.JWT_SECRET, { expiresIn: '10m' });
    const expired = jwt.sign({ sub: String(admin._id), purpose: 'password-reset' }, resetKey(admin.passwordHash), { expiresIn: -10 });
    const wrongPurpose = jwt.sign({ sub: String(admin._id), purpose: 'login' }, resetKey(admin.passwordHash), { expiresIn: '10m' });

    for (const token of ['x'.repeat(40), forgedWithSessionSecret, expired, wrongPurpose]) {
      const res = await api('POST', '/auth/reset-password', { token, password: NEW_PASSWORD });
      assert.equal(res.status, 400);
      assert.equal(res.body.error.code, 'BAD_REQUEST');
    }
    const weak = await api('POST', '/auth/reset-password', { token: firstToken, password: 'short' });
    assert.equal(weak.status, 400);
    assert.equal(weak.body.error.code, 'VALIDATION_ERROR');
  });

  it('resets the password once, ends old sessions and kills the link', async () => {
    const before = await api('POST', '/auth/login', { email: EMAIL, password: OLD_PASSWORD });
    assert.equal(before.status, 200);
    const oldSession = before.cookie;
    assert.equal((await api('GET', '/auth/me', undefined, oldSession)).status, 200);

    // Make sure the session's iat is strictly earlier than the password change.
    await new Promise((r) => setTimeout(r, 1100));
    const reset = await api('POST', '/auth/reset-password', { token: firstToken, password: NEW_PASSWORD });
    assert.equal(reset.status, 200);

    assert.equal((await api('POST', '/auth/login', { email: EMAIL, password: OLD_PASSWORD })).status, 401);
    const fresh = await api('POST', '/auth/login', { email: EMAIL, password: NEW_PASSWORD });
    assert.equal(fresh.status, 200);
    assert.equal((await api('GET', '/auth/me', undefined, fresh.cookie)).status, 200);
    assert.equal((await api('GET', '/auth/me', undefined, oldSession)).status, 401, 'old session must be revoked');

    const reuse = await api('POST', '/auth/reset-password', { token: firstToken, password: 'another-password-999' });
    assert.equal(reuse.status, 400, 'reset link is single-use');
  });

  it('refuses to reuse the current password', async () => {
    await api('POST', '/auth/forgot-password', { email: EMAIL });
    const mail = await waitForMail(2);
    const res = await api('POST', '/auth/reset-password', { token: tokenFromMail(mail), password: NEW_PASSWORD });
    assert.equal(res.status, 400);
    assert.equal(res.body.error.code, 'VALIDATION_ERROR');
  });
});
