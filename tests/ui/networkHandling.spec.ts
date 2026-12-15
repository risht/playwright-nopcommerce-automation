import { type Response } from '@playwright/test';
import { test, expect } from '../../src/fixtures/testFixtures';

test('captures the products page request and response', async ({ page }) => {
    // Block Google Ads/vignette popups so clicking Products navigates reliably
    await page.route('**/*google*/**', (route) => route.abort());
    await page.route('**/*doubleclick*/**', (route) => route.abort());

    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const [request, response] = await Promise.all([
        page.waitForRequest(
            (req) => new URL(req.url()).pathname === '/products'
                && req.resourceType() === 'document'
        ),
        page.waitForResponse(
            (res) => new URL(res.url()).pathname === '/products'
                && res.request().resourceType() === 'document'
        ),
        page.getByRole('link', { name: 'Products' }).click(),
    ]);

    expect(request.method()).toBe('GET');
    expect(response.status()).toBe(200);
});

test('should monitor API response using page.on(response)', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const captured = new Promise<Response>((resolve) => {
        const handler = (response: Response) => {
            if (new URL(response.url()).pathname === '/api/productsList') {
                page.off('response', handler);
                resolve(response);
            }
        };
        page.on('response', handler);
    });

    await page.evaluate(() => fetch('/api/productsList'));
    const response = await captured;

    expect(response.url()).toContain('/api/productsList');
    expect(response.status()).toBe(200);
});

test('should validate API response body', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const responsePromise = page.waitForResponse(
        (response) => new URL(response.url()).pathname === '/api/productsList'
    );

    await page.evaluate(() => fetch('/api/productsList'));

    const response = await responsePromise;
    const responseBody = await response.json();

    expect(response.status()).toBe(200);
    expect(responseBody.responseCode).toBe(200);
    expect(responseBody.products.length).toBeGreaterThan(0);
});

test('should detect failed API request using requestfailed', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    await page.route('**/api/productsList', (route) => route.abort());

    const [failedRequest] = await Promise.all([
        page.waitForEvent('requestfailed', {
            predicate: (req) => new URL(req.url()).pathname === '/api/productsList',
        }),
        page.evaluate(async () => {
            try {
                await fetch('/api/productsList');
            } catch {
                // Expected: the request was aborted.
            }
        }),
    ]);

    expect(failedRequest.url()).toContain('/api/productsList');
    expect(failedRequest.failure()).not.toBeNull();
});

test('should detect HTTP 500 response without request failure', async ({ page }) => {
    await page.route('**/api/productsList', (route) =>
        route.fulfill({
            status: 500,
            contentType: 'application/json',
            body: JSON.stringify({ message: 'Internal Server Error' }),
        })
    );

    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const [response] = await Promise.all([
        page.waitForResponse(
            (res) => new URL(res.url()).pathname === '/api/productsList'
        ),
        page.evaluate(() => fetch('/api/productsList')),
    ]);

    expect(response.status()).toBe(500);
    expect(response.request().failure()).toBeNull();
    expect(await response.json()).toEqual({ message: 'Internal Server Error' });
});

test('should wait for API response before validating page', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const responsePromise = page.waitForResponse(
        (response) =>
            new URL(response.url()).pathname === '/api/productsList'
            && response.status() === 200
    );

    await page.evaluate(() => fetch('/api/productsList'));

    const response = await responsePromise;

    expect(response.ok()).toBe(true);

    const responseBody = await response.json();
    expect(responseBody.products.length).toBeGreaterThan(0);
});
