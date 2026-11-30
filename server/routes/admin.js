import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import { db, formatProduct } from '../db.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';
import { UPLOAD_DIR } from '../middleware/upload.js';

const router = Router();

// Protect all admin routes
router.use(authenticateToken, requireAdmin);

router.get('/summary', async (req, res) => {
  try {
    const summary = await db.getSummary();
    return res.json(summary);
  } catch (err) {
    console.error('Admin summary error:', err);
    return res.status(500).json({ detail: 'Failed to generate summary' });
  }
});

router.get('/orders', async (req, res) => {
  try {
    const orders = await db.orders.findAll();
    return res.json(orders);
  } catch (err) {
    console.error('Admin orders error:', err);
    return res.status(500).json({ detail: 'Failed to retrieve orders' });
  }
});

router.put('/orders/:id/status', async (req, res) => {
  try {
    const { status } = req.body || {};
    if (!status) {
      return res.status(400).json({ detail: 'Status is required' });
    }
    const order = await db.orders.updateStatus(req.params.id, status);
    if (!order) {
      return res.status(404).json({ detail: 'Order not found' });
    }
    return res.json({ message: 'Order status updated successfully', order });
  } catch (err) {
    console.error('Admin update order status error:', err);
    return res.status(500).json({ detail: 'Failed to update order status' });
  }
});

router.get('/products', async (req, res) => {
  try {
    const products = await db.products.findMany({ onlyActive: false });
    return res.json(products.map(formatProduct));
  } catch (err) {
    console.error('Admin products error:', err);
    return res.status(500).json({ detail: 'Failed to retrieve products' });
  }
});

router.post('/products', async (req, res) => {
  try {
    const { name, price, stock, category, description, prescription_required, image_url } = req.body || {};
    if (!name || price === undefined || stock === undefined) {
      return res.status(400).json({ detail: 'Name, price, and stock are required' });
    }

    const created = await db.products.create({
      name,
      category,
      description,
      price,
      stock,
      prescription_required,
      image_url,
    });

    return res.status(201).json(formatProduct(created));
  } catch (err) {
    console.error('Admin create product error:', err);
    return res.status(500).json({ detail: 'Failed to create product' });
  }
});

router.put('/products/:id', async (req, res) => {
  try {
    const updated = await db.products.update(req.params.id, req.body || {});
    if (!updated) {
      return res.status(404).json({ detail: 'Product not found' });
    }
    return res.json(formatProduct(updated));
  } catch (err) {
    console.error('Admin update product error:', err);
    return res.status(500).json({ detail: 'Failed to update product' });
  }
});

router.delete('/products/:id', async (req, res) => {
  try {
    const deactivated = await db.products.softDelete(req.params.id);
    if (!deactivated) {
      return res.status(404).json({ detail: 'Product not found' });
    }
    return res.json({ message: 'Product deactivated successfully' });
  } catch (err) {
    console.error('Admin delete product error:', err);
    return res.status(500).json({ detail: 'Failed to deactivate product' });
  }
});

router.get('/prescriptions', async (req, res) => {
  try {
    const list = await db.prescriptions.findAll();
    return res.json(list);
  } catch (err) {
    console.error('Admin prescriptions error:', err);
    return res.status(500).json({ detail: 'Failed to retrieve prescriptions' });
  }
});

router.put('/prescriptions/:id/review', async (req, res) => {
  try {
    const { status } = req.body || {};
    if (!status || !['Approved', 'Rejected', 'Pending review'].includes(status)) {
      return res.status(400).json({ detail: 'Status must be Approved, Rejected, or Pending review' });
    }

    const result = await db.prescriptions.updateStatus(req.params.id, status);
    if (!result) {
      return res.status(404).json({ detail: 'Prescription not found' });
    }

    return res.json({
      message: `Prescription #${req.params.id} marked as ${status}`,
      status,
      updated_orders: result.updatedOrders,
    });
  } catch (err) {
    console.error('Admin review prescription error:', err);
    return res.status(500).json({ detail: 'Failed to update prescription review status' });
  }
});

router.get('/prescriptions/:id/file', async (req, res) => {
  try {
    const rx = await db.prescriptions.findById(req.params.id);
    if (!rx) {
      return res.status(404).json({ detail: 'Prescription record not found' });
    }

    const filePath = path.join(UPLOAD_DIR, rx.storedName);
    if (fs.existsSync(filePath)) {
      res.setHeader('Content-Disposition', `attachment; filename="${rx.originalName || 'prescription'}"`);
      return res.sendFile(filePath);
    }

    // Serverless fallback placeholder if file was in ephemeral memory
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="prescription-${rx.id}.txt"`);
    return res.send(`VAIDHYA PHARMACY - PRESCRIPTION RECORD
ID: #${rx.id}
Original File: ${rx.originalName}
Status: ${rx.status}
Uploaded At: ${rx.createdAt}
Note: Ephemeral serverless storage. For long-term file retention, configure S3/Cloud Storage.`);
  } catch (err) {
    console.error('Admin download prescription error:', err);
    return res.status(500).json({ detail: 'Failed to retrieve prescription file' });
  }
});

router.get('/customers', async (req, res) => {
  try {
    const customers = await db.users.listCustomers();
    return res.json(customers);
  } catch (err) {
    console.error('Admin customers error:', err);
    return res.status(500).json({ detail: 'Failed to retrieve customer list' });
  }
});

router.get('/reports', async (req, res) => {
  try {
    const reports = await db.getReports();
    return res.json(reports);
  } catch (err) {
    console.error('Admin reports error:', err);
    return res.status(500).json({ detail: 'Failed to generate reports' });
  }
});

router.get('/offer', async (req, res) => {
  return res.json(await db.offer.get());
});

router.put('/offer', async (req, res) => {
  const { text, code, discountPercent, active } = req.body || {};
  const updated = await db.offer.update({ text, code, discountPercent, active });
  return res.json(updated);
});

router.post('/coupons', async (req, res) => {
  const { code, discountPercent, minOrder } = req.body || {};
  if (!code || !String(code).trim()) {
    return res.status(400).json({ detail: 'Coupon code is required' });
  }
  const created = await db.offer.addCoupon({ code, discountPercent, minOrder });
  return res.status(201).json(created);
});

router.delete('/coupons/:code', async (req, res) => {
  await db.offer.removeCoupon(req.params.code);
  return res.json({ message: 'Coupon removed' });
});

router.post('/categories', async (req, res) => {
  const { name, icon } = req.body || {};
  if (!name || !String(name).trim()) {
    return res.status(400).json({ detail: 'Category name is required' });
  }
  const created = await db.categories.add({ name, icon });
  return res.status(201).json(created);
});

router.delete('/categories/:name', async (req, res) => {
  await db.categories.remove(req.params.name);
  return res.json({ message: 'Category removed' });
});

export default router;
