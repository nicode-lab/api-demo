import express from 'express';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import authRouter from './routes/auth.js';
import usersRouter from './routes/users.js';

// Crea la app Express y monta las rutas.
// Se exporta sin `listen` para poder testear con supertest.
const app = express();

// Sirve el front-end estático (public/) en el mismo origen que la API,
// así el navegador consume /users y /products sin necesidad de CORS.
const publicDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');

app.use(express.json());
app.use(express.static(publicDir));
app.use('/auth', authRouter);
app.use('/users', usersRouter);

export default app;
