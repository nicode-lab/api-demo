// Productos en memoria (demo de clase — sin base de datos).
export const products = [
  { id: 1, name: 'Café', price: 3500 },
  { id: 2, name: 'Medialuna', price: 1200 },
  { id: 3, name: 'Té', price: 2000 },
];

// Helpers de acceso directo — sin ORM.

// Busca un producto por id; undefined si no existe.
export function findById(id) {
  return products.find((p) => p.id === Number(id));
}

// Inserta un producto con id autoincremental y lo devuelve.
export function insert(product) {
  const id = products.length ? products.at(-1).id + 1 : 1;
  const nuevo = { id, ...product };
  products.push(nuevo);
  return nuevo;
}
