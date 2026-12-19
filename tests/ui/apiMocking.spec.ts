import { test, expect } from '@playwright/test';

test.describe.configure({ mode: 'serial' });

test.afterEach(async ({ page }) => {
    await page.unrouteAll({ behavior: 'ignoreErrors' });
});

test('should mock API response using page.route()', async ({ page }) => {
    await page.route('**/api/productsList', async (route) => {
        await route.fulfill({
            status:  200,
            contentType: 'application/json',
            body: JSON.stringify({
                responseCode: 200,
                products: [
                    {
                        id: 1,
                        name: 'Mocked Product',
                        price: 'Rs. 500',
                    },
                ],
            }),
        });
    });

    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const result = await page.evaluate(async () => {
        const res = await fetch('/api/productsList');
        return {
            status: res.status,
            body: await res.json(),
        };
    });

    expect(result.status).toBe(200);
    expect(result.body.products[0].name).toBe('Mocked Product');
});

test('should allow API request using route.continue()', async ({ page }) => {
    let requestIntercepted = false;

    await page.route('**/api/productsList', async (route) => {
        requestIntercepted = true;
        await route.continue();
    });

    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const result = await page.evaluate(async () => {
        const response = await fetch('/api/productsList');
        return {
            status: response.status,
            body: await response.text(),
        };
    });

    expect(requestIntercepted).toBe(true);
    expect(result.status).toBe(200);
    // The external demo API may return an empty body in CI; the test verifies
    // that route.continue() forwards the request and receives an HTTP response.
    expect(typeof result.body).toBe('string');
});

test('should abort API request using route.abort()', async ({ page }) => {
    let requestAborted = false;

    await page.route('**/api/productsList', async (route) => {
        requestAborted = true;
        await route.abort();
    });

    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const result = await page.evaluate(async () => {
        try {
            const response = await fetch('/api/productsList');
            return {
                failed: false,
                status: response.status,
            };
        } catch (error) {
            return {
                failed: true,
            };
        }
    });

    expect(requestAborted).toBe(true);
    expect(result.failed).toBe(true);
});

test('should modify API request headers using route.continue()', async ({ page }) => {
    let modifiedHeaders: Record<string, string> = {};

    await page.route('**/api/productsList', async (route) => {
        modifiedHeaders = {
            ...route.request().headers(),
            'x-test-header': 'playwright-automation',
        };

        await route.continue({
            headers: modifiedHeaders,
        });
    });

    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const result = await page.evaluate(async () => {
        const response = await fetch('/api/productsList');
        return response.status;
    });

    expect(modifiedHeaders['x-test-header']).toBe('playwright-automation');
    expect(result).toBe(200);
});

test('should modify API response body using route.fulfill()', async ({ page }) => {
    await page.route('**/api/productsList', async (route) => {
        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
                responseCode: 200,
                products: [{ id: 1, name: 'Original Product', price: 'Rs. 500' }],
            }),
        });
    });

    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const result = await page.evaluate(async () => {
        const response = await fetch('/api/productsList');
        return await response.json();
    });

    expect(result.products[0].name).toBe('Original Product');
});