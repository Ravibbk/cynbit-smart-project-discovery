import crypto from 'node:crypto';

const DEFAULT_TOKEN_TTL_MS = 8 * 60 * 60 * 1000;

function hmacDigest(value, secret) {
  return crypto.createHmac('sha256', secret).update(String(value)).digest();
}

/**
 * Compare candidate and expected admin passwords in constant time
 * by comparing fixed-length HMAC digests via timingSafeEqual.
 */
export function verifyAdminPassword(candidatePassword, expectedPassword, secret) {
  if (typeof candidatePassword !== 'string' || typeof expectedPassword !== 'string') {
    return false;
  }
  const candidateDigest = hmacDigest(candidatePassword, secret);
  const expectedDigest = hmacDigest(expectedPassword, secret);
  return (
    candidateDigest.length === expectedDigest.length &&
    crypto.timingSafeEqual(candidateDigest, expectedDigest)
  );
}

export function signAdminToken(sessionSecret, ttlMs = DEFAULT_TOKEN_TTL_MS) {
  const payload = {
    role: 'admin',
    iat: Date.now(),
    exp: Date.now() + ttlMs,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', sessionSecret)
    .update(encodedPayload)
    .digest('base64url');

  return `${encodedPayload}.${signature}`;
}

export function verifyAdminToken(token, sessionSecret) {
  if (typeof token !== 'string' || !token.includes('.')) {
    return null;
  }

  const parts = token.split('.');
  if (parts.length !== 2) {
    return null;
  }

  const [encodedPayload, providedSignature] = parts;
  const expectedSignature = crypto
    .createHmac('sha256', sessionSecret)
    .update(encodedPayload)
    .digest('base64url');

  const providedBuf = Buffer.from(providedSignature, 'utf8');
  const expectedBuf = Buffer.from(expectedSignature, 'utf8');

  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    );
    if (payload?.role !== 'admin' || typeof payload?.exp !== 'number') {
      return null;
    }
    if (payload.exp <= Date.now()) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function createRequireAdminAuth(getSessionSecret) {
  return function requireAdminAuth(req, res, next) {
    const authHeader = req.get('authorization') || '';
    const [scheme, token] = authHeader.split(' ');
    if (scheme !== 'Bearer' || !token) {
      return res.status(401).json({
        error: 'Authentication required.',
        code: 'UNAUTHORIZED',
      });
    }

    const payload = verifyAdminToken(token, getSessionSecret());
    if (!payload) {
      return res.status(401).json({
        error: 'Invalid or expired admin session.',
        code: 'UNAUTHORIZED',
      });
    }

    req.admin = payload;
    return next();
  };
}
