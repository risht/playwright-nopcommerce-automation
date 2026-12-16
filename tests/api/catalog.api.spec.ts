import { test, expect } from '@playwright/test';

type Product = {
  id: number;
  name: string;
  price: string;
  brand: string;
};

test.describe('Standalone Automation Exercise API tests', () => {
  test('GET products list returns a populated product catalogue', async ({ request }) => {
    const response = await request.get('/api/productsList');

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.responseCode).toBe(200);
    expect(body.products).toBeInstanceOf(Array);
    expect(body.products.length).toBeGreaterThan(0);

    const firstProduct = body.products[0] as Product;
    expect(firstProduct.id).toBeDefined();
    expect(firstProduct.name).toBeTruthy();
    expect(firstProduct.price).toBeTruthy();
  });

  test('GET brands list returns a populated brands catalogue', async ({ request }) => {
    const response = await request.get('/api/brandsList');

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.responseCode).toBe(200);
    expect(body.brands).toBeInstanceOf(Array);
    expect(body.brands.length).toBeGreaterThan(0);
    expect(body.brands[0].brand).toBeTruthy();
  });

  test('POST product search returns matching products', async ({ request }) => {
    const response = await request.post('/api/searchProduct', {
      form: { search_product: 'top' },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.responseCode).toBe(200);
    expect(body.products).toBeInstanceOf(Array);
    expect(body.products.length).toBeGreaterThan(0);
    expect(
      body.products.some((product: Product) =>
        product.name.toLowerCase().includes('top')
      )
    ).toBe(true);
  });

  test('POST product search without a search term returns a validation error', async ({ request }) => {
    const response = await request.post('/api/searchProduct', {
      form: {},
    });

    // The API communicates this validation failure in its JSON responseCode.
    const body = await response.json();

    expect(response.status()).toBe(200);
    expect(body.responseCode).toBe(400);
    expect(body.message).toContain('search_product');
  });
});
