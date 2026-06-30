import express from 'express';
import authRouter from './routes/auth.js';
import usersRouter from './routes/users.js';
import productsRouter from './routes/products.js';

// Crea la app Express y monta las rutas.
// Se exporta sin `listen` para poder testear con supertest.
const app = express();

app.use(express.json());
app.use('/auth', authRouter);
app.use('/users', usersRouter);
app.use('/products', productsRouter);

export default app;
