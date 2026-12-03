import rateLimit from 'express-rate-limit';

export function createDiscoveryLimiter(overrides = {}) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 15,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: {
      error: 'Too many discovery submissions from this IP. Please try again later.',
      code: 'RATE_LIMITED',
    },
    ...overrides,
  });
}

export function createAdminLoginLimiter(overrides = {}) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: {
      error: 'Too many sign-in attempts. Please wait 15 minutes before trying again.',
      code: 'RATE_LIMITED',
    },
    ...overrides,
  });
}
