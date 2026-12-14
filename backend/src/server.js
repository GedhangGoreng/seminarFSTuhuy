import app from './app.js';
import { testConnection } from './config/db.js';
import { env } from './config/env.js';

async function start() {
  try {
    await testConnection();
    console.log(`MySQL connected (${env.db.host}:${env.db.port}/${env.db.database})`);
  } catch (err) {
    console.error('Failed to connect to MySQL:', err.message);
    process.exit(1);
  }

  app.listen(env.port, () => {
    console.log(`Backend server running on http://localhost:${env.port}`);
  });
}

start();
