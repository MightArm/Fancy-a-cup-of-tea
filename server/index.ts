import http from 'node:http';
import {createApp} from './app.js';
import {closeDatabase} from './db.js';
import {env} from './env.js';

const server = http.createServer();
const app = await createApp(server);
server.on('request', app);

const host = process.env.HOST?.trim() || '0.0.0.0';

server.listen(env.port, host, () => {
  console.log(`\n☕  Yek Chai — server running`);
  console.log(`   http://localhost:${env.port}`);
  console.log(`   payment mode: ${env.paymentMode}`);
  if (env.paymentMode === 'live') {
    console.log('   ⚠  live mode has no registered gateway yet — API will fail closed.');
  }
});

let shuttingDown = false;
function shutdown(signal: string) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`\n[server] ${signal} received, shutting down…`);
  server.close(() => {
    closeDatabase();
    process.exit(0);
  });
  const timer = setTimeout(() => process.exit(1), 5000);
  timer.unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

server.on('error', (error) => {
  console.error('[server] listen error', error);
  process.exitCode = 1;
});
