---
name: create-endpoint
description: >-
  Genera un endpoint nuevo de Express en este proyecto (api-demo) siguiendo sus
  convenciones: router en src/routes/<dominio>.js, handlers async/await, queries
  directas a la capa src/data/ sin ORMs, manejo de errores HTTP (400/401/404/500)
  y un test de Vitest + supertest. Usá esta skill SIEMPRE que el usuario quiera
  crear, agregar o exponer un endpoint, una ruta, un recurso o un CRUD en la API
  —aunque solo diga frases como "agregá un endpoint para products", "necesito una
  ruta GET /users/:id", "creá el endpoint de login de admins" o "expongamos un
  recurso de orders"—. También aplica cuando piden montar una ruta nueva en
  app.js o escribir el test de un endpoint.
---

# Create Endpoint

Genera un endpoint de Express coherente con el código que ya existe en este
proyecto. El objetivo es que el código nuevo sea indistinguible del que ya está:
mismos imports, mismo estilo, mismos mensajes en español, misma forma de testear.

## Antes de escribir nada

1. **Leé un ejemplo real** del proyecto para copiar el estilo exacto antes de
   generar: `src/routes/auth.js`, `tests/auth.test.js` y `src/data/users.js`.
   Son la fuente de verdad; si algo en esta skill contradice al código real,
   gana el código real (y avisá al usuario para actualizar la skill).
2. **Definí con el usuario** (si no quedó claro en el pedido):
   - Dominio / recurso (ej. `products`, `orders`) → da el nombre de archivo.
   - Método(s) y path (ej. `GET /products`, `POST /products`, `GET /products/:id`).
   - Qué datos maneja y qué validaciones/errores espera.
3. **Zona vedada**: NO modifiques `config/env.js` sin preguntar. Si el endpoint
   necesita un secreto o variable nueva, pedíselo al usuario primero.

## Reglas del proyecto (no negociables)

Estas salen de `.rules/` y del código existente. Respetalas siempre:

- **Ubicación**: el router va en `src/routes/<dominio>.js`. Nunca en la raíz ni
  en otra carpeta. Un archivo por dominio (`users.js`, `auth.js`, `products.js`).
- **ESM**: el proyecto usa `"type": "module"`. Siempre `import`/`export`, con la
  extensión `.js` en los imports relativos.
- **Handlers `async/await`**: toda función de ruta es `async (req, res) => {}`.
  Nada de callbacks ni `.then()`.
- **Sin ORMs — queries directas**: el acceso a datos vive en `src/data/<dominio>.js`
  como arrays en memoria + funciones helper (mirá `src/data/users.js`). El router
  importa esos helpers; no hablás con ninguna DB/ORM.
- **Comentarios y mensajes en español**, como el resto del repo.
- **Estilo**: 2 espacios de indentación, comillas simples, comas finales en
  multilínea, `const router = Router()`, `export default router`.

## Flujo

### 1. Capa de datos (`src/data/<dominio>.js`)

Si el dominio no existe, creala siguiendo el patrón de `users.js`: un array en
memoria y helpers de lectura/escritura. Las "queries" son operaciones directas
sobre el array (`find`, `filter`, `push`), sin abstracciones.

```js
// Datos de <dominio> en memoria (demo de clase — sin base de datos).
export const products = [
  { id: 1, name: 'Café', price: 3500 },
  { id: 2, name: 'Medialuna', price: 1200 },
];

// Helpers de acceso directo — sin ORM.
export function findById(id) {
  return products.find((p) => p.id === Number(id));
}

export function insert(product) {
  const id = products.length ? products.at(-1).id + 1 : 1;
  const nuevo = { id, ...product };
  products.push(nuevo);
  return nuevo;
}
```

### 2. Router (`src/routes/<dominio>.js`)

Copiá la forma de `src/routes/auth.js`: importás `Router`, los helpers de datos,
y exportás el router por defecto. Cada handler valida la entrada, hace la "query"
directa y responde con el status correcto.

```js
import { Router } from 'express';
import { findById, insert, products } from '../data/products.js';

const router = Router();

// GET /products — lista todos los productos.
router.get('/', async (req, res) => {
  return res.status(200).json(products);
});

// GET /products/:id — devuelve un producto por id.
router.get('/:id', async (req, res) => {
  const product = findById(req.params.id);

  if (!product) {
    return res.status(404).json({ error: 'producto no encontrado' });
  }

  return res.status(200).json(product);
});

// POST /products — crea un producto.
router.post('/', async (req, res) => {
  const { name, price } = req.body ?? {};

  if (!name || typeof price !== 'number') {
    return res.status(400).json({ error: 'name y price (numérico) son requeridos' });
  }

  const product = insert({ name, price });
  return res.status(201).json(product);
});

export default router;
```

### 3. Montar la ruta en `src/app.js`

Agregá el import del router y un `app.use('/<dominio>', <dominio>Router)`
junto a los que ya están. No reordenes ni toques `express.json()`.

```js
import productsRouter from './routes/products.js';
// ...
app.use('/products', productsRouter);
```

### 4. Test (`tests/<dominio>.test.js`)

Seguí el patrón de `tests/auth.test.js`: Vitest + supertest contra el `app`
exportado (sin `listen`). Cubrí el camino feliz y los errores HTTP relevantes.

```js
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';

describe('GET /products/:id', () => {
  it('devuelve 200 y el producto cuando existe', async () => {
    const res = await request(app).get('/products/1');

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(1);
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
      .send({ name: 'Té', price: 2000 });

    expect(res.status).toBe(201);
    expect(res.body.id).toBeGreaterThan(0);
  });

  it('devuelve 400 si faltan campos', async () => {
    const res = await request(app).post('/products').send({ name: 'Té' });

    expect(res.status).toBe(400);
  });
});
```

### 5. Verificá

Corré `npm run test`. Los tests nuevos deben pasar antes de dar por terminado.
Si algo falla, arreglalo; no reportes éxito sin haber visto los tests en verde.

## Convención de códigos HTTP

Usá el status que corresponde al caso, y el cuerpo de error siempre como
`{ error: '<mensaje en español>' }` (igual que en `auth.js`):

- **200 OK** — lectura/actualización exitosa.
- **201 Created** — recurso creado con éxito (POST que inserta).
- **400 Bad Request** — falta un campo o el tipo es inválido. Validá al inicio
  del handler con `const { ... } = req.body ?? {}` y cortá temprano.
- **401 Unauthorized** — credenciales o token inválidos.
- **404 Not Found** — el recurso pedido no existe (`find` devolvió `undefined`).
- **500 Internal Server Error** — solo para errores inesperados. Si envolvés
  lógica que puede lanzar, usá `try/catch` y respondé 500 con un mensaje genérico.

## Checklist final

- [ ] Router en `src/routes/<dominio>.js`, un archivo por dominio.
- [ ] Handlers `async/await`, sin callbacks.
- [ ] Acceso a datos vía helpers en `src/data/<dominio>.js` (sin ORM).
- [ ] Validación de entrada y status HTTP correctos (400/401/404/201/200).
- [ ] Ruta montada en `src/app.js`.
- [ ] Test en `tests/<dominio>.test.js` con camino feliz + casos de error.
- [ ] `npm run test` en verde.
- [ ] No se tocó `config/env.js` sin permiso.
