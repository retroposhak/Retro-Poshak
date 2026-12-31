import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

/* ── Token signing ─────────────────────────────────────────────── */
export function signAccessToken(payload) {
  return jwt.sign(payload, env.jwt.accessSecret, {
    expiresIn: env.jwt.accessExpires,
  });
}

export function signRefreshToken(payload) {
  return jwt.sign(payload, env.jwt.refreshSecret, {
    expiresIn: env.jwt.refreshExpires,
  });
}

/* ── Verification ──────────────────────────────────────────────── */
export function verifyAccessToken(token) {
  return jwt.verify(token, env.jwt.accessSecret);
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, env.jwt.refreshSecret);
}

/* ── Cookie options builder ──────────────────────────────────────
 * Rules of thumb:
 *   Local dev   → sameSite: 'lax',  secure: false, domain: undefined
 *   Same-origin prod (frontend + backend on same host)
 *               → sameSite: 'lax',  secure: true,  domain: undefined
 *   Cross-origin prod (Vercel API + Vercel frontend on different hosts)
 *               → sameSite: 'none', secure: true,  domain: undefined
 *                 (+ partitioned: true for Chrome CHIPS)
 *   Cross-subdomain prod (api.retroposhak.com + retroposhak.com)
 *               → sameSite: 'lax' or 'none' as above
 *                 + domain: '.retroposhak.com'
 *
 * ⚠️ NEVER set domain to 'localhost' — browsers reject it and drop
 *     the Set-Cookie entirely, causing the 401-on-every-admin-request bug.
 * ──────────────────────────────────────────────────────────────── */
function cookieBase() {
  // Only attach the Domain attribute when we actually have a real
  // production domain that isn't 'localhost'. Otherwise browsers will
  // reject the cookie.
  const domainIsReal =
    env.isProd &&
    env.cookie.domain &&
    env.cookie.domain !== 'localhost' &&
    !env.cookie.domain.includes('://');

  const base = {
    httpOnly: true,
    secure: env.isProd,
    sameSite: env.isProd ? 'none' : 'lax',
    path: '/',
    // partition: only meaningful when sameSite='none' + secure
    ...(env.isProd ? { partitioned: true } : {}),
    // domain: only attach for real production domains
    ...(domainIsReal ? { domain: env.cookie.domain } : {}),
  };

  return base;
}

/* ── Set / clear helpers ───────────────────────────────────────── */
export function setAuthCookies(res, accessToken, refreshToken) {
  const base = cookieBase();

  res.cookie('accessToken', accessToken, {
    ...base,
    maxAge: 15 * 60 * 1000, // 15 minutes
  });

  res.cookie('refreshToken', refreshToken, {
    ...base,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
}

export function clearAuthCookies(res) {
  const base = cookieBase();
  // clearCookie must receive the SAME options (path, domain, sameSite, secure)
  // as the original Set-Cookie, otherwise the browser won't match and clear.
  res.clearCookie('accessToken', base);
  res.clearCookie('refreshToken', base);
}