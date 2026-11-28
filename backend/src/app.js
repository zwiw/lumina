import http from 'node:http';
import { createPool } from './db/pool.js';
import { HttpError, Router, json } from './http.js';
import { filmeRoutes } from './routes/filme.js';
import { rezervariRoutes } from './routes/rezervari.js';
import { diverseRoutes } from './routes/diverse.js';

export function createApp(connectionString) {
  const pool = createPool(connectionString);
  const router = new Router();
  filmeRoutes(router, pool);
  rezervariRoutes(router, pool);
  diverseRoutes(router, pool);

  const server = http.createServer(async (req, res) => {
    try {
      await router.handle(req, res);
    } catch (e) {
      if (e instanceof HttpError) return json(res, e.status, { eroare: e.message, detalii: e.details });
      console.error(e);
      json(res, 500, { eroare: 'Eroare internă.' });
    }
  });
  server.on('close', () => pool.end());
  return server;
}
