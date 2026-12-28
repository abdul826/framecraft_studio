import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MongoMemoryServer } from 'mongodb-memory-server';
import bcrypt from 'bcryptjs';

// Isolated API for browser E2E tests: in-memory MongoDB, no Cloudinary, seeded admin and two image assets.
// Environment is set explicitly so server/.env (real Atlas/Cloudinary credentials) can never be used here.
const mongod = await MongoMemoryServer.create();
process.env.NODE_ENV = 'test';
process.env.MONGO_URI = mongod.getUri();
process.env.JWT_SECRET = 'e2e-secret-e2e-secret-e2e-secret-e2e-123';
process.env.PORT = process.env.E2E_API_PORT || '5100';
process.env.CLIENT_URL = process.env.E2E_WEB_URL || 'http://localhost:5273';
process.env.SITE_URL = process.env.CLIENT_URL;
process.env.CLOUDINARY_CLOUD_NAME = '';
process.env.CLOUDINARY_API_KEY = '';
process.env.CLOUDINARY_API_SECRET = '';
process.env.ADMIN_EMAIL = '';
process.env.ADMIN_PASSWORD = '';

await import('../src/server.js');

// Capture outgoing email in a file the Playwright tests can read (no real SMTP is ever used).
const { setMailSender } = await import('../src/modules/auth/mailer.js');
const outboxFile = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../client/e2e/.outbox.json');
setMailSender(async (message) => {
  fs.writeFileSync(outboxFile, JSON.stringify(message));
});

const { AdminUser } = await import('../src/modules/auth/adminUser.model.js');
const { MediaAsset } = await import('../src/modules/media/mediaAsset.model.js');

const PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

await AdminUser.create({
  email: 'e2e@example.test',
  passwordHash: await bcrypt.hash('e2e-password-123', 10),
});
for (const name of ['cover', 'gallery']) {
  await MediaAsset.create({
    providerAssetId: `framecraft/e2e/${name}`,
    type: 'image',
    secureUrl: PIXEL,
    thumbnailUrl: PIXEL,
    bytes: 100,
    width: 1,
    height: 1,
    altText: `E2E ${name}`,
  });
}
console.log('E2E API ready');
