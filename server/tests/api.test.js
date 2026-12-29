import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import bcrypt from 'bcryptjs';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-test-secret-test-secret-123';
process.env.CLIENT_URL = 'http://localhost:5173';
process.env.CLOUDINARY_CLOUD_NAME = '';
process.env.CLOUDINARY_API_KEY = '';
process.env.CLOUDINARY_API_SECRET = '';

let mongod;
let server;
let baseUrl;
let mongoose;
let models;

// Minimal cookie-aware client that echoes the CSRF cookie like the SPA does.
function createClient() {
  const jar = new Map();
  async function request(method, path, body, { csrf = true } = {}) {
    const headers = { 'Content-Type': 'application/json' };
    headers.Cookie = [...jar].map(([k, v]) => `${k}=${v}`).join('; ');
    if (csrf && jar.has('fc_csrf')) headers['X-CSRF-Token'] = jar.get('fc_csrf');
    const res = await fetch(`${baseUrl}/api/v1${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    for (const line of res.headers.getSetCookie()) {
      const [pair] = line.split(';');
      const [name, ...rest] = pair.split('=');
      const value = rest.join('=');
      if (value) jar.set(name, value);
      else jar.delete(name);
    }
    const json = await res.json().catch(() => null);
    return { status: res.status, body: json };
  }
  return { request, jar };
}

before(async () => {
  mongod = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongod.getUri();

  const { connectDatabase } = await import('../src/config/db.js');
  const { createApp } = await import('../src/app.js');
  mongoose = (await import('mongoose')).default;
  models = {
    AdminUser: (await import('../src/modules/auth/adminUser.model.js')).AdminUser,
    MediaAsset: (await import('../src/modules/media/mediaAsset.model.js')).MediaAsset,
  };
  await connectDatabase();
  await models.AdminUser.create({
    email: 'owner@example.test',
    passwordHash: await bcrypt.hash('correct-horse-battery', 10),
  });

  server = createApp().listen(0);
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  server?.close();
  await mongoose?.disconnect();
  await mongod?.stop();
});

describe('public + auth boundaries', () => {
  it('serves the health endpoint', async () => {
    const { status, body } = await createClient().request('GET', '/health');
    assert.equal(status, 200);
    assert.equal(body.data.status, 'ok');
    assert.equal(body.data.database, 'connected');
  });

  it('marks auth responses as non-cacheable', async () => {
    const login = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'nobody@example.test', password: 'x' }),
    });
    assert.equal(login.headers.get('cache-control'), 'no-store');
    const me = await fetch(`${baseUrl}/api/v1/auth/me`);
    assert.equal(me.headers.get('cache-control'), 'no-store');
  });

  it('rejects unauthenticated admin access', async () => {
    const { request } = createClient();
    for (const path of ['/admin/projects', '/admin/categories', '/admin/site', '/admin/media']) {
      const res = await request('GET', path);
      assert.equal(res.status, 401, path);
      assert.equal(res.body.error.code, 'UNAUTHORIZED');
    }
    assert.equal((await request('GET', '/auth/me')).status, 401);
  });

  it('rejects bad credentials without revealing which part was wrong', async () => {
    const { request } = createClient();
    const wrongPass = await request('POST', '/auth/login', { email: 'owner@example.test', password: 'nope' });
    const unknown = await request('POST', '/auth/login', { email: 'nobody@example.test', password: 'nope' });
    assert.equal(wrongPass.status, 401);
    assert.deepEqual(wrongPass.body, unknown.body);
  });

  it('returns a JSON 404 for unknown routes', async () => {
    const res = await createClient().request('GET', '/does-not-exist');
    assert.equal(res.status, 404);
    assert.equal(res.body.error.code, 'NOT_FOUND');
  });

  it('rejects oversized and malformed JSON bodies with 4xx (not 500)', async () => {
    const post = (payload) =>
      fetch(`${baseUrl}/api/v1/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload });
    const big = await post(JSON.stringify({ email: 'a'.repeat(200_000) }));
    assert.equal(big.status, 413);
    assert.equal((await big.json()).error.code, 'PAYLOAD_TOO_LARGE');
    assert.equal((await post('{not json')).status, 400);
  });

  it('does not accept operator objects (NoSQL injection) in login or query strings', async () => {
    const { request } = createClient();
    const login = await request('POST', '/auth/login', { email: { $ne: null }, password: { $ne: null } });
    assert.equal(login.status, 400);
    // Express 5 keeps `category[$ne]` as a flat, ignored key, so no operator object ever reaches MongoDB.
    const list = await fetch(`${baseUrl}/api/v1/projects?category[$ne]=x`);
    assert.equal(list.status, 200);
    assert.ok(Array.isArray((await list.json()).data));
  });
});

describe('admin CMS flow', () => {
  const admin = createClient();
  const publicClient = createClient();
  let media;
  let category;
  let project;

  before(async () => {
    const res = await admin.request('POST', '/auth/login', {
      email: 'owner@example.test',
      password: 'correct-horse-battery',
    });
    assert.equal(res.status, 200);
    assert.ok(admin.jar.get('fc_session'));
    assert.ok(admin.jar.get('fc_csrf'));
    assert.equal(res.body.data.admin.passwordHash, undefined);

    media = await models.MediaAsset.create({
      providerAssetId: 'framecraft/images/test-1',
      type: 'image',
      secureUrl: 'https://res.cloudinary.com/demo/image/upload/framecraft/images/test-1.jpg',
      bytes: 1234,
    });
  });

  it('returns the current admin from /auth/me', async () => {
    const res = await admin.request('GET', '/auth/me');
    assert.equal(res.status, 200);
    assert.equal(res.body.data.admin.email, 'owner@example.test');
  });

  it('blocks mutations without a CSRF token', async () => {
    const res = await admin.request('POST', '/admin/categories', { name: 'Wedding' }, { csrf: false });
    assert.equal(res.status, 403);
  });

  it('creates and lists categories with generated slugs', async () => {
    const created = await admin.request('POST', '/admin/categories', { name: 'Wedding Stories' });
    assert.equal(created.status, 201);
    assert.equal(created.body.data.slug, 'wedding-stories');
    category = created.body.data;

    const dup = await admin.request('POST', '/admin/categories', { name: 'Other', slug: 'wedding-stories' });
    assert.equal(dup.status, 409);

    const list = await admin.request('GET', '/admin/categories');
    assert.equal(list.body.data.length, 1);
  });

  it('validates project input and publish requirements', async () => {
    const invalid = await admin.request('POST', '/admin/projects', { title: '' });
    assert.equal(invalid.status, 400);
    assert.equal(invalid.body.error.code, 'VALIDATION_ERROR');

    const draft = await admin.request('POST', '/admin/projects', {
      title: 'Courtyard Vows',
      categoryId: category.id,
      summary: 'A quiet wedding.',
    });
    assert.equal(draft.status, 201);
    assert.equal(draft.body.data.status, 'draft');
    project = draft.body.data;

    const premature = await admin.request('PATCH', `/admin/projects/${project.id}/status`, { status: 'published' });
    assert.equal(premature.status, 400);
  });

  it('keeps drafts private and exposes published projects publicly', async () => {
    const hiddenList = await publicClient.request('GET', '/projects');
    assert.equal(hiddenList.body.data.length, 0);
    assert.equal((await publicClient.request('GET', `/projects/${project.slug}`)).status, 404);

    const updated = await admin.request('PATCH', `/admin/projects/${project.id}`, {
      coverMediaId: media._id.toString(),
      mediaItems: [{ mediaId: media._id.toString(), caption: 'Vows' }],
      isFeatured: true,
    });
    assert.equal(updated.status, 200);

    const published = await admin.request('PATCH', `/admin/projects/${project.id}/status`, { status: 'published' });
    assert.equal(published.status, 200);
    assert.ok(published.body.data.publishedAt);

    const list = await publicClient.request('GET', `/projects?category=${category.slug}&featured=true`);
    assert.equal(list.body.data.length, 1);
    assert.equal(list.body.meta.total, 1);
    assert.equal(list.body.data[0].coverImage.url.includes('f_auto,q_auto'), true);

    const detail = await publicClient.request('GET', `/projects/${project.slug}`);
    assert.equal(detail.status, 200);
    assert.equal(detail.body.data.mediaItems.length, 1);
  });

  it('does not reset untouched fields on a partial update', async () => {
    const before = await admin.request('GET', `/admin/projects/${project.id}`);
    const toggled = await admin.request('PATCH', `/admin/projects/${project.id}`, { isFeatured: false });
    assert.equal(toggled.status, 200);
    assert.equal(toggled.body.data.status, 'published');
    assert.equal(toggled.body.data.mediaItems.length, before.body.data.mediaItems.length);
    assert.equal(toggled.body.data.summary, before.body.data.summary);
    await admin.request('PATCH', `/admin/projects/${project.id}`, { isFeatured: true });

    const reordered = await admin.request('PATCH', `/admin/categories/${category.id}`, { sortOrder: 5 });
    assert.equal(reordered.body.data.isActive, true);
    assert.equal(reordered.body.data.sortOrder, 5);
  });

  it('keeps old URLs working after a published project is renamed', async () => {
    const renamed = await admin.request('PATCH', `/admin/projects/${project.id}`, { slug: 'courtyard-vows-renamed' });
    assert.equal(renamed.status, 200);
    assert.equal(renamed.body.data.slug, 'courtyard-vows-renamed');

    const viaOld = await publicClient.request('GET', `/projects/${project.slug}`);
    assert.equal(viaOld.status, 200);
    assert.equal(viaOld.body.data.slug, 'courtyard-vows-renamed');

    // The retired slug cannot be claimed by a different project.
    const other = await admin.request('POST', '/admin/projects', {
      title: 'Another',
      slug: project.slug,
      categoryId: category.id,
    });
    assert.equal(other.status, 409);
    project = renamed.body.data;
  });

  it('serves a sitemap with published projects only', async () => {
    const draft = await admin.request('POST', '/admin/projects', { title: 'Secret Draft', categoryId: category.id });
    const res = await fetch(`${baseUrl}/sitemap.xml`);
    const xml = await res.text();
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type'), /xml/);
    assert.ok(xml.includes(`/portfolio/${project.slug}`));
    assert.equal(xml.includes('secret-draft'), false);
    assert.equal(xml.includes('/admin'), false);
    await admin.request('DELETE', `/admin/projects/${draft.body.data.id}`);
  });

  it('hides projects whose category is inactive', async () => {
    await admin.request('PATCH', `/admin/categories/${category.id}`, { isActive: false });
    assert.equal((await publicClient.request('GET', '/projects')).body.data.length, 0);
    assert.equal((await publicClient.request('GET', `/projects/${project.slug}`)).status, 404);
    assert.equal((await publicClient.request('GET', '/categories')).body.data.length, 0);
    await admin.request('PATCH', `/admin/categories/${category.id}`, { isActive: true });
  });

  it('blocks deleting a category or media that is still referenced', async () => {
    const cat = await admin.request('DELETE', `/admin/categories/${category.id}`);
    assert.equal(cat.status, 409);
    const med = await admin.request('DELETE', `/admin/media/${media._id}`);
    assert.equal(med.status, 409);
  });

  it('manages services', async () => {
    const created = await admin.request('POST', '/admin/services', {
      name: 'Wedding Films',
      summary: 'Cinematic wedding coverage.',
      relatedCategoryIds: [category.id],
    });
    assert.equal(created.status, 201);
    const pub = await publicClient.request('GET', '/services');
    assert.equal(pub.body.data.length, 1);
    assert.equal(pub.body.data[0].relatedCategories[0].slug, category.slug);
    assert.equal((await admin.request('DELETE', `/admin/services/${created.body.data.id}`)).status, 200);
  });

  it('updates site settings and rejects unsafe values', async () => {
    const unsafe = await admin.request('PATCH', '/admin/site', {
      hero: { ctaPrimary: { label: 'Go', to: 'javascript:alert(1)' } },
    });
    assert.equal(unsafe.status, 400);

    const badPhone = await admin.request('PATCH', '/admin/site', { phone: 'abc' });
    assert.equal(badPhone.status, 400);

    const ok = await admin.request('PATCH', '/admin/site', {
      brandName: 'FrameCraft Test',
      phone: '+91 98765 43210',
      hero: { mode: 'slideshow', slideshowMediaIds: [media._id.toString()] },
      featuredProjectIds: [project.id],
    });
    assert.equal(ok.status, 200);

    const site = await publicClient.request('GET', '/site');
    assert.equal(site.body.data.brandName, 'FrameCraft Test');
    assert.equal(site.body.data.hero.slides.length, 1);
    assert.equal(site.body.data.hero.headline, 'Every Frame Tells a Story.');
    assert.equal(site.body.data.featuredProjects.length, 1);
    assert.equal(JSON.stringify(site.body).includes('passwordHash'), false);
  });

  it('reports media storage as unavailable when Cloudinary is not configured', async () => {
    const res = await admin.request('POST', '/admin/media/upload-authorize', {
      resourceType: 'image',
      mimeType: 'image/jpeg',
      bytes: 1000,
    });
    assert.equal(res.status, 503);
  });

  it('deletes a project and clears it from featured settings', async () => {
    assert.equal((await admin.request('DELETE', `/admin/projects/${project.id}`)).status, 200);
    const site = await admin.request('GET', '/admin/site');
    assert.equal(site.body.data.featuredProjectIds.length, 0);
  });

  it('logs out and invalidates the session cookie', async () => {
    assert.equal((await admin.request('POST', '/auth/logout', {})).status, 200);
    assert.equal((await admin.request('GET', '/auth/me')).status, 401);
  });
});
