import { Router } from 'express';
import { users } from '../data/users.js';

const router = Router();

// Devuelve el usuario sin exponer el password (regla del proyecto).
function publicUser(user) {
  const { password, ...safe } = user;
  return safe;
}

// GET /users — lista de usuarios (sin password).
router.get('/', async (req, res) => {
  return res.status(200).json(users.map(publicUser));
});

// GET /users/:id — un usuario por id (sin password).
router.get('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const user = users.find((u) => u.id === id);

  if (!user) {
    return res.status(404).json({ error: 'usuario no encontrado' });
  }

  return res.status(200).json(publicUser(user));
});

export default router;
