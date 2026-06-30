# api-demo

API REST construida con **Node.js 20 + Express** (ESM). Es una demo de clase que
expone autenticación con JWT, un recurso de usuarios y un recurso de productos.
No usa ORM: las queries van directas a la capa de datos (`src/data/`).

## Requisitos

- **Node.js 20** o superior
- npm

## Instalación

```bash
npm install
```

## Cómo correr

### Servidor de desarrollo

```bash
npm run dev
```

Levanta el servidor con recarga automática (`node --watch`) en
**http://localhost:3000**. El puerto se toma de `config/env.js` (variable `PORT`,
por defecto `3000`).

### Tests

```bash
npm run test
```

Corre la suite con **Vitest** (`vitest run`).

## Endpoints

Base URL: `http://localhost:3000`

> Nota: las respuestas de usuarios **nunca** incluyen el campo `password`.

### Auth

#### POST /auth/login

Valida credenciales y devuelve un JWT.

Request body:

```json
{ "email": "demo@api.com", "password": "demo1234" }
```

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@api.com","password":"demo1234"}'
```

Respuestas:

- `200 OK`

  ```json
  { "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." }
  ```

- `400 Bad Request` — faltan `email` o `password`

  ```json
  { "error": "email y password son requeridos" }
  ```

- `401 Unauthorized` — credenciales inválidas

  ```json
  { "error": "credenciales inválidas" }
  ```

#### POST /auth/forgot

Genera un token de reseteo para el email indicado.

Request body:

```json
{ "email": "demo@api.com" }
```

```bash
curl -X POST http://localhost:3000/auth/forgot \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@api.com"}'
```

Respuestas:

- `200 OK`

  ```json
  { "resetToken": "a1b2c3d4..." }
  ```

- `400 Bad Request` — falta `email`

  ```json
  { "error": "email es requerido" }
  ```

- `404 Not Found` — email desconocido

  ```json
  { "error": "usuario no encontrado" }
  ```

#### POST /auth/reset

Consume un token de reseteo y fija la nueva contraseña.

Request body:

```json
{ "token": "a1b2c3d4...", "password": "nuevaPassword" }
```

```bash
curl -X POST http://localhost:3000/auth/reset \
  -H "Content-Type: application/json" \
  -d '{"token":"a1b2c3d4...","password":"nuevaPassword"}'
```

Respuestas:

- `200 OK`

  ```json
  { "ok": true }
  ```

- `400 Bad Request` — faltan `token` o `password`

  ```json
  { "error": "token y password son requeridos" }
  ```

- `401 Unauthorized` — token inválido

  ```json
  { "error": "token de reseteo inválido" }
  ```

### Users

#### GET /users

Lista de usuarios (sin `password`).

```bash
curl http://localhost:3000/users
```

Respuesta:

- `200 OK`

  ```json
  [
    { "id": 1, "name": "Lucía Fernández", "email": "demo@api.com" },
    { "id": 2, "name": "Ada Martínez", "email": "ada@api.com" }
  ]
  ```

#### GET /users/:id

Un usuario por id (sin `password`).

```bash
curl http://localhost:3000/users/1
```

Respuestas:

- `200 OK`

  ```json
  { "id": 1, "name": "Lucía Fernández", "email": "demo@api.com" }
  ```

- `404 Not Found` — usuario inexistente

  ```json
  { "error": "usuario no encontrado" }
  ```

### Products

> En construcción en una rama paralela. La documentación sigue el contrato del recurso.

#### GET /products

Lista de productos.

```bash
curl http://localhost:3000/products
```

Respuesta:

- `200 OK`

  ```json
  [
    { "id": 1, "name": "Café", "price": 3500 },
    { "id": 2, "name": "Medialuna", "price": 1200 }
  ]
  ```

#### GET /products/:id

Un producto por id.

```bash
curl http://localhost:3000/products/1
```

Respuestas:

- `200 OK`

  ```json
  { "id": 1, "name": "Café", "price": 3500 }
  ```

- `404 Not Found` — producto inexistente

  ```json
  { "error": "producto no encontrado" }
  ```

#### POST /products

Crea un producto.

Request body:

```json
{ "name": "Cortado", "price": 2500 }
```

```bash
curl -X POST http://localhost:3000/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Cortado","price":2500}'
```

Respuestas:

- `201 Created`

  ```json
  { "id": 4, "name": "Cortado", "price": 2500 }
  ```

- `400 Bad Request` — faltan `name` o `price`

  ```json
  { "error": "name y price (numérico) son requeridos" }
  ```
