import app from './app.js';

const PORT = process.env.PORT || 8000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Vaidhya Pharmacy API running at http://127.0.0.1:${PORT}`);
  console.log(`📡 Health Check: http://127.0.0.1:${PORT}/api/health`);
  console.log(`💊 Products: http://127.0.0.1:${PORT}/api/products`);
});
