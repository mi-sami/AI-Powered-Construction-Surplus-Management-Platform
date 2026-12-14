
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {

    await page.addInitScript(() => {
        localStorage.setItem('user', JSON.stringify({
            id: 'playwright-test-user',
            name: 'Playwright Test Seller',
            email: 'playwright@example.com',
            phone: '01700000000'
        }));
    });

    await page.goto('http://localhost:5174/add-advertisement');

});

test('Add Advertisement Page Loading Test', async ({ page }) => {

    await expect(
        page.getByText('Checking authentication...')
    ).toBeHidden();

    await expect(
        page.locator('form').filter({
            has: page.locator('input[name="title"]')
        })
    ).toBeVisible();

});

test('Product Name Input Test', async ({ page }) => {

    const titleInput = page.locator('input[name="title"]');

    await expect(titleInput).toBeVisible();

    await titleInput.fill('Unused Construction Tiles');

    await expect(titleInput).toHaveValue('Unused Construction Tiles');

});

test('Product Category Selection Test', async ({ page }) => {

    const categorySelect = page.locator('select[name="category"]');

    await categorySelect.selectOption('Cement');

    await expect(categorySelect).toHaveValue('Cement');

});

test('Product Quantity Input Test', async ({ page }) => {

    const quantityInput = page.locator('input[name="quantity"]');

    await quantityInput.fill('500');

    await expect(quantityInput).toHaveValue('500');

});

test('Product Condition Selection Test', async ({ page }) => {

    const conditionSelect = page.locator('select[name="condition"]');

    await conditionSelect.selectOption('Used - Good');

    await expect(conditionSelect).toHaveValue('Used - Good');

});

test('Product Price Input Test', async ({ page }) => {

    const priceInput = page.locator('input[name="pricePerUnit"]');

    await priceInput.fill('55');

    await expect(priceInput).toHaveValue('55');

});

test('Product Image Upload Section Test', async ({ page }) => {

    const fileInput = page.locator('input[type="file"]');

    await expect(fileInput).toBeAttached();

    await expect(fileInput).toBeEnabled();

});

test('Product Image Upload Test', async ({ page }) => {

    const fileInput = page.locator('input[type="file"]');

    await fileInput.setInputFiles({
        name: 'test-product.png',
        mimeType: 'image/png',
        buffer: Buffer.from(
            'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j7XcAAAAASUVORK5CYII=',
            'base64'
        )
    });

    await expect(
        page.getByAltText('Preview 1')
    ).toBeVisible();

});

test('Save Advertisement Draft Test', async ({ page }) => {

    page.on('dialog', async dialog => {
        await dialog.accept();
    });

    await page.getByRole('button', {
        name: /save draft/i
    }).click();

});

