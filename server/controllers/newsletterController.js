import { Newsletter } from '../models/Newsletter.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendNewsletterSubscriptionAlert, sendWelcomeNewsletterEmail } from '../services/emailService.js'; 

export const subscribe = asyncHandler(async (req, res) => {
  const { email, phone, source = 'footer' } = req.body;
  
  // ✅ Validate both email and phone
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw ApiError.badRequest('Please enter a valid email');
  }
  if (!phone || phone.replace(/\D/g, '').length < 10) {
    throw ApiError.badRequest('Please enter a valid WhatsApp number');
  }

  let isNewSubscription = false;

  try {
    await Newsletter.create({ email: email.toLowerCase(), phone, source });
    isNewSubscription = true;
  } catch (err) {
    if (err.code === 11000) {
      // Email already exists
      return res.json({ success: true, message: 'You are already subscribed' });
    }
    throw err;
  }

  // ✅ Send notifications to both Admin and Customer
  if (isNewSubscription) {
    try {
      // 1. Send alert to you (Admin)
      await sendNewsletterSubscriptionAlert('retroposhak2026@gmail.com', email.toLowerCase());
      
      // 2. Send Welcome email to the customer
      await sendWelcomeNewsletterEmail(email.toLowerCase(), phone);
      
    } catch (e) {
      console.error('[email] Newsletter notification failed:', e.message);
    }
  }

  res.json({ success: true, message: 'Subscribed — welcome to the loop.' });
});