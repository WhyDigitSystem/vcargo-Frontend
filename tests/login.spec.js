import { test, expect } from '@playwright/test';

test.describe('VCargo Login', () => {

  test('Login with valid credentials', async ({ page }) => {

    // Open Login Page
    await page.goto('http://localhost:3000');

    // Verify Login page
    await expect(page.locator('h2')).toContainText('Welcome Back');

    // Enter Email
    await page.locator('input[name="email"]').fill('narashima@whydigit.in');

    // Enter Password
    await page.locator('input[name="password"]').fill('12345');

    // Click Sign In
    await page.getByRole('button', { name: 'Sign In' }).click();

    // Wait for navigation
    await page.waitForLoadState('networkidle');

    // Verify successful login
    await expect(page).not.toHaveURL(/login/i);

  });

});