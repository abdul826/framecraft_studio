import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { env, validateStartupEnv } from './config/env.js';

async function start() {
  validateStartupEnv();
  await connectDatabase();

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`[API] FrameCraft Studio API listening on port ${env.port} (${env.nodeEnv}).`);
  });

  let shuttingDown = false;
  const shutdown = async (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`[API] ${signal} received, shutting down...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start().catch((err) => {
  console.error('[API] Failed to start:', err.message);
  if (err.name === 'MongooseServerSelectionError' || /server selection/i.test(err.message)) {
    console.error(
      '[API] Hint: MongoDB Atlas is rejecting this connection. In Atlas open Security > Network Access and add your ' +
        'current public IP (office/VPN IPs change often), or check that the cluster is not paused and MONGO_URI is correct.',
    );
  }
  process.exit(1);
});
