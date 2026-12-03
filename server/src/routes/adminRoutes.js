import { Router } from 'express';
import { createAdminController } from '../controllers/adminController.js';
import { createRequireAdminAuth } from '../middleware/adminAuth.js';
import { createAdminLoginLimiter } from '../middleware/rateLimiters.js';

export function createAdminRouter({ getEnvConfig, loginRateLimitOptions }) {
  const router = Router();
  const controller = createAdminController({ getEnvConfig });
  const requireAdmin = createRequireAdminAuth(() => getEnvConfig().SESSION_SECRET);
  const loginLimiter = createAdminLoginLimiter(loginRateLimitOptions);

  router.post('/login', loginLimiter, controller.login);
  router.get('/requests', requireAdmin, controller.listRequests);
  router.get('/requests/export', requireAdmin, controller.exportRequestsCsv);
  router.patch('/requests/:id', requireAdmin, controller.updateRequestStatus);

  return router;
}
