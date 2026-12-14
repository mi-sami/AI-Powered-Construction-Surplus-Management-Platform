
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5174/login');
});

test('Login Page Loading Test', async ({ page }) => {

    const loginForm = page.locator('form').filter({
        has: page.getByPlaceholder('you@example.com or 017XXXXXXXX')
    });

    await expect(
        page.getByRole('heading', { name: 'Sign in' })
    ).toBeVisible();

    await expect(
        loginForm.locator('button[type="submit"]')
    ).toBeVisible();

});

test('Empty Login Form Validation Test', async ({ page }) => {

    const loginForm = page.locator('form').filter({
        has: page.getByPlaceholder('you@example.com or 017XXXXXXXX')
    });

    await loginForm.locator('button[type="submit"]').click();

    await expect(
        page.getByText('Email or phone number is required')
    ).toBeVisible();

    await expect(
        page.getByText('Password is required')
    ).toBeVisible();

});

test('Short Password Validation Test', async ({ page }) => {

    const loginForm = page.locator('form').filter({
        has: page.getByPlaceholder('you@example.com or 017XXXXXXXX')
    });

    await loginForm.getByPlaceholder(
        'you@example.com or 017XXXXXXXX'
    ).fill('test@gmail.com');

    await loginForm.locator('input[name="password"]').fill('123');

    await loginForm.locator('button[type="submit"]').click();

    await expect(
        page.getByText('Password must be at least 6 characters')
    ).toBeVisible();

});
