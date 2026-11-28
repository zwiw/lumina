# Lumina – backend (Laborator 3 + 4)

API REST pentru frontend-ul Angular **Lumina** (cinema). Node.js 22.13+, PostgreSQL pe **Supabase**, driver `pg`.

## 1. Baza de date (Supabase)
1. Creează un proiect pe https://supabase.com (reține parola bazei de date).
2. **SQL Editor → New query**: lipește conținutul `sql/schema.sql` → **Run** (creează tabelele, filmele și prețurile inițiale).
3. **Connect** (sau Project Settings → Database) → copiază șirul **Transaction pooler** (port 6543).

## 2. Pornire
```bash
npm install
cp .env.example .env      # pune în DATABASE_URL șirul de conexiune cu parola ta
npm start                 # http://localhost:3000
curl localhost:3000/api/health     # -> {"status":"ok","db":"ok"}
```
`.env` este în `.gitignore` – nu-l urca pe GitHub (conține parola bazei).

## 3. Endpoint-uri
| Metodă | Rută | Descriere | Pagină UI |
|---|---|---|---|
| GET | `/api/filme` | lista filmelor | Program, Rezervare |
| GET | `/api/filme/:id` | un film | |
| POST / PUT / DELETE | `/api/filme[/:id]` | administrare filme | |
| GET | `/api/preturi` | prețuri bilete | Bilete |
| GET | `/api/rezervari` | rezervările | Rezervare |
| POST | `/api/rezervari` | `{ nume, filmId, bilete }` → 201 | Rezervare |
| DELETE | `/api/rezervari/:id` | anulare → 204 | Rezervare |
| POST | `/api/contact` | `{ nume, email, mesaj }` → 201 | (Contact – fără formular încă) |
| GET | `/api/health` | verifică serverul și baza | |

Erori: `{ "eroare": "...", "detalii": [...] }` cu 400 / 404 / 405.

## 4. Exemple curl
```bash
curl localhost:3000/api/filme
curl -X POST localhost:3000/api/rezervari -H "Content-Type: application/json" \
  -d '{"nume":"Ion Popescu","filmId":1,"bilete":3}'
curl -X POST localhost:3000/api/rezervari -H "Content-Type: application/json" \
  -d '{"nume":"I","filmId":1,"bilete":50}'          # -> 400
curl -X DELETE localhost:3000/api/rezervari/1
```
(`filmId` trebuie să fie un `id` existent din `GET /api/filme`.)

## 5. Frontend
În `lumina-main`, adresa API-ului e în `src/app/core/api.config.ts`. Rulezi backend-ul (port 3000) și `ng serve` (port 4200); CORS e permis pentru `http://localhost:4200` (variabila `CORS_ORIGIN`).

## Teste
`npm test` rulează testele de integrare doar dacă `TEST_DATABASE_URL` e setat (altfel sunt omise). Folosește o bază separată, nu pe cea cu date reale.
