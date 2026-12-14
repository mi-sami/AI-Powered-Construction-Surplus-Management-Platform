
import { test, expect } from '@playwright/test';

test('CSE Homepage Loading Test', async ({ page }) => {

    await page.goto('http://localhost:5174/');

    await expect(page).toHaveURL('http://localhost:5174/');

    await expect(page.locator('body')).toBeVisible();

    await page.screenshot({
        path: 'test-results/homepage.png',
        fullPage: true
    });

});
