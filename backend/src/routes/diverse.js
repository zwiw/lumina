import { HttpError, json, readJson } from '../http.js';

export function diverseRoutes(router, pool) {
  // Pagina "Bilete"
  router.get('/api/preturi', async ({ res }) => {
    const { rows } = await pool.query('SELECT tip, pret FROM preturi ORDER BY pret DESC');
    json(res, 200, rows);
  });

  // Pagina "Contact"
  router.post('/api/contact', async ({ req, res }) => {
    const b = await readJson(req);
    const erori = [];
    if (typeof b.nume !== 'string' || b.nume.trim().length < 2) erori.push('nume: minimum 2 caractere');
    if (typeof b.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email)) erori.push('email: format invalid');
    if (typeof b.mesaj !== 'string' || b.mesaj.trim().length < 5) erori.push('mesaj: minimum 5 caractere');
    if (erori.length) throw new HttpError(400, 'Date invalide.', erori);
    const { rows } = await pool.query(
      'INSERT INTO mesaje_contact (nume, email, mesaj) VALUES ($1, $2, $3) RETURNING id',
      [b.nume.trim(), b.email.trim(), b.mesaj.trim()],
    );
    json(res, 201, { id: rows[0].id, mesaj: 'Mesaj trimis. Mulțumim!' });
  });

  // Verifică și conexiunea la baza de date
  router.get('/api/health', async ({ res }) => {
    await pool.query('SELECT 1');
    json(res, 200, { status: 'ok', db: 'ok' });
  });
}
