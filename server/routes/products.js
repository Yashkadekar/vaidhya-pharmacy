import { Router } from 'express';
import { db, formatProduct } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';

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

router.get('/:id/reviews', async (req, res) => {
  try {
    const reviews = await db.reviews.listByProduct(req.params.id);
    return res.json(reviews);
  } catch (err) {
    return res.status(500).json({ detail: 'Failed to fetch reviews' });
  }
});

router.post('/:id/reviews', authenticateToken, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const review = await db.reviews.add({
      userId: req.user.id,
      productId: req.params.id,
      rating: Number(rating) || 5,
      comment: String(comment || '').trim(),
    });
    return res.status(201).json(review);
  } catch (err) {
    return res.status(500).json({ detail: 'Failed to submit review' });
  }
});

export default router;
