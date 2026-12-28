import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import { AdminUser } from '../modules/auth/adminUser.model.js';

// One-time admin provisioning: reads ADMIN_EMAIL / ADMIN_PASSWORD from server/.env.
// Existing admins are never modified unless --reset-password is passed.
async function main() {
  const resetPassword = process.argv.includes('--reset-password');
  const email = env.adminEmail.toLowerCase();
  const password = env.adminPassword;

  if (!env.mongoUri) throw new Error('MONGO_URI is not configured in server/.env.');
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    throw new Error('ADMIN_EMAIL must be set to a valid email address in server/.env.');
  }
  if (password.length < 12) {
    throw new Error('ADMIN_PASSWORD must be set in server/.env and be at least 12 characters long.');
  }

  await connectDatabase();
  const passwordHash = await bcrypt.hash(password, 12);
  const existing = await AdminUser.findOne({ email });

  if (existing && !resetPassword) {
    console.log(`Admin "${email}" already exists. Use --reset-password to replace its password.`);
  } else if (existing) {
    existing.passwordHash = passwordHash;
    existing.passwordChangedAt = new Date();
    existing.isActive = true;
    await existing.save();
    console.log(`Password reset for admin "${email}".`);
  } else {
    await AdminUser.create({ email, passwordHash, role: 'admin' });
    console.log(`Admin "${email}" created. Remove ADMIN_PASSWORD from server/.env now.`);
  }
}

main()
  .catch((err) => {
    console.error('[provision:admin] Failed:', err.message);
    process.exitCode = 1;
  })
  .finally(disconnectDatabase);
