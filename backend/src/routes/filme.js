import { HttpError, json, readJson } from '../http.js';

const ORA = /^([01]\d|2[0-3]):[0-5]\d$/;

function valideazaFilm(b) {
  const erori = [];
  if (typeof b.titlu !== 'string' || b.titlu.trim().length < 2) erori.push('titlu: minimum 2 caractere');
  if (typeof b.ora !== 'string' || !ORA.test(b.ora)) erori.push('ora: format HH:MM');
  if (!Number.isInteger(b.durata) || b.durata < 1 || b.durata > 600) erori.push('durata: întreg între 1 și 600');
  if (erori.length) throw new HttpError(400, 'Date invalide.', erori);
  return { titlu: b.titlu.trim(), ora: b.ora, durata: b.durata };
}

// id din URL -> întreg valid, altfel 404 (evită erori Postgres la "abc")
const idDinUrl = (v) => (/^\d{1,9}$/.test(v) ? Number(v) : -1);

export function filmeRoutes(router, pool) {
  const gasit = async (id) => {
    const { rows } = await pool.query('SELECT id, titlu, ora, durata FROM filme WHERE id = $1', [id]);
    if (!rows[0]) throw new HttpError(404, 'Filmul nu există.');
    return rows[0];
  };

  router.get('/api/filme', async ({ res }) => {
    const { rows } = await pool.query('SELECT id, titlu, ora, durata FROM filme ORDER BY ora, id');
    json(res, 200, rows);
  });

  router.get('/api/filme/:id', async ({ res, params }) => json(res, 200, await gasit(idDinUrl(params.id))));

  router.post('/api/filme', async ({ req, res }) => {
    const f = valideazaFilm(await readJson(req));
    const { rows } = await pool.query(
      'INSERT INTO filme (titlu, ora, durata) VALUES ($1, $2, $3) RETURNING id, titlu, ora, durata',
      [f.titlu, f.ora, f.durata],
    );
    json(res, 201, rows[0]);
  });

  router.put('/api/filme/:id', async ({ req, res, params }) => {
    const id = idDinUrl(params.id);
    await gasit(id);
    const f = valideazaFilm(await readJson(req));
    const { rows } = await pool.query(
      'UPDATE filme SET titlu = $1, ora = $2, durata = $3 WHERE id = $4 RETURNING id, titlu, ora, durata',
      [f.titlu, f.ora, f.durata, id],
    );
    json(res, 200, rows[0]);
  });

  router.delete('/api/filme/:id', async ({ res, params }) => {
    const r = await pool.query('DELETE FROM filme WHERE id = $1', [idDinUrl(params.id)]);
    if (r.rowCount === 0) throw new HttpError(404, 'Filmul nu există.');
    json(res, 204);
  });
}
