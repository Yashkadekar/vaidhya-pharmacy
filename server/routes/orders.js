import { Router } from 'express';
import { db } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.post('/', authenticateToken, async (req, res) => {
  try {
    const { items, address, payment_method = 'COD', prescription_id, coupon_code } = req.body || {};

    if (!address || typeof address !== 'string' || address.trim().length < 5) {
      return res.status(400).json({ detail: 'Please enter a valid complete delivery address' });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ detail: 'Order must contain at least one item' });
    }

    let calculatedTotal = 0;
    const validatedItems = [];
    let requiresRx = false;

    // Validate all items before making any modifications
    for (const item of items) {
      const productId = Number(item.product_id || item.id);
      const qty = Math.max(1, Number(item.quantity || item.qty || 1));

      const product = await db.products.findById(productId);
      if (!product || !product.active) {
        return res.status(400).json({ detail: `Product #${productId} is no longer available` });
      }

      if (product.stock < qty) {
        return res.status(400).json({
          detail: `Only ${product.stock} units of "${product.name}" are in stock`,
        });
      }

      if (product.prescriptionRequired) {
        requiresRx = true;
      }

      calculatedTotal += Number(product.price) * qty;
      validatedItems.push({
        id: product.id,
        name: product.name,
        price: Number(product.price),
        quantity: qty,
        image_url: product.imageUrl,
        prescription_required: product.prescriptionRequired,
      });
    }

    if (requiresRx && !prescription_id) {
      return res.status(400).json({
        detail: 'A valid prescription ID is required for prescription items in your cart',
      });
    }

    // Decrement inventory
    for (const item of validatedItems) {
      const current = await db.products.findById(item.id);
      if (current) {
        await db.products.update(item.id, {
          stock: Math.max(0, current.stock - item.quantity),
        });
      }
    }

    // Apply coupon discount if valid
    let discount = 0;
    const code = typeof coupon_code === 'string' ? coupon_code.trim().toUpperCase() : '';
    const activeOffer = await db.offer.get();
    const matchedCoupon = activeOffer?.coupons?.find(c => c.code === code);
    if (code && matchedCoupon && calculatedTotal >= (Number(matchedCoupon.minOrder) || 0)) {
      discount = calculatedTotal * ((Number(matchedCoupon.discountPercent) || 0) / 100);
    } else if (code && activeOffer?.active && activeOffer?.code && code === activeOffer.code.toUpperCase()) {
      discount = calculatedTotal * ((Number(activeOffer.discountPercent) || 0) / 100);
    } else if (code === 'VAIDHYA10') {
      discount = calculatedTotal * 0.1;
    } else if (code === 'HEALTH50' && calculatedTotal >= 200) {
      discount = 50;
    }
    const finalTotal = Math.max(0, Math.round((calculatedTotal - discount) * 100) / 100);

    const order = await db.orders.create({
      userId: req.user.id,
      items: validatedItems,
      total: finalTotal,
      address: address.trim(),
      paymentMethod: payment_method,
      prescriptionId: prescription_id ? Number(prescription_id) : null,
    });

    return res.status(201).json({
      id: order.id,
      user_id: order.userId,
      items: validatedItems,
      total: order.total,
      address: order.address,
      payment_method: order.paymentMethod,
      status: order.status,
      created_at: order.createdAt?.toISOString ? order.createdAt.toISOString() : order.createdAt,
    });
  } catch (err) {
    console.error('Order creation error:', err);
    return res.status(500).json({ detail: 'Failed to place order' });
  }
});

router.get('/mine', authenticateToken, async (req, res) => {
  try {
    const orders = await db.orders.findByUserId(req.user.id);
    const formatted = orders.map(o => {
      let parsedItems = [];
      try {
        parsedItems = typeof o.itemsJson === 'string' ? JSON.parse(o.itemsJson) : o.itemsJson;
      } catch {}
      return {
        id: o.id,
        total: o.total,
        status: o.status,
        created_at: o.createdAt?.toISOString ? o.createdAt.toISOString() : o.createdAt,
        items: parsedItems,
        address: o.address,
        payment_method: o.paymentMethod,
        payment_status: o.paymentStatus || 'pending',
        prescription_id: o.prescriptionPath,
        cancellation_reason: o.cancellationReason || '',
        return_reason: o.returnReason || '',
        return_status: o.returnStatus || '',
      };
    });
    return res.json(formatted);
  } catch (err) {
    console.error('Fetch user orders error:', err);
    return res.status(500).json({ detail: 'Failed to fetch order history' });
  }
});

router.post('/:id/cancel', authenticateToken, async (req, res) => {
  try {
    const order = await db.orders.cancel(req.params.id, req.user.id, req.body?.reason || 'Cancelled by customer');
    if (!order) {
      return res.status(400).json({ detail: 'Order cannot be cancelled (only Pending or Confirmed orders can be cancelled)' });
    }
    await db.notifications.log({
      userId: req.user.id,
      phone: req.user.phone || '',
      channel: 'whatsapp',
      message: `Vaidhya Pharmacy: Your order #${order.id} has been cancelled.`,
    });
    return res.json({ ok: true, status: order.status, cancellation_reason: order.cancellationReason });
  } catch (err) {
    return res.status(500).json({ detail: 'Failed to cancel order' });
  }
});

router.post('/:id/return', authenticateToken, async (req, res) => {
  try {
    const order = await db.orders.requestReturn(req.params.id, req.user.id, req.body?.reason || 'Return requested by customer');
    if (!order) {
      return res.status(400).json({ detail: 'Return can only be requested for Delivered orders' });
    }
    await db.notifications.log({
      userId: req.user.id,
      phone: req.user.phone || '',
      channel: 'whatsapp',
      message: `Vaidhya Pharmacy: Return request for order #${order.id} has been received.`,
    });
    return res.json({ ok: true, return_status: order.returnStatus, return_reason: order.returnReason });
  } catch (err) {
    return res.status(500).json({ detail: 'Failed to request return' });
  }
});

router.post('/razorpay', authenticateToken, async (req, res) => {
  try {
    const amountInPaise = Math.round((Number(req.body?.amount) || 0) * 100);
    if (amountInPaise <= 0) {
      return res.status(400).json({ detail: 'Invalid payment amount' });
    }
    const keyId = process.env.RAZORPAY_KEY_ID || '';
    const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
    if (keyId && keySecret) {
      const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Basic ${auth}` },
        body: JSON.stringify({ amount: amountInPaise, currency: 'INR', receipt: `rcpt_${Date.now()}` }),
      });
      const rzpData = await rzpRes.json();
      if (!rzpRes.ok) {
        return res.status(502).json({ detail: rzpData.error?.description || 'Razorpay order creation failed' });
      }
      return res.json({ id: rzpData.id, amount: rzpData.amount, currency: rzpData.currency, key: keyId, demo: false });
    }
    return res.json({
      id: `order_demo_${Date.now()}`,
      amount: amountInPaise,
      currency: 'INR',
      key: 'rzp_test_demo',
      demo: true,
    });
  } catch (err) {
    return res.status(500).json({ detail: 'Failed to initiate online payment' });
  }
});

router.post('/verify-payment', authenticateToken, async (req, res) => {
  try {
    const { orderId, razorpayOrderId, razorpayPaymentId } = req.body;
    if (orderId) {
      await db.orders.updatePayment(orderId, {
        paymentStatus: 'paid',
        razorpayOrderId: razorpayOrderId || '',
        razorpayPaymentId: razorpayPaymentId || `pay_demo_${Date.now()}`,
      });
    }
    return res.json({ ok: true, payment_status: 'paid' });
  } catch (err) {
    return res.status(500).json({ detail: 'Failed to verify payment' });
  }
});

export default router;
