import { Router } from 'express';
import { db } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticateToken, async (req, res, next) => {
  try {
    const items = await db.wishlist.listByUser(req.user.id);
    res.json(items);
  } catch (err) {
    next(err);
  }
});

router.post('/:productId', authenticateToken, async (req, res, next) => {
  try {
    await db.wishlist.add(req.user.id, req.params.productId);
    const items = await db.wishlist.listByUser(req.user.id);
    res.json(items);
  } catch (err) {
    next(err);
  }
});

router.delete('/:productId', authenticateToken, async (req, res, next) => {
  try {
    await db.wishlist.remove(req.user.id, req.params.productId);
    const items = await db.wishlist.listByUser(req.user.id);
    res.json(items);
  } catch (err) {
    next(err);
  }
});

export default router;
