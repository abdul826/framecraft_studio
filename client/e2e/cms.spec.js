import fs from 'node:fs';
import { expect, test } from '@playwright/test';

const OUTBOX = 'e2e/.outbox.json';
const ADMIN = { email: 'e2e@example.test', password: 'e2e-password-123' };

const newPasswordField = (page) => page.locator('input[autocomplete="new-password"]').nth(0);
const confirmPasswordField = (page) => page.locator('input[autocomplete="new-password"]').nth(1);

async function signIn(page) {
  await page.goto('/admin/login');
  await page.locator('input[type=email]').fill(ADMIN.email);
  await page.locator('input[type=password]').fill(ADMIN.password);
  await page.getByRole('button', { name: 'Sign In' }).click();
  await expect(page.getByRole('heading', { name: 'Quick Actions' })).toBeVisible();
}

// One owner journey on a fresh in-memory database; tests share state, so they run in order.
test.describe.configure({ mode: 'serial' });

test.describe('FrameCraft Studio — owner journey', () => {
  test('public site shows honest empty states on a fresh database', async ({ page }) => {
    await page.goto('/portfolio');
    await expect(page.getByText('No projects in this category yet')).toBeVisible();

    await page.goto('/contact');
    await expect(page.getByText('Contact Details Coming Soon')).toBeVisible();
    await expect(page.getByRole('link', { name: /WhatsApp/ })).toHaveCount(0);
  });

  test('admin area requires sign-in and rejects wrong credentials', async ({ page }) => {
    await page.goto('/admin/projects');
    await expect(page).toHaveURL(/\/admin\/login$/);

    await page.locator('input[type=email]').fill(ADMIN.email);
    await page.locator('input[type=password]').fill('not-the-password');
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page.getByText('Invalid email or password.')).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/login$/);
  });

  test('owner signs in and creates a category and a service', async ({ page }) => {
    await signIn(page);

    await page.goto('/admin/categories');
    await page.getByRole('button', { name: 'Add Category' }).click();
    await page.getByLabel('Name').fill('Weddings');
    await page.getByRole('button', { name: 'Create', exact: true }).click();
    await expect(page.getByText('Category created')).toBeVisible();

    await page.goto('/admin/services');
    await page.getByRole('button', { name: 'Add Service' }).click();
    await page.getByLabel('Service Name').fill('Wedding Films');
    await page.getByLabel('Short Summary').fill('Cinematic wedding coverage.');
    await page.getByRole('button', { name: 'Create Service' }).click();
    await expect(page.getByText('Service created')).toBeVisible();

    await page.goto('/services');
    await expect(page.getByText('Wedding Films')).toBeVisible();
  });

  test('contact settings appear on the public contact page', async ({ page }) => {
    await signIn(page);
    await page.goto('/admin/settings');
    await page.getByLabel('Phone Number').fill('+91 98765 43210');
    await page.getByLabel('WhatsApp Number').fill('+91 98765 43210');
    await page.getByRole('button', { name: 'Save Settings' }).click();
    await expect(page.getByText('Settings saved')).toBeVisible();

    await page.goto('/contact');
    await expect(page.getByRole('link', { name: 'Call Studio' })).toHaveAttribute('href', 'tel:+919876543210');
    await expect(page.getByRole('link', { name: 'Message on WhatsApp' })).toHaveAttribute(
      'href',
      /^https:\/\/wa\.me\/919876543210/,
    );
  });

  test('publishes a project with rich text, then renames and unpublishes it', async ({ page }) => {
    await signIn(page);
    await page.goto('/admin/projects/new');
    await page.getByLabel('Project Title').fill('Courtyard Vows');
    await page.getByRole('textbox', { name: 'Project Description' }).fill('A **quiet** ceremony.\n\n- Sandstone arches\n- [Venue](javascript:alert(1))');

    await page.getByRole('button', { name: 'Choose Cover' }).click();
    await page.locator('[role=dialog] button:has(img)').first().click();
    await page.getByRole('button', { name: 'Add Media Item' }).click();
    await page.locator('[role=dialog] button:has(img)').first().click();
    await page.getByRole('button', { name: 'Publish Project' }).click();
    await expect(page).toHaveURL(/\/admin\/projects\/[a-f0-9]{24}\/edit$/);

    // Visible publicly with formatted (and sanitized) story
    await page.goto('/portfolio');
    await expect(page.getByRole('heading', { name: 'Courtyard Vows' })).toBeVisible();
    await page.goto('/portfolio/courtyard-vows');
    await expect(page.locator('strong', { hasText: 'quiet' })).toBeVisible();
    await expect(page.getByText('Sandstone arches')).toBeVisible();
    await expect(page.locator('a[href^="javascript:"]')).toHaveCount(0);

    // Rename the slug: the old URL keeps working and redirects
    await page.goto('/admin/projects');
    await page.getByRole('link', { name: 'Edit Courtyard Vows' }).click();
    await page.getByLabel('URL Slug').fill('courtyard-vows-2026');
    await page.getByRole('button', { name: 'Save Changes' }).click();
    await expect(page.getByText('Project saved')).toBeVisible();
    await page.goto('/portfolio/courtyard-vows');
    await expect(page).toHaveURL(/\/portfolio\/courtyard-vows-2026$/);
    await expect(page.getByRole('heading', { name: 'Courtyard Vows', level: 1 })).toBeVisible();

    // Unpublish hides it from the public site
    await page.goto('/admin/projects');
    await page.getByRole('link', { name: 'Edit Courtyard Vows' }).click();
    await page.getByRole('button', { name: 'Unpublish (Save as Draft)' }).click();
    await expect(page.getByText('Saved as draft.')).toBeVisible();
    await page.goto('/portfolio/courtyard-vows-2026');
    await expect(page.getByText('Project not found')).toBeVisible();
  });

  test('owner signs out and the CMS is locked again', async ({ page }) => {
    await signIn(page);
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page).toHaveURL(/\/admin\/login$/);
    await page.goto('/admin/projects');
    await expect(page).toHaveURL(/\/admin\/login$/);
  });

  test('forgot password: emailed link sets a new password (single-use)', async ({ page }) => {
    fs.rmSync(OUTBOX, { force: true });
    const NEW_PASSWORD = 'a-brand-new-password-42';

    await page.goto('/admin/login');
    await page.getByRole('link', { name: 'Forgot password?' }).click();
    await expect(page.getByRole('heading', { name: 'Forgot your password?' })).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/forgot-password$/);
    await page.locator('input[type=email]').fill(ADMIN.email);
    await page.getByRole('button', { name: 'Send Reset Link' }).click();
    await expect(page.getByText(/If an admin account exists/)).toBeVisible();

    // Same message for an unknown address (no account enumeration)
    await page.goto('/admin/forgot-password');
    await expect(page.getByRole('heading', { name: 'Forgot your password?' })).toBeVisible();
    await page.locator('input[type=email]').fill('nobody@example.test');
    await page.getByRole('button', { name: 'Send Reset Link' }).click();
    await expect(page.getByText(/If an admin account exists/)).toBeVisible();

    await expect.poll(() => fs.existsSync(OUTBOX), { timeout: 10_000 }).toBe(true);
    const mail = JSON.parse(fs.readFileSync(OUTBOX, 'utf8'));
    expect(mail.to).toBe(ADMIN.email);
    const link = mail.text.match(/https?:\/\/\S+/)[0];

    await page.goto(link);
    // The token is removed from the address bar right away
    await expect(page).toHaveURL(/\/admin\/reset-password$/);
    await expect(page.getByRole('heading', { name: 'Choose a new password' })).toBeVisible();

    await newPasswordField(page).fill('short');
    await confirmPasswordField(page).fill('different');
    await page.getByRole('button', { name: 'Update Password' }).click();
    await expect(page.getByText('Use at least 12 characters.', { exact: true })).toBeVisible();
    await expect(page.getByText('Passwords do not match.', { exact: true })).toBeVisible();

    await newPasswordField(page).fill(NEW_PASSWORD);
    await confirmPasswordField(page).fill(NEW_PASSWORD);
    await page.getByRole('button', { name: 'Update Password' }).click();
    await expect(page).toHaveURL(/\/admin\/login$/);
    await expect(page.getByText('Your password was updated')).toBeVisible();

    // Old password no longer works, new one does
    await page.locator('input[type=email]').fill(ADMIN.email);
    await page.locator('input[type=password]').fill(ADMIN.password);
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page.getByText('Invalid email or password.')).toBeVisible();
    await page.locator('input[type=password]').fill(NEW_PASSWORD);
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page.getByRole('heading', { name: 'Quick Actions' })).toBeVisible();

    // The emailed link cannot be used a second time
    await page.goto(link);
    await newPasswordField(page).fill('yet-another-password-99');
    await confirmPasswordField(page).fill('yet-another-password-99');
    await page.getByRole('button', { name: 'Update Password' }).click();
    await expect(page.getByRole('heading', { name: 'Reset link not valid' })).toBeVisible();
  });
});
