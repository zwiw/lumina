import pg from 'pg';

// Supabase cere conexiune SSL. Pentru un Postgres local (localhost) SSL se dezactivează.
export function createPool(connectionString = process.env.DATABASE_URL) {
  if (!connectionString) {
    throw new Error('Lipsește DATABASE_URL. Copiază .env.example în .env și completează șirul de conexiune Supabase.');
  }
  const local = /@(localhost|127\.0\.0\.1)[:/]/.test(connectionString);
  return new pg.Pool({
    connectionString,
    ssl: local ? false : { rejectUnauthorized: false },
    max: 5,
  });
}
