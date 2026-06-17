# Plan: Estructura base + endpoint de login (JWT)

## Contexto

El proyecto `api-demo` (clase-3) está vacío: solo existen `CLAUDE.md`, la carpeta
`.rules/` y `clase-03.html`. No hay `package.json` ni `src/`. El objetivo es montar
la estructura base de una API Express y un endpoint de autenticación (`POST /auth/login`)
que valide credenciales y devuelva un JWT, **respetando las reglas del proyecto**:

- Node.js 20 + Express, sin ORMs (queries directas)
- Tests con Vitest
- Routes en `/src/routes/`, nunca en la raíz
- Un archivo por dominio (`auth.js`)
- Handlers siempre `async/await`, sin callbacks

### Decisiones acordadas con el usuario
- **Fuente de datos:** usuarios en memoria (array hardcodeado).
- **Respuesta del login:** JWT firmado (librería `jsonwebtoken`).
- **Contraseñas:** comparación directa en texto plano (es una demo de clase).

### Nota sobre zona vedada
La regla `restricted-zones.md` dice "No modificar `/config/env.js` sin preguntar".
Ese archivo **no existe todavía**; el plan lo **crea** para alojar `JWT_SECRET` y `PORT`.
Es creación, no modificación — pero queda explícito aquí para tu aprobación.

## Estructura de archivos a crear

```
package.json            # scripts dev/test, deps express + jsonwebtoken, devDeps vitest + supertest
config/
  env.js                # exporta { JWT_SECRET, PORT } leyendo process.env con defaults
src/
  app.js                # crea la app Express, monta rutas, exporta app (para tests)
  server.js             # importa app y hace listen(PORT) — usado por `npm run dev`
  routes/
    auth.js             # router con POST /auth/login (async/await)
  data/
    users.js            # array de usuarios en memoria { id, email, password }
tests/
  auth.test.js          # tests Vitest + supertest del login
```

## Detalle de implementación

### `config/env.js`
- Exporta `JWT_SECRET` (default `'dev-secret-change-me'` si no hay env var) y `PORT` (default `3000`).

### `src/data/users.js`
- Exporta un array con 1-2 usuarios de ejemplo, p. ej.
  `{ id: 1, email: 'demo@api.com', password: 'demo1234' }`.
- Exporta helper `findByEmail(email)` para no repetir la búsqueda.

### `src/routes/auth.js`
- `express.Router()`, handler `async` para `POST /login`.
- Lee `{ email, password }` del body.
- Validación: si falta email o password → `400 { error: 'email y password son requeridos' }`.
- Busca usuario con `findByEmail`; si no existe o `password` no coincide (comparación directa)
  → `401 { error: 'credenciales inválidas' }`.
- Si coincide: firma JWT con `jwt.sign({ sub: user.id, email }, JWT_SECRET, { expiresIn: '1h' })`
  y responde `200 { token }`.

### `src/app.js`
- Crea la app, `app.use(express.json())`, monta el router en `/auth`.
- Exporta `app` (sin `listen`) para poder testear con supertest.

### `src/server.js`
- Importa `app` y `PORT`, hace `app.listen(PORT, ...)`.

### `package.json`
- `"type": "module"` (usaremos imports ESM).
- Scripts: `"dev": "node --watch src/server.js"`, `"test": "vitest run"`.
- Dependencias: `express`, `jsonwebtoken`. DevDependencies: `vitest`, `supertest`.

### `tests/auth.test.js` (Vitest + supertest)
Casos:
1. Login correcto → `200` y body contiene `token` (string no vacío).
2. Contraseña incorrecta → `401`.
3. Falta el password → `400`.

## Verificación end-to-end
1. `npm install`
2. `npm run test` → los 3 tests de `tests/auth.test.js` en verde.
3. `npm run dev` y probar manualmente:
   ```
   curl -X POST http://localhost:3000/auth/login \
     -H 'Content-Type: application/json' \
     -d '{"email":"demo@api.com","password":"demo1234"}'
   ```
   → debe devolver `{ "token": "..." }`. Con password errónea → `401`.
