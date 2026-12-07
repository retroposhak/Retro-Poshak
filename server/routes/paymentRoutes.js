import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
  createRazorpayOrder,
  verifyPayment,
  webhook,
} from '../controllers/paymentController.js';

const router = Router();

// Webhook route (does not use requireAuth as Razorpay calls it directly)
router.post('/webhook', webhook);

// Protected routes
router.use(requireAuth);
router.post('/create-order', createRazorpayOrder);
router.post('/verify', verifyPayment);

export default router;