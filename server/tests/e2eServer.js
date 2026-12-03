import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDistDir = path.resolve(__dirname, '../../client/dist');

async function main() {
  const mongoServer = await MongoMemoryServer.create();
  await connectDatabase(mongoServer.getUri());

  const e2eEnv = {
    NODE_ENV: 'test',
    PORT: 4173,
    MONGODB_URI: mongoServer.getUri(),
    GEMINI_API_KEY: 'e2e-test-key',
    GEMINI_MODEL: 'gemini-3.5-flash-lite',
    ADMIN_PASSWORD: 'e2e-admin-password',
    SESSION_SECRET: 'e2e-session-secret-32-chars-minimum',
  };

  // Use deterministic Layer 1 brief during local E2E so tests never hit external paid APIs.
  const app = createApp({
    env: e2eEnv,
    aiProvider: null,
    clientDistDir,
  });

  const server = app.listen(4173, '127.0.0.1', () => {
    console.log('[e2e] Server ready on http://127.0.0.1:4173');
  });

  const cleanup = async () => {
    server.close(async () => {
      await disconnectDatabase();
      await mongoServer.stop();
      process.exit(0);
    });
  };

  process.on('SIGINT', cleanup);
  process.on('SIGTERM', cleanup);
}

main();
