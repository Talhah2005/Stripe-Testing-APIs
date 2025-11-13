// routes/paymentRoutes.js
import express from 'express';
import { paymentController } from '../controllers/paymentController.js';

const router = express.Router();
// 1. Get Stripe publishable key
router.get('/config', paymentController.getConfig);

// 2. Create checkout session (returns URL to redirect user)
router.post('/checkout', paymentController.createCheckoutSession);

// 3. Verify payment after redirect
router.get('/verify', paymentController.verifyPayment);

export default router;