const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../app');
const connectDB = require('../config/db');
const Item = require('../models/Item');
const Category = require('../models/Category');
const User = require('../models/User');
const Loan = require('../models/Loan');
const ActivityLog = require('../models/ActivityLog');

describe('Sistem Inventaris Sekolah API - Integration Tests', () => {
  let category;
  let limitedItem;
  let userToken;
  let testUser;
  const tag = `test-${Date.now()}`;

  beforeAll(async () => {
    await connectDB();

    const userEmail = `${tag}@sekolah.sch.id`;
    const userPass = 'Password123!';

    const registerRes = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Tester User',
        email: userEmail,
        password: userPass
      });

    if (registerRes.statusCode === 201 || registerRes.statusCode === 200) {
      testUser =
        registerRes.body.data?.user ||
        registerRes.body.user ||
        (await User.findOne({ email: userEmail }));
      userToken =
        registerRes.body.data?.token ||
        registerRes.body.token ||
        (
          await request(app).post('/api/auth/login').send({
            email: userEmail,
            password: userPass
          })
        ).body.data?.token;
    } else {
      testUser = await User.create({
        name: 'Tester User',
        email: userEmail,
        password: userPass,
        role: 'user'
      });
      const loginRes = await request(app).post('/api/auth/login').send({
        email: userEmail,
        password: userPass
      });
      userToken = loginRes.body.data?.token || loginRes.body.token;
    }

    category = await Category.create({
      name: `Kategori ${tag}`,
      description: 'Kategori otomatis untuk testing'
    });

    limitedItem = await Item.create({
      name: `Barang Terbatas ${tag}`,
      description: 'Stok hanya 1 untuk uji stok habis',
      stock: 1,
      condition: 'good',
      category: category._id
    });
  }, 30000);

  afterAll(async () => {
    if (testUser?._id) {
      await Loan.deleteMany({ user: testUser._id });
      await ActivityLog.deleteMany({ user: testUser._id });
      await User.deleteOne({ _id: testUser._id });
    }
    if (limitedItem?._id) {
      await Item.deleteOne({ _id: limitedItem._id });
    }
    if (category?._id) {
      await Category.deleteOne({ _id: category._id });
    }
    await mongoose.connection.close();
  }, 30000);

  test('GET /api/health mengembalikan status 200', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
  }, 15000);

  test('POST /api/external/activity ditolak (401) tanpa x-api-key', async () => {
    const res = await request(app).post('/api/external/activity').send({
      activityType: 'external_check',
      description: 'Tanpa API key'
    });
    expect(res.statusCode).toBe(401);
  }, 15000);

  test('POST /api/external/activity berhasil (201) dengan x-api-key valid', async () => {
    const res = await request(app)
      .post('/api/external/activity')
      .set('x-api-key', process.env.EXTERNAL_API_KEY)
      .send({
        activityType: 'external_check',
        description: 'Sinkronisasi sistem sekolah'
      });
    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    if (res.body.data?.log?._id) {
      await ActivityLog.deleteOne({ _id: res.body.data.log._id });
    }
  }, 15000);

  test('POST /api/loans gagal (400) saat stok tidak mencukupi (stok habis)', async () => {
    const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    const res = await request(app)
      .post('/api/loans')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        itemId: limitedItem._id.toString(),
        quantity: 5,
        dueDate: futureDate
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  }, 15000);

  test('POST /api/loans berhasil (201) dengan status pending dan itemSnapshot', async () => {
    const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    const res = await request(app)
      .post('/api/loans')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        itemId: limitedItem._id.toString(),
        quantity: 1,
        dueDate: futureDate,
        notes: 'Uji peminjaman valid'
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.loan.status).toBe('pending');
    expect(res.body.data.loan.itemSnapshot.name).toBe(limitedItem.name);
  }, 15000);
});