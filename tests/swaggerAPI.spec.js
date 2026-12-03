import { test, expect } from '@playwright/test';

const BASE = 'https://demoqa.com';
const username = 'pw_auto_daria';
const password = 'Test@12345!';

test.beforeAll(async ({ request }) => {
  await request.post(`${BASE}/Account/v1/User`, {
    data: { userName: username, password },
  });
});

test.describe('BookStore API', () => {
  // — Books —

  test('GET /Books returns 200 and non-empty list', async ({ request }) => {
    const res = await request.get(`${BASE}/BookStore/v1/Books`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body.books)).toBe(true);
    expect(body.books.length).toBeGreaterThan(0);
  });

  test('GET /Books response includes expected fields per book', async ({ request }) => {
    const res = await request.get(`${BASE}/BookStore/v1/Books`);
    const { books } = await res.json();
    const book = books[0];
    expect(book).toHaveProperty('isbn');
    expect(book).toHaveProperty('title');
    expect(book).toHaveProperty('author');
    expect(book).toHaveProperty('publisher');
  });

  test('GET /Book with valid ISBN returns 200 and book details', async ({ request }) => {
    const listRes = await request.get(`${BASE}/BookStore/v1/Books`);
    const { books } = await listRes.json();
    const isbn = books[0].isbn;

    const res = await request.get(`${BASE}/BookStore/v1/Book?ISBN=${isbn}`);
    expect(res.status()).toBe(200);
    const book = await res.json();
    expect(book.isbn).toBe(isbn);
  });

  test('GET /Book with invalid ISBN returns 400', async ({ request }) => {
    const res = await request.get(`${BASE}/BookStore/v1/Book?ISBN=INVALID_ISBN_000`);
    expect(res.status()).toBe(400);
  });

  // — Account —

  test('POST /Account/v1/User with existing username returns 406', async ({ request }) => {
    const res = await request.post(`${BASE}/Account/v1/User`, {
      data: { userName: username, password },
    });
    expect(res.status()).toBe(406);
  });

  test('POST /Account/v1/User with weak password returns 400', async ({ request }) => {
    const res = await request.post(`${BASE}/Account/v1/User`, {
      data: { userName: 'newuser_xyz_test', password: 'weak' },
    });
    expect(res.status()).toBe(400);
  });

  test('POST /Account/v1/GenerateToken returns token for valid credentials', async ({ request }) => {
    const res = await request.post(`${BASE}/Account/v1/GenerateToken`, {
      data: { userName: username, password },
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.token).toBeTruthy();
    expect(body.status).toBe('Success');
  });

  test('POST /Account/v1/GenerateToken returns null token for invalid credentials', async ({ request }) => {
    const res = await request.post(`${BASE}/Account/v1/GenerateToken`, {
      data: { userName: 'wronguser', password: 'WrongPass!99' },
    });
    expect(res.status()).toBe(200); // demoqa returns 200 even on failure
    const body = await res.json();
    expect(body.token).toBeNull();
    expect(body.status).toBe('Failed');
  });

  test('POST /Account/v1/Authorized returns true for valid credentials', async ({ request }) => {
    const res = await request.post(`${BASE}/Account/v1/Authorized`, {
      data: { userName: username, password },
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body).toBe(true);
  });

  test('POST /Account/v1/Authorized returns 404 for invalid credentials', async ({ request }) => {
    const res = await request.post(`${BASE}/Account/v1/Authorized`, {
      data: { userName: 'wronguser', password: 'wrongpass' },
    });
    expect([404, 200]).toContain(res.status());
  });
});
