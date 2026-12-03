import { Router } from 'express';
import { createDiscoveryController } from '../controllers/discoveryController.js';
import { createDiscoveryLimiter } from '../middleware/rateLimiters.js';

export function createDiscoveryRouter({ briefGenerator, rateLimitOptions }) {
  const router = Router();
  const limiter = createDiscoveryLimiter(rateLimitOptions);
  const submitDiscovery = createDiscoveryController({ briefGenerator });

  router.post('/', limiter, submitDiscovery);

  return router;
}
