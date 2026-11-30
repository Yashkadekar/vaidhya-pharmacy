import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

// Global Prisma instance for serverless reuse
const globalForPrisma = globalThis;
let prisma = null;

const hasPostgres = process.env.DATABASE_URL && (
  process.env.DATABASE_URL.startsWith('postgres://') || 
  process.env.DATABASE_URL.startsWith('postgresql://')
);

if (hasPostgres) {
  try {
    prisma = globalForPrisma.prisma || new PrismaClient();
    if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
  } catch (err) {
    console.warn('Prisma initialization fallback:', err.message);
  }
}

// In-memory / local fallback store for instant zero-config testing and serverless fallback
const memoryStore = {
  users: [],
  products: [],
  orders: [],
  prescriptions: [],
  nextUserId: 1,
  nextProductId: 1,
  nextOrderId: 1,
  nextRxId: 1,
  offer: {
    text: '🎉 Special Offer: Use code VAIDHYA10 for 10% OFF • Delivery across Indore & India',
    code: 'VAIDHYA10',
    discountPercent: 10,
    active: true,
  },
  coupons: [
    { code: 'VAIDHYA10', discountPercent: 10, minOrder: 0 },
    { code: 'HEALTH50', discountPercent: 15, minOrder: 200 },
  ],
  categories: [
    { name: 'Medicines', icon: '💊' },
    { name: 'Vitamins', icon: '✨' },
    { name: 'Personal Care', icon: '🧴' },
    { name: 'Health Devices', icon: '🩺' },
    { name: 'Baby Care', icon: '👶' },
    { name: 'Wellness', icon: '🌿' },
  ],
};

// Seed default initial data
export function initDefaultData() {
  if (memoryStore.users.length === 0) {
    const adminHash1 = bcrypt.hashSync('Admin@123456', 10);
    const adminHash2 = bcrypt.hashSync('Vaidhya@Admin2024!', 10);
    memoryStore.users.push({
      id: memoryStore.nextUserId++,
      name: 'Vaidhya Admin',
      email: 'admin@vaidhya.com',
      phone: '99819 22469',
      passwordHash: adminHash1,
      role: 'admin',
      createdAt: new Date(),
    });
    memoryStore.users.push({
      id: memoryStore.nextUserId++,
      name: 'Vaidhya Admin',
      email: 'admin@vaidhya-pharmacy.com',
      phone: '99819 22469',
      passwordHash: adminHash2,
      role: 'admin',
      createdAt: new Date(),
    });
  }

  if (memoryStore.products.length === 0) {
    const samples = [
      { name: 'Vitamin C 500mg', category: 'Vitamins', description: 'Daily wellness supplement. Essential Vitamin C for immune support.', price: 180, stock: 40, prescriptionRequired: false, imageUrl: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=500', active: true },
      { name: 'Digital Thermometer', category: 'Health Devices', description: 'Fast, accurate, and easy-to-read digital fever thermometer.', price: 249, stock: 25, prescriptionRequired: false, imageUrl: 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=500', active: true },
      { name: 'Gentle Skin Care Lotion', category: 'Personal Care', description: 'Gentle hydrating daily skin care lotion for all skin types.', price: 320, stock: 18, prescriptionRequired: false, imageUrl: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=500', active: true },
      { name: 'Baby Care Essentials', category: 'Baby Care', description: 'Pure, hypoallergenic baby lotion and soothing bath care pack.', price: 150, stock: 20, prescriptionRequired: false, imageUrl: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500', active: true },
      { name: 'Prescription Amoxicillin 500mg', category: 'Medicines', description: 'Antibiotic for bacterial infections. Valid doctor prescription required.', price: 210, stock: 15, prescriptionRequired: true, imageUrl: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500', active: true },
    ];
    for (const item of samples) {
      memoryStore.products.push({
        id: memoryStore.nextProductId++,
        ...item,
        createdAt: new Date(),
      });
    }
  }
}

initDefaultData();

export const db = {
  isPrisma: Boolean(prisma),

  users: {
    async findByEmail(email) {
      const normalized = email.toLowerCase().trim();
      if (prisma) {
        try {
          return await prisma.user.findUnique({ where: { email: normalized } });
        } catch {
          // fallback to memory
        }
      }
      return memoryStore.users.find(u => u.email.toLowerCase() === normalized) || null;
    },

    async findById(id) {
      const numId = Number(id);
      if (prisma) {
        try {
          return await prisma.user.findUnique({ where: { id: numId } });
        } catch {}
      }
      return memoryStore.users.find(u => u.id === numId) || null;
    },

    async create({ name, email, phone, passwordHash, role = 'customer' }) {
      const normalized = email.toLowerCase().trim();
      if (prisma) {
        try {
          return await prisma.user.create({
            data: { name, email: normalized, phone: phone || '', passwordHash, role },
          });
        } catch {}
      }
      const user = {
        id: memoryStore.nextUserId++,
        name,
        email: normalized,
        phone: phone || '',
        passwordHash,
        role,
        createdAt: new Date(),
      };
      memoryStore.users.push(user);
      return user;
    },

    async listCustomers() {
      if (prisma) {
        try {
          const customers = await prisma.user.findMany({
            where: { role: 'customer' },
            include: { _count: { select: { orders: true } } },
            orderBy: { createdAt: 'desc' },
          });
          return customers.map(c => ({
            id: c.id,
            name: c.name,
            email: c.email,
            phone: c.phone || '—',
            joined: c.createdAt.toISOString(),
            orders: c._count.orders,
          }));
        } catch {}
      }
      return memoryStore.users
        .filter(u => u.role === 'customer')
        .sort((a, b) => b.createdAt - a.createdAt)
        .map(u => ({
          id: u.id,
          name: u.name,
          email: u.email,
          phone: u.phone || '—',
          joined: u.createdAt.toISOString(),
          orders: memoryStore.orders.filter(o => o.userId === u.id).length,
        }));
    },
  },

  products: {
    async findMany({ q = '', category = '', onlyActive = true } = {}) {
      if (prisma) {
        try {
          const where = {};
          if (onlyActive) where.active = true;
          if (category) where.category = category;
          if (q) where.name = { contains: q, mode: 'insensitive' };
          return await prisma.product.findMany({
            where,
            orderBy: { name: 'asc' },
          });
        } catch {}
      }
      let list = memoryStore.products;
      if (onlyActive) list = list.filter(p => p.active);
      if (category) list = list.filter(p => p.category.toLowerCase() === category.toLowerCase());
      if (q) list = list.filter(p => p.name.toLowerCase().includes(q.toLowerCase()));
      return list.sort((a, b) => a.name.localeCompare(b.name));
    },

    async findById(id) {
      const numId = Number(id);
      if (prisma) {
        try {
          return await prisma.product.findUnique({ where: { id: numId } });
        } catch {}
      }
      return memoryStore.products.find(p => p.id === numId) || null;
    },

    async create(data) {
      if (prisma) {
        try {
          return await prisma.product.create({
            data: {
              name: data.name,
              category: data.category || 'Healthcare',
              description: data.description || '',
              price: Number(data.price),
              stock: Number(data.stock),
              prescriptionRequired: Boolean(data.prescription_required ?? data.prescriptionRequired),
              imageUrl: data.image_url || data.imageUrl || '',
              active: true,
            },
          });
        } catch {}
      }
      const product = {
        id: memoryStore.nextProductId++,
        name: data.name,
        category: data.category || 'Healthcare',
        description: data.description || '',
        price: Number(data.price),
        stock: Number(data.stock),
        prescriptionRequired: Boolean(data.prescription_required ?? data.prescriptionRequired),
        imageUrl: data.image_url || data.imageUrl || '',
        active: true,
        createdAt: new Date(),
      };
      memoryStore.products.push(product);
      return product;
    },

    async update(id, data) {
      const numId = Number(id);
      if (prisma) {
        try {
          return await prisma.product.update({
            where: { id: numId },
            data: {
              ...(data.name !== undefined && { name: data.name }),
              ...(data.category !== undefined && { category: data.category }),
              ...(data.description !== undefined && { description: data.description }),
              ...(data.price !== undefined && { price: Number(data.price) }),
              ...(data.stock !== undefined && { stock: Number(data.stock) }),
              ...((data.prescription_required !== undefined || data.prescriptionRequired !== undefined) && {
                prescriptionRequired: Boolean(data.prescription_required ?? data.prescriptionRequired),
              }),
              ...((data.image_url !== undefined || data.imageUrl !== undefined) && {
                imageUrl: data.image_url || data.imageUrl,
              }),
              ...(data.active !== undefined && { active: Boolean(data.active) }),
            },
          });
        } catch {}
      }
      const product = memoryStore.products.find(p => p.id === numId);
      if (!product) return null;
      if (data.name !== undefined) product.name = data.name;
      if (data.category !== undefined) product.category = data.category;
      if (data.description !== undefined) product.description = data.description;
      if (data.price !== undefined) product.price = Number(data.price);
      if (data.stock !== undefined) product.stock = Number(data.stock);
      if (data.prescription_required !== undefined || data.prescriptionRequired !== undefined) {
        product.prescriptionRequired = Boolean(data.prescription_required ?? data.prescriptionRequired);
      }
      if (data.image_url !== undefined || data.imageUrl !== undefined) {
        product.imageUrl = data.image_url || data.imageUrl;
      }
      if (data.active !== undefined) product.active = Boolean(data.active);
      return product;
    },

    async softDelete(id) {
      return this.update(id, { active: false });
    },
  },

  orders: {
    async create({ userId, items, total, address, paymentMethod = 'COD', prescriptionId = null }) {
      const itemsJson = typeof items === 'string' ? items : JSON.stringify(items);
      const numUserId = Number(userId);
      const numTotal = Number(total);

      if (prisma) {
        try {
          return await prisma.order.create({
            data: {
              userId: numUserId,
              itemsJson,
              total: numTotal,
              address,
              paymentMethod,
              status: prescriptionId ? 'Awaiting pharmacist review' : 'Pending',
              prescriptionPath: prescriptionId ? String(prescriptionId) : null,
            },
          });
        } catch {}
      }

      const order = {
        id: memoryStore.nextOrderId++,
        userId: numUserId,
        itemsJson,
        total: numTotal,
        address,
        paymentMethod,
        status: prescriptionId ? 'Awaiting pharmacist review' : 'Pending',
        prescriptionPath: prescriptionId ? String(prescriptionId) : null,
        createdAt: new Date(),
      };
      memoryStore.orders.push(order);
      return order;
    },

    async findByUserId(userId) {
      const numUserId = Number(userId);
      if (prisma) {
        try {
          return await prisma.order.findMany({
            where: { userId: numUserId },
            orderBy: { createdAt: 'desc' },
          });
        } catch {}
      }
      return memoryStore.orders
        .filter(o => o.userId === numUserId)
        .sort((a, b) => b.createdAt - a.createdAt);
    },

    async findAll() {
      if (prisma) {
        try {
          const rows = await prisma.order.findMany({
            include: { user: true },
            orderBy: { createdAt: 'desc' },
          });
          return rows.map(o => ({
            id: o.id,
            customer: o.user.name,
            email: o.user.email,
            items: JSON.parse(o.itemsJson),
            total: o.total,
            status: o.status,
            created_at: o.createdAt.toISOString(),
            prescription_path: o.prescriptionPath,
          }));
        } catch {}
      }

      return memoryStore.orders
        .slice()
        .sort((a, b) => b.createdAt - a.createdAt)
        .map(o => {
          const u = memoryStore.users.find(u => u.id === o.userId) || { name: 'Unknown', email: '' };
          return {
            id: o.id,
            customer: u.name,
            email: u.email,
            items: JSON.parse(o.itemsJson),
            total: o.total,
            status: o.status,
            created_at: o.createdAt.toISOString(),
            prescription_path: o.prescriptionPath,
          };
        });
    },

    async findById(id) {
      const numId = Number(id);
      if (prisma) {
        try {
          return await prisma.order.findUnique({ where: { id: numId } });
        } catch {}
      }
      return memoryStore.orders.find(o => o.id === numId) || null;
    },

    async updateStatus(id, status) {
      const numId = Number(id);
      if (prisma) {
        try {
          return await prisma.order.update({
            where: { id: numId },
            data: { status },
          });
        } catch {}
      }
      const order = memoryStore.orders.find(o => o.id === numId);
      if (order) order.status = status;
      return order;
    },
  },

  prescriptions: {
    async create({ userId, storedName, originalName }) {
      const numUserId = Number(userId);
      if (prisma) {
        try {
          return await prisma.prescription.create({
            data: {
              userId: numUserId,
              storedName,
              originalName,
              status: 'Pending review',
            },
          });
        } catch {}
      }
      const rx = {
        id: memoryStore.nextRxId++,
        userId: numUserId,
        storedName,
        originalName,
        status: 'Pending review',
        createdAt: new Date(),
      };
      memoryStore.prescriptions.push(rx);
      return rx;
    },

    async findById(id) {
      const numId = Number(id);
      if (prisma) {
        try {
          return await prisma.prescription.findUnique({ where: { id: numId } });
        } catch {}
      }
      return memoryStore.prescriptions.find(p => p.id === numId) || null;
    },

    async findAll() {
      if (prisma) {
        try {
          const rows = await prisma.prescription.findMany({
            include: { user: true },
            orderBy: { createdAt: 'desc' },
          });
          return rows.map(p => ({
            id: p.id,
            customer: p.user.name,
            customer_email: p.user.email,
            filename: p.originalName,
            status: p.status,
            created_at: p.createdAt.toISOString(),
          }));
        } catch {}
      }

      return memoryStore.prescriptions
        .slice()
        .sort((a, b) => b.createdAt - a.createdAt)
        .map(p => {
          const u = memoryStore.users.find(u => u.id === p.userId) || { name: 'Customer', email: '' };
          return {
            id: p.id,
            customer: u.name,
            customer_email: u.email,
            filename: p.originalName,
            status: p.status,
            created_at: p.createdAt.toISOString(),
          };
        });
    },

    async updateStatus(id, status) {
      const numId = Number(id);
      if (prisma) {
        try {
          const rx = await prisma.prescription.update({
            where: { id: numId },
            data: { status },
          });
          // Update linked orders
          let updatedOrders = 0;
          const linkedOrders = await prisma.order.findMany({
            where: { prescriptionPath: String(numId) },
          });
          for (const ord of linkedOrders) {
            let newStatus = ord.status;
            if (status === 'Approved' && ord.status === 'Awaiting pharmacist review') newStatus = 'Processing';
            else if (status === 'Rejected') newStatus = 'Rejected';
            else if (status === 'Pending review') newStatus = 'Awaiting pharmacist review';
            if (newStatus !== ord.status) {
              await prisma.order.update({ where: { id: ord.id }, data: { status: newStatus } });
              updatedOrders++;
            }
          }
          return { rx, updatedOrders };
        } catch {}
      }

      const rx = memoryStore.prescriptions.find(p => p.id === numId);
      if (!rx) return null;
      rx.status = status;

      let updatedOrders = 0;
      const linked = memoryStore.orders.filter(o => o.prescriptionPath === String(numId));
      for (const ord of linked) {
        if (status === 'Approved' && ord.status === 'Awaiting pharmacist review') ord.status = 'Processing';
        else if (status === 'Rejected') ord.status = 'Rejected';
        else if (status === 'Pending review') ord.status = 'Awaiting pharmacist review';
        updatedOrders++;
      }
      return { rx, updatedOrders };
    },
  },

  async getSummary() {
    const allOrders = await this.orders.findAll();
    const allProducts = await this.products.findMany({ onlyActive: false });
    const customers = await this.users.listCustomers();
    const lowStock = allProducts.filter(p => p.stock < 10).length;
    const sales = allOrders
      .filter(o => o.status !== 'Cancelled' && o.status !== 'Rejected')
      .reduce((sum, o) => sum + (Number(o.total) || 0), 0);

    return {
      orders: allOrders.length,
      customers: customers.length,
      products: allProducts.length,
      low_stock: lowStock,
      sales: Math.round(sales * 100) / 100,
    };
  },

  async getReports() {
    const allOrders = await this.orders.findAll();
    const allProducts = await this.products.findMany({ onlyActive: true });
    const byStatus = {};
    for (const order of allOrders) {
      byStatus[order.status] = (byStatus[order.status] || 0) + 1;
    }
    const lowStockProducts = allProducts
      .filter(p => p.stock < 10)
      .sort((a, b) => a.stock - b.stock)
      .map(formatProduct);

    const grossValue = allOrders
      .filter(o => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + (Number(o.total) || 0), 0);

    return {
      total_orders: allOrders.length,
      gross_order_value: Math.round(grossValue * 100) / 100,
      orders_by_status: byStatus,
      low_stock_products: lowStockProducts,
    };
  },

  offer: {
    async get() {
      return { ...memoryStore.offer, coupons: memoryStore.coupons };
    },
    async update({ text, code, discountPercent, active }) {
      if (text !== undefined) memoryStore.offer.text = String(text);
      if (code !== undefined) memoryStore.offer.code = String(code).trim().toUpperCase();
      if (discountPercent !== undefined) memoryStore.offer.discountPercent = Math.max(0, Math.min(100, Number(discountPercent) || 0));
      if (active !== undefined) memoryStore.offer.active = Boolean(active);
      return { ...memoryStore.offer, coupons: memoryStore.coupons };
    },
    async addCoupon({ code, discountPercent, minOrder = 0 }) {
      const clean = String(code || '').trim().toUpperCase();
      if (!clean) return null;
      const pct = Math.max(0, Math.min(100, Number(discountPercent) || 0));
      const min = Math.max(0, Number(minOrder) || 0);
      const existing = memoryStore.coupons.find(c => c.code === clean);
      if (existing) {
        existing.discountPercent = pct;
        existing.minOrder = min;
        return existing;
      }
      const item = { code: clean, discountPercent: pct, minOrder: min };
      memoryStore.coupons.push(item);
      return item;
    },
    async removeCoupon(code) {
      const clean = String(code || '').trim().toUpperCase();
      memoryStore.coupons = memoryStore.coupons.filter(c => c.code !== clean);
      return true;
    },
  },

  categories: {
    async list() {
      return memoryStore.categories;
    },
    async add({ name, icon = '💊' }) {
      const clean = String(name || '').trim();
      if (!clean) return null;
      const exists = memoryStore.categories.find(c => c.name.toLowerCase() === clean.toLowerCase());
      if (exists) return exists;
      const item = { name: clean, icon: icon || '💊' };
      memoryStore.categories.push(item);
      return item;
    },
    async remove(name) {
      const clean = String(name || '').toLowerCase();
      memoryStore.categories = memoryStore.categories.filter(c => c.name.toLowerCase() !== clean);
      return true;
    },
  },
};

export function formatProduct(p) {
  return {
    id: p.id,
    name: p.name,
    category: p.category,
    description: p.description,
    price: Number(p.price),
    stock: Number(p.stock),
    prescription_required: Boolean(p.prescriptionRequired ?? p.prescription_required),
    image_url: p.imageUrl || p.image_url || '',
    active: Boolean(p.active),
  };
}
