---
description: Corre lint, tests y coverage, junta todos los fallos, los arregla de raíz y re-corre hasta dejar el proyecto en verde.
---

# /green — dejar el proyecto en verde

Tu objetivo es dejar **lint**, **tests** y **coverage** en verde, arreglando la causa raíz de cada fallo (no parches). Seguí este flujo en orden.

## Reglas del proyecto (respetar siempre)

- **Zona vedada:** NO modifiques `/config/env.js` sin preguntarme primero.
- Routes solo en `src/routes/` — nunca en la raíz.
- Handlers siempre `async/await`, sin callbacks.
- Sin ORMs: queries directas a la capa `src/data/`.

## Paso 1 — Correr los 3 checks SIN frenar en el primero

Ejecutá los tres y **recolectá todos los fallos** antes de tocar nada. No te detengas en el primer error.

1. **Lint**
   - Si existe un script `lint` en `package.json` → corré `npm run lint`.
   - Si NO existe → saltalo con un aviso claro (`⚠️ lint omitido: no hay script "lint"`). No instales ESLint ni crees config.

2. **Tests** → `npm run test` (`vitest run`).

3. **Coverage**
   - Si falta el provider, instalalo: `npm i -D @vitest/coverage-v8`.
   - Corré coverage con **umbral mínimo del 80%** en líneas, funciones y branches, por ejemplo:
     ```
     npx vitest run --coverage \
       --coverage.thresholds.lines=80 \
       --coverage.thresholds.functions=80 \
       --coverage.thresholds.branches=80
     ```
   - Si el coverage queda por debajo del 80%, cuenta como **fallo**.

## Paso 2 — Consolidar fallos

Juntá TODOS los fallos (lint + tests + coverage) en una sola lista antes de empezar a arreglar. Mostrámela brevemente.

## Paso 3 — Arreglar de raíz

- Para cada fallo, identificá la **causa real** y arreglala — nada de silenciar errores, deshabilitar reglas, hacer `skip` de tests ni bajar el umbral.
- Si el coverage está bajo, agregá **tests reales** que ejerciten los caminos sin cubrir (Vitest + supertest), hasta alcanzar el 80%. No infles coverage con tests vacíos.
- Respetá las convenciones del proyecto al escribir o modificar código.

## Paso 4 — Re-correr hasta verde

Volvé a correr los checks del Paso 1. Repetí el ciclo (arreglar → re-correr) hasta que **todo esté en verde**, con un **tope de 5 iteraciones**. Si después de 5 vueltas algo sigue rojo, dejá de iterar y reportalo como pendiente con la explicación de por qué.

## Paso 5 — Output final

Terminá SIEMPRE con un reporte estructurado:

```
RESULTADO /green
─────────────────
Lint:     🟢 ok | 🔴 N fallos | ⚪ omitido
Tests:    🟢 N passed | 🔴 N failed
Coverage: 🟢 XX% (≥80%) | 🔴 XX% (<80%)

Arreglos aplicados:
- <archivo>: <qué se arregló y por qué (causa raíz)>

Veredicto: 🟢 TODO EN VERDE | 🔴 quedan pendientes: <lista>
```
