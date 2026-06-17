import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';

describe('GET /users', () => {
  it('devuelve 200 y la lista de usuarios sin password', async () => {
    const res = await request(app).get('/users');

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body[0]).not.toHaveProperty('password');
  });
});

describe('GET /users/:id', () => {
  it('devuelve 200 y el usuario (sin password) si existe', async () => {
    const res = await request(app).get('/users/1');

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(1);
    expect(res.body).not.toHaveProperty('password');
  });

  it('devuelve 404 si el usuario no existe', async () => {
    const res = await request(app).get('/users/999');

    expect(res.status).toBe(404);
  });
});
