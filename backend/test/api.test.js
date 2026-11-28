// Teste de integrare: rulează pe o bază Postgres REALĂ (Supabase sau locală).
// Setează TEST_DATABASE_URL (recomandat un proiect/bază separată de cea reală),
// după ce ai rulat sql/schema.sql pe ea. Fără variabilă, testele sunt omise.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';

const URL_DB = process.env.TEST_DATABASE_URL;
const opts = { skip: URL_DB ? false : 'TEST_DATABASE_URL nu este setat' };

let server, base;
before(async () => {
  if (!URL_DB) return;
  server = createApp(URL_DB);
  await new Promise((r) => server.listen(0, r));
  base = `http://localhost:${server.address().port}`;
});
after(() => server?.close());

const post = (path, body) =>
  fetch(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

test('GET /api/health confirmă conexiunea la baza de date', opts, async () => {
  const r = await (await fetch(`${base}/api/health`)).json();
  assert.equal(r.db, 'ok');
});

test('GET /api/filme întoarce lista filmelor', opts, async () => {
  const filme = await (await fetch(`${base}/api/filme`)).json();
  assert.ok(filme.length >= 1);
  assert.deepEqual(Object.keys(filme[0]).sort(), ['durata', 'id', 'ora', 'titlu']);
});

test('POST /api/rezervari: valid (201), invalid (400), film inexistent (404), DELETE (204 apoi 404)', opts, async () => {
  const [film] = await (await fetch(`${base}/api/filme`)).json();

  const ok = await post('/api/rezervari', { nume: 'Ana', filmId: film.id, bilete: 2 });
  assert.equal(ok.status, 201);
  const rez = await ok.json();
  assert.equal(rez.titlu, film.titlu);

  assert.equal((await post('/api/rezervari', { nume: 'A', filmId: film.id, bilete: 11 })).status, 400);
  assert.equal((await post('/api/rezervari', { nume: 'Ana', filmId: 999999, bilete: 1 })).status, 404);

  assert.equal((await fetch(`${base}/api/rezervari/${rez.id}`, { method: 'DELETE' })).status, 204);
  assert.equal((await fetch(`${base}/api/rezervari/${rez.id}`, { method: 'DELETE' })).status, 404);
});

test('CRUD filme: creare, modificare, ștergere', opts, async () => {
  const c = await post('/api/filme', { titlu: 'Film test', ora: '22:30', durata: 100 });
  assert.equal(c.status, 201);
  const { id } = await c.json();
  const u = await fetch(`${base}/api/filme/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ titlu: 'Film modificat', ora: '22:45', durata: 101 }),
  });
  assert.equal((await u.json()).titlu, 'Film modificat');
  assert.equal((await fetch(`${base}/api/filme/${id}`, { method: 'DELETE' })).status, 204);
});

test('POST /api/contact validează emailul', opts, async () => {
  assert.equal((await post('/api/contact', { nume: 'Ion', email: 'x', mesaj: 'Salut lume' })).status, 400);
  assert.equal((await post('/api/contact', { nume: 'Ion', email: 'ion@mail.md', mesaj: 'Salut lume' })).status, 201);
});
