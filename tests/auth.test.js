import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';

describe('POST /auth/login', () => {
  it('devuelve 200 y un token con credenciales correctas', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'demo@api.com', password: 'demo1234' });

    expect(res.status).toBe(200);
    expect(typeof res.body.token).toBe('string');
    expect(res.body.token.length).toBeGreaterThan(0);
  });

  it('devuelve 401 con contraseña incorrecta', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'demo@api.com', password: 'incorrecta' });

    expect(res.status).toBe(401);
  });

  it('devuelve 400 si falta el password', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'demo@api.com' });

    expect(res.status).toBe(400);
  });
});

describe('POST /auth/forgot', () => {
  it('devuelve 200 y un resetToken cuando el email existe', async () => {
    const res = await request(app)
      .post('/auth/forgot')
      .send({ email: 'demo@api.com' });

    expect(res.status).toBe(200);
    expect(typeof res.body.resetToken).toBe('string');
    expect(res.body.resetToken.length).toBeGreaterThan(0);
  });

  it('devuelve 404 cuando el email no existe', async () => {
    const res = await request(app)
      .post('/auth/forgot')
      .send({ email: 'noexiste@api.com' });

    expect(res.status).toBe(404);
  });

  it('devuelve 400 si falta el email', async () => {
    const res = await request(app).post('/auth/forgot').send({});

    expect(res.status).toBe(400);
  });
});

describe('POST /auth/reset', () => {
  it('devuelve 200 y permite loguear con la nueva contraseña', async () => {
    const forgot = await request(app)
      .post('/auth/forgot')
      .send({ email: 'ada@api.com' });

    const res = await request(app)
      .post('/auth/reset')
      .send({ token: forgot.body.resetToken, password: 'nueva-pass' });

    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);

    const login = await request(app)
      .post('/auth/login')
      .send({ email: 'ada@api.com', password: 'nueva-pass' });

    expect(login.status).toBe(200);
  });

  it('devuelve 401 con un token inválido', async () => {
    const res = await request(app)
      .post('/auth/reset')
      .send({ token: 'token-falso', password: 'nueva-pass' });

    expect(res.status).toBe(401);
  });

  it('devuelve 400 si falta el password', async () => {
    const res = await request(app)
      .post('/auth/reset')
      .send({ token: 'algo' });

    expect(res.status).toBe(400);
  });
});
