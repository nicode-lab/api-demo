import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../../config/env.js';
import {
  findByEmail,
  createResetToken,
  consumeResetToken,
  updatePassword,
} from '../data/users.js';

const router = Router();

// POST /auth/login — valida credenciales y devuelve un JWT.
router.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {};

  if (!email || !password) {
    return res.status(400).json({ error: 'email y password son requeridos' });
  }

  const user = findByEmail(email);
  // Comparación directa en texto plano (demo de clase).
  if (!user || user.password !== password) {
    return res.status(401).json({ error: 'credenciales inválidas' });
  }

  const token = jwt.sign(
    { sub: user.id, email: user.email },
    JWT_SECRET,
    { expiresIn: '1h' },
  );

  return res.status(200).json({ token });
});

// POST /auth/forgot — genera un token de reseteo para el email dado.
router.post('/forgot', async (req, res) => {
  const { email } = req.body ?? {};

  if (!email) {
    return res.status(400).json({ error: 'email es requerido' });
  }

  const user = findByEmail(email);
  if (!user) {
    return res.status(404).json({ error: 'usuario no encontrado' });
  }

  // En una app real el token se enviaría por email; acá lo devolvemos (demo).
  const resetToken = createResetToken(user.id);

  return res.status(200).json({ resetToken });
});

// POST /auth/reset — consume un token de reseteo y fija la nueva contraseña.
router.post('/reset', async (req, res) => {
  const { token, password } = req.body ?? {};

  if (!token || !password) {
    return res.status(400).json({ error: 'token y password son requeridos' });
  }

  const userId = consumeResetToken(token);
  if (userId === undefined) {
    return res.status(401).json({ error: 'token de reseteo inválido' });
  }

  updatePassword(userId, password);

  return res.status(200).json({ ok: true });
});

export default router;
