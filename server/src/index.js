import 'dotenv/config';
import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { initEnv } from './config/env.js';

async function startServer() {
  const env = initEnv(process.env);

  try {
    await connectDatabase(env.MONGODB_URI);
    console.log('[db] Connected to MongoDB.');
  } catch (err) {
    console.error(`[db] Initial connection failed: ${err?.message || 'Unknown error'}`);
    if (env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }

  const app = createApp({ env });
  const server = app.listen(env.PORT, () => {
    console.log(`[server] Listening on port ${env.PORT} (${env.NODE_ENV})`);
  });

  const shutdown = async (signal) => {
    console.log(`[server] Received ${signal}, shutting down...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer();
