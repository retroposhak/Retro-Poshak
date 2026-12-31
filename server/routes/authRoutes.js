import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { authLimiter, passwordResetLimiter } from '../middleware/rateLimiter.js';
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  updateProfileSchema,
} from '../validators/authValidator.js';
import {
  register,
  login,
  logout,
  refresh,
  me,
  session,
  updateProfile,
  forgotPassword,
  resetPassword,
} from '../controllers/authController.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { verifyAccessToken } from '../utils/jwt.js';
import { User } from '../models/User.js';

const router = Router();

/* ──────────────────────────────────────────────────────────────
 * optionalAuth — populates req.user when accessToken is valid,
 * but NEVER throws on guests. Only used by /auth/session.
 * ───────────────────────────────────────────────────────────── */
const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.accessToken;
  if (!token) return next();
  try {
    const payload = verifyAccessToken(token);
    const user = await User.findById(payload.sub);
    if (user && user.isActive) req.user = user;
  } catch {
    // ignore — treat as guest
  }
  next();
});

/* ── Public ──────────────────────────────────────────────────── */
router.post('/register', authLimiter, validate({ body: registerSchema }), register);
router.post('/login', authLimiter, validate({ body: loginSchema }), login);
router.post('/logout', logout);
router.post('/refresh', refresh);

// Always 200. Returns { user } when logged in, { user: null } for guests.
router.get('/session', optionalAuth, session);

router.post(
  '/forgot-password',
  passwordResetLimiter,
  validate({ body: forgotPasswordSchema }),
  forgotPassword
);
router.post(
  '/reset-password',
  passwordResetLimiter,
  validate({ body: resetPasswordSchema }),
  resetPassword
);

/* ── Protected ───────────────────────────────────────────────── */
router.get('/me', requireAuth, me);
router.patch(
  '/me',
  requireAuth,
  validate({ body: updateProfileSchema }),
  updateProfile
);

export default router;