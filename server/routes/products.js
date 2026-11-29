import { Router } from 'express';
import { db, formatProduct } from '../db.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const { q, category } = req.query;
    const items = await db.products.findMany({
      q: typeof q === 'string' ? q : '',
      category: typeof category === 'string' ? category : '',
      onlyActive: true,
    });
    return res.json(items.map(formatProduct));
  } catch (err) {
    console.error('Error fetching products:', err);
    return res.status(500).json({ detail: 'Failed to fetch products' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const product = await db.products.findById(req.params.id);
    if (!product || !product.active) {
      return res.status(404).json({ detail: 'Product not found' });
    }
    return res.json(formatProduct(product));
  } catch (err) {
    return res.status(500).json({ detail: 'Failed to fetch product' });
  }
});

export default router;
