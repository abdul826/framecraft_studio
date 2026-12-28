import { expect, test } from '@playwright/test';

const ADMIN = { email: 'e2e@example.test', password: 'e2e-password-123' };

test.describe('production-like build (CSP headers, same-origin /api)', () => {
  test('serves security headers and loads every page without CSP violations', async ({ page }) => {
    const problems = [];
    const apiRequests = [];
    page.on('console', (msg) => {
      if (/content security policy|refused to/i.test(msg.text())) problems.push(msg.text());
    });
    page.on('pageerror', (error) => problems.push(`pageerror: ${error.message}`));
    page.on('request', (request) => {
      if (request.url().includes('/api/v1/')) apiRequests.push(request.url());
    });

    const response = await page.goto('/');
    const headers = response.headers();
    expect(headers['content-security-policy']).toContain("script-src 'self' 'sha256-");
    expect(headers['x-frame-options']).toBe('DENY');
    expect(headers['x-content-type-options']).toBe('nosniff');
    await expect(page.getByRole('link', { name: 'Contact' }).first()).toBeVisible();

    for (const path of ['/portfolio', '/services', '/about', '/contact', '/privacy', '/admin/login']) {
      await page.goto(path);
      await expect(page.locator('h1, h3').first()).toBeVisible();
    }

    // Deep link refresh works (SPA fallback) and the inline theme script is allowed by the CSP hash
    await page.goto('/portfolio/not-a-real-project');
    await expect(page.getByText('Project not found')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.style.colorScheme)).not.toBe('');

    // All API calls are same-origin (/api proxied), which keeps login cookies first-party
    expect(apiRequests.length).toBeGreaterThan(0);
    for (const url of apiRequests) expect(new URL(url).origin).toBe('http://localhost:5273');
    expect(problems).toEqual([]);
  });

  test('admin sign-in works through the same-origin proxy and CMS pages load under the CSP', async ({ page }) => {
    const problems = [];
    page.on('console', (msg) => {
      if (/content security policy|refused to/i.test(msg.text())) problems.push(msg.text());
    });

    await page.goto('/admin/login');
    await page.locator('input[type=email]').fill(ADMIN.email);
    await page.locator('input[type=password]').fill(ADMIN.password);
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page.getByRole('heading', { name: 'Quick Actions' })).toBeVisible();

    // Session survives a full reload (cookie + CSRF token restored from /auth/me)
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Quick Actions' })).toBeVisible();

    for (const [path, heading] of [
      ['/admin/media', 'Media Manager'],
      ['/admin/settings', 'Website Settings'],
      ['/admin/projects/new', 'New Project'],
    ]) {
      await page.goto(path);
      await expect(page.getByRole('heading', { name: heading, level: 1 })).toBeVisible();
    }

    // A write request passes CSRF through the proxy
    await page.goto('/admin/categories');
    await page.getByRole('button', { name: 'Add Category' }).click();
    await page.getByLabel('Name').fill('Prod Smoke');
    await page.getByRole('button', { name: 'Create', exact: true }).click();
    await expect(page.getByText('Category created')).toBeVisible();

    expect(problems).toEqual([]);
  });
});
