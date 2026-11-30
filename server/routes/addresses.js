import { Router } from 'express';
import { db } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticateToken, async (req, res, next) => {
  try {
    const list = await db.addresses.listByUser(req.user.id);
    res.json(list);
  } catch (err) {
    next(err);
  }
});

router.post('/', authenticateToken, async (req, res, next) => {
  try {
    const { label, fullName, phone, street, city, pincode, isDefault } = req.body;
    if (!fullName || !phone || !street || !pincode) {
      return res.status(400).json({ detail: 'Full name, phone, street, and pincode are required' });
    }
    const addr = await db.addresses.create({
      userId: req.user.id,
      label: label || 'Home',
      fullName,
      phone,
      street,
      city: city || 'Indore',
      pincode,
      isDefault: Boolean(isDefault),
    });
    res.status(201).json(addr);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', authenticateToken, async (req, res, next) => {
  try {
    await db.addresses.remove(req.params.id, req.user.id);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
