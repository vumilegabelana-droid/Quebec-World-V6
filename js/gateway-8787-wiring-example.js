import http from 'node:http';
import { attachGatewayQrMiddleware } from './gateway-8787-qr-session-gate.js';

const PORT = 8787;

const server = http.createServer((req, res) => {
  // /qr-handshake is handled automatically by attachGatewayQrMiddleware
  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({
      ok: true,
      gateway: 'QUEBEC SUPERCOMPUTER GATEWAY',
      port: PORT,
      entity: 'K2026244798',
      releaseMode: 'operating_demo',
      liveLaunchEnabled: false
    }));
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify({ ok: false, error: 'not_found' }));
});

attachGatewayQrMiddleware(server, { port: PORT });

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[Quebec Gateway :${PORT}] operating_demo QR gate active for K2026244798`);
});