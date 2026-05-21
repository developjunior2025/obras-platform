import { test, expect } from '@playwright/test';

test.describe('Contractor App — Full Flow', () => {
  test('Login → Dashboard → Create Project', async ({ page }) => {
    await page.goto('/login');

    await page.fill('#email', 'contractor@obras.app');
    await page.fill('#password', 'Test1234!');
    await page.click('#login-submit');

    await expect(page).toHaveURL('/dashboard');
    await expect(page.locator('h1')).toContainText('Dashboard');

    await page.click('#new-project-btn');
    await page.fill('#project-name', 'Torre Residencial Prueba E2E');
    await page.fill('#project-budget', '2500000');
    await page.click('#project-submit');

    await expect(page.locator('.project-card')).toContainText('Torre Residencial Prueba E2E');
  });
});
