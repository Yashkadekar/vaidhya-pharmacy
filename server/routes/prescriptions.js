import { Router } from 'express';
import { db } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = Router();

router.post('/', authenticateToken, (req, res) => {
  upload.single('file')(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ detail: err.message || 'File upload failed' });
    }

    if (!req.file) {
      return res.status(400).json({ detail: 'No prescription file provided' });
    }

    try {
      const rx = await db.prescriptions.create({
        userId: req.user.id,
        storedName: req.file.filename,
        originalName: req.file.originalname,
      });

      return res.status(201).json({
        id: rx.id,
        status: rx.status,
        filename: rx.originalName,
        created_at: rx.createdAt?.toISOString ? rx.createdAt.toISOString() : rx.createdAt,
      });
    } catch (createErr) {
      console.error('Prescription save error:', createErr);
      return res.status(500).json({ detail: 'Failed to record prescription' });
    }
  });
});

export default router;
