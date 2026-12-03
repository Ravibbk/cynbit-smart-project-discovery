import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import { getEnv } from './config/env.js';
import { errorHandler, notFoundApiHandler } from './middleware/errorHandler.js';
import { createAdminRouter } from './routes/adminRoutes.js';
import { createDiscoveryRouter } from './routes/discoveryRoutes.js';
import healthRoutes from './routes/healthRoutes.js';
import { GeminiBriefProvider } from './services/aiBriefService.js';
import { createBriefGenerator } from './services/briefGenerator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_CLIENT_DIST = path.resolve(__dirname, '../../client/dist');

export function createApp({
  env = null,
  aiProvider = undefined,
  discoveryRateLimitOptions = undefined,
  adminLoginRateLimitOptions = undefined,
  clientDistDir = DEFAULT_CLIENT_DIST,
} = {}) {
  const resolveEnv = () => env || getEnv();
  const resolvedEnv = env || getEnv();

  const provider =
    aiProvider !== undefined
      ? aiProvider
      : new GeminiBriefProvider({
          apiKey: resolvedEnv.GEMINI_API_KEY,
          model: resolvedEnv.GEMINI_MODEL,
        });

  const briefGenerator = createBriefGenerator({ aiProvider: provider });

  const app = express();
  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com'],
          imgSrc: ["'self'", 'data:'],
          connectSrc: ["'self'"],
        },
      },
    })
  );

  app.use(express.json({ limit: '32kb' }));

  app.use('/api/health', healthRoutes);
  app.use(
    '/api/discovery',
    createDiscoveryRouter({
      briefGenerator,
      rateLimitOptions: discoveryRateLimitOptions,
    })
  );
  app.use(
    '/api/admin',
    createAdminRouter({
      getEnvConfig: resolveEnv,
      loginRateLimitOptions: adminLoginRateLimitOptions,
    })
  );

  app.use('/api', notFoundApiHandler);

  const indexHtmlPath = path.join(clientDistDir, 'index.html');
  if (fs.existsSync(indexHtmlPath)) {
    app.use(
      express.static(clientDistDir, {
        index: false,
        maxAge: '7d',
        setHeaders(res, filePath) {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );

    app.get(/^\/(?!api(?:\/|$)).*/, (_req, res) => {
      res.sendFile(indexHtmlPath);
    });
  }

  app.use(errorHandler);

  return app;
}
