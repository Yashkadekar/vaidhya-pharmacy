import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import orderRoutes from './routes/orders.js';
import rxRoutes from './routes/prescriptions.js';
import adminRoutes from './routes/admin.js';
import wishlistRoutes from './routes/wishlist.js';
import addressRoutes from './routes/addresses.js';
import { db } from './db.js';

dotenv.config();

const app = express();

// Enable CORS for all incoming origins (local Vite, Vercel deployments, custom domains)
app.use(cors({
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
const handleHealth = (req, res) => {
  res.json({
    status: 'ok',
    app: 'Vaidhya Pharmacy API',
    engine: db.isPrisma ? 'postgresql (prisma)' : 'in-memory fallback (active)',
    timestamp: new Date().toISOString(),
  });
};

app.get('/health', handleHealth);
app.get('/api/health', handleHealth);

// Mount API router
const apiRouter = express.Router();
apiRouter.get('/health', handleHealth);
apiRouter.get('/offer', async (req, res) => res.json(await db.offer.get()));
apiRouter.get('/categories', async (req, res) => res.json(await db.categories.list()));
apiRouter.use('/auth', authRoutes);
apiRouter.use('/products', productRoutes);
apiRouter.use('/orders', orderRoutes);
apiRouter.use('/prescriptions', rxRoutes);
apiRouter.use('/admin', adminRoutes);
apiRouter.use('/wishlist', wishlistRoutes);
apiRouter.use('/addresses', addressRoutes);

// Dual mount: handles both with '/api' prefix and without '/api' prefix
app.use('/api', apiRouter);
app.use('/', apiRouter);

// Global 404 handler for unknown API routes
app.use((req, res, next) => {
  if (req.path.startsWith('/api') || req.headers.accept?.includes('application/json')) {
    return res.status(404).json({ detail: `Route not found: ${req.method} ${req.originalUrl}` });
  }
  next();
});

// Centralized error handling
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  const status = err.status || 500;
  res.status(status).json({
    detail: err.message || 'Internal Server Error',
  });
});

export default app;
