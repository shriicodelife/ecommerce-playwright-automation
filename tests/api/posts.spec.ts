import { test, expect } from '@fixtures/testFixtures';

test.describe('API Testing with Playwright Request Context', () => {
  test(
    'API01: GET /posts/1 returns 200 and expected post schema',
    { tag: '@smoke' },
    async ({ postsApi }) => {
      const response = await postsApi.getPost(1);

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

  test('API02: POST /posts creates a resource and returns 201', async ({ postsApi }) => {
    const payload = {
      title: 'Playwright Automation Post',
      body: 'Verifying REST POST via APIRequestContext',
      userId: 101,
    };

    const response = await postsApi.createPost(payload);

    expect(response.status()).toBe(201);

    const body = await response.json();
    expect(body).toMatchObject(payload);
    expect(body.id).toBeTruthy();
  });

  test('API03: DELETE /posts/1 returns 200', async ({ postsApi }) => {
    const response = await postsApi.deletePost(1);
    expect(response.status()).toBe(200);
  });

  test('API04: GET /posts/999999 returns 404 for missing resource', async ({ postsApi }) => {
    const response = await postsApi.getPost(999999);
    expect(response.status()).toBe(404);
  });
});
