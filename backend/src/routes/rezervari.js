import { HttpError, json, readJson } from '../http.js';

const SELECT = `
  SELECT r.id, r.nume, f.titlu, f.ora, r.bilete
  FROM rezervari r JOIN filme f ON f.id = r.film_id`;

export function rezervariRoutes(router, pool) {
  router.get('/api/rezervari', async ({ res }) => {
    const { rows } = await pool.query(`${SELECT} ORDER BY r.id`);
    json(res, 200, rows);
  });

  router.post('/api/rezervari', async ({ req, res }) => {
    const b = await readJson(req);
    const erori = [];
    const nume = typeof b.nume === 'string' ? b.nume.trim() : '';
    if (nume.length < 2) erori.push('nume: minimum 2 caractere');
    if (!Number.isInteger(b.filmId)) erori.push('filmId: număr întreg obligatoriu');
    if (!Number.isInteger(b.bilete) || b.bilete < 1 || b.bilete > 10) erori.push('bilete: întreg între 1 și 10');
    if (erori.length) throw new HttpError(400, 'Date invalide.', erori);

    const film = await pool.query('SELECT id FROM filme WHERE id = $1', [b.filmId]);
    if (film.rowCount === 0) throw new HttpError(404, 'Filmul ales nu există.');

    const ins = await pool.query('INSERT INTO rezervari (nume, film_id, bilete) VALUES ($1, $2, $3) RETURNING id', [
      nume,
      b.filmId,
      b.bilete,
    ]);
    const { rows } = await pool.query(`${SELECT} WHERE r.id = $1`, [ins.rows[0].id]);
    json(res, 201, rows[0]);
  });

  router.delete('/api/rezervari/:id', async ({ res, params }) => {
    const id = /^\d{1,9}$/.test(params.id) ? Number(params.id) : -1;
    const r = await pool.query('DELETE FROM rezervari WHERE id = $1', [id]);
    if (r.rowCount === 0) throw new HttpError(404, 'Rezervarea nu există.');
    json(res, 204);
  });
}
