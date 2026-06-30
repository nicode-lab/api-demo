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
    return res
      .status(400)
      .json({ error: 'name y price (numérico) son requeridos' });
  }

  const product = insert({ name, price });
  return res.status(201).json(product);
});

export default router;
