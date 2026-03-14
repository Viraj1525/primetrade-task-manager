// backend/src/__tests__/auth.test.js
const request = require('supertest');

// Mock the DB so tests don't need a real Postgres
jest.mock('../config/database', () => ({
  sequelize: { authenticate: jest.fn(), sync: jest.fn(), define: jest.fn(() => ({})) },
  connectDB: jest.fn(),
}));

jest.mock('../models/User', () => {
  const mockUser = {
    id: 'uuid-1',
    name: 'Test User',
    email: 'test@example.com',
    role: 'user',
    isActive: true,
    comparePassword: jest.fn(),
    update: jest.fn(),
    toSafeObject: jest.fn().mockReturnValue({ id: 'uuid-1', name: 'Test User', email: 'test@example.com', role: 'user' }),
  };
  return {
    findOne: jest.fn(),
    findByPk: jest.fn(),
    create: jest.fn().mockResolvedValue(mockUser),
    _mockUser: mockUser,
  };
});

jest.mock('../models/Task', () => ({
  count: jest.fn(),
  findAll: jest.fn(),
  findAndCountAll: jest.fn(),
  findOne: jest.fn(),
  create: jest.fn(),
  sequelize: {
    fn: jest.fn(),
    col: jest.fn(),
  },
}));

const app = require('../app');
const User = require('../models/User');

describe('POST /api/v1/auth/register', () => {
  it('returns 422 on missing fields', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({});
    expect(res.status).toBe(422);
    expect(res.body.success).toBe(false);
  });

  it('returns 422 on weak password', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'Alice',
      email: 'alice@test.com',
      password: '123',
    });
    expect(res.status).toBe(422);
  });

  it('returns 409 if email already exists', async () => {
    User.findOne.mockResolvedValueOnce({ id: 'existing' });
    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'Alice',
      email: 'existing@test.com',
      password: 'Valid@123',
    });
    expect(res.status).toBe(409);
  });

  it('returns 201 on valid registration', async () => {
    User.findOne.mockResolvedValueOnce(null);
    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'Alice',
      email: 'alice@test.com',
      password: 'Valid@123',
      role: 'admin',
    });
    expect(res.status).toBe(201);
    expect(res.body.data).toHaveProperty('accessToken');
    expect(User.create).toHaveBeenLastCalledWith({
      name: 'Alice',
      email: 'alice@test.com',
      password: 'Valid@123',
      role: 'user',
    });
  });
});

describe('POST /api/v1/auth/login', () => {
  it('returns 401 on unknown email', async () => {
    User.findOne.mockResolvedValueOnce(null);
    const res = await request(app).post('/api/v1/auth/login').send({
      email: 'nobody@test.com',
      password: 'whatever',
    });
    expect(res.status).toBe(401);
  });

  it('returns 401 on wrong password', async () => {
    const user = User._mockUser;
    user.comparePassword.mockResolvedValueOnce(false);
    User.findOne.mockResolvedValueOnce(user);
    const res = await request(app).post('/api/v1/auth/login').send({
      email: 'test@example.com',
      password: 'wrongpass',
    });
    expect(res.status).toBe(401);
  });

  it('returns 200 with tokens on valid login', async () => {
    const user = User._mockUser;
    user.comparePassword.mockResolvedValueOnce(true);
    User.findOne.mockResolvedValueOnce(user);
    const res = await request(app).post('/api/v1/auth/login').send({
      email: 'test@example.com',
      password: 'Valid@123',
    });
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('accessToken');
    expect(res.body.data).toHaveProperty('refreshToken');
  });
});

describe('GET /health', () => {
  it('returns 200', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
