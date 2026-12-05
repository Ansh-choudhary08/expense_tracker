// @vitest-environment node
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../index.js';
import { Expense } from '../models/Expense.js';
import { User } from '../models/User.js';

let mongod;
let app;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test-jwt-secret-key';
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  app = createApp();
}, 600000);

beforeEach(async () => {
  await Expense.deleteMany({});
  await User.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) {
    await mongod.stop();
  }
});

describe('Auth and per-user Expense API', () => {
  it('registers a user, seeds 4 sample expenses, logs out, and logs back in', async () => {
    const agent = request.agent(app);

    const regRes = await agent.post('/api/auth/register').send({
      name: 'Alice',
      email: 'alice@example.com',
      password: 'password123',
    });

    expect(regRes.status).toBe(201);
    expect(regRes.body.user.email).toBe('alice@example.com');
    expect(regRes.body.user.passwordHash).toBeUndefined();

    const meRes = await agent.get('/api/auth/me');
    expect(meRes.status).toBe(200);
    expect(meRes.body.user.name).toBe('Alice');

    const expRes = await agent.get('/api/expenses');
    expect(expRes.status).toBe(200);
    expect(expRes.body.expenses).toHaveLength(4);

    const logoutRes = await agent.post('/api/auth/logout');
    expect(logoutRes.status).toBe(200);

    const afterLogoutMe = await agent.get('/api/auth/me');
    expect(afterLogoutMe.status).toBe(401);

    const badLogin = await agent.post('/api/auth/login').send({
      email: 'alice@example.com',
      password: 'wrong-password',
    });
    expect(badLogin.status).toBe(401);
    expect(badLogin.body.error).toBe('Invalid email or password.');

    const goodLogin = await agent.post('/api/auth/login').send({
      email: 'alice@example.com',
      password: 'password123',
    });
    expect(goodLogin.status).toBe(200);
    expect(goodLogin.body.user.email).toBe('alice@example.com');
  });

  it('isolates expenses between users and validates bulk CSV imports', async () => {
    const alice = request.agent(app);
    const bob = request.agent(app);

    await alice.post('/api/auth/register').send({
      name: 'Alice',
      email: 'alice@example.com',
      password: 'password123',
    });

    await bob.post('/api/auth/register').send({
      name: 'Bob',
      email: 'bob@example.com',
      password: 'password123',
    });

    const createdRes = await alice.post('/api/expenses').send({
      title: 'Alice Secret Dinner',
      amount: 950,
      category: 'Food',
      date: '2026-12-04',
      note: 'Private',
    });
    expect(createdRes.status).toBe(201);
    const aliceExpenseId = createdRes.body.expense.id;

    // Bob cannot see Alice's expense
    const bobList = await bob.get('/api/expenses');
    expect(bobList.status).toBe(200);
    expect(bobList.body.expenses.some((e) => e.id === aliceExpenseId)).toBe(false);

    // Bob gets 404 when trying to edit or delete Alice's expense
    const bobEdit = await bob.put(`/api/expenses/${aliceExpenseId}`).send({ title: 'Hacked' });
    expect(bobEdit.status).toBe(404);

    const bobDelete = await bob.delete(`/api/expenses/${aliceExpenseId}`);
    expect(bobDelete.status).toBe(404);

    // Bob clearing all expenses does not affect Alice
    const bobClear = await bob.delete('/api/expenses');
    expect(bobClear.status).toBe(200);

    const aliceListAfter = await alice.get('/api/expenses');
    expect(aliceListAfter.body.expenses.some((e) => e.id === aliceExpenseId)).toBe(true);

    // Bulk import validates rows server-side
    const bulkRes = await bob.post('/api/expenses/bulk').send({
      expenses: [
        { title: 'Valid Train', amount: 120, category: 'Transport', date: '2026-12-04' },
        { title: '', amount: -5, category: 'Food', date: '2026-12-04' },
      ],
    });
    expect(bulkRes.status).toBe(201);
    expect(bulkRes.body.importedCount).toBe(1);
    expect(bulkRes.body.skippedCount).toBe(1);
  });

  it('sets HttpOnly cookie on login and returns 401 when cookie is missing/cleared', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Carol',
      email: 'carol@example.com',
      password: 'password123',
    });

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'carol@example.com',
      password: 'password123',
    });
    expect(loginRes.status).toBe(200);
    const setCookie = loginRes.headers['set-cookie']?.join(';') || '';
    expect(setCookie).toContain('token=');
    expect(setCookie).toContain('HttpOnly');

    // Simulate cleared website data (request with no cookie)
    const unauthMe = await request(app).get('/api/auth/me');
    expect(unauthMe.status).toBe(401);

    const unauthExpenses = await request(app).get('/api/expenses');
    expect(unauthExpenses.status).toBe(401);
  });
});
