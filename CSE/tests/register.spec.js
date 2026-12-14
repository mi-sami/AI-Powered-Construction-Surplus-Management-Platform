
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5174/register');
});

test('Registration Page Loading Test', async ({ page }) => {

    await expect(
        page.getByRole('heading', { name: 'Create account' })
    ).toBeVisible();

    await expect(
        page.getByPlaceholder('Enter company name')
    ).toBeVisible();

    await expect(
        page.getByPlaceholder('official@company.com')
    ).toBeVisible();

});

test('Account Type Switching Test', async ({ page }) => {

    await page.getByRole('button', { name: 'Individual' }).click();

    await expect(
        page.getByPlaceholder('Enter your full name')
    ).toBeVisible();

   await expect(
    page.getByPlaceholder('you@example.com', { exact: true })
).toBeVisible();

    await expect(
        page.getByPlaceholder('NID Number')
    ).toBeVisible();

});

test('Document Upload Required Test', async ({ page }) => {

    const registerForm = page.locator('form').filter({
        has: page.getByPlaceholder('Enter company name')
    });

    await expect(
        registerForm.locator('input[type="file"]')
    ).toBeVisible();

    await expect(
        registerForm.getByRole('button', { name: 'Create account' })
    ).toBeDisabled();

});

test('Individual Document Upload Required Test', async ({ page }) => {

    await page.getByRole('button', { name: 'Individual' }).click();

    const registerForm = page.locator('form').filter({
        has: page.getByPlaceholder('Enter your full name')
    });

    await expect(
        registerForm.locator('input[type="file"]')
    ).toBeVisible();

    await expect(
        registerForm.getByRole('button', { name: 'Create account' })
    ).toBeDisabled();

});
