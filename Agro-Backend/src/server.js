import { createApp } from './app.js';
import { env } from './config/env.js';
import { getRedis } from './config/redis.js';

async function main() {
  await getRedis();

  const app = createApp();
  app.listen(env.port, () => {
    // eslint-disable-next-line no-console
    console.log(`Agro backend listening on http://localhost:${env.port}`);
  });
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Failed to start server', err);
  process.exit(1);
});
