import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';

describe('GET /products', () => {
  it('devuelve 200 y un array de productos con id/name/price', async () => {
    const res = await request(app).get('/products');

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body[0]).toHaveProperty('id');
    expect(res.body[0]).toHaveProperty('name');
    expect(res.body[0]).toHaveProperty('price');
  });
});

describe('GET /products/:id', () => {
  it('devuelve 200 y el producto cuando existe', async () => {
    const res = await request(app).get('/products/1');

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(1);
    expect(res.body).toHaveProperty('name');
    expect(res.body).toHaveProperty('price');
  });

  it('devuelve 404 cuando no existe', async () => {
    const res = await request(app).get('/products/9999');

    expect(res.status).toBe(404);
  });
});

describe('POST /products', () => {
  it('devuelve 201 y el producto creado', async () => {
    const res = await request(app)
      .post('/products')
      .send({ name: 'Cortado', price: 2500 });

    expect(res.status).toBe(201);
    expect(res.body.id).toBeGreaterThan(0);
    expect(res.body.name).toBe('Cortado');
    expect(res.body.price).toBe(2500);
  });

  it('devuelve 400 si falta el name', async () => {
    const res = await request(app).post('/products').send({ price: 2500 });

    expect(res.status).toBe(400);
  });

  it('devuelve 400 si price no es numérico', async () => {
    const res = await request(app)
      .post('/products')
      .send({ name: 'Cortado' });

    expect(res.status).toBe(400);
  });
});
