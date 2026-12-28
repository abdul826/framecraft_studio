import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-test-secret-test-secret-123';

const { env } = await import('../src/config/env.js');
const { sendPasswordResetEmail, setMailSender } = await import('../src/modules/auth/mailer.js');

const realFetch = globalThis.fetch;
const calls = [];

function stubFetch(status = 200, body = '{}') {
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options, body: JSON.parse(options.body) });
    return new Response(body, { status });
  };
}

const send = () => sendPasswordResetEmail({ to: 'admin@example.test', link: 'https://app.example/admin/reset-password?token=abc', minutes: 30 });

afterEach(() => {
  globalThis.fetch = realFetch;
  calls.length = 0;
  setMailSender(null);
});

describe('mail providers (switch by environment only)', () => {
  it('sends through the Resend HTTPS API', async () => {
    Object.assign(env.mail, { provider: 'resend', resendApiKey: 're_test_key', from: 'FrameCraft <onboarding@resend.dev>' });
    stubFetch();
    await send();
    assert.equal(calls[0].url, 'https://api.resend.com/emails');
    assert.equal(calls[0].options.headers.Authorization, 'Bearer re_test_key');
    assert.deepEqual(calls[0].body.to, ['admin@example.test']);
    assert.equal(calls[0].body.from, 'FrameCraft <onboarding@resend.dev>');
    assert.ok(calls[0].body.text.includes('reset-password?token=abc'));
  });

  it('sends through the Brevo HTTPS API and parses "Name <address>"', async () => {
    Object.assign(env.mail, { provider: 'brevo', brevoApiKey: 'xkeysib-test', from: 'FrameCraft Studio <owner@example.test>' });
    stubFetch(201);
    await send();
    assert.equal(calls[0].url, 'https://api.brevo.com/v3/smtp/email');
    assert.equal(calls[0].options.headers['api-key'], 'xkeysib-test');
    assert.deepEqual(calls[0].body.sender, { name: 'FrameCraft Studio', email: 'owner@example.test' });
    assert.deepEqual(calls[0].body.to, [{ email: 'admin@example.test' }]);
  });

  it('surfaces provider errors without leaking the API key', async () => {
    Object.assign(env.mail, { provider: 'resend', resendApiKey: 're_secret_value', from: 'a@example.test' });
    stubFetch(403, '{"message":"domain not verified"}');
    await assert.rejects(send, (err) => {
      assert.match(err.message, /HTTP 403/);
      assert.equal(err.message.includes('re_secret_value'), false);
      return true;
    });
  });

  it('falls back to a console message in development when nothing is configured', async () => {
    Object.assign(env.mail, { provider: 'resend', resendApiKey: '', from: '' });
    stubFetch();
    await send();
    assert.equal(calls.length, 0);
  });
});
