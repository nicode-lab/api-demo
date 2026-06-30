import { randomUUID } from 'node:crypto';

// Usuarios en memoria (demo de clase — sin base de datos).
// Contraseñas en texto plano a propósito: es una demo.
export const users = [
  { id: 1, name: 'Lucía Fernández', email: 'demo@api.com', password: 'demo1234' },
  { id: 2, name: 'Ada Martínez', email: 'ada@api.com', password: 'lovelace' },
];

// Tokens de reseteo en memoria: token -> userId (demo de clase).
const resetTokens = new Map();

// Helper para buscar un usuario por email sin repetir la lógica.
export function findByEmail(email) {
  return users.find((u) => u.email === email);
}

// Busca un usuario por id; undefined si no existe.
export function findById(id) {
  return users.find((u) => u.id === Number(id));
}

// Actualiza la contraseña de un usuario por id; undefined si no existe.
export function updatePassword(id, password) {
  const user = users.find((u) => u.id === Number(id));
  if (!user) {
    return undefined;
  }

  user.password = password;
  return user;
}

// Genera y guarda un token de reseteo asociado a un usuario.
export function createResetToken(userId) {
  const token = randomUUID();
  resetTokens.set(token, Number(userId));
  return token;
}

// Consume un token de reseteo (de un solo uso); devuelve el userId o undefined.
export function consumeResetToken(token) {
  const userId = resetTokens.get(token);
  if (userId === undefined) {
    return undefined;
  }

  resetTokens.delete(token);
  return userId;
}
