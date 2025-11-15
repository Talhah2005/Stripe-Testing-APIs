// server.js
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import paymentRoutes from './routes/paymentRoutes.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Stripe Payment API',
    version: '1.0.0',
    endpoints: {
      getConfig: 'GET /api/payment/config',
      createCheckout: 'POST /api/payment/checkout',
      verifyPayment: 'GET /api/payment/verify?session_id=xxx',
      checkoutPage: 'GET /checkout'
    },
  });
});

// 🛒 Checkout page route (comment/uncomment to enable/disable)
app.get('/checkout', (req, res) => {
  res.render('checkout');
});

app.use('/api/payment', paymentRoutes);

// Error handling
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📝 API Documentation available at http://localhost:${PORT}`);
  console.log(`🛒 Checkout page available at http://localhost:${PORT}/checkout`);
});

export default app;