import { test, expect } from '@playwright/test';
import { ENV } from '@utils/env';

test.describe('API Testing with Playwright Request Context', () => {
  test(
    'API01: GET /posts/1 returns 200 and expected post schema',
    { tag: '@smoke' },
    async ({ request }) => {
      const response = await request.get(`${ENV.apiBaseUrl}/posts/1`);

      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain('application/json');

      const body = await response.json();
      expect(body).toMatchObject({
        id: 1,
        userId: expect.any(Number),
        title: expect.any(String),
        body: expect.any(String),
      });
    },
  );

  test('API02: POST /posts creates a resource and returns 201', async ({ request }) => {
    const payload = {
      title: 'Playwright Automation Post',
      body: 'Verifying REST POST via APIRequestContext',
      userId: 101,
    };

    const response = await request.post(`${ENV.apiBaseUrl}/posts`, {
      data: payload,
    });

    expect(response.status()).toBe(201);

    const body = await response.json();
    expect(body).toMatchObject(payload);
    expect(body.id).toBeTruthy();
  });

  test('API03: DELETE /posts/1 returns 200', async ({ request }) => {
    const response = await request.delete(`${ENV.apiBaseUrl}/posts/1`);
    expect(response.status()).toBe(200);
  });

  test('API04: GET /posts/999999 returns 404 for missing resource', async ({ request }) => {
    const response = await request.get(`${ENV.apiBaseUrl}/posts/999999`);
    expect(response.status()).toBe(404);
  });
});
